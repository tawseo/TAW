#!/bin/bash

# Propeller CRM - Development Environment Setup Script

echo "🚀 Setting up Propeller CRM Development Environment..."
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your configuration."
    echo ""
else
    echo "✅ .env file already exists"
    echo ""
fi

# Create frontend .env.local if it doesn't exist
if [ ! -f frontend/.env.local ]; then
    echo "📝 Creating frontend/.env.local from template..."
    cp frontend/.env.local.example frontend/.env.local
    echo "✅ frontend/.env.local created"
    echo ""
else
    echo "✅ frontend/.env.local already exists"
    echo ""
fi

# Start Docker containers
echo "🐳 Starting Docker containers..."
docker-compose -f docker-compose.dev.yml up -d

echo ""
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are running
if docker-compose -f docker-compose.dev.yml ps | grep -q "Up"; then
    echo "✅ Docker containers are running"
else
    echo "❌ Failed to start Docker containers"
    exit 1
fi

echo ""
echo "════════════════════════════════════════════════════════════"
echo "✨ Propeller CRM Development Environment is Ready! ✨"
echo "════════════════════════════════════════════════════════════"
echo ""
echo "📍 Services:"
echo "   - Frontend:    http://localhost:3000"
echo "   - Backend API: http://localhost:4000"
echo "   - PostgreSQL:  localhost:5432"
echo "   - Redis:       localhost:6379"
echo ""
echo "📝 Next Steps:"
echo "   1. Update .env with your Propeller API credentials"
echo "   2. Run database migrations:"
echo "      cd backend && npx prisma migrate dev"
echo "   3. Access the application at http://localhost:3000"
echo ""
echo "🛠️  Useful Commands:"
echo "   - View logs:    docker-compose -f docker-compose.dev.yml logs -f"
echo "   - Stop:         docker-compose -f docker-compose.dev.yml down"
echo "   - Restart:      docker-compose -f docker-compose.dev.yml restart"
echo ""
