"""
Celery Configuration for VirtuaPharmX
Background task processing for long-running operations
"""

from celery import Celery
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get Redis URL from environment
REDIS_URL = os.getenv('REDIS_URL', 'redis://localhost:6379/0')

# Create Celery app
celery_app = Celery(
    'virtuapharmx',
    broker=REDIS_URL,
    backend=REDIS_URL
)

# Celery configuration
celery_app.conf.update(
    task_serializer='json',
    accept_content=['json'],
    result_serializer='json',
    timezone='UTC',
    enable_utc=True,
    task_track_started=True,
    task_time_limit=3600,  # 1 hour max
    worker_prefetch_multiplier=1,
    worker_max_tasks_per_child=50,
)

# Auto-discover tasks
celery_app.autodiscover_tasks(['api'])


# ============================================================================
# Background Tasks
# ============================================================================

@celery_app.task(name='api.tasks.run_screening')
def run_screening_task(campaign_id: str, sequences: list, config: dict):
    """
    Background task for running screening campaigns
    """
    try:
        from core.screening.pipeline import ScreeningPipeline, ScreeningConfig

        # Create config
        screening_config = ScreeningConfig(**config)

        # Run screening
        pipeline = ScreeningPipeline(screening_config)
        report = pipeline.screen(sequences, campaign_id=campaign_id)

        return {
            'status': 'success',
            'campaign_id': campaign_id,
            'passed_filters': report.passed_filters,
            'runtime_seconds': report.runtime_seconds
        }

    except Exception as e:
        return {
            'status': 'error',
            'campaign_id': campaign_id,
            'error': str(e)
        }


@celery_app.task(name='api.tasks.run_optimization')
def run_optimization_task(optimization_id: str, config: dict, objectives: list):
    """
    Background task for running AMODO-EO optimization
    """
    try:
        from core.optimization.amodo_eo import (
            AMODOOptimizer,
            OptimizationConfig,
            Objective,
            example_activity_objective,
            example_selectivity_objective
        )

        # Create config
        opt_config = OptimizationConfig(**config)

        # Create objectives
        objective_funcs = {
            'activity': example_activity_objective,
            'selectivity': example_selectivity_objective
        }

        obj_list = [
            Objective(
                name=obj_name,
                function=objective_funcs.get(obj_name, example_activity_objective),
                maximize=True
            )
            for obj_name in objectives
        ]

        # Run optimization
        optimizer = AMODOOptimizer(obj_list, opt_config)
        result = optimizer.optimize()

        return {
            'status': 'success',
            'optimization_id': optimization_id,
            'pareto_size': result.statistics['pareto_size']
        }

    except Exception as e:
        return {
            'status': 'error',
            'optimization_id': optimization_id,
            'error': str(e)
        }


if __name__ == '__main__':
    celery_app.start()
