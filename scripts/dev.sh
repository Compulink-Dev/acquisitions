#!/bin/bash

echo "🚀 Starting Acquisition App in Development Mode"
echo "================================================"

# Check if .env.development exists
if [ ! -f .env.development ]; then
    echo "❌ Error: .env.development file not found!"
    echo "   Creating from template..."
    cp .env.example .env.development 2>/dev/null || echo "⚠️  Please create .env.development manually"
fi

# Check if Docker is running
if ! docker info >/dev/null 2>&1; then
    echo "❌ Error: Docker is not running!"
    echo "   Please start Docker Desktop and try again."
    exit 1
fi

# Check for port conflicts
if lsof -Pi :5432 -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Port 5432 is already in use. Using port 5433 instead..."
fi

# Create necessary directories
mkdir -p logs

echo "📦 Building and starting development containers..."
echo ""

# Stop any existing containers
docker compose -f docker-compose.dev.yml down

# Start development environment
docker compose -f docker-compose.dev.yml up --build -d

# Wait for database to be ready
echo "⏳ Waiting for database to be ready..."
for i in {1..30}; do
    if docker compose -f docker-compose.dev.yml exec postgres pg_isready -U postgres; then
        echo "✅ Database is ready!"
        break
    fi
    echo "Waiting for database... ($i/30)"
    sleep 2
done

# Apply database schema
echo "📜 Applying database schema..."
docker exec -i dev-ops-postgres-dev psql -U postgres -d devops_dev < drizzle/0000_daily_corsair.sql

# Verify tables were created
echo "✅ Verifying database tables..."
docker exec -it dev-ops-postgres-dev psql -U postgres -d devops_dev -c "\dt"

echo ""
echo "🎉 Development environment started!"
echo "   Application: http://localhost:5000"
echo "   Database: postgres://postgres:postgres@localhost:5433/devops_dev"  # Updated port
echo "   PostgreSQL Admin: docker exec -it dev-ops-postgres-dev psql -U postgres -d devops_dev"
echo ""
echo "To stop the environment, run: docker compose down"