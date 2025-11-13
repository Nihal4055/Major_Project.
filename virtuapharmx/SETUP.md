# VirtuaPharmX Setup Guide

Complete installation and setup instructions for the VirtuaPharmX platform.

## Prerequisites

### Required Software
- **Docker** 20.10+
- **Docker Compose** 2.0+
- **Python** 3.10+ (for local development)
- **Node.js** 18+ (for local development)
- **Git** 2.30+

### Hardware Requirements
- **CPU**: 4+ cores recommended (8+ for optimal performance)
- **RAM**: 8GB minimum (16GB+ recommended)
- **GPU**: CUDA-compatible GPU optional (for accelerated inference)
- **Storage**: 10GB+ free space

## Quick Start with Docker (Recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/virtuapharmx.git
cd virtuapharmx
```

### 2. Start All Services

```bash
# Start all services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# Check service status
docker-compose ps
```

### 3. Access the Application

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/api/docs
- **Interactive API**: http://localhost:8000/api/redoc

### 4. Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (clean slate)
docker-compose down -v
```

## Local Development Setup

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start PostgreSQL and Redis (using Docker)
docker-compose up -d postgres redis

# Run database migrations
python manage.py migrate

# Start development server
uvicorn api.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Open browser to http://localhost:3000
```

### Celery Worker (for background tasks)

```bash
cd backend

# Activate virtual environment
source venv/bin/activate  # or venv\Scripts\activate on Windows

# Start Celery worker
celery -A api.celery_app worker --loglevel=info
```

## Configuration

### Environment Variables

Create `.env` files in backend and frontend directories:

**backend/.env**
```env
# Database
DATABASE_URL=postgresql://virtuapharmx:virtuapharmx_secure_password@localhost:5432/virtuapharmx

# Redis
REDIS_URL=redis://localhost:6379/0

# Security
SECRET_KEY=your-secret-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRATION=3600

# API
API_VERSION=1.0.0
DEBUG=True
ALLOWED_ORIGINS=http://localhost:3000

# ML Models
MODEL_CACHE_DIR=./models
DATA_DIR=./data

# Optimization
MAX_WORKERS=4
SCREENING_BATCH_SIZE=100
```

**frontend/.env.local**
```env
# API
NEXT_PUBLIC_API_URL=http://localhost:8000

# Environment
NODE_ENV=development
```

### Database Initialization

```bash
# Connect to PostgreSQL
docker exec -it virtuapharmx-postgres psql -U virtuapharmx

# Run initialization scripts
\i /docker-entrypoint-initdb.d/init.sql
```

## Testing

### Backend Tests

```bash
cd backend

# Run all tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=. --cov-report=html

# Run specific test file
pytest tests/test_optimization.py -v
```

### Frontend Tests

```bash
cd frontend

# Run unit tests
npm test

# Run tests with coverage
npm run test:ci

# Run e2e tests (requires running backend)
npm run test:e2e
```

## Performance Optimization

### GPU Acceleration

If you have a CUDA-compatible GPU:

```bash
# Install CUDA-enabled PyTorch
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

# Verify GPU availability
python -c "import torch; print(torch.cuda.is_available())"
```

### Production Deployment

```bash
# Build production containers
docker-compose -f docker-compose.yml -f docker-compose.prod.yml build

# Start with production profile
docker-compose --profile production up -d

# Enable Nginx reverse proxy
docker-compose up -d nginx
```

## Data Management

### Import Peptide Datasets

```bash
# APD3 dataset
python backend/data/import_apd3.py --file data/apd3.csv

# CAMP dataset
python backend/data/import_camp.py --file data/camp.csv

# DRAMP dataset
python backend/data/import_dramp.py --file data/dramp.csv
```

### Backup Database

```bash
# Backup
docker exec virtuapharmx-postgres pg_dump -U virtuapharmx virtuapharmx > backup.sql

# Restore
docker exec -i virtuapharmx-postgres psql -U virtuapharmx virtuapharmx < backup.sql
```

## Monitoring

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Health Checks

```bash
# Backend health
curl http://localhost:8000/api/health

# Database connection
docker exec virtuapharmx-postgres pg_isready -U virtuapharmx

# Redis connection
docker exec virtuapharmx-redis redis-cli ping
```

## Troubleshooting

### Common Issues

**Port Already in Use**
```bash
# Find process using port
lsof -i :8000  # macOS/Linux
netstat -ano | findstr :8000  # Windows

# Kill process or change port in docker-compose.yml
```

**Database Connection Error**
```bash
# Check PostgreSQL is running
docker-compose ps postgres

# Restart PostgreSQL
docker-compose restart postgres

# Check logs
docker-compose logs postgres
```

**Frontend Build Errors**
```bash
# Clear cache and reinstall
cd frontend
rm -rf node_modules .next
npm install
npm run build
```

**Python Import Errors**
```bash
# Reinstall dependencies
cd backend
pip install --upgrade -r requirements.txt

# Verify installation
pip list | grep torch
```

### Performance Issues

**Slow Screening**
- Increase `SCREENING_BATCH_SIZE` in .env
- Add more Celery workers: `--concurrency=4`
- Enable GPU acceleration

**High Memory Usage**
- Reduce `population_size` in optimization
- Decrease `n_ensemble_models` in ADMET config
- Increase swap space

**Frontend Lag**
- Disable particle effects in production
- Reduce 3D rendering quality
- Enable code splitting

## Advanced Configuration

### Custom ML Models

```bash
# Train custom ADMET model
python backend/models/train_admet.py \
  --dataset data/custom_admet.csv \
  --output models/custom_admet.pkl

# Use in config
ADMET_MODEL_PATH=models/custom_admet.pkl
```

### API Rate Limiting

```python
# backend/api/middleware.py
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.get("/api/v1/screening/start")
@limiter.limit("5/minute")
async def start_screening(...):
    ...
```

## Support

- **Documentation**: https://docs.virtuapharmx.io
- **Issues**: https://github.com/yourusername/virtuapharmx/issues
- **Discord**: https://discord.gg/virtuapharmx
- **Email**: support@virtuapharmx.io

## License

MIT License - see LICENSE file for details

---

**Happy Drug Discovery! 🧬⚡**
