# Phase 1: Foundation - Setup Guide

This document provides detailed setup instructions for Phase 1 of the Propeller CRM Redesign project.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Manual Setup](#manual-setup)
- [Configuration](#configuration)
- [Development Workflow](#development-workflow)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

- **Docker** (v20.10+) and **Docker Compose** (v2.0+)
  - OR **Node.js** (v20+) and **PostgreSQL** (15+)
- **Git**

### Recommended Tools

- **VS Code** with extensions:
  - ESLint
  - Prettier
  - Prisma
  - TypeScript
  - Tailwind CSS IntelliSense

## Quick Start

### Option 1: Docker (Recommended)

```bash
# 1. Clone the repository
git clone <repository-url>
cd TAW

# 2. Run setup script
./scripts/setup-dev.sh

# 3. Run database migrations
cd backend
npx prisma migrate dev
cd ..

# 4. Access the application
# Frontend: http://localhost:3000
# Backend:  http://localhost:4000
```

### Option 2: Manual Setup

See [Manual Setup](#manual-setup) section below.

## Manual Setup

### 1. Environment Configuration

```bash
# Create environment files
cp .env.example .env
cp frontend/.env.local.example frontend/.env.local

# Edit .env and add your configuration
nano .env
```

### 2. Database Setup

```bash
# Start PostgreSQL and Redis
docker-compose -f docker-compose.dev.yml up -d postgres redis

# Or install PostgreSQL locally
# https://www.postgresql.org/download/

# Create database
createdb propeller_crm_dev
```

### 3. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Start development server
npm run dev
```

### 4. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## Configuration

### Environment Variables

#### Root `.env`

```env
# Database
POSTGRES_USER=dev_user
POSTGRES_PASSWORD=change_me
POSTGRES_DB=propeller_crm_dev
DATABASE_URL=postgresql://dev_user:change_me@localhost:5432/propeller_crm_dev

# Backend
BACKEND_PORT=4000
JWT_SECRET=your_secret_key_here

# Propeller API (Required)
PROPELLER_API_URL=https://secure.propellerpowered.co.uk/Admin
PROPELLER_CLIENT_ID=your_client_id
PROPELLER_CLIENT_SECRET=your_client_secret
```

#### Frontend `.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### Obtaining Propeller API Credentials

1. Contact Propeller CRM administrator
2. Request OAuth 2.0 credentials:
   - Client ID
   - Client Secret
3. Update `.env` file with credentials

## Development Workflow

### Starting Development Environment

```bash
# Using Docker
docker-compose -f docker-compose.dev.yml up -d

# Or manually
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Frontend
cd frontend && npm run dev
```

### Database Operations

```bash
# Create a new migration
cd backend
npx prisma migrate dev --name migration_name

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Open Prisma Studio (database GUI)
npx prisma studio
```

### Code Quality

```bash
# Lint code
npm run lint

# Fix lint issues
npm run lint:fix

# Format code
npm run format
```

### Testing

```bash
# Run tests (to be implemented in later phases)
npm test
```

## Troubleshooting

### Common Issues

#### Port Already in Use

```bash
# Check what's using the port
lsof -i :3000  # Frontend
lsof -i :4000  # Backend
lsof -i :5432  # PostgreSQL

# Kill the process or change port in .env
```

#### Database Connection Failed

```bash
# Check if PostgreSQL is running
docker-compose -f docker-compose.dev.yml ps

# Check database logs
docker-compose -f docker-compose.dev.yml logs postgres

# Verify connection string
echo $DATABASE_URL
```

#### Prisma Client Out of Sync

```bash
# Regenerate Prisma Client
cd backend
npx prisma generate

# If migrations are out of sync
npx prisma migrate reset
npx prisma migrate dev
```

#### Docker Issues

```bash
# Remove all containers and volumes
docker-compose -f docker-compose.dev.yml down -v

# Rebuild containers
docker-compose -f docker-compose.dev.yml up -d --build

# View logs
docker-compose -f docker-compose.dev.yml logs -f
```

### Getting Help

- Check the [main README](../README.md)
- Review the [full plan](../PROPELLER_CRM_REDESIGN_PLAN.md)
- Create an issue in the repository

## What's Included in Phase 1

### Backend ✅

- Express.js server with TypeScript
- Prisma ORM with PostgreSQL
- Complete database schema (14+ tables)
- Health check endpoints
- Error handling middleware
- Rate limiting
- Logging with Winston
- Docker support

### Frontend ✅

- Next.js 14 with App Router
- TypeScript configuration
- Tailwind CSS setup
- Basic layout and routing
- Docker support
- ESLint and Prettier

### Infrastructure ✅

- Docker Compose for development
- PostgreSQL and Redis containers
- Hot reload for both frontend and backend
- Environment configuration
- Setup and migration scripts

## Next Steps (Phase 2)

In the next phase, we will implement:

1. OAuth 2.0 integration with Propeller API
2. JWT authentication middleware
3. Customer and Contact CRUD operations
4. Dashboard with basic metrics
5. Data synchronization service

---

**Phase 1 Status**: ✅ Complete
**Last Updated**: 2025-11-12
