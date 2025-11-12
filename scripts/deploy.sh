#!/bin/bash

# Propeller CRM - Production Deployment Script

echo "🚀 Deploying Propeller CRM to Production..."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ .env file not found. Please create it first."
    exit 1
fi

# Build Docker images
echo "🏗️  Building Docker images..."
docker-compose build

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Start production containers
echo "▶️  Starting production containers..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 15

# Run database migrations
echo "🗄️  Running database migrations..."
docker-compose exec backend npx prisma migrate deploy

# Check health
echo "🏥 Checking health status..."
sleep 5

if curl -f http://localhost:4000/health > /dev/null 2>&1; then
    echo "✅ Backend is healthy"
else
    echo "❌ Backend health check failed"
fi

if curl -f http://localhost:3000 > /dev/null 2>&1; then
    echo "✅ Frontend is healthy"
else
    echo "❌ Frontend health check failed"
fi

echo ""
echo "════════════════════════════════════════════════════════════"
echo "✨ Deployment Complete! ✨"
echo "════════════════════════════════════════════════════════════"
echo ""
echo "📍 Production URLs:"
echo "   - Frontend:    http://localhost:3000"
echo "   - Backend API: http://localhost:4000"
echo ""
echo "📊 Monitor logs with:"
echo "   docker-compose logs -f"
echo ""
