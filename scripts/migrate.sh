#!/bin/bash

# Propeller CRM - Database Migration Script

echo "🗄️  Running Prisma Database Migrations..."
echo ""

# Navigate to backend directory
cd backend || exit

# Check if Prisma CLI is available
if ! command -v npx &> /dev/null; then
    echo "❌ npx is not installed. Please install Node.js first."
    exit 1
fi

# Generate Prisma Client
echo "📦 Generating Prisma Client..."
npx prisma generate

# Run migrations
echo "🔄 Running database migrations..."
npx prisma migrate dev

echo ""
echo "✅ Database migrations completed successfully!"
echo ""
echo "💡 Tip: To open Prisma Studio (database GUI), run:"
echo "   cd backend && npx prisma studio"
