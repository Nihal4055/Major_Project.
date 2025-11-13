"""
High-Throughput Virtual Screening Pipeline
===========================================

Integrates optimization, ADMET prediction, and scoring for rapid
screening of large peptide libraries (1,000+ peptides/hour).

Pipeline Stages:
1. Input Processing & Validation
2. Parallel Feature Computation
3. Activity Prediction
4. ADMET Filtering
5. Molecular Docking (Optional)
6. Composite Scoring & Ranking
7. Output Generation
"""

import numpy as np
from typing import List, Dict, Tuple, Optional, Callable, Any
from dataclasses import dataclass, field
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor, as_completed
import time
from tqdm import tqdm
import pandas as pd
from pathlib import Path

# Internal imports
import sys
sys.path.append('..')
from core.admet.predictor import (
    ADMETEnsemble,
    ADMETConfig,
    ADMETPrediction,
    ADMETFilter,
    PhysicochemicalDescriptors
)


@dataclass
class ScreeningConfig:
    """Configuration for screening pipeline"""
    # Performance
    batch_size: int = 100
    n_workers: int = 4
    use_gpu: bool = False

    # Filtering thresholds
    min_length: int = 5
    max_length: int = 50
    min_activity_score: float = 0.5
    max_toxicity_score: float = 0.5

    # ADMET filtering
    enable_admet_filtering: bool = True
    admet_config: Optional[ADMETConfig] = None

    # Scoring weights
    activity_weight: float = 0.4
    admet_weight: float = 0.3
    selectivity_weight: float = 0.2
    synthetic_accessibility_weight: float = 0.1

    # Output
    top_k: int = 100
    output_format: str = "json"  # json, csv, parquet


@dataclass
class ActivityPrediction:
    """Activity prediction results"""
    sequence: str
    activity_score: float
    spectrum: Dict[str, float]  # gram_positive, gram_negative, fungal
    mic_prediction: float  # μg/mL
    confidence: float


@dataclass
class ScreeningResult:
    """Complete screening result for a peptide"""
    sequence: str
    activity_prediction: ActivityPrediction
    admet_prediction: ADMETPrediction
    composite_score: float
    rank: int
    features: Dict[str, Any]
    warnings: List[str] = field(default_factory=list)


@dataclass
class ScreeningReport:
    """Complete screening campaign report"""
    campaign_id: str
    total_sequences: int
    passed_filters: int
    top_candidates: List[ScreeningResult]
    statistics: Dict[str, Any]
    runtime_seconds: float


class ActivityPredictor:
    """Predict antimicrobial activity"""

    def __init__(self):
        self.models_trained = False

    def predict(self, sequences: List[str]) -> List[ActivityPrediction]:
        """
        Predict antimicrobial activity for sequences

        Args:
            sequences: List of peptide sequences

        Returns:
            List of activity predictions
        """
        predictions = []

        for sequence in sequences:
            # Compute heuristic activity score
            activity_score = self._compute_activity_heuristic(sequence)

            # Predict spectrum
            spectrum = self._predict_spectrum(sequence)

            # Predict MIC
            mic_prediction = self._predict_mic(sequence, activity_score)

            # Confidence based on sequence properties
            confidence = self._estimate_confidence(sequence)

            prediction = ActivityPrediction(
                sequence=sequence,
                activity_score=activity_score,
                spectrum=spectrum,
                mic_prediction=mic_prediction,
                confidence=confidence
            )

            predictions.append(prediction)

        return predictions

    def _compute_activity_heuristic(self, sequence: str) -> float:
        """Compute activity heuristic based on known AMP characteristics"""
        if not sequence:
            return 0.0

        score = 0.0

        # Cationic charge (important for bacterial membrane interaction)
        positive_aa = sum(1 for aa in sequence if aa in 'KRH')
        charge_score = min(positive_aa / len(sequence) * 2, 1.0)
        score += charge_score * 0.3

        # Hydrophobicity (important for membrane insertion)
        hydrophobic_aa = sum(1 for aa in sequence if aa in 'AVILMFYW')
        hydro_score = min(hydrophobic_aa / len(sequence) * 2, 1.0)
        score += hydro_score * 0.3

        # Amphipathicity (balance of hydrophobic and charged)
        amphipathic_score = 1.0 - abs((hydrophobic_aa / len(sequence)) - (positive_aa / len(sequence)))
        score += amphipathic_score * 0.2

        # Length (optimal range 10-30)
        if 10 <= len(sequence) <= 30:
            length_score = 1.0
        else:
            length_score = max(0, 1.0 - abs(len(sequence) - 20) / 20)
        score += length_score * 0.2

        return min(score, 1.0)

    def _predict_spectrum(self, sequence: str) -> Dict[str, float]:
        """Predict activity spectrum"""
        # Simplified heuristics
        charge = sum(1 if aa in 'KRH' else -1 if aa in 'DE' else 0 for aa in sequence)
        hydrophobicity = sum(1 for aa in sequence if aa in 'AVILMFYW') / len(sequence)

        # Gram-positive (tend to respond to highly cationic peptides)
        gram_positive = min((charge / len(sequence) * 5) * 0.7 + hydrophobicity * 0.3, 1.0)

        # Gram-negative (more challenging, require higher amphipathicity)
        amphipathicity = 1.0 - abs(hydrophobicity - 0.5) * 2
        gram_negative = min(amphipathicity * 0.8, 1.0) if charge > 2 else 0.3

        # Fungal (different mechanisms, typically larger and more hydrophobic)
        fungal = min(hydrophobicity * 0.6 + (len(sequence) / 30) * 0.4, 1.0) if len(sequence) > 15 else 0.3

        return {
            'gram_positive': max(0, gram_positive),
            'gram_negative': max(0, gram_negative),
            'fungal': max(0, fungal)
        }

    def _predict_mic(self, sequence: str, activity_score: float) -> float:
        """Predict Minimum Inhibitory Concentration (μg/mL)"""
        # Lower MIC = better activity
        # Typical range: 1-128 μg/mL

        if activity_score > 0.8:
            base_mic = 2.0
        elif activity_score > 0.6:
            base_mic = 8.0
        elif activity_score > 0.4:
            base_mic = 32.0
        else:
            base_mic = 128.0

        # Add some variation based on MW
        descriptors = PhysicochemicalDescriptors.compute(sequence)
        mw = descriptors.get('molecular_weight', 2000)
        mw_factor = min(mw / 2000, 2.0)  # Larger peptides may have higher MIC

        return base_mic * mw_factor

    def _estimate_confidence(self, sequence: str) -> float:
        """Estimate prediction confidence"""
        # Confidence is higher for sequences within typical AMP range
        confidence = 1.0

        # Length confidence
        if len(sequence) < 8 or len(sequence) > 40:
            confidence *= 0.7

        # Composition confidence
        unusual_aa = sum(1 for aa in sequence if aa in 'CMGP')
        if unusual_aa / len(sequence) > 0.3:
            confidence *= 0.8

        return confidence


class SequenceValidator:
    """Validate peptide sequences"""

    def __init__(self, config: ScreeningConfig):
        self.config = config
        self.valid_amino_acids = set('ACDEFGHIKLMNPQRSTVWY')

    def validate(self, sequences: List[str]) -> Tuple[List[str], List[Tuple[str, str]]]:
        """
        Validate sequences

        Returns:
            Tuple of (valid_sequences, invalid_sequences_with_reasons)
        """
        valid = []
        invalid = []

        for seq in sequences:
            seq = seq.strip().upper()

            # Length check
            if not (self.config.min_length <= len(seq) <= self.config.max_length):
                invalid.append((seq, f"Invalid length: {len(seq)}"))
                continue

            # Character check
            invalid_chars = set(seq) - self.valid_amino_acids
            if invalid_chars:
                invalid.append((seq, f"Invalid amino acids: {invalid_chars}"))
                continue

            valid.append(seq)

        return valid, invalid


class CompositeScorer:
    """Compute composite scores for ranking"""

    def __init__(self, config: ScreeningConfig):
        self.config = config

    def score(
        self,
        activity_pred: ActivityPrediction,
        admet_pred: ADMETPrediction,
        features: Dict[str, Any]
    ) -> float:
        """
        Compute weighted composite score

        Args:
            activity_pred: Activity prediction
            admet_pred: ADMET prediction
            features: Additional features

        Returns:
            Composite score (0-1, higher is better)
        """
        # Activity score (0-1, higher is better)
        activity_component = activity_pred.activity_score * activity_pred.confidence

        # ADMET score (0-1, higher is better = lower risk)
        admet_component = 1.0 - admet_pred.risk_score

        # Selectivity score (favor bacterial selectivity over mammalian toxicity)
        selectivity_component = self._compute_selectivity_score(activity_pred, admet_pred)

        # Synthetic accessibility (simpler = better)
        synthetic_component = self._compute_synthetic_accessibility(features)

        # Weighted combination
        composite_score = (
            self.config.activity_weight * activity_component +
            self.config.admet_weight * admet_component +
            self.config.selectivity_weight * selectivity_component +
            self.config.synthetic_accessibility_weight * synthetic_component
        )

        return composite_score

    def _compute_selectivity_score(
        self,
        activity_pred: ActivityPrediction,
        admet_pred: ADMETPrediction
    ) -> float:
        """Compute selectivity index"""
        # High activity + low toxicity = high selectivity
        avg_activity = np.mean(list(activity_pred.spectrum.values()))
        toxicity = admet_pred.properties.get('cytotoxicity', 0.5)

        if toxicity > 0:
            selectivity = avg_activity / (toxicity + 0.1)
        else:
            selectivity = avg_activity * 10

        return min(selectivity / 10, 1.0)

    def _compute_synthetic_accessibility(self, features: Dict[str, Any]) -> float:
        """Estimate synthetic accessibility"""
        length = features.get('length', 20)

        # Shorter sequences are easier to synthesize
        length_score = max(0, 1.0 - (length - 10) / 40)

        # Penalize unusual amino acids
        unusual_count = features.get('unusual_aa_count', 0)
        unusual_penalty = unusual_count * 0.1

        return max(0, length_score - unusual_penalty)


class ScreeningPipeline:
    """High-throughput virtual screening pipeline"""

    def __init__(self, config: Optional[ScreeningConfig] = None):
        self.config = config or ScreeningConfig()

        # Initialize components
        self.validator = SequenceValidator(self.config)
        self.activity_predictor = ActivityPredictor()

        # Initialize ADMET predictor
        admet_config = self.config.admet_config or ADMETConfig()
        self.admet_predictor = ADMETEnsemble(admet_config)

        # Initialize ADMET filter
        self.admet_filter = ADMETFilter(max_risk_score=self.config.max_toxicity_score)

        # Initialize scorer
        self.scorer = CompositeScorer(self.config)

    def screen(
        self,
        sequences: List[str],
        campaign_id: Optional[str] = None
    ) -> ScreeningReport:
        """
        Run complete screening pipeline

        Args:
            sequences: List of peptide sequences to screen
            campaign_id: Optional campaign identifier

        Returns:
            ScreeningReport with top candidates and statistics
        """
        start_time = time.time()

        if campaign_id is None:
            campaign_id = f"campaign_{int(time.time())}"

        print(f"\n{'='*80}")
        print(f"Starting Screening Campaign: {campaign_id}")
        print(f"{'='*80}")

        # Stage 1: Validation
        print("\n[1/7] Validating sequences...")
        valid_sequences, invalid_sequences = self.validator.validate(sequences)
        print(f"  Valid: {len(valid_sequences)}, Invalid: {len(invalid_sequences)}")

        if len(valid_sequences) == 0:
            print("ERROR: No valid sequences to screen!")
            return self._empty_report(campaign_id, len(sequences), time.time() - start_time)

        # Stage 2: Feature Computation
        print("\n[2/7] Computing features...")
        features_list = self._compute_features_batch(valid_sequences)

        # Stage 3: Activity Prediction
        print("\n[3/7] Predicting antimicrobial activity...")
        activity_predictions = self.activity_predictor.predict(valid_sequences)

        # Filter by minimum activity
        print("\n[4/7] Filtering by activity threshold...")
        passed_activity = [
            (seq, act_pred, feat)
            for seq, act_pred, feat in zip(valid_sequences, activity_predictions, features_list)
            if act_pred.activity_score >= self.config.min_activity_score
        ]
        print(f"  Passed activity filter: {len(passed_activity)}/{len(valid_sequences)}")

        if len(passed_activity) == 0:
            print("WARNING: No sequences passed activity filter!")
            return self._empty_report(campaign_id, len(sequences), time.time() - start_time)

        # Stage 4: ADMET Prediction & Filtering
        print("\n[5/7] Predicting ADMET properties...")
        passed_sequences = [item[0] for item in passed_activity]
        admet_predictions = self.admet_predictor.predict(passed_sequences)

        if self.config.enable_admet_filtering:
            print("\n[6/7] Applying ADMET filters...")
            filtered_admet = self.admet_filter.filter(admet_predictions)
            filtered_indices = [
                i for i, pred in enumerate(admet_predictions)
                if pred in filtered_admet
            ]

            passed_final = [passed_activity[i] for i in filtered_indices]
            admet_predictions = filtered_admet
            print(f"  Passed ADMET filter: {len(passed_final)}/{len(passed_activity)}")
        else:
            passed_final = passed_activity

        if len(passed_final) == 0:
            print("WARNING: No sequences passed ADMET filter!")
            return self._empty_report(campaign_id, len(sequences), time.time() - start_time)

        # Stage 5: Composite Scoring & Ranking
        print("\n[7/7] Computing composite scores and ranking...")
        results = []

        for (seq, act_pred, feat), admet_pred in zip(passed_final, admet_predictions):
            composite_score = self.scorer.score(act_pred, admet_pred, feat)

            result = ScreeningResult(
                sequence=seq,
                activity_prediction=act_pred,
                admet_prediction=admet_pred,
                composite_score=composite_score,
                rank=0,  # Will be set after sorting
                features=feat
            )

            results.append(result)

        # Sort by composite score
        results.sort(key=lambda x: x.composite_score, reverse=True)

        # Assign ranks
        for rank, result in enumerate(results, 1):
            result.rank = rank

        # Get top K
        top_candidates = results[:self.config.top_k]

        # Compute statistics
        runtime = time.time() - start_time
        statistics = self._compute_statistics(results, runtime)

        print(f"\n{'='*80}")
        print(f"Screening Complete!")
        print(f"  Total screened: {len(sequences)}")
        print(f"  Passed all filters: {len(results)}")
        print(f"  Top candidates: {len(top_candidates)}")
        print(f"  Runtime: {runtime:.2f} seconds")
        print(f"  Throughput: {len(valid_sequences)/runtime:.1f} peptides/second")
        print(f"{'='*80}\n")

        report = ScreeningReport(
            campaign_id=campaign_id,
            total_sequences=len(sequences),
            passed_filters=len(results),
            top_candidates=top_candidates,
            statistics=statistics,
            runtime_seconds=runtime
        )

        return report

    def _compute_features_batch(self, sequences: List[str]) -> List[Dict[str, Any]]:
        """Compute features for batch of sequences"""
        features_list = []

        for seq in sequences:
            phys_desc = PhysicochemicalDescriptors.compute(seq)

            # Add derived features
            phys_desc['unusual_aa_count'] = sum(1 for aa in seq if aa in 'CMGP')

            features_list.append(phys_desc)

        return features_list

    def _compute_statistics(self, results: List[ScreeningResult], runtime: float) -> Dict[str, Any]:
        """Compute screening statistics"""
        if not results:
            return {}

        composite_scores = [r.composite_score for r in results]
        activity_scores = [r.activity_prediction.activity_score for r in results]
        risk_scores = [r.admet_prediction.risk_score for r in results]

        return {
            'runtime_seconds': runtime,
            'throughput_per_second': len(results) / runtime if runtime > 0 else 0,
            'composite_score': {
                'mean': np.mean(composite_scores),
                'std': np.std(composite_scores),
                'min': np.min(composite_scores),
                'max': np.max(composite_scores)
            },
            'activity_score': {
                'mean': np.mean(activity_scores),
                'std': np.std(activity_scores)
            },
            'risk_score': {
                'mean': np.mean(risk_scores),
                'std': np.std(risk_scores)
            }
        }

    def _empty_report(self, campaign_id: str, total_sequences: int, runtime: float) -> ScreeningReport:
        """Create empty report when no sequences pass"""
        return ScreeningReport(
            campaign_id=campaign_id,
            total_sequences=total_sequences,
            passed_filters=0,
            top_candidates=[],
            statistics={'runtime_seconds': runtime},
            runtime_seconds=runtime
        )

    def export_results(self, report: ScreeningReport, output_path: str):
        """Export results to file"""
        output_path = Path(output_path)
        output_path.parent.mkdir(parents=True, exist_ok=True)

        if self.config.output_format == "csv":
            self._export_csv(report, output_path)
        elif self.config.output_format == "json":
            self._export_json(report, output_path)
        else:
            print(f"WARNING: Unknown output format: {self.config.output_format}")

    def _export_csv(self, report: ScreeningReport, output_path: Path):
        """Export to CSV"""
        rows = []

        for result in report.top_candidates:
            row = {
                'rank': result.rank,
                'sequence': result.sequence,
                'composite_score': result.composite_score,
                'activity_score': result.activity_prediction.activity_score,
                'mic_prediction': result.activity_prediction.mic_prediction,
                'risk_score': result.admet_prediction.risk_score,
                'risk_category': result.admet_prediction.risk_category,
            }

            # Add activity spectrum
            for spectrum_key, spectrum_value in result.activity_prediction.spectrum.items():
                row[f'spectrum_{spectrum_key}'] = spectrum_value

            # Add key ADMET properties
            for prop_name in ['cytotoxicity', 'hemolysis', 'absorption', 'half_life']:
                row[f'admet_{prop_name}'] = result.admet_prediction.properties.get(prop_name, 0)

            rows.append(row)

        df = pd.DataFrame(rows)
        df.to_csv(output_path.with_suffix('.csv'), index=False)
        print(f"Results exported to: {output_path.with_suffix('.csv')}")

    def _export_json(self, report: ScreeningReport, output_path: Path):
        """Export to JSON"""
        import json

        data = {
            'campaign_id': report.campaign_id,
            'total_sequences': report.total_sequences,
            'passed_filters': report.passed_filters,
            'runtime_seconds': report.runtime_seconds,
            'statistics': report.statistics,
            'top_candidates': []
        }

        for result in report.top_candidates:
            candidate = {
                'rank': result.rank,
                'sequence': result.sequence,
                'composite_score': result.composite_score,
                'activity': {
                    'score': result.activity_prediction.activity_score,
                    'spectrum': result.activity_prediction.spectrum,
                    'mic_prediction': result.activity_prediction.mic_prediction,
                    'confidence': result.activity_prediction.confidence
                },
                'admet': {
                    'properties': result.admet_prediction.properties,
                    'risk_score': result.admet_prediction.risk_score,
                    'risk_category': result.admet_prediction.risk_category
                }
            }
            data['top_candidates'].append(candidate)

        with open(output_path.with_suffix('.json'), 'w') as f:
            json.dump(data, f, indent=2)

        print(f"Results exported to: {output_path.with_suffix('.json')}")


if __name__ == "__main__":
    # Example usage
    print("VirtuaPharmX High-Throughput Screening Pipeline")
    print("=" * 80)

    # Test sequences (mix of good and bad AMPs)
    test_sequences = [
        "KWKLKLKKFIKKAFKAVKILKL",  # Good AMP
        "GIGKFLHSAKKFGKAFVGEIMNS",  # Good AMP
        "FALALALALALA",  # Hydrophobic, likely toxic
        "RRRRRRRRR",  # Too many charges
        "AVILMFYWP" * 3,  # Long, hydrophobic
        "KLAKLAKKLAKLAK",  # Balanced amphipathic
        "AA",  # Too short
        "DEFGHIKLMNPQRSTVWY" * 4,  # Too long
    ]

    # Additional random sequences for throughput test
    import random
    aa = list('ACDEFGHIKLMNPQRSTVWY')
    for _ in range(50):
        length = random.randint(10, 30)
        seq = ''.join(random.choices(aa, k=length))
        test_sequences.append(seq)

    # Configure pipeline
    config = ScreeningConfig(
        min_length=8,
        max_length=40,
        min_activity_score=0.4,
        max_toxicity_score=0.7,
        enable_admet_filtering=True,
        top_k=10
    )

    # Run screening
    pipeline = ScreeningPipeline(config)
    report = pipeline.screen(test_sequences, campaign_id="test_campaign_001")

    # Display top candidates
    print("\nTop 5 Candidates:")
    print("=" * 80)
    for i, result in enumerate(report.top_candidates[:5], 1):
        print(f"\n#{i} - Rank {result.rank}")
        print(f"Sequence: {result.sequence}")
        print(f"Composite Score: {result.composite_score:.3f}")
        print(f"Activity Score: {result.activity_prediction.activity_score:.3f}")
        print(f"MIC Prediction: {result.activity_prediction.mic_prediction:.2f} μg/mL")
        print(f"Risk Category: {result.admet_prediction.risk_category.upper()}")
        print(f"Activity Spectrum:")
        for key, value in result.activity_prediction.spectrum.items():
            print(f"  {key:15s}: {value:.3f}")

    # Export results
    pipeline.export_results(report, "test_screening_results")
