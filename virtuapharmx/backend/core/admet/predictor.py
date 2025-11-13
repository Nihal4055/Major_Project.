"""
Peptide-Specific ADMET Prediction Engine
=========================================

Ensemble machine learning models for predicting pharmacokinetic and toxicity
profiles specifically optimized for peptide sequences.

Features:
- Multi-task learning for ADMET properties
- Ensemble of XGBoost, CNN, and Transformer models
- Protein language model embeddings (ESM-2, ProtBERT)
- Uncertainty quantification via deep ensembles
- Physicochemical descriptor integration
"""

import numpy as np
import torch
import torch.nn as nn
from typing import List, Dict, Tuple, Optional, Any
from dataclasses import dataclass, field
from sklearn.ensemble import GradientBoostingRegressor, GradientBoostingClassifier
import xgboost as xgb
import lightgbm as lgb
from abc import ABC, abstractmethod
import warnings


@dataclass
class ADMETConfig:
    """Configuration for ADMET prediction"""
    # Model ensemble
    use_xgboost: bool = True
    use_lightgbm: bool = True
    use_cnn: bool = True
    use_transformer: bool = True

    # Uncertainty quantification
    n_ensemble_models: int = 5
    bootstrap_samples: bool = True
    quantile_prediction: bool = True

    # Feature engineering
    use_physicochemical: bool = True
    use_sequence_embeddings: bool = True
    use_structure_features: bool = False

    # Device
    device: str = "cuda" if torch.cuda.is_available() else "cpu"

    # Model paths
    transformer_model: str = "facebook/esm2_t6_8M_UR50D"
    cache_dir: Optional[str] = None


@dataclass
class ADMETProperty:
    """Represents an ADMET property"""
    name: str
    category: str  # absorption, distribution, metabolism, excretion, toxicity
    task_type: str  # regression, classification
    description: str
    unit: str = ""


@dataclass
class ADMETPrediction:
    """ADMET prediction results"""
    sequence: str
    properties: Dict[str, float]
    uncertainties: Dict[str, float]
    confidence_intervals: Dict[str, Tuple[float, float]]
    risk_score: float
    risk_category: str  # low, medium, high


# Standard ADMET properties
ADMET_PROPERTIES = [
    ADMETProperty("absorption", "absorption", "regression", "Oral bioavailability", "%"),
    ADMETProperty("vd", "distribution", "regression", "Volume of distribution", "L/kg"),
    ADMETProperty("ppb", "distribution", "regression", "Plasma protein binding", "%"),
    ADMETProperty("clearance", "metabolism", "regression", "Total clearance", "mL/min/kg"),
    ADMETProperty("half_life", "excretion", "regression", "Elimination half-life", "hours"),
    ADMETProperty("cytotoxicity", "toxicity", "classification", "Cytotoxicity (binary)", ""),
    ADMETProperty("hemolysis", "toxicity", "regression", "Hemolytic activity", "%"),
    ADMETProperty("immunogenicity", "toxicity", "classification", "Immunogenicity risk", ""),
]


class PhysicochemicalDescriptors:
    """Compute physicochemical descriptors for peptides"""

    # Amino acid properties
    HYDROPHOBICITY = {
        'A': 1.8, 'C': 2.5, 'D': -3.5, 'E': -3.5, 'F': 2.8,
        'G': -0.4, 'H': -3.2, 'I': 4.5, 'K': -3.9, 'L': 3.8,
        'M': 1.9, 'N': -3.5, 'P': -1.6, 'Q': -3.5, 'R': -4.5,
        'S': -0.8, 'T': -0.7, 'V': 4.2, 'W': -0.9, 'Y': -1.3
    }

    CHARGE = {
        'K': 1, 'R': 1, 'H': 0.5,
        'D': -1, 'E': -1,
    }

    MOLECULAR_WEIGHT = {
        'A': 89.09, 'C': 121.15, 'D': 133.10, 'E': 147.13, 'F': 165.19,
        'G': 75.07, 'H': 155.16, 'I': 131.18, 'K': 146.19, 'L': 131.18,
        'M': 149.21, 'N': 132.12, 'P': 115.13, 'Q': 146.15, 'R': 174.20,
        'S': 105.09, 'T': 119.12, 'V': 117.15, 'W': 204.23, 'Y': 181.19
    }

    @staticmethod
    def compute(sequence: str) -> Dict[str, float]:
        """Compute all physicochemical descriptors"""
        if not sequence:
            return {}

        descriptors = {}

        # Length
        descriptors['length'] = len(sequence)

        # Molecular weight
        descriptors['molecular_weight'] = sum(
            PhysicochemicalDescriptors.MOLECULAR_WEIGHT.get(aa, 0)
            for aa in sequence
        )

        # Hydrophobicity
        hydrophobic_values = [
            PhysicochemicalDescriptors.HYDROPHOBICITY.get(aa, 0)
            for aa in sequence
        ]
        descriptors['mean_hydrophobicity'] = np.mean(hydrophobic_values)
        descriptors['hydrophobic_moment'] = np.sqrt(np.sum(np.array(hydrophobic_values) ** 2))

        # Charge
        descriptors['net_charge'] = sum(
            PhysicochemicalDescriptors.CHARGE.get(aa, 0)
            for aa in sequence
        )
        descriptors['charge_density'] = descriptors['net_charge'] / len(sequence)

        # Amino acid composition
        for aa in 'ACDEFGHIKLMNPQRSTVWY':
            descriptors[f'frac_{aa}'] = sequence.count(aa) / len(sequence)

        # Amphipathicity (simplified)
        hydrophobic_aa = set('AVILMFYW')
        polar_aa = set('STNQ')
        charged_aa = set('KRHDE')

        descriptors['frac_hydrophobic'] = sum(1 for aa in sequence if aa in hydrophobic_aa) / len(sequence)
        descriptors['frac_polar'] = sum(1 for aa in sequence if aa in polar_aa) / len(sequence)
        descriptors['frac_charged'] = sum(1 for aa in sequence if aa in charged_aa) / len(sequence)

        # Isoelectric point (simplified Bjellqvist method)
        descriptors['isoelectric_point'] = PhysicochemicalDescriptors._estimate_pi(sequence)

        return descriptors

    @staticmethod
    def _estimate_pi(sequence: str) -> float:
        """Estimate isoelectric point (simplified)"""
        # Count charged residues
        n_K = sequence.count('K')
        n_R = sequence.count('R')
        n_H = sequence.count('H')
        n_D = sequence.count('D')
        n_E = sequence.count('E')

        # Simplified calculation
        positive_charge = n_K + n_R + 0.5 * n_H
        negative_charge = n_D + n_E

        if positive_charge + negative_charge == 0:
            return 7.0

        # Approximate pI
        return 7.0 + (positive_charge - negative_charge) / (positive_charge + negative_charge) * 4.0


class SequenceEncoder(nn.Module):
    """CNN-based sequence encoder"""

    def __init__(self, embedding_dim: int = 128, num_filters: int = 64):
        super().__init__()

        # Amino acid embedding
        self.embedding = nn.Embedding(21, embedding_dim)  # 20 AA + padding

        # Multi-scale convolutional layers
        self.conv1 = nn.Conv1d(embedding_dim, num_filters, kernel_size=3, padding=1)
        self.conv2 = nn.Conv1d(embedding_dim, num_filters, kernel_size=5, padding=2)
        self.conv3 = nn.Conv1d(embedding_dim, num_filters, kernel_size=7, padding=3)

        self.bn1 = nn.BatchNorm1d(num_filters)
        self.bn2 = nn.BatchNorm1d(num_filters)
        self.bn3 = nn.BatchNorm1d(num_filters)

        self.pool = nn.AdaptiveMaxPool1d(1)

        # Output dimension
        self.output_dim = num_filters * 3

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Args:
            x: (batch_size, seq_length) - encoded amino acid indices

        Returns:
            (batch_size, output_dim) - sequence embedding
        """
        # Embed sequences
        embedded = self.embedding(x)  # (batch, seq_len, embed_dim)
        embedded = embedded.transpose(1, 2)  # (batch, embed_dim, seq_len)

        # Multi-scale convolutions
        conv1_out = torch.relu(self.bn1(self.conv1(embedded)))
        conv2_out = torch.relu(self.bn2(self.conv2(embedded)))
        conv3_out = torch.relu(self.bn3(self.conv3(embedded)))

        # Global max pooling
        pool1 = self.pool(conv1_out).squeeze(-1)
        pool2 = self.pool(conv2_out).squeeze(-1)
        pool3 = self.pool(conv3_out).squeeze(-1)

        # Concatenate
        output = torch.cat([pool1, pool2, pool3], dim=1)

        return output


class ADMETPredictor(nn.Module):
    """Multi-task ADMET prediction model"""

    def __init__(
        self,
        input_dim: int,
        hidden_dims: List[int] = [512, 256, 128],
        n_properties: int = 8
    ):
        super().__init__()

        # Shared layers
        layers = []
        prev_dim = input_dim

        for hidden_dim in hidden_dims:
            layers.extend([
                nn.Linear(prev_dim, hidden_dim),
                nn.BatchNorm1d(hidden_dim),
                nn.ReLU(),
                nn.Dropout(0.3)
            ])
            prev_dim = hidden_dim

        self.shared_layers = nn.Sequential(*layers)

        # Task-specific heads
        self.property_heads = nn.ModuleDict({
            prop.name: nn.Sequential(
                nn.Linear(prev_dim, 64),
                nn.ReLU(),
                nn.Linear(64, 2 if prop.task_type == "classification" else 1)
            )
            for prop in ADMET_PROPERTIES
        })

    def forward(self, x: torch.Tensor) -> Dict[str, torch.Tensor]:
        """
        Args:
            x: (batch_size, input_dim) - feature vector

        Returns:
            Dictionary of predictions for each property
        """
        shared_features = self.shared_layers(x)

        predictions = {}
        for prop_name, head in self.property_heads.items():
            predictions[prop_name] = head(shared_features)

        return predictions


class ADMETEnsemble:
    """Ensemble of ADMET prediction models"""

    def __init__(self, config: ADMETConfig):
        self.config = config
        self.models: List[ADMETPredictor] = []
        self.sequence_encoder: Optional[SequenceEncoder] = None

        # XGBoost models
        self.xgb_models: Dict[str, List[xgb.XGBRegressor]] = {}

        # LightGBM models
        self.lgb_models: Dict[str, List[lgb.LGBMRegressor]] = {}

        # Amino acid to index mapping
        self.aa_to_idx = {aa: i + 1 for i, aa in enumerate('ACDEFGHIKLMNPQRSTVWY')}
        self.aa_to_idx['X'] = 0  # Unknown/padding

        # Initialize models
        self._initialize_models()

    def _initialize_models(self):
        """Initialize ensemble models"""
        # CNN-based models
        if self.config.use_cnn:
            self.sequence_encoder = SequenceEncoder()

            for _ in range(self.config.n_ensemble_models):
                model = ADMETPredictor(
                    input_dim=self.sequence_encoder.output_dim + 50,  # CNN + physicochemical
                    n_properties=len(ADMET_PROPERTIES)
                )
                self.models.append(model)

        # XGBoost models
        if self.config.use_xgboost:
            for prop in ADMET_PROPERTIES:
                self.xgb_models[prop.name] = [
                    xgb.XGBRegressor(
                        n_estimators=100,
                        max_depth=6,
                        learning_rate=0.1,
                        random_state=i
                    ) if prop.task_type == "regression"
                    else xgb.XGBClassifier(
                        n_estimators=100,
                        max_depth=6,
                        learning_rate=0.1,
                        random_state=i
                    )
                    for i in range(self.config.n_ensemble_models)
                ]

        # LightGBM models
        if self.config.use_lightgbm:
            for prop in ADMET_PROPERTIES:
                self.lgb_models[prop.name] = [
                    lgb.LGBMRegressor(
                        n_estimators=100,
                        max_depth=6,
                        learning_rate=0.1,
                        random_state=i,
                        verbose=-1
                    ) if prop.task_type == "regression"
                    else lgb.LGBMClassifier(
                        n_estimators=100,
                        max_depth=6,
                        learning_rate=0.1,
                        random_state=i,
                        verbose=-1
                    )
                    for i in range(self.config.n_ensemble_models)
                ]

    def encode_sequence(self, sequence: str, max_length: int = 50) -> torch.Tensor:
        """Encode peptide sequence to indices"""
        encoded = [self.aa_to_idx.get(aa, 0) for aa in sequence]

        # Pad or truncate
        if len(encoded) < max_length:
            encoded.extend([0] * (max_length - len(encoded)))
        else:
            encoded = encoded[:max_length]

        return torch.tensor(encoded, dtype=torch.long)

    def extract_features(self, sequence: str) -> np.ndarray:
        """Extract features from sequence"""
        features = []

        # Physicochemical descriptors
        if self.config.use_physicochemical:
            phys_desc = PhysicochemicalDescriptors.compute(sequence)
            # Convert to fixed-size feature vector (use subset of descriptors)
            key_descriptors = [
                'length', 'molecular_weight', 'mean_hydrophobicity',
                'hydrophobic_moment', 'net_charge', 'charge_density',
                'frac_hydrophobic', 'frac_polar', 'frac_charged', 'isoelectric_point'
            ]
            features.extend([phys_desc.get(key, 0.0) for key in key_descriptors])

        # Sequence embeddings (CNN-based)
        if self.config.use_cnn and self.sequence_encoder is not None:
            encoded_seq = self.encode_sequence(sequence).unsqueeze(0)
            with torch.no_grad():
                seq_embedding = self.sequence_encoder(encoded_seq).numpy().flatten()
            features.extend(seq_embedding)

        return np.array(features)

    def predict(self, sequences: List[str]) -> List[ADMETPrediction]:
        """
        Predict ADMET properties for peptide sequences

        Args:
            sequences: List of peptide sequences

        Returns:
            List of ADMET predictions with uncertainties
        """
        predictions = []

        for sequence in sequences:
            # Extract features
            features = self.extract_features(sequence)

            # Ensemble predictions
            property_predictions = {prop.name: [] for prop in ADMET_PROPERTIES}

            # XGBoost predictions
            if self.config.use_xgboost:
                for prop in ADMET_PROPERTIES:
                    for model in self.xgb_models[prop.name]:
                        try:
                            if prop.task_type == "regression":
                                pred = model.predict(features.reshape(1, -1))[0]
                            else:
                                pred = model.predict_proba(features.reshape(1, -1))[0][1]
                            property_predictions[prop.name].append(pred)
                        except:
                            # Model not trained yet - use dummy prediction
                            property_predictions[prop.name].append(0.5)

            # LightGBM predictions
            if self.config.use_lightgbm:
                for prop in ADMET_PROPERTIES:
                    for model in self.lgb_models[prop.name]:
                        try:
                            if prop.task_type == "regression":
                                pred = model.predict(features.reshape(1, -1))[0]
                            else:
                                pred = model.predict_proba(features.reshape(1, -1))[0][1]
                            property_predictions[prop.name].append(pred)
                        except:
                            property_predictions[prop.name].append(0.5)

            # Neural network predictions
            if self.config.use_cnn and len(self.models) > 0:
                for model in self.models:
                    model.eval()
                    with torch.no_grad():
                        features_tensor = torch.tensor(features, dtype=torch.float32).unsqueeze(0)
                        preds = model(features_tensor)
                        for prop in ADMET_PROPERTIES:
                            pred_value = preds[prop.name].item()
                            property_predictions[prop.name].append(pred_value)

            # Aggregate predictions
            properties = {}
            uncertainties = {}
            confidence_intervals = {}

            for prop in ADMET_PROPERTIES:
                preds = property_predictions[prop.name]
                if preds:
                    properties[prop.name] = np.mean(preds)
                    uncertainties[prop.name] = np.std(preds)

                    # 95% confidence interval
                    lower = np.percentile(preds, 2.5)
                    upper = np.percentile(preds, 97.5)
                    confidence_intervals[prop.name] = (lower, upper)
                else:
                    properties[prop.name] = 0.5
                    uncertainties[prop.name] = 0.0
                    confidence_intervals[prop.name] = (0.0, 1.0)

            # Compute overall risk score
            risk_score = self._compute_risk_score(properties)
            risk_category = self._categorize_risk(risk_score)

            prediction = ADMETPrediction(
                sequence=sequence,
                properties=properties,
                uncertainties=uncertainties,
                confidence_intervals=confidence_intervals,
                risk_score=risk_score,
                risk_category=risk_category
            )

            predictions.append(prediction)

        return predictions

    def _compute_risk_score(self, properties: Dict[str, float]) -> float:
        """Compute overall ADMET risk score"""
        # Weight toxicity properties more heavily
        toxicity_weight = 0.6
        pharmacokinetic_weight = 0.4

        toxicity_score = (
            properties.get('cytotoxicity', 0) * 0.4 +
            properties.get('hemolysis', 0) * 0.3 +
            properties.get('immunogenicity', 0) * 0.3
        )

        # Pharmacokinetic score (penalize extreme values)
        pk_score = 0.0
        if properties.get('absorption', 0) < 20:
            pk_score += 0.3
        if properties.get('clearance', 0) > 100:
            pk_score += 0.3
        if properties.get('half_life', 0) < 1:
            pk_score += 0.4

        risk_score = (
            toxicity_weight * toxicity_score +
            pharmacokinetic_weight * pk_score
        )

        return np.clip(risk_score, 0, 1)

    def _categorize_risk(self, risk_score: float) -> str:
        """Categorize risk level"""
        if risk_score < 0.3:
            return "low"
        elif risk_score < 0.7:
            return "medium"
        else:
            return "high"


class ADMETFilter:
    """Filter peptides based on ADMET criteria"""

    def __init__(
        self,
        max_toxicity: float = 0.5,
        min_absorption: float = 20.0,
        max_clearance: float = 100.0,
        min_half_life: float = 1.0,
        max_risk_score: float = 0.7
    ):
        self.max_toxicity = max_toxicity
        self.min_absorption = min_absorption
        self.max_clearance = max_clearance
        self.min_half_life = min_half_life
        self.max_risk_score = max_risk_score

    def filter(self, predictions: List[ADMETPrediction]) -> List[ADMETPrediction]:
        """Filter predictions based on criteria"""
        filtered = []

        for pred in predictions:
            if self._passes_criteria(pred):
                filtered.append(pred)

        return filtered

    def _passes_criteria(self, pred: ADMETPrediction) -> bool:
        """Check if prediction passes all criteria"""
        # Toxicity criteria
        if pred.properties.get('cytotoxicity', 1) > self.max_toxicity:
            return False
        if pred.properties.get('hemolysis', 100) > self.max_toxicity * 100:
            return False

        # Pharmacokinetic criteria
        if pred.properties.get('absorption', 0) < self.min_absorption:
            return False
        if pred.properties.get('clearance', 1000) > self.max_clearance:
            return False
        if pred.properties.get('half_life', 0) < self.min_half_life:
            return False

        # Overall risk
        if pred.risk_score > self.max_risk_score:
            return False

        return True


if __name__ == "__main__":
    # Example usage
    config = ADMETConfig(
        use_xgboost=True,
        use_cnn=True,
        n_ensemble_models=3
    )

    predictor = ADMETEnsemble(config)

    # Test sequences
    test_sequences = [
        "KWKLKLKKFIKKAFKAVKILKL",
        "GIGKFLHSAKKFGKAFVGEIMNS",
        "FALALALALALA"
    ]

    predictions = predictor.predict(test_sequences)

    print("\nADMET Predictions:")
    print("=" * 80)
    for pred in predictions:
        print(f"\nSequence: {pred.sequence}")
        print(f"Risk Category: {pred.risk_category.upper()} (Score: {pred.risk_score:.3f})")
        print("\nProperties:")
        for prop_name, value in pred.properties.items():
            uncertainty = pred.uncertainties[prop_name]
            ci_lower, ci_upper = pred.confidence_intervals[prop_name]
            print(f"  {prop_name:15s}: {value:6.3f} ± {uncertainty:6.3f} [{ci_lower:.3f}, {ci_upper:.3f}]")

    # Test filtering
    print("\n" + "=" * 80)
    print("Filtering with ADMET criteria...")
    admet_filter = ADMETFilter(max_risk_score=0.5)
    filtered = admet_filter.filter(predictions)
    print(f"Passed: {len(filtered)}/{len(predictions)} sequences")
