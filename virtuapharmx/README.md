# VirtuaPharmX 🧬⚡

**Next-Generation Computational Drug Discovery Platform for Antimicrobial Peptide Design**

VirtuaPharmX is an end-to-end integrative computational platform combining the novel AMODO-EO (Automated Multi-Objective Discovery with Emergent Objectives) algorithm with peptide-specific ADMET prediction and a cutting-edge sci-fi visualization interface.

## Features

### Core Capabilities
- **AMODO-EO Optimization Engine**: Multi-objective evolutionary algorithm with automated objective discovery
- **Peptide-Specific ADMET Prediction**: Ensemble ML models for pharmacokinetics and toxicity
- **High-Throughput Screening**: 1,000+ peptides/hour processing pipeline
- **3D Molecular Visualization**: Real-time interactive structure exploration
- **Pareto Front Analysis**: Multi-dimensional optimization visualization

### Sci-Fi UI/UX
- Cyberpunk bioluminescent design system
- Real-time 3D molecular rendering
- Interactive Pareto front hologram
- Glassmorphism modals with neon effects
- Particle systems and quantum entanglement visuals

## Architecture

```
virtuapharmx/
├── backend/          # Python ML/optimization engine
│   ├── api/         # FastAPI REST endpoints
│   ├── core/        # Core algorithms
│   │   ├── optimization/  # AMODO-EO engine
│   │   ├── admet/        # ADMET prediction
│   │   ├── screening/    # HTS pipeline
│   │   └── objectives/   # Objective discovery
│   ├── models/      # ML model definitions
│   ├── data/        # Data processing & curation
│   └── utils/       # Utilities
├── frontend/        # Next.js React dashboard
│   └── src/
│       ├── components/   # UI components
│       ├── pages/       # Next.js pages
│       └── lib/         # Frontend utilities
├── database/        # PostgreSQL schemas
├── docker/          # Containerization
└── tests/          # Test suites
```

## Tech Stack

### Backend
- **Python 3.10+**: Core language
- **PyTorch**: Deep learning
- **Scikit-learn**: Classical ML
- **XGBoost/LightGBM**: Gradient boosting
- **RDKit**: Cheminformatics
- **DEAP/Pymoo**: Multi-objective optimization
- **FastAPI**: REST API
- **Celery**: Task queue
- **PostgreSQL**: Database
- **Redis**: Caching

### Frontend
- **Next.js 14+**: React framework
- **TypeScript**: Type safety
- **Three.js**: 3D visualization
- **Plotly.js**: Interactive plots
- **D3.js**: Custom visualizations
- **Framer Motion**: Animations
- **Tailwind CSS**: Styling

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 14+
- Redis 7+

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/virtuapharmx.git
cd virtuapharmx

# Backend setup
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Frontend setup
cd ../frontend
npm install

# Database setup
docker-compose up -d postgres redis
cd ../database
python migrate.py
```

### Running the Application

```bash
# Terminal 1: Backend API
cd backend
uvicorn api.main:app --reload --port 8000

# Terminal 2: Celery workers
cd backend
celery -A api.celery_app worker --loglevel=info

# Terminal 3: Frontend
cd frontend
npm run dev
```

Access the dashboard at: http://localhost:3000

## Usage

### Python API

```python
from virtuapharmx import AMODOOptimizer, ADMETPredictor, ScreeningPipeline

# Initialize optimizer
optimizer = AMODOOptimizer(
    objectives=['activity', 'selectivity', 'admet_score'],
    population_size=100,
    generations=50
)

# Run optimization
results = optimizer.optimize()

# Screen candidates
pipeline = ScreeningPipeline()
candidates = pipeline.screen(sequences=['KWKLKLKKFIK', ...])
```

### REST API

```bash
# Start screening campaign
curl -X POST http://localhost:8000/api/v1/screening/start \
  -H "Content-Type: application/json" \
  -d '{"sequences": ["KWKLKLKKFIK"], "filters": {"toxicity_max": 0.3}}'

# Get results
curl http://localhost:8000/api/v1/screening/{campaign_id}/results
```

## Development

### Running Tests

```bash
# Backend tests
cd backend
pytest tests/ -v --cov=.

# Frontend tests
cd frontend
npm test
```

### Code Quality

```bash
# Python linting
black backend/
flake8 backend/
mypy backend/

# TypeScript linting
cd frontend
npm run lint
```

## Documentation

- [Installation Guide](docs/installation.md)
- [API Reference](docs/api.md)
- [Algorithm Details](docs/algorithms.md)
- [UI/UX Design System](docs/design-system.md)
- [Contributing Guide](docs/contributing.md)

## Performance Targets

- Screening: 1,000+ peptides/hour
- Optimization: ~2-3% overhead for objective discovery
- API Latency: <100ms for predictions
- UI Responsiveness: 60fps for 3D rendering

## Citation

If you use VirtuaPharmX in your research, please cite:

```bibtex
@software{virtuapharmx2025,
  title={VirtuaPharmX: Computational Platform for Antimicrobial Peptide Discovery},
  author={Your Name},
  year={2025},
  url={https://github.com/yourusername/virtuapharmx}
}
```

## License

MIT License - see [LICENSE](LICENSE) for details

## Acknowledgments

- APD3, CAMP, DRAMP databases for peptide data
- ChEMBL for pharmacokinetic data
- Open-source ML/visualization communities

---

Built with ⚡ by the VirtuaPharmX team
