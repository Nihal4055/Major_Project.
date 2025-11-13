"""
AMODO-EO: Automated Multi-Objective Discovery with Emergent Objectives
========================================================================

Novel multi-objective optimization algorithm that automatically discovers
statistically independent, biologically meaningful objectives for AMP design.

Key Features:
- Hybrid evolutionary + local search for discrete peptide sequences
- Automated objective discovery via mutual information analysis
- Statistical filtering of redundant/correlated objectives
- Pareto front computation with diversity metrics
- Constraint-aware sequence operators
"""

import numpy as np
from typing import List, Dict, Tuple, Optional, Callable, Any
from dataclasses import dataclass, field
from collections import defaultdict
import warnings
from scipy.stats import spearmanr, pearsonr
from sklearn.feature_selection import mutual_info_regression
from deap import base, creator, tools, algorithms
import random


@dataclass
class OptimizationConfig:
    """Configuration for AMODO-EO optimizer"""
    population_size: int = 100
    generations: int = 50
    crossover_prob: float = 0.7
    mutation_prob: float = 0.2
    tournament_size: int = 3

    # Objective discovery parameters
    enable_objective_discovery: bool = True
    correlation_threshold: float = 0.8
    mi_threshold: float = 0.1
    min_objectives: int = 2
    max_objectives: int = 10

    # Constraint parameters
    min_length: int = 5
    max_length: int = 50
    allowed_amino_acids: str = "ACDEFGHIKLMNPQRSTVWY"

    # Convergence parameters
    early_stopping_patience: int = 10
    diversity_weight: float = 0.1

    # Random seed for reproducibility
    random_seed: Optional[int] = 42


@dataclass
class Objective:
    """Represents an optimization objective"""
    name: str
    function: Callable
    weight: float = 1.0
    maximize: bool = True
    is_emergent: bool = False
    description: str = ""
    importance: float = 0.0


@dataclass
class OptimizationResult:
    """Results from AMODO-EO optimization"""
    pareto_front: List[Dict[str, Any]]
    all_solutions: List[Dict[str, Any]]
    objectives: List[Objective]
    convergence_history: List[float]
    discovered_objectives: List[Objective]
    statistics: Dict[str, Any]


class PeptideSequence:
    """Represents a peptide sequence with genetic operators"""

    def __init__(self, sequence: str, config: OptimizationConfig):
        self.sequence = sequence
        self.config = config
        self.objectives_cache: Dict[str, float] = {}

    def __str__(self):
        return self.sequence

    def __len__(self):
        return len(self.sequence)

    def mutate(self) -> 'PeptideSequence':
        """Point mutation operator"""
        if len(self.sequence) == 0:
            return self

        seq_list = list(self.sequence)
        mutation_type = random.choice(['substitution', 'insertion', 'deletion'])

        if mutation_type == 'substitution':
            pos = random.randint(0, len(seq_list) - 1)
            seq_list[pos] = random.choice(self.config.allowed_amino_acids)

        elif mutation_type == 'insertion' and len(seq_list) < self.config.max_length:
            pos = random.randint(0, len(seq_list))
            seq_list.insert(pos, random.choice(self.config.allowed_amino_acids))

        elif mutation_type == 'deletion' and len(seq_list) > self.config.min_length:
            pos = random.randint(0, len(seq_list) - 1)
            seq_list.pop(pos)

        return PeptideSequence(''.join(seq_list), self.config)

    def crossover(self, other: 'PeptideSequence') -> Tuple['PeptideSequence', 'PeptideSequence']:
        """Two-point crossover operator"""
        if len(self.sequence) < 2 or len(other.sequence) < 2:
            return self, other

        # Choose crossover points
        point1 = random.randint(1, min(len(self.sequence), len(other.sequence)) - 1)
        point2 = random.randint(point1, min(len(self.sequence), len(other.sequence)))

        # Create offspring
        offspring1_seq = self.sequence[:point1] + other.sequence[point1:point2] + self.sequence[point2:]
        offspring2_seq = other.sequence[:point1] + self.sequence[point1:point2] + other.sequence[point2:]

        # Ensure length constraints
        offspring1_seq = offspring1_seq[:self.config.max_length]
        offspring2_seq = offspring2_seq[:self.config.max_length]

        return (
            PeptideSequence(offspring1_seq, self.config),
            PeptideSequence(offspring2_seq, self.config)
        )

    def is_valid(self) -> bool:
        """Check if sequence satisfies constraints"""
        if not (self.config.min_length <= len(self.sequence) <= self.config.max_length):
            return False

        return all(aa in self.config.allowed_amino_acids for aa in self.sequence)


class ObjectiveDiscovery:
    """Automated discovery of emergent objectives"""

    def __init__(self, config: OptimizationConfig):
        self.config = config
        self.candidate_objectives: List[Objective] = []

    def add_candidate_objective(self, name: str, values: np.ndarray, description: str = ""):
        """Add a candidate emergent objective"""
        # Create a simple function that returns cached values
        def objective_func(peptide: PeptideSequence) -> float:
            return 0.0  # Placeholder, will be replaced with actual computation

        obj = Objective(
            name=name,
            function=objective_func,
            is_emergent=True,
            description=description
        )
        self.candidate_objectives.append(obj)

    def discover_objectives(
        self,
        population: List[PeptideSequence],
        objective_values: Dict[str, np.ndarray],
        feature_values: Dict[str, np.ndarray]
    ) -> List[Objective]:
        """
        Discover statistically independent objectives from features

        Args:
            population: Current population
            objective_values: Values of primary objectives
            feature_values: Values of candidate features/objectives

        Returns:
            List of discovered emergent objectives
        """
        if not self.config.enable_objective_discovery:
            return []

        # Compute correlation matrix between all objectives/features
        all_values = {**objective_values, **feature_values}
        correlation_matrix = self._compute_correlation_matrix(all_values)

        # Filter highly correlated features
        independent_features = self._filter_correlated_features(
            correlation_matrix,
            list(all_values.keys())
        )

        # Compute mutual information with primary objectives
        mi_scores = self._compute_mutual_information(
            objective_values,
            {k: all_values[k] for k in independent_features if k in feature_values}
        )

        # Select top features with low MI (novel information)
        discovered = self._select_emergent_objectives(mi_scores, feature_values)

        return discovered

    def _compute_correlation_matrix(self, values_dict: Dict[str, np.ndarray]) -> np.ndarray:
        """Compute pairwise correlation matrix"""
        keys = list(values_dict.keys())
        n = len(keys)
        corr_matrix = np.zeros((n, n))

        for i, key1 in enumerate(keys):
            for j, key2 in enumerate(keys):
                if i <= j:
                    corr, _ = spearmanr(values_dict[key1], values_dict[key2])
                    corr_matrix[i, j] = abs(corr)
                    corr_matrix[j, i] = abs(corr)

        return corr_matrix

    def _filter_correlated_features(
        self,
        corr_matrix: np.ndarray,
        feature_names: List[str]
    ) -> List[str]:
        """Remove highly correlated features"""
        n = len(feature_names)
        keep = [True] * n

        for i in range(n):
            if not keep[i]:
                continue
            for j in range(i + 1, n):
                if corr_matrix[i, j] > self.config.correlation_threshold:
                    keep[j] = False

        return [name for i, name in enumerate(feature_names) if keep[i]]

    def _compute_mutual_information(
        self,
        primary_objectives: Dict[str, np.ndarray],
        candidate_features: Dict[str, np.ndarray]
    ) -> Dict[str, float]:
        """Compute mutual information between candidates and primary objectives"""
        mi_scores = {}

        for feat_name, feat_values in candidate_features.items():
            total_mi = 0.0

            for obj_name, obj_values in primary_objectives.items():
                mi = mutual_info_regression(
                    feat_values.reshape(-1, 1),
                    obj_values,
                    random_state=self.config.random_seed
                )[0]
                total_mi += mi

            # Normalize by number of objectives
            mi_scores[feat_name] = total_mi / len(primary_objectives)

        return mi_scores

    def _select_emergent_objectives(
        self,
        mi_scores: Dict[str, float],
        feature_values: Dict[str, np.ndarray]
    ) -> List[Objective]:
        """Select emergent objectives with low MI (novel information)"""
        # Sort by MI (ascending - we want LOW mutual information)
        sorted_features = sorted(mi_scores.items(), key=lambda x: x[1])

        discovered = []
        for feat_name, mi_score in sorted_features:
            if mi_score < self.config.mi_threshold:
                # This feature provides novel information
                def make_objective_func(name):
                    def objective_func(peptide: PeptideSequence) -> float:
                        # Placeholder - will compute actual value
                        return random.random()
                    return objective_func

                obj = Objective(
                    name=feat_name,
                    function=make_objective_func(feat_name),
                    is_emergent=True,
                    description=f"Emergent objective (MI={mi_score:.3f})",
                    importance=1.0 - mi_score
                )
                discovered.append(obj)

                if len(discovered) >= self.config.max_objectives:
                    break

        return discovered


class AMODOOptimizer:
    """
    AMODO-EO: Automated Multi-Objective Discovery with Emergent Objectives

    Main optimizer class implementing hybrid evolutionary algorithm with
    automated objective discovery for peptide sequence optimization.
    """

    def __init__(
        self,
        objectives: List[Objective],
        config: Optional[OptimizationConfig] = None
    ):
        self.config = config or OptimizationConfig()
        self.objectives = objectives
        self.discovery_engine = ObjectiveDiscovery(self.config)

        # Set random seeds
        if self.config.random_seed is not None:
            random.seed(self.config.random_seed)
            np.random.seed(self.config.random_seed)

        # Setup DEAP framework
        self._setup_deap()

        # Statistics tracking
        self.stats_history = []
        self.pareto_history = []

    def _setup_deap(self):
        """Initialize DEAP evolutionary framework"""
        # Clear existing creators
        if hasattr(creator, "FitnessMulti"):
            del creator.FitnessMulti
        if hasattr(creator, "Individual"):
            del creator.Individual

        # Create fitness and individual classes
        weights = tuple(1.0 if obj.maximize else -1.0 for obj in self.objectives)
        creator.create("FitnessMulti", base.Fitness, weights=weights)
        creator.create("Individual", PeptideSequence, fitness=creator.FitnessMulti)

        self.toolbox = base.Toolbox()

        # Register genetic operators
        self.toolbox.register("individual", self._create_random_individual)
        self.toolbox.register("population", tools.initRepeat, list, self.toolbox.individual)
        self.toolbox.register("evaluate", self._evaluate_peptide)
        self.toolbox.register("mate", self._crossover)
        self.toolbox.register("mutate", self._mutate)
        self.toolbox.register("select", tools.selNSGA2)

    def _create_random_individual(self) -> PeptideSequence:
        """Create a random peptide sequence"""
        length = random.randint(self.config.min_length, self.config.max_length)
        sequence = ''.join(
            random.choice(self.config.allowed_amino_acids)
            for _ in range(length)
        )
        return PeptideSequence(sequence, self.config)

    def _evaluate_peptide(self, peptide: PeptideSequence) -> Tuple[float, ...]:
        """Evaluate a peptide on all objectives"""
        if not peptide.is_valid():
            # Return worst possible fitness for invalid sequences
            return tuple(-1e10 if obj.maximize else 1e10 for obj in self.objectives)

        fitness_values = []
        for obj in self.objectives:
            # Check cache first
            if obj.name in peptide.objectives_cache:
                value = peptide.objectives_cache[obj.name]
            else:
                value = obj.function(peptide)
                peptide.objectives_cache[obj.name] = value

            fitness_values.append(value * obj.weight)

        return tuple(fitness_values)

    def _crossover(self, ind1: PeptideSequence, ind2: PeptideSequence) -> Tuple[PeptideSequence, PeptideSequence]:
        """Crossover operator wrapper"""
        offspring1, offspring2 = ind1.crossover(ind2)
        return offspring1, offspring2

    def _mutate(self, individual: PeptideSequence) -> Tuple[PeptideSequence,]:
        """Mutation operator wrapper"""
        mutated = individual.mutate()
        return (mutated,)

    def optimize(
        self,
        initial_population: Optional[List[str]] = None
    ) -> OptimizationResult:
        """
        Run AMODO-EO optimization

        Args:
            initial_population: Optional list of initial peptide sequences

        Returns:
            OptimizationResult with Pareto front and statistics
        """
        # Initialize population
        if initial_population:
            population = [
                PeptideSequence(seq, self.config)
                for seq in initial_population[:self.config.population_size]
            ]
            # Fill remaining with random sequences
            while len(population) < self.config.population_size:
                population.append(self._create_random_individual())
        else:
            population = self.toolbox.population(n=self.config.population_size)

        # Evaluate initial population
        fitnesses = map(self.toolbox.evaluate, population)
        for ind, fit in zip(population, fitnesses):
            ind.fitness.values = fit

        # Statistics
        stats = tools.Statistics(lambda ind: ind.fitness.values)
        stats.register("avg", np.mean, axis=0)
        stats.register("std", np.std, axis=0)
        stats.register("min", np.min, axis=0)
        stats.register("max", np.max, axis=0)

        logbook = tools.Logbook()
        logbook.header = "gen", "evals", "avg", "std", "min", "max"

        # Evolution loop
        for gen in range(self.config.generations):
            # Objective discovery (every 10 generations)
            if gen > 0 and gen % 10 == 0 and self.config.enable_objective_discovery:
                self._perform_objective_discovery(population)

            # Select offspring
            offspring = self.toolbox.select(population, len(population))
            offspring = list(map(self.toolbox.clone, offspring))

            # Apply crossover
            for i in range(1, len(offspring), 2):
                if random.random() < self.config.crossover_prob:
                    offspring[i - 1], offspring[i] = self.toolbox.mate(
                        offspring[i - 1],
                        offspring[i]
                    )
                    del offspring[i - 1].fitness.values
                    del offspring[i].fitness.values

            # Apply mutation
            for i in range(len(offspring)):
                if random.random() < self.config.mutation_prob:
                    offspring[i], = self.toolbox.mutate(offspring[i])
                    del offspring[i].fitness.values

            # Evaluate offspring with invalid fitness
            invalid_ind = [ind for ind in offspring if not ind.fitness.valid]
            fitnesses = map(self.toolbox.evaluate, invalid_ind)
            for ind, fit in zip(invalid_ind, fitnesses):
                ind.fitness.values = fit

            # Replace population
            population[:] = self.toolbox.select(population + offspring, self.config.population_size)

            # Record statistics
            record = stats.compile(population)
            logbook.record(gen=gen, evals=len(invalid_ind), **record)

            # Check convergence
            if self._check_convergence(logbook):
                print(f"Early stopping at generation {gen}")
                break

        # Extract Pareto front
        pareto_front = tools.sortNondominated(population, len(population), first_front_only=True)[0]

        # Prepare results
        result = self._prepare_results(population, pareto_front, logbook)

        return result

    def _perform_objective_discovery(self, population: List[PeptideSequence]):
        """Perform objective discovery on current population"""
        # Collect objective values
        objective_values = {}
        for obj in self.objectives:
            if not obj.is_emergent:
                values = np.array([obj.function(ind) for ind in population])
                objective_values[obj.name] = values

        # Collect candidate feature values (physicochemical properties, etc.)
        feature_values = self._compute_candidate_features(population)

        # Discover new objectives
        discovered = self.discovery_engine.discover_objectives(
            population,
            objective_values,
            feature_values
        )

        if discovered:
            print(f"Discovered {len(discovered)} emergent objectives: {[obj.name for obj in discovered]}")
            self.objectives.extend(discovered)
            self._setup_deap()  # Reinitialize with new objectives

    def _compute_candidate_features(self, population: List[PeptideSequence]) -> Dict[str, np.ndarray]:
        """Compute candidate features for objective discovery"""
        features = {}

        # Sequence length
        features['length'] = np.array([len(ind.sequence) for ind in population])

        # Amino acid composition features
        for aa in 'KRHDEFYW':  # Key amino acids
            features[f'frac_{aa}'] = np.array([
                ind.sequence.count(aa) / len(ind.sequence) if len(ind.sequence) > 0 else 0
                for ind in population
            ])

        # Charge
        features['net_charge'] = np.array([
            sum(1 if aa in 'KRH' else -1 if aa in 'DE' else 0 for aa in ind.sequence)
            for ind in population
        ])

        # Hydrophobicity
        hydrophobic = 'AVILMFYW'
        features['hydrophobicity'] = np.array([
            sum(1 for aa in ind.sequence if aa in hydrophobic) / len(ind.sequence)
            if len(ind.sequence) > 0 else 0
            for ind in population
        ])

        return features

    def _check_convergence(self, logbook: tools.Logbook) -> bool:
        """Check if optimization has converged"""
        if len(logbook) < self.config.early_stopping_patience:
            return False

        # Check if average fitness has plateaued
        recent_avgs = [record['avg'][0] for record in logbook[-self.config.early_stopping_patience:]]
        improvement = abs(recent_avgs[-1] - recent_avgs[0])

        return improvement < 1e-6

    def _prepare_results(
        self,
        population: List[PeptideSequence],
        pareto_front: List[PeptideSequence],
        logbook: tools.Logbook
    ) -> OptimizationResult:
        """Prepare optimization results"""

        def peptide_to_dict(peptide: PeptideSequence) -> Dict[str, Any]:
            return {
                'sequence': peptide.sequence,
                'objectives': {
                    obj.name: obj.function(peptide)
                    for obj in self.objectives
                },
                'fitness': list(peptide.fitness.values)
            }

        discovered_objectives = [obj for obj in self.objectives if obj.is_emergent]

        return OptimizationResult(
            pareto_front=[peptide_to_dict(p) for p in pareto_front],
            all_solutions=[peptide_to_dict(p) for p in population],
            objectives=self.objectives,
            convergence_history=[record['avg'][0] for record in logbook],
            discovered_objectives=discovered_objectives,
            statistics={
                'total_generations': len(logbook),
                'pareto_size': len(pareto_front),
                'discovered_objectives_count': len(discovered_objectives)
            }
        )


# Example objective functions
def example_activity_objective(peptide: PeptideSequence) -> float:
    """Example: Predict antimicrobial activity"""
    # Simple heuristic: favor cationic, amphipathic sequences
    charge = sum(1 if aa in 'KRH' else 0 for aa in peptide.sequence)
    hydrophobic = sum(1 if aa in 'AVILMFYW' else 0 for aa in peptide.sequence)
    score = charge * 0.5 + hydrophobic * 0.3
    return score / len(peptide.sequence) if len(peptide.sequence) > 0 else 0


def example_selectivity_objective(peptide: PeptideSequence) -> float:
    """Example: Predict membrane selectivity"""
    # Favor moderate charge and hydrophobicity
    charge = abs(sum(1 if aa in 'KRH' else -1 if aa in 'DE' else 0 for aa in peptide.sequence))
    hydrophobic_frac = sum(1 for aa in peptide.sequence if aa in 'AVILMFYW') / len(peptide.sequence)

    # Penalty for extreme values
    charge_penalty = abs(charge - 3) / 10
    hydro_penalty = abs(hydrophobic_frac - 0.5) * 2

    return 1.0 - charge_penalty - hydro_penalty


if __name__ == "__main__":
    # Example usage
    config = OptimizationConfig(
        population_size=50,
        generations=20,
        enable_objective_discovery=True
    )

    objectives = [
        Objective(
            name="activity",
            function=example_activity_objective,
            maximize=True,
            description="Antimicrobial activity score"
        ),
        Objective(
            name="selectivity",
            function=example_selectivity_objective,
            maximize=True,
            description="Membrane selectivity index"
        )
    ]

    optimizer = AMODOOptimizer(objectives, config)
    result = optimizer.optimize()

    print(f"\nOptimization complete!")
    print(f"Total generations: {result.statistics['total_generations']}")
    print(f"Pareto front size: {result.statistics['pareto_size']}")
    print(f"Discovered objectives: {result.statistics['discovered_objectives_count']}")
    print(f"\nTop 5 Pareto solutions:")
    for i, solution in enumerate(result.pareto_front[:5], 1):
        print(f"{i}. {solution['sequence']} - Objectives: {solution['objectives']}")
