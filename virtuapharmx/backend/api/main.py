"""
VirtuaPharmX FastAPI Backend
=============================

RESTful API for antimicrobial peptide discovery platform.

Endpoints:
- /screening: High-throughput screening campaigns
- /optimization: AMODO-EO optimization runs
- /admet: ADMET prediction
- /analysis: Result analysis and visualization data
"""

from fastapi import FastAPI, HTTPException, BackgroundTasks, File, UploadFile, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel, Field, validator
from typing import List, Dict, Optional, Any
from enum import Enum
import uuid
from datetime import datetime
import asyncio
from pathlib import Path
import sys

# Add parent directory to path for imports
sys.path.append('..')

# Internal imports (will work after proper setup)
try:
    from core.screening.pipeline import (
        ScreeningPipeline,
        ScreeningConfig,
        ScreeningReport
    )
    from core.optimization.amodo_eo import (
        AMODOOptimizer,
        OptimizationConfig,
        Objective,
        example_activity_objective,
        example_selectivity_objective
    )
    from core.admet.predictor import (
        ADMETEnsemble,
        ADMETConfig,
        ADMETFilter
    )
except ImportError:
    print("WARNING: Core modules not yet available. Using mock implementations.")
    ScreeningPipeline = None
    AMODOOptimizer = None
    ADMETEnsemble = None


# FastAPI app initialization
app = FastAPI(
    title="VirtuaPharmX API",
    description="Next-generation computational drug discovery platform for antimicrobial peptides",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS middleware for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================================
# Pydantic Models (Request/Response schemas)
# ============================================================================

class CampaignStatus(str, Enum):
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"


class ScreeningRequest(BaseModel):
    sequences: List[str] = Field(..., min_items=1, max_items=10000)
    campaign_name: Optional[str] = None
    min_activity_score: float = Field(0.5, ge=0.0, le=1.0)
    max_toxicity_score: float = Field(0.5, ge=0.0, le=1.0)
    enable_admet_filtering: bool = True
    top_k: int = Field(100, ge=1, le=1000)

    @validator('sequences')
    def validate_sequences(cls, v):
        if not v:
            raise ValueError("At least one sequence required")
        return [seq.strip().upper() for seq in v]


class ScreeningResponse(BaseModel):
    campaign_id: str
    status: CampaignStatus
    message: str
    total_sequences: int


class CandidateResult(BaseModel):
    rank: int
    sequence: str
    composite_score: float
    activity_score: float
    mic_prediction: float
    risk_score: float
    risk_category: str
    activity_spectrum: Dict[str, float]
    admet_properties: Dict[str, float]


class ScreeningResultsResponse(BaseModel):
    campaign_id: str
    status: CampaignStatus
    total_sequences: int
    passed_filters: int
    runtime_seconds: float
    top_candidates: List[CandidateResult]
    statistics: Dict[str, Any]


class OptimizationRequest(BaseModel):
    objectives: List[str] = Field(default=["activity", "selectivity"])
    population_size: int = Field(100, ge=10, le=500)
    generations: int = Field(50, ge=10, le=200)
    initial_sequences: Optional[List[str]] = None
    enable_objective_discovery: bool = True
    min_length: int = Field(8, ge=5, le=20)
    max_length: int = Field(40, ge=20, le=50)


class OptimizationResponse(BaseModel):
    optimization_id: str
    status: CampaignStatus
    message: str


class OptimizationResultsResponse(BaseModel):
    optimization_id: str
    status: CampaignStatus
    pareto_front: List[Dict[str, Any]]
    discovered_objectives: List[str]
    statistics: Dict[str, Any]
    convergence_history: List[float]


class ADMETRequest(BaseModel):
    sequences: List[str] = Field(..., min_items=1, max_items=1000)


class ADMETResponse(BaseModel):
    predictions: List[Dict[str, Any]]


class HealthResponse(BaseModel):
    status: str
    version: str
    timestamp: str


# ============================================================================
# In-memory storage (replace with database in production)
# ============================================================================

screening_campaigns: Dict[str, Dict[str, Any]] = {}
optimization_runs: Dict[str, Dict[str, Any]] = {}


# ============================================================================
# Helper Functions
# ============================================================================

def create_campaign_id() -> str:
    """Generate unique campaign ID"""
    return f"camp_{uuid.uuid4().hex[:12]}"


def create_optimization_id() -> str:
    """Generate unique optimization ID"""
    return f"opt_{uuid.uuid4().hex[:12]}"


async def run_screening_background(
    campaign_id: str,
    sequences: List[str],
    config: ScreeningConfig
):
    """Run screening in background"""
    try:
        screening_campaigns[campaign_id]["status"] = CampaignStatus.RUNNING

        # Initialize pipeline
        pipeline = ScreeningPipeline(config) if ScreeningPipeline else None

        if pipeline is None:
            # Mock response for testing
            await asyncio.sleep(2)
            screening_campaigns[campaign_id].update({
                "status": CampaignStatus.COMPLETED,
                "passed_filters": 5,
                "runtime_seconds": 2.0,
                "top_candidates": [
                    {
                        "rank": 1,
                        "sequence": sequences[0] if sequences else "KWKLKLKKFIKKAFKAVKILKL",
                        "composite_score": 0.85,
                        "activity_score": 0.9,
                        "mic_prediction": 4.5,
                        "risk_score": 0.2,
                        "risk_category": "low",
                        "activity_spectrum": {
                            "gram_positive": 0.9,
                            "gram_negative": 0.7,
                            "fungal": 0.5
                        },
                        "admet_properties": {
                            "cytotoxicity": 0.15,
                            "hemolysis": 5.2,
                            "absorption": 45.0,
                            "half_life": 3.5
                        }
                    }
                ],
                "statistics": {
                    "runtime_seconds": 2.0,
                    "throughput_per_second": len(sequences) / 2.0
                }
            })
        else:
            # Run actual screening
            report = pipeline.screen(sequences, campaign_id=campaign_id)

            # Convert results to API format
            top_candidates = [
                {
                    "rank": result.rank,
                    "sequence": result.sequence,
                    "composite_score": result.composite_score,
                    "activity_score": result.activity_prediction.activity_score,
                    "mic_prediction": result.activity_prediction.mic_prediction,
                    "risk_score": result.admet_prediction.risk_score,
                    "risk_category": result.admet_prediction.risk_category,
                    "activity_spectrum": result.activity_prediction.spectrum,
                    "admet_properties": result.admet_prediction.properties
                }
                for result in report.top_candidates
            ]

            screening_campaigns[campaign_id].update({
                "status": CampaignStatus.COMPLETED,
                "passed_filters": report.passed_filters,
                "runtime_seconds": report.runtime_seconds,
                "top_candidates": top_candidates,
                "statistics": report.statistics
            })

    except Exception as e:
        screening_campaigns[campaign_id].update({
            "status": CampaignStatus.FAILED,
            "error": str(e)
        })


async def run_optimization_background(
    optimization_id: str,
    config: OptimizationConfig,
    objectives: List[Objective],
    initial_sequences: Optional[List[str]]
):
    """Run optimization in background"""
    try:
        optimization_runs[optimization_id]["status"] = CampaignStatus.RUNNING

        if AMODOOptimizer is None:
            # Mock response
            await asyncio.sleep(3)
            optimization_runs[optimization_id].update({
                "status": CampaignStatus.COMPLETED,
                "pareto_front": [
                    {
                        "sequence": "KWKLKLKKFIKKAFKAVKILKL",
                        "objectives": {"activity": 0.85, "selectivity": 0.78},
                        "fitness": [0.85, 0.78]
                    }
                ],
                "discovered_objectives": ["hydrophobic_moment", "charge_density"],
                "convergence_history": [0.5, 0.65, 0.75, 0.8, 0.83, 0.85],
                "statistics": {
                    "total_generations": 30,
                    "pareto_size": 15,
                    "discovered_objectives_count": 2
                }
            })
        else:
            # Run actual optimization
            optimizer = AMODOOptimizer(objectives, config)
            result = optimizer.optimize(initial_population=initial_sequences)

            optimization_runs[optimization_id].update({
                "status": CampaignStatus.COMPLETED,
                "pareto_front": result.pareto_front,
                "discovered_objectives": [obj.name for obj in result.discovered_objectives],
                "convergence_history": result.convergence_history,
                "statistics": result.statistics
            })

    except Exception as e:
        optimization_runs[optimization_id].update({
            "status": CampaignStatus.FAILED,
            "error": str(e)
        })


# ============================================================================
# API Endpoints
# ============================================================================

@app.get("/", response_model=HealthResponse)
async def root():
    """Health check endpoint"""
    return HealthResponse(
        status="online",
        version="1.0.0",
        timestamp=datetime.utcnow().isoformat()
    )


@app.get("/api/health", response_model=HealthResponse)
async def health_check():
    """Detailed health check"""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        timestamp=datetime.utcnow().isoformat()
    )


# ============================================================================
# Screening Endpoints
# ============================================================================

@app.post("/api/v1/screening/start", response_model=ScreeningResponse)
async def start_screening(
    request: ScreeningRequest,
    background_tasks: BackgroundTasks
):
    """
    Start a new screening campaign

    Screens peptide sequences through the full pipeline:
    1. Validation
    2. Activity prediction
    3. ADMET filtering
    4. Composite scoring
    5. Ranking
    """
    campaign_id = create_campaign_id()

    # Create screening config
    config = ScreeningConfig(
        min_activity_score=request.min_activity_score,
        max_toxicity_score=request.max_toxicity_score,
        enable_admet_filtering=request.enable_admet_filtering,
        top_k=request.top_k
    )

    # Initialize campaign
    screening_campaigns[campaign_id] = {
        "campaign_id": campaign_id,
        "campaign_name": request.campaign_name or f"Campaign {campaign_id}",
        "status": CampaignStatus.PENDING,
        "total_sequences": len(request.sequences),
        "created_at": datetime.utcnow().isoformat(),
        "config": config.__dict__
    }

    # Start background task
    background_tasks.add_task(
        run_screening_background,
        campaign_id,
        request.sequences,
        config
    )

    return ScreeningResponse(
        campaign_id=campaign_id,
        status=CampaignStatus.PENDING,
        message="Screening campaign started",
        total_sequences=len(request.sequences)
    )


@app.get("/api/v1/screening/{campaign_id}", response_model=ScreeningResultsResponse)
async def get_screening_results(campaign_id: str):
    """Get results of a screening campaign"""
    if campaign_id not in screening_campaigns:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign = screening_campaigns[campaign_id]

    if campaign["status"] == CampaignStatus.FAILED:
        raise HTTPException(status_code=500, detail=campaign.get("error", "Unknown error"))

    # Convert to response format
    top_candidates = []
    if "top_candidates" in campaign:
        top_candidates = [
            CandidateResult(**candidate)
            for candidate in campaign["top_candidates"]
        ]

    return ScreeningResultsResponse(
        campaign_id=campaign_id,
        status=campaign["status"],
        total_sequences=campaign["total_sequences"],
        passed_filters=campaign.get("passed_filters", 0),
        runtime_seconds=campaign.get("runtime_seconds", 0.0),
        top_candidates=top_candidates,
        statistics=campaign.get("statistics", {})
    )


@app.get("/api/v1/screening/campaigns")
async def list_campaigns(
    limit: int = Query(10, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """List all screening campaigns"""
    campaigns = list(screening_campaigns.values())

    # Sort by creation time (most recent first)
    campaigns.sort(key=lambda x: x.get("created_at", ""), reverse=True)

    # Paginate
    paginated = campaigns[offset:offset + limit]

    return {
        "total": len(campaigns),
        "limit": limit,
        "offset": offset,
        "campaigns": paginated
    }


# ============================================================================
# Optimization Endpoints
# ============================================================================

@app.post("/api/v1/optimization/start", response_model=OptimizationResponse)
async def start_optimization(
    request: OptimizationRequest,
    background_tasks: BackgroundTasks
):
    """
    Start AMODO-EO multi-objective optimization

    Discovers optimal peptide sequences using evolutionary algorithms
    with automated objective discovery.
    """
    optimization_id = create_optimization_id()

    # Create optimization config
    config = OptimizationConfig(
        population_size=request.population_size,
        generations=request.generations,
        enable_objective_discovery=request.enable_objective_discovery,
        min_length=request.min_length,
        max_length=request.max_length
    )

    # Create objectives
    objective_map = {
        "activity": Objective(
            name="activity",
            function=example_activity_objective if AMODOOptimizer else lambda x: 0.5,
            maximize=True,
            description="Antimicrobial activity"
        ),
        "selectivity": Objective(
            name="selectivity",
            function=example_selectivity_objective if AMODOOptimizer else lambda x: 0.5,
            maximize=True,
            description="Membrane selectivity"
        )
    }

    objectives = [objective_map[obj_name] for obj_name in request.objectives if obj_name in objective_map]

    # Initialize optimization run
    optimization_runs[optimization_id] = {
        "optimization_id": optimization_id,
        "status": CampaignStatus.PENDING,
        "created_at": datetime.utcnow().isoformat(),
        "config": config.__dict__,
        "objectives": request.objectives
    }

    # Start background task
    background_tasks.add_task(
        run_optimization_background,
        optimization_id,
        config,
        objectives,
        request.initial_sequences
    )

    return OptimizationResponse(
        optimization_id=optimization_id,
        status=CampaignStatus.PENDING,
        message="Optimization started"
    )


@app.get("/api/v1/optimization/{optimization_id}", response_model=OptimizationResultsResponse)
async def get_optimization_results(optimization_id: str):
    """Get results of an optimization run"""
    if optimization_id not in optimization_runs:
        raise HTTPException(status_code=404, detail="Optimization not found")

    run = optimization_runs[optimization_id]

    if run["status"] == CampaignStatus.FAILED:
        raise HTTPException(status_code=500, detail=run.get("error", "Unknown error"))

    return OptimizationResultsResponse(
        optimization_id=optimization_id,
        status=run["status"],
        pareto_front=run.get("pareto_front", []),
        discovered_objectives=run.get("discovered_objectives", []),
        statistics=run.get("statistics", {}),
        convergence_history=run.get("convergence_history", [])
    )


# ============================================================================
# ADMET Endpoints
# ============================================================================

@app.post("/api/v1/admet/predict", response_model=ADMETResponse)
async def predict_admet(request: ADMETRequest):
    """
    Predict ADMET properties for peptide sequences

    Returns pharmacokinetic and toxicity predictions with uncertainty quantification.
    """
    if ADMETEnsemble is None:
        # Mock response
        predictions = [
            {
                "sequence": seq,
                "properties": {
                    "absorption": 45.0,
                    "vd": 0.5,
                    "clearance": 25.0,
                    "half_life": 3.5,
                    "cytotoxicity": 0.2,
                    "hemolysis": 8.0,
                    "immunogenicity": 0.1
                },
                "uncertainties": {
                    "absorption": 5.0,
                    "clearance": 3.0,
                    "half_life": 0.5
                },
                "risk_score": 0.3,
                "risk_category": "low"
            }
            for seq in request.sequences
        ]
    else:
        # Actual prediction
        config = ADMETConfig()
        predictor = ADMETEnsemble(config)
        predictions_obj = predictor.predict(request.sequences)

        predictions = [
            {
                "sequence": pred.sequence,
                "properties": pred.properties,
                "uncertainties": pred.uncertainties,
                "risk_score": pred.risk_score,
                "risk_category": pred.risk_category
            }
            for pred in predictions_obj
        ]

    return ADMETResponse(predictions=predictions)


# ============================================================================
# Analysis & Visualization Endpoints
# ============================================================================

@app.get("/api/v1/analysis/pareto-front")
async def get_pareto_front_data(
    optimization_id: str,
    x_axis: str = "activity",
    y_axis: str = "selectivity"
):
    """Get Pareto front data for visualization"""
    if optimization_id not in optimization_runs:
        raise HTTPException(status_code=404, detail="Optimization not found")

    run = optimization_runs[optimization_id]

    if run["status"] != CampaignStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Optimization not completed")

    pareto_front = run.get("pareto_front", [])

    # Extract axis data
    data_points = []
    for solution in pareto_front:
        objectives = solution.get("objectives", {})
        data_points.append({
            "sequence": solution["sequence"],
            "x": objectives.get(x_axis, 0),
            "y": objectives.get(y_axis, 0),
            "objectives": objectives
        })

    return {
        "optimization_id": optimization_id,
        "x_axis": x_axis,
        "y_axis": y_axis,
        "data_points": data_points
    }


@app.get("/api/v1/analysis/property-distribution")
async def get_property_distribution(
    campaign_id: str,
    property_name: str
):
    """Get distribution of a property for visualization"""
    if campaign_id not in screening_campaigns:
        raise HTTPException(status_code=404, detail="Campaign not found")

    campaign = screening_campaigns[campaign_id]

    if campaign["status"] != CampaignStatus.COMPLETED:
        raise HTTPException(status_code=400, detail="Campaign not completed")

    candidates = campaign.get("top_candidates", [])

    # Extract property values
    values = []
    for candidate in candidates:
        if property_name == "composite_score":
            values.append(candidate["composite_score"])
        elif property_name == "activity_score":
            values.append(candidate["activity_score"])
        elif property_name == "risk_score":
            values.append(candidate["risk_score"])
        elif property_name in candidate.get("admet_properties", {}):
            values.append(candidate["admet_properties"][property_name])

    if not values:
        raise HTTPException(status_code=400, detail=f"Property '{property_name}' not found")

    # Compute histogram
    import numpy as np
    hist, bins = np.histogram(values, bins=20)

    return {
        "property_name": property_name,
        "histogram": {
            "counts": hist.tolist(),
            "bins": bins.tolist()
        },
        "statistics": {
            "mean": float(np.mean(values)),
            "std": float(np.std(values)),
            "min": float(np.min(values)),
            "max": float(np.max(values)),
            "median": float(np.median(values))
        }
    }


# ============================================================================
# Run the application
# ============================================================================

if __name__ == "__main__":
    import uvicorn

    print("=" * 80)
    print("VirtuaPharmX API Server")
    print("=" * 80)
    print(f"Starting server at http://localhost:8000")
    print(f"API documentation: http://localhost:8000/api/docs")
    print(f"Interactive API docs: http://localhost:8000/api/redoc")
    print("=" * 80)

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
