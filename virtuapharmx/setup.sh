#!/bin/bash

# VirtuaPharmX Setup Script
# Automated installation and configuration

set -e

echo "=================================="
echo "VirtuaPharmX Setup Script"
echo "=================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Check prerequisites
check_prerequisites() {
    echo -e "${CYAN}Checking prerequisites...${NC}"

    # Check Docker
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}Error: Docker is not installed${NC}"
        echo "Please install Docker from https://docs.docker.com/get-docker/"
        exit 1
    fi
    echo -e "${GREEN}✓ Docker found${NC}"

    # Check Docker Compose
    if ! command -v docker-compose &> /dev/null; then
        echo -e "${RED}Error: Docker Compose is not installed${NC}"
        echo "Please install Docker Compose from https://docs.docker.com/compose/install/"
        exit 1
    fi
    echo -e "${GREEN}✓ Docker Compose found${NC}"

    # Check Git
    if ! command -v git &> /dev/null; then
        echo -e "${YELLOW}Warning: Git is not installed${NC}"
    else
        echo -e "${GREEN}✓ Git found${NC}"
    fi

    echo ""
}

# Create environment files
create_env_files() {
    echo -e "${CYAN}Creating environment files...${NC}"

    # Backend .env
    if [ ! -f backend/.env ]; then
        cat > backend/.env <<EOF
DATABASE_URL=postgresql://virtuapharmx:virtuapharmx_secure_password@postgres:5432/virtuapharmx
REDIS_URL=redis://redis:6379/0
SECRET_KEY=$(openssl rand -hex 32)
JWT_ALGORITHM=HS256
JWT_EXPIRATION=3600
API_VERSION=1.0.0
DEBUG=True
ALLOWED_ORIGINS=http://localhost:3000
MODEL_CACHE_DIR=./models
DATA_DIR=./data
MAX_WORKERS=4
SCREENING_BATCH_SIZE=100
EOF
        echo -e "${GREEN}✓ Created backend/.env${NC}"
    else
        echo -e "${YELLOW}⚠ backend/.env already exists, skipping${NC}"
    fi

    # Frontend .env.local
    if [ ! -f frontend/.env.local ]; then
        cat > frontend/.env.local <<EOF
NEXT_PUBLIC_API_URL=http://localhost:8000
NODE_ENV=development
EOF
        echo -e "${GREEN}✓ Created frontend/.env.local${NC}"
    else
        echo -e "${YELLOW}⚠ frontend/.env.local already exists, skipping${NC}"
    fi

    echo ""
}

# Create necessary directories
create_directories() {
    echo -e "${CYAN}Creating directories...${NC}"

    mkdir -p backend/models
    mkdir -p backend/data
    mkdir -p backend/logs
    mkdir -p frontend/.next
    mkdir -p database/migrations
    mkdir -p docker/nginx/ssl

    echo -e "${GREEN}✓ Directories created${NC}"
    echo ""
}

# Pull Docker images
pull_images() {
    echo -e "${CYAN}Pulling Docker images...${NC}"
    docker-compose pull
    echo -e "${GREEN}✓ Images pulled${NC}"
    echo ""
}

# Build containers
build_containers() {
    echo -e "${CYAN}Building containers...${NC}"
    docker-compose build
    echo -e "${GREEN}✓ Containers built${NC}"
    echo ""
}

# Start services
start_services() {
    echo -e "${CYAN}Starting services...${NC}"
    docker-compose up -d
    echo -e "${GREEN}✓ Services started${NC}"
    echo ""
}

# Wait for services to be healthy
wait_for_services() {
    echo -e "${CYAN}Waiting for services to be ready...${NC}"

    # Wait for backend
    for i in {1..30}; do
        if curl -s http://localhost:8000/api/health > /dev/null 2>&1; then
            echo -e "${GREEN}✓ Backend is ready${NC}"
            break
        fi
        echo -n "."
        sleep 2
    done
    echo ""

    # Wait for frontend
    for i in {1..30}; do
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            echo -e "${GREEN}✓ Frontend is ready${NC}"
            break
        fi
        echo -n "."
        sleep 2
    done
    echo ""
}

# Display status
display_status() {
    echo ""
    echo "=================================="
    echo -e "${GREEN}Setup Complete!${NC}"
    echo "=================================="
    echo ""
    echo "Services are running:"
    echo -e "${CYAN}Frontend Dashboard:${NC}    http://localhost:3000"
    echo -e "${CYAN}Backend API:${NC}           http://localhost:8000"
    echo -e "${CYAN}API Documentation:${NC}     http://localhost:8000/api/docs"
    echo -e "${CYAN}Interactive API:${NC}       http://localhost:8000/api/redoc"
    echo ""
    echo "Useful commands:"
    echo -e "${YELLOW}View logs:${NC}             docker-compose logs -f"
    echo -e "${YELLOW}Stop services:${NC}         docker-compose down"
    echo -e "${YELLOW}Restart services:${NC}      docker-compose restart"
    echo -e "${YELLOW}Check status:${NC}          docker-compose ps"
    echo ""
    echo "For more information, see SETUP.md"
    echo ""
}

# Main installation flow
main() {
    echo "This script will set up VirtuaPharmX on your system."
    echo "It will create Docker containers for all services."
    echo ""
    read -p "Continue? (y/n) " -n 1 -r
    echo ""

    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled."
        exit 0
    fi

    echo ""

    check_prerequisites
    create_env_files
    create_directories
    pull_images
    build_containers
    start_services
    wait_for_services
    display_status
}

# Run main function
main
