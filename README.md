# Propeller CRM Redesign

A modern, AI-powered CRM system with advanced route mapping, built to improve upon the original Propeller CRM.

## 🚀 Features

- **Modern UI/UX**: Built with Next.js, React, and Tailwind CSS
- **Advanced Route Mapping**: Multi-stop optimization with GPS tracking
- **AI Integration**: Report polishing, insights, and automation (DeepSeek, GPT, Gemini, Qwen)
- **Role-Based Access Control**: Granular permissions including AI features
- **Real-time Sync**: Bi-directional sync with Propeller API
- **Mobile-First**: Responsive design with PWA support
- **Comprehensive Analytics**: Custom reports and dashboards

## 📋 Tech Stack

### Frontend
- **Framework**: Next.js 14 (React 18)
- **Language**: TypeScript
- **UI Library**: shadcn/ui + Tailwind CSS
- **State Management**: Zustand
- **Maps**: Leaflet.js
- **Charts**: Recharts

### Backend
- **Runtime**: Node.js v20+
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Prisma
- **Database**: PostgreSQL 15
- **Cache**: Redis
- **Authentication**: JWT + OAuth 2.0

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Development**: Hot reload for frontend and backend
- **Production**: Optimized builds with multi-stage Docker

## 🏗️ Project Structure

```
propeller-crm-redesign/
├── frontend/              # Next.js frontend application
├── backend/               # Express.js backend API
├── shared/                # Shared types and constants
├── docs/                  # Documentation
├── scripts/               # Utility scripts
├── docker-compose.yml     # Production Docker configuration
├── docker-compose.dev.yml # Development Docker configuration
└── .env.example           # Environment variables template
```

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose (recommended)
- OR Node.js v20+ and PostgreSQL 15+

### Option 1: Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd TAW
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

3. **Start development environment**
   ```bash
   docker-compose -f docker-compose.dev.yml up -d
   ```

4. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000
   - PostgreSQL: localhost:5432
   - Redis: localhost:6379

### Option 2: Local Development

#### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database configuration

# Run Prisma migrations
npx prisma migrate dev

# Start development server
npm run dev
```

#### Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
# Edit .env.local with your API URL

# Start development server
npm run dev
```

## 🔧 Configuration

### Propeller API Integration

To connect with the Propeller CRM API, you need:

1. **OAuth Credentials**: Obtain from Propeller CRM
   - Client ID
   - Client Secret

2. **Update .env file**:
   ```env
   PROPELLER_API_URL=https://secure.propellerpowered.co.uk/Admin
   PROPELLER_CLIENT_ID=your_client_id
   PROPELLER_CLIENT_SECRET=your_client_secret
   ```

### AI Providers (Optional - Phase 5)

Configure one or more AI providers:

```env
# DeepSeek (Cost-effective, recommended for field users)
DEEPSEEK_API_KEY=sk-xxxxx

# OpenAI GPT (Premium features)
OPENAI_API_KEY=sk-xxxxx

# Google Gemini (Free tier available)
GEMINI_API_KEY=xxxxx

# Qwen (Multilingual support)
QWEN_API_KEY=sk-xxxxx
```

## 📦 Development Commands

### Backend

```bash
cd backend

# Install dependencies
npm install

# Run development server (hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run Prisma migrations
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Open Prisma Studio (database GUI)
npx prisma studio

# Run tests
npm test

# Lint code
npm run lint
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Run development server (hot reload)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test

# Lint code
npm run lint

# Type check
npm run type-check
```

## 🐳 Docker Commands

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# Stop development environment
docker-compose -f docker-compose.dev.yml down

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Rebuild containers
docker-compose -f docker-compose.dev.yml up -d --build

# Start production environment
docker-compose up -d

# Stop all containers
docker-compose down

# Remove volumes (clean database)
docker-compose down -v
```

## 🗄️ Database

### Migrations

```bash
# Create a new migration
cd backend
npx prisma migrate dev --name migration_name

# Apply migrations
npx prisma migrate deploy

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

### Seeding

```bash
# Run database seed
cd backend
npx prisma db seed
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## 📝 API Documentation

Once the backend is running, API documentation is available at:

- **Swagger UI**: http://localhost:4000/api-docs
- **OpenAPI JSON**: http://localhost:4000/api-docs.json

## 🔐 Security

- **Authentication**: JWT tokens with OAuth 2.0 integration
- **Authorization**: Role-based access control (RBAC)
- **Data Encryption**: Sensitive data encrypted at rest
- **HTTPS**: Force SSL/TLS in production
- **Rate Limiting**: Prevent abuse and DDoS
- **SQL Injection**: Protected by Prisma ORM
- **XSS Protection**: Content Security Policy headers

## 🚀 Deployment

### Production Build

```bash
# Build both frontend and backend
docker-compose build

# Start production containers
docker-compose up -d
```

### Environment Setup

1. Update `.env` with production values
2. Set strong passwords and secrets
3. Configure SSL certificates
4. Set up backup strategies
5. Configure monitoring and logging

## 📊 Development Phases

- ✅ **Phase 1**: Foundation (Weeks 1-3) - Current
- ⏳ **Phase 2**: Core CRM Features (Weeks 4-6)
- ⏳ **Phase 3**: Extended CRM Features (Weeks 7-9)
- ⏳ **Phase 4**: Route Mapping (Weeks 10-12)
- ⏳ **Phase 5**: Advanced Features & AI (Weeks 13-16)
- ⏳ **Phase 6**: Polish & Deployment (Weeks 17-19)

## 📚 Documentation

- [Architecture Overview](./docs/ARCHITECTURE.md)
- [API Documentation](./docs/API.md)
- [Database Schema](./docs/DATABASE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Complete Plan](./PROPELLER_CRM_REDESIGN_PLAN.md)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Write tests
4. Submit a pull request

## 📄 License

[Your License Here]

## 🆘 Support

For issues or questions:
- Create an issue in the repository
- Contact the development team

---

**Version**: 0.1.0 (Phase 1 - Foundation)
**Last Updated**: 2025-11-12
