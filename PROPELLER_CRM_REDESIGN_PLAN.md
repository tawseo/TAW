# Propeller CRM Redesign - Comprehensive Implementation Plan

## 1. Project Overview

### 1.1 Objectives
- Create a modern, functional copy of Propeller CRM with improved design and UX
- Maintain full compatibility with existing Propeller API and database
- Enhance existing CRM features with modern capabilities
- Develop advanced route mapping and optimization features
- Build a scalable, maintainable architecture

### 1.2 Key Principles
- **Better Design**: Modern, intuitive UI with responsive design
- **Smoother Experience**: Fast loading, optimized performance, seamless interactions
- **API-First**: Full integration with existing Propeller system via OAuth 2.0
- **Data Integrity**: Safe migration and synchronization of existing data
- **Extensibility**: Easy to add new features and integrations

---

## 2. System Architecture

### 2.1 High-Level Architecture
```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend Application                      │
│  (React/Next.js + TypeScript + Tailwind CSS/shadcn)        │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        │ HTTPS/REST API
                        │
┌───────────────────────┴─────────────────────────────────────┐
│                  Backend API Layer (Node.js/Express)         │
│  - Authentication Service                                    │
│  - CRM Service Layer                                        │
│  - Route Optimization Engine                                │
│  - Data Sync Service                                        │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ▼               ▼               ▼
┌──────────────┐ ┌────────────┐ ┌──────────────────┐
│   Local DB   │ │ Propeller  │ │ Cache Layer      │
│ (PostgreSQL) │ │   API      │ │ (Redis)          │
└──────────────┘ └────────────┘ └──────────────────┘
```

### 2.2 Architecture Components

#### Frontend Layer
- **Framework**: React with Next.js (App Router)
- **Language**: TypeScript
- **UI Library**: shadcn/ui + Tailwind CSS
- **State Management**: Zustand or Redux Toolkit
- **API Client**: Axios with interceptors
- **Maps Integration**: Leaflet.js or Google Maps API
- **Charts**: Recharts or Chart.js

#### Backend Layer
- **Runtime**: Node.js (v20+)
- **Framework**: Express.js or Fastify
- **Language**: TypeScript
- **ORM**: Prisma or TypeORM
- **Authentication**: JWT + OAuth 2.0 client
- **Validation**: Zod
- **API Documentation**: OpenAPI/Swagger

#### Database Layer
- **Primary Database**: PostgreSQL 15+
- **Cache**: Redis for session management and API caching
- **File Storage**: AWS S3 or local filesystem (configurable)

#### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Process Manager**: PM2 (production)
- **Reverse Proxy**: Nginx
- **Monitoring**: Winston (logging) + optional Sentry

---

## 3. Technology Stack Selection

### 3.1 Frontend Stack
```json
{
  "core": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "typescript": "^5.0.0"
  },
  "ui": {
    "tailwindcss": "^3.4.0",
    "@radix-ui/react-*": "latest",
    "lucide-react": "latest",
    "framer-motion": "^11.0.0"
  },
  "forms": {
    "react-hook-form": "^7.49.0",
    "zod": "^3.22.0"
  },
  "data": {
    "axios": "^1.6.0",
    "@tanstack/react-query": "^5.0.0",
    "zustand": "^4.4.0"
  },
  "maps": {
    "leaflet": "^1.9.0",
    "react-leaflet": "^4.2.0"
  },
  "charts": {
    "recharts": "^2.10.0"
  }
}
```

### 3.2 Backend Stack
```json
{
  "core": {
    "express": "^4.18.0",
    "typescript": "^5.0.0",
    "dotenv": "^16.3.0"
  },
  "database": {
    "prisma": "^5.7.0",
    "@prisma/client": "^5.7.0",
    "pg": "^8.11.0"
  },
  "auth": {
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3",
    "passport": "^0.7.0"
  },
  "validation": {
    "zod": "^3.22.0"
  },
  "cache": {
    "redis": "^4.6.0"
  },
  "utilities": {
    "axios": "^1.6.0",
    "winston": "^3.11.0",
    "date-fns": "^3.0.0"
  }
}
```

---

## 4. API Integration Strategy

### 4.1 Propeller API Integration

#### Authentication Flow
```
1. User Login → New CRM Frontend
2. Frontend sends credentials → New Backend
3. Backend requests OAuth token from Propeller:
   POST https://secure.propellerpowered.co.uk/Admin/oauth/token
   {
     "grant_type": "password",
     "client_id": "<client_id>",
     "client_secret": "<client_secret>",
     "username": "<username>",
     "password": "<password>"
   }
4. Backend receives access token + refresh token
5. Backend stores tokens securely (encrypted in Redis)
6. Backend issues own JWT to frontend
7. Frontend uses JWT for authenticated requests
8. Backend proxies requests to Propeller API using stored access token
```

#### API Proxy Pattern
```typescript
// Backend will act as a proxy
Frontend → Backend JWT → Backend validates → Backend uses OAuth token → Propeller API
```

### 4.2 API Endpoints to Integrate

Based on typical CRM systems, we'll need to integrate:

```
Customer Management:
- GET /api/customers
- GET /api/customers/:id
- POST /api/customers
- PUT /api/customers/:id
- DELETE /api/customers/:id

Contact Management:
- GET /api/contacts
- GET /api/contacts/:id
- POST /api/contacts
- PUT /api/contacts/:id

Opportunity/Lead Management:
- GET /api/opportunities
- GET /api/opportunities/:id
- POST /api/opportunities
- PUT /api/opportunities/:id

Task Management:
- GET /api/tasks
- POST /api/tasks
- PUT /api/tasks/:id
- DELETE /api/tasks/:id

Route/Visit Management:
- GET /api/routes
- GET /api/visits
- POST /api/visits
- PUT /api/visits/:id

Reporting:
- GET /api/reports/*
```

### 4.3 Data Synchronization Strategy

#### Real-time Sync Approach
- **Primary Source**: Propeller API (read-only integration)
- **Local Cache**: PostgreSQL for performance and offline capability
- **Sync Frequency**:
  - Critical data: Real-time (on-demand)
  - Background data: Every 5-15 minutes
  - Reports: On-demand or scheduled

#### Sync Process
```
1. Initial Load:
   - Fetch all data from Propeller API
   - Store in local PostgreSQL with sync timestamp

2. Incremental Updates:
   - Track last_sync_time for each entity
   - Request only changed records (if API supports it)
   - Update local cache

3. Conflict Resolution:
   - Propeller API is source of truth
   - Local changes push immediately to Propeller
   - On conflict, Propeller wins (with user notification)
```

---

## 5. Database Schema Design

### 5.1 Core Tables

```sql
-- Users & Authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_user_id VARCHAR(255) UNIQUE,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255),
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    role VARCHAR(50),
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    last_login TIMESTAMP,
    is_active BOOLEAN DEFAULT true
);

-- OAuth Tokens (encrypted)
CREATE TABLE oauth_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    access_token TEXT NOT NULL,
    refresh_token TEXT,
    token_type VARCHAR(50),
    expires_at TIMESTAMP,
    scope TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Customers/Companies
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_customer_id VARCHAR(255) UNIQUE,
    name VARCHAR(255) NOT NULL,
    company_type VARCHAR(100),
    industry VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    website TEXT,
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    postal_code VARCHAR(20),
    country VARCHAR(100),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    status VARCHAR(50),
    priority VARCHAR(50),
    assigned_user_id UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    synced_at TIMESTAMP
);

-- Contacts
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_contact_id VARCHAR(255) UNIQUE,
    customer_id UUID REFERENCES customers(id),
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    mobile VARCHAR(50),
    position VARCHAR(100),
    department VARCHAR(100),
    is_primary BOOLEAN DEFAULT false,
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    synced_at TIMESTAMP
);

-- Opportunities/Leads
CREATE TABLE opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_opportunity_id VARCHAR(255) UNIQUE,
    customer_id UUID REFERENCES customers(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    value DECIMAL(15, 2),
    currency VARCHAR(10) DEFAULT 'GBP',
    stage VARCHAR(100),
    probability INTEGER,
    expected_close_date DATE,
    assigned_user_id UUID REFERENCES users(id),
    source VARCHAR(100),
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    synced_at TIMESTAMP
);

-- Tasks
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_task_id VARCHAR(255) UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    task_type VARCHAR(100),
    status VARCHAR(50),
    priority VARCHAR(50),
    due_date TIMESTAMP,
    completed_at TIMESTAMP,
    assigned_user_id UUID REFERENCES users(id),
    customer_id UUID REFERENCES customers(id),
    opportunity_id UUID REFERENCES opportunities(id),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    synced_at TIMESTAMP
);

-- Routes
CREATE TABLE routes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_route_id VARCHAR(255) UNIQUE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    assigned_user_id UUID REFERENCES users(id),
    route_date DATE,
    start_time TIME,
    end_time TIME,
    start_location_lat DECIMAL(10, 8),
    start_location_lng DECIMAL(11, 8),
    end_location_lat DECIMAL(10, 8),
    end_location_lng DECIMAL(11, 8),
    status VARCHAR(50),
    total_distance DECIMAL(10, 2),
    estimated_duration INTEGER,
    actual_duration INTEGER,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    synced_at TIMESTAMP
);

-- Route Stops/Visits
CREATE TABLE route_stops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_stop_id VARCHAR(255) UNIQUE,
    route_id UUID REFERENCES routes(id),
    customer_id UUID REFERENCES customers(id),
    sequence_order INTEGER,
    planned_arrival TIMESTAMP,
    actual_arrival TIMESTAMP,
    planned_departure TIMESTAMP,
    actual_departure TIMESTAMP,
    duration_minutes INTEGER,
    status VARCHAR(50),
    notes TEXT,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    synced_at TIMESTAMP
);

-- Activities/Interactions
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    propeller_activity_id VARCHAR(255) UNIQUE,
    activity_type VARCHAR(100),
    subject VARCHAR(255),
    description TEXT,
    customer_id UUID REFERENCES customers(id),
    contact_id UUID REFERENCES contacts(id),
    opportunity_id UUID REFERENCES opportunities(id),
    user_id UUID REFERENCES users(id),
    activity_date TIMESTAMP,
    duration_minutes INTEGER,
    outcome VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    synced_at TIMESTAMP
);

-- Notes
CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content TEXT NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    created_by UUID REFERENCES users(id),
    is_pinned BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Attachments
CREATE TABLE attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename VARCHAR(255),
    file_path TEXT,
    file_size INTEGER,
    mime_type VARCHAR(100),
    entity_type VARCHAR(50),
    entity_id UUID,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Sync Status Tracking
CREATE TABLE sync_status (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(100) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    last_sync TIMESTAMP,
    sync_status VARCHAR(50),
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(entity_type, entity_id)
);
```

### 5.2 Indexes for Performance
```sql
-- User indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_propeller_id ON users(propeller_user_id);

-- Customer indexes
CREATE INDEX idx_customers_propeller_id ON customers(propeller_customer_id);
CREATE INDEX idx_customers_assigned_user ON customers(assigned_user_id);
CREATE INDEX idx_customers_status ON customers(status);
CREATE INDEX idx_customers_location ON customers(latitude, longitude);

-- Contact indexes
CREATE INDEX idx_contacts_customer ON contacts(customer_id);
CREATE INDEX idx_contacts_email ON contacts(email);

-- Opportunity indexes
CREATE INDEX idx_opportunities_customer ON opportunities(customer_id);
CREATE INDEX idx_opportunities_assigned_user ON opportunities(assigned_user_id);
CREATE INDEX idx_opportunities_status ON opportunities(status);

-- Task indexes
CREATE INDEX idx_tasks_assigned_user ON tasks(assigned_user_id);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
CREATE INDEX idx_tasks_status ON tasks(status);

-- Route indexes
CREATE INDEX idx_routes_assigned_user ON routes(assigned_user_id);
CREATE INDEX idx_routes_date ON routes(route_date);
CREATE INDEX idx_route_stops_route ON route_stops(route_id);
CREATE INDEX idx_route_stops_sequence ON route_stops(route_id, sequence_order);

-- Activity indexes
CREATE INDEX idx_activities_customer ON activities(customer_id);
CREATE INDEX idx_activities_user ON activities(user_id);
CREATE INDEX idx_activities_date ON activities(activity_date);
```

---

## 6. Core CRM Features

### 6.1 Enhanced Dashboard
- **Real-time KPIs**: Sales metrics, customer stats, activity summary
- **Visual Analytics**: Charts, graphs, trend analysis
- **Activity Feed**: Recent interactions, tasks, opportunities
- **Quick Actions**: Fast access to common tasks
- **Customizable Widgets**: User-defined dashboard layout

### 6.2 Customer Management (Enhanced)
- **360° Customer View**: Complete customer profile with all interactions
- **Smart Search**: Full-text search with filters
- **Bulk Operations**: Import/export, mass updates
- **Custom Fields**: Configurable additional data fields
- **Relationship Mapping**: Visual customer relationship diagrams
- **Communication History**: All emails, calls, meetings in one place

### 6.3 Contact Management (Enhanced)
- **Advanced Filtering**: Multi-criteria search and filter
- **Contact Segmentation**: Tags, categories, custom groups
- **Duplicate Detection**: Smart merge functionality
- **Contact Hierarchy**: Decision-maker relationships
- **Communication Preferences**: Preferred channels and timing

### 6.4 Opportunity/Pipeline Management (NEW)
- **Visual Pipeline**: Drag-and-drop Kanban board
- **Stage Automation**: Auto-tasks and notifications per stage
- **Forecast Reports**: Revenue projections and probability
- **Win/Loss Analysis**: Track reasons and patterns
- **Deal Scoring**: AI-based lead scoring (future enhancement)

### 6.5 Task & Activity Management (Enhanced)
- **Calendar Integration**: Sync with Google/Outlook
- **Task Dependencies**: Linked tasks and subtasks
- **Recurring Tasks**: Automated task creation
- **Activity Timeline**: Visual activity history
- **Reminders & Notifications**: Multi-channel alerts

### 6.6 Reporting & Analytics (NEW)
- **Pre-built Reports**: Sales, activity, customer reports
- **Custom Report Builder**: User-defined metrics
- **Export Options**: PDF, Excel, CSV
- **Scheduled Reports**: Email delivery on schedule
- **Dashboard Analytics**: Real-time data visualization

### 6.7 Team Collaboration (NEW)
- **@Mentions**: Tag team members in notes
- **Internal Chat**: Real-time messaging (optional)
- **Shared Notes**: Collaborative documentation
- **Activity Assignments**: Delegate and track
- **Team Calendar**: Shared schedule view

---

## 7. Advanced Route Mapping Features

### 7.1 Route Planning & Optimization

#### Core Features
1. **Multi-Stop Route Planning**
   - Add multiple customer locations to route
   - Visual map interface with draggable markers
   - Automatic address geocoding
   - Manual reordering or automatic optimization

2. **Route Optimization Engine**
   - Algorithm: TSP (Traveling Salesman Problem) solver
   - Options:
     - Shortest distance
     - Fastest time (considering traffic)
     - Priority-based (high-priority customers first)
     - Time window constraints
   - Libraries: OR-Tools, Vroom, or custom implementation

3. **Time Window Management**
   - Set customer availability windows
   - Appointment scheduling
   - Break time insertion
   - Working hours constraints

4. **Real-time Traffic Integration**
   - API: Google Maps Traffic API or TomTom
   - Dynamic route recalculation
   - ETA updates
   - Alternative route suggestions

#### Implementation Approach
```typescript
// Route Optimization Service
interface RouteOptimizationParams {
  stops: Array<{
    customerId: string;
    location: { lat: number; lng: number };
    timeWindow?: { start: string; end: string };
    priority?: number;
    estimatedDuration?: number;
  }>;
  startLocation: { lat: number; lng: number };
  endLocation?: { lat: number; lng: number };
  optimizationType: 'distance' | 'time' | 'priority';
  considerTraffic: boolean;
  workingHours: { start: string; end: string };
}

// Use external API or implement custom TSP solver
```

### 7.2 Route Execution & Tracking

#### Features
1. **Mobile-Friendly Route View**
   - Progressive Web App (PWA) support
   - GPS tracking (with user permission)
   - Check-in/check-out functionality
   - Offline capability

2. **Navigation Integration**
   - Launch Google Maps/Waze/Apple Maps
   - Turn-by-turn directions
   - Next stop preview

3. **Visit Documentation**
   - Quick note entry at each stop
   - Photo capture
   - Voice notes (future)
   - Outcome tracking (completed/rescheduled/no-show)

4. **Route Progress Tracking**
   - Real-time status updates
   - Actual vs planned timeline
   - Distance traveled
   - Time spent per stop

### 7.3 Route Analytics & Reporting

#### Metrics & Insights
1. **Performance Metrics**
   - Routes completed vs planned
   - Average stops per route
   - Time efficiency (planned vs actual)
   - Distance optimization savings

2. **Sales Rep Performance**
   - Individual route statistics
   - Customer visit frequency
   - Conversion rates by route
   - Productivity scores

3. **Geographic Analysis**
   - Heat maps of customer density
   - Territory coverage visualization
   - Travel time analysis
   - Underserved area identification

4. **Route Reports**
   - Daily route summaries
   - Weekly/monthly aggregates
   - Cost analysis (mileage, time)
   - Export to PDF/Excel

### 7.4 Territory Management (NEW)

#### Features
1. **Territory Definition**
   - Draw custom territory boundaries
   - Assign territories to sales reps
   - Postal code/zip code based territories
   - Auto-assignment rules

2. **Territory Balancing**
   - Customer count per territory
   - Revenue distribution
   - Geographic size analysis
   - Workload balancing

3. **Territory Visualization**
   - Color-coded territory map
   - Overlapping territory detection
   - Customer distribution per territory

---

## 8. UI/UX Design Principles

### 8.1 Design Philosophy
- **Modern & Clean**: Minimalist design, ample whitespace
- **Intuitive Navigation**: Clear information hierarchy
- **Responsive**: Mobile-first approach
- **Accessible**: WCAG 2.1 AA compliance
- **Fast**: Optimistic UI updates, skeleton loaders
- **Consistent**: Design system with reusable components

### 8.2 Key Design Elements

#### Color Scheme
```css
/* Professional, modern palette */
--primary: #3B82F6 (Blue)
--secondary: #8B5CF6 (Purple)
--success: #10B981 (Green)
--warning: #F59E0B (Amber)
--danger: #EF4444 (Red)
--neutral: #64748B (Slate)

/* Light mode */
--background: #FFFFFF
--surface: #F8FAFC
--text-primary: #0F172A
--text-secondary: #64748B

/* Dark mode support */
--dark-background: #0F172A
--dark-surface: #1E293B
```

#### Typography
- **Font**: Inter or System UI fonts
- **Headings**: Clear hierarchy (h1-h6)
- **Body**: 16px base size, 1.5 line height
- **Code**: JetBrains Mono for technical elements

#### Component Library (shadcn/ui)
```
- Button (primary, secondary, ghost, outline)
- Input (text, search, date, select)
- Card (for content grouping)
- Table (sortable, filterable)
- Dialog/Modal (for actions)
- Dropdown Menu
- Tabs
- Toast Notifications
- Skeleton Loaders
- Badge/Status Indicators
- Charts (recharts integration)
- Map Component (Leaflet)
```

### 8.3 Page Layouts

#### Main Layout
```
┌─────────────────────────────────────────────────────────┐
│  Top Navigation Bar (Logo, Search, User Menu)          │
├──────────┬──────────────────────────────────────────────┤
│          │                                              │
│ Sidebar  │          Main Content Area                   │
│          │                                              │
│ - Dashboard                                             │
│ - Customers│         ┌─────────────────────┐           │
│ - Contacts │         │  Content Cards      │           │
│ - Opportunities      │                     │           │
│ - Tasks    │         └─────────────────────┘           │
│ - Routes   │                                            │
│ - Reports  │         Responsive Grid Layout            │
│ - Settings │                                            │
│            │                                            │
└──────────┴──────────────────────────────────────────────┘
```

#### Responsive Breakpoints
```
- Mobile: < 640px (collapsible sidebar)
- Tablet: 640px - 1024px
- Desktop: > 1024px
- Large: > 1440px
```

---

## 9. Development Phases

### Phase 1: Foundation (Weeks 1-3)
**Deliverables:**
- ✅ Project setup and repository structure
- ✅ Docker development environment
- ✅ Database schema and migrations
- ✅ Basic API integration with Propeller OAuth
- ✅ Authentication flow (login/logout)
- ✅ Basic frontend layout with navigation

**Tasks:**
1. Initialize Next.js project with TypeScript
2. Set up Express backend with TypeScript
3. Configure PostgreSQL and Prisma ORM
4. Implement OAuth 2.0 client for Propeller API
5. Create JWT authentication middleware
6. Build basic UI layout (header, sidebar, routing)
7. Set up development environment (Docker Compose)

### Phase 2: Core CRM Features (Weeks 4-6)
**Deliverables:**
- ✅ Customer management (CRUD)
- ✅ Contact management (CRUD)
- ✅ Dashboard with basic metrics
- ✅ Data sync service (Propeller API → Local DB)
- ✅ Search and filtering functionality

**Tasks:**
1. Build customer list, detail, create/edit pages
2. Build contact list, detail, create/edit pages
3. Implement API proxy for Propeller endpoints
4. Create data sync service with scheduling
5. Build dashboard with KPI widgets
6. Implement search functionality
7. Add pagination and filtering

### Phase 3: Extended CRM Features (Weeks 7-9)
**Deliverables:**
- ✅ Opportunity/pipeline management
- ✅ Task management with calendar view
- ✅ Activity tracking
- ✅ Notes and attachments
- ✅ Basic reporting

**Tasks:**
1. Build opportunity pipeline (Kanban view)
2. Create task list and calendar views
3. Implement activity timeline
4. Add note-taking functionality
5. Build file upload and attachment system
6. Create basic reports (sales, activities)
7. Add export functionality (CSV, PDF)

### Phase 4: Route Mapping Features (Weeks 10-12)
**Deliverables:**
- ✅ Route planning interface with map
- ✅ Multi-stop route creation
- ✅ Route optimization engine
- ✅ Route execution and tracking
- ✅ Mobile-friendly route view

**Tasks:**
1. Integrate Leaflet.js or Google Maps
2. Build route planning UI (drag-and-drop)
3. Implement geocoding service
4. Create route optimization algorithm
5. Build route execution interface
6. Add GPS tracking (mobile PWA)
7. Implement check-in/check-out functionality

### Phase 5: Advanced Features (Weeks 13-15)
**Deliverables:**
- ✅ Advanced reporting and analytics
- ✅ Territory management
- ✅ Team collaboration features
- ✅ Route analytics
- ✅ Notifications system

**Tasks:**
1. Build custom report builder
2. Create territory management interface
3. Implement @mentions and notifications
4. Build route analytics dashboard
5. Add scheduled report delivery
6. Create team calendar view
7. Implement real-time updates (WebSocket/SSE)

### Phase 6: Polish & Optimization (Weeks 16-18)
**Deliverables:**
- ✅ Performance optimization
- ✅ Mobile responsiveness
- ✅ Dark mode
- ✅ Comprehensive testing
- ✅ Documentation
- ✅ Deployment preparation

**Tasks:**
1. Performance audit and optimization
2. Mobile UI refinement
3. Implement dark mode
4. Write unit and integration tests
5. User documentation
6. Admin documentation
7. Deployment scripts and CI/CD
8. Security audit

---

## 10. Security Considerations

### 10.1 Authentication & Authorization
- **OAuth 2.0**: Secure token-based auth with Propeller API
- **JWT**: Short-lived access tokens (15min), refresh tokens (7 days)
- **Token Storage**:
  - Backend: Encrypted in Redis
  - Frontend: HttpOnly cookies (not localStorage)
- **Password Policy**: Strong passwords, bcrypt hashing (if local auth)
- **MFA**: Optional two-factor authentication
- **Role-Based Access Control (RBAC)**: User roles and permissions

### 10.2 API Security
- **HTTPS Only**: Force SSL/TLS
- **CORS**: Strict origin policy
- **Rate Limiting**: Prevent abuse (express-rate-limit)
- **Input Validation**: Zod schema validation on all inputs
- **SQL Injection Protection**: ORM parameterized queries
- **XSS Protection**: Content Security Policy headers
- **CSRF Protection**: Token-based protection

### 10.3 Data Security
- **Encryption at Rest**:
  - OAuth tokens: AES-256 encryption
  - Sensitive customer data: Field-level encryption
- **Encryption in Transit**: TLS 1.3
- **Database Security**:
  - Strong passwords
  - Limited user permissions
  - Regular backups
- **Secrets Management**: Environment variables, never in code
- **Audit Logging**: Track all data access and modifications

### 10.4 Compliance
- **GDPR**:
  - User consent management
  - Right to be forgotten
  - Data portability
  - Privacy policy
- **Data Retention**: Configurable retention policies
- **PII Protection**: Mask sensitive data in logs

---

## 11. Testing Strategy

### 11.1 Testing Pyramid

```
         /\
        /  \      E2E Tests (10%)
       /----\     - Critical user flows
      /      \    - Playwright/Cypress
     /--------\
    /          \  Integration Tests (30%)
   /------------\ - API endpoints
  /              \- Database operations
 /----------------\
/                  \ Unit Tests (60%)
--------------------  - Business logic
                      - Utilities
                      - Components
```

### 11.2 Testing Tools
- **Unit Tests**: Jest + React Testing Library
- **Integration Tests**: Jest + Supertest
- **E2E Tests**: Playwright or Cypress
- **API Testing**: Postman/Insomnia collections
- **Load Testing**: k6 or Artillery
- **Code Coverage**: Istanbul (via Jest)

### 11.3 Test Coverage Goals
- **Unit Tests**: 80% coverage minimum
- **Integration Tests**: All API endpoints
- **E2E Tests**: Critical user journeys
  - Login → Dashboard
  - Create customer → Add contact → Create opportunity
  - Plan route → Optimize → Execute
  - Generate report → Export

### 11.4 Quality Assurance
- **Code Linting**: ESLint + Prettier
- **Type Checking**: TypeScript strict mode
- **Pre-commit Hooks**: Husky + lint-staged
- **CI/CD Pipeline**: GitHub Actions
  - Run tests on every PR
  - Build validation
  - Security scanning (Snyk or Dependabot)

---

## 12. Performance Optimization

### 12.1 Frontend Optimization
- **Code Splitting**: Next.js automatic code splitting
- **Lazy Loading**: Dynamic imports for heavy components
- **Image Optimization**: Next.js Image component
- **Bundle Analysis**: webpack-bundle-analyzer
- **Caching**: Service Worker (PWA) for offline support
- **Memoization**: React.memo, useMemo, useCallback
- **Virtual Scrolling**: For long lists (react-window)

### 12.2 Backend Optimization
- **Database Indexing**: Strategic indexes on frequently queried fields
- **Query Optimization**: Prisma query optimization
- **Caching Strategy**:
  - Redis for API responses (5-15 min TTL)
  - User session caching
  - Route calculation caching
- **Pagination**: Cursor-based pagination for large datasets
- **Connection Pooling**: PostgreSQL connection pooling
- **Compression**: gzip/brotli response compression

### 12.3 API Optimization
- **Response Time Target**: < 200ms for most endpoints
- **Batch Requests**: GraphQL or custom batch endpoints
- **Selective Field Loading**: Only request needed fields
- **CDN**: Static asset delivery via CDN
- **Database Query Batching**: DataLoader pattern

### 12.4 Monitoring & Metrics
- **Application Monitoring**:
  - Response times
  - Error rates
  - API call volumes
- **Database Monitoring**:
  - Query performance
  - Connection pool usage
  - Slow query log
- **Infrastructure Monitoring**:
  - CPU/Memory usage
  - Disk I/O
  - Network latency
- **User Monitoring**:
  - Page load times
  - Core Web Vitals
  - User session analytics

---

## 13. Deployment Strategy

### 13.1 Environment Setup

#### Development Environment
```yaml
# docker-compose.dev.yml
services:
  postgres:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
    environment:
      POSTGRES_DB: propeller_crm_dev
      POSTGRES_USER: dev_user
      POSTGRES_PASSWORD: dev_password

  redis:
    image: redis:7-alpine

  backend:
    build: ./backend
    environment:
      NODE_ENV: development
      DATABASE_URL: postgresql://dev_user:dev_password@postgres:5432/propeller_crm_dev
      REDIS_URL: redis://redis:6379

  frontend:
    build: ./frontend
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:4000
```

#### Production Environment
- **Hosting Options**:
  - **VPS**: DigitalOcean, Linode, AWS EC2
  - **PaaS**: Heroku, Railway, Render
  - **Container**: AWS ECS, Google Cloud Run, DigitalOcean App Platform
- **Database**: Managed PostgreSQL (AWS RDS, DigitalOcean Managed DB)
- **Cache**: Managed Redis (AWS ElastiCache, Redis Cloud)
- **Storage**: AWS S3 or equivalent

### 13.2 CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - Checkout code
      - Setup Node.js
      - Install dependencies
      - Run linting
      - Run unit tests
      - Run integration tests
      - Upload coverage reports

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - Build frontend
      - Build backend
      - Build Docker images
      - Push to registry

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - Deploy to production
      - Run smoke tests
      - Notify team
```

### 13.3 Deployment Checklist
- [ ] Environment variables configured
- [ ] Database migrations run
- [ ] SSL certificates installed
- [ ] Domain DNS configured
- [ ] Backup strategy implemented
- [ ] Monitoring and alerting set up
- [ ] Security headers configured
- [ ] Rate limiting enabled
- [ ] Error tracking (Sentry) configured
- [ ] Log aggregation set up
- [ ] Health check endpoints verified
- [ ] Rollback plan documented

---

## 14. Documentation Plan

### 14.1 Technical Documentation
1. **Architecture Documentation**
   - System architecture diagrams
   - Database schema documentation
   - API architecture and flow diagrams

2. **API Documentation**
   - OpenAPI/Swagger specification
   - Endpoint descriptions
   - Request/response examples
   - Authentication guide

3. **Developer Documentation**
   - Setup instructions
   - Development workflow
   - Code style guide
   - Contributing guidelines
   - Testing guide

4. **Deployment Documentation**
   - Environment setup
   - Configuration guide
   - Deployment procedures
   - Backup and restore procedures
   - Troubleshooting guide

### 14.2 User Documentation
1. **User Guide**
   - Getting started tutorial
   - Feature walkthroughs
   - Screenshots and videos
   - FAQ section

2. **Admin Guide**
   - User management
   - System configuration
   - Data migration
   - Security settings

3. **Training Materials**
   - Video tutorials
   - Interactive demos
   - Quick reference cards

---

## 15. Migration from Propeller CRM

### 15.1 Data Migration Strategy

#### Phase 1: Read-Only Integration
- Connect to Propeller API
- Pull all data to local database
- No writes to Propeller (read-only)
- Validate data integrity

#### Phase 2: Dual-Mode Operation
- Read from Propeller API
- Write to both Propeller and local DB
- Maintain data consistency
- Monitor for conflicts

#### Phase 3: Full Ownership (Optional)
- If moving away from Propeller entirely:
  - Export all historical data
  - Migrate to local-only operation
  - Maintain Propeller archive

### 15.2 Migration Steps

1. **Data Assessment**
   ```bash
   - Identify all data entities
   - Map Propeller fields to new schema
   - Identify custom fields
   - Document data transformations needed
   ```

2. **Initial Sync**
   ```bash
   - Full data pull from Propeller API
   - Transform and load to PostgreSQL
   - Validate record counts
   - Check data integrity
   ```

3. **Incremental Sync**
   ```bash
   - Set up scheduled sync jobs
   - Track last sync timestamps
   - Handle updates and deletes
   - Conflict resolution logic
   ```

4. **User Migration**
   ```bash
   - Create user accounts in new system
   - Map Propeller user IDs
   - Set up OAuth tokens
   - Test authentication
   ```

### 15.3 Rollback Plan
- Keep Propeller API as source of truth during transition
- Document rollback procedures
- Maintain dual access during migration period
- User training on new system before full cutover

---

## 16. Project Structure

### 16.1 Monorepo Structure
```
propeller-crm-redesign/
├── README.md
├── docker-compose.yml
├── docker-compose.dev.yml
├── .env.example
├── .gitignore
│
├── frontend/                    # Next.js Frontend
│   ├── src/
│   │   ├── app/                # Next.js App Router
│   │   │   ├── (auth)/        # Auth routes
│   │   │   │   ├── login/
│   │   │   │   └── logout/
│   │   │   ├── (dashboard)/   # Main app routes
│   │   │   │   ├── dashboard/
│   │   │   │   ├── customers/
│   │   │   │   ├── contacts/
│   │   │   │   ├── opportunities/
│   │   │   │   ├── tasks/
│   │   │   │   ├── routes/
│   │   │   │   ├── reports/
│   │   │   │   └── settings/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/         # React Components
│   │   │   ├── ui/            # shadcn/ui components
│   │   │   ├── forms/
│   │   │   ├── tables/
│   │   │   ├── maps/
│   │   │   ├── charts/
│   │   │   └── layouts/
│   │   ├── lib/               # Utilities
│   │   │   ├── api.ts         # API client
│   │   │   ├── auth.ts
│   │   │   └── utils.ts
│   │   ├── hooks/             # Custom React hooks
│   │   ├── store/             # State management
│   │   ├── types/             # TypeScript types
│   │   └── styles/            # Global styles
│   ├── public/
│   ├── package.json
│   ├── tsconfig.json
│   ├── tailwind.config.ts
│   └── next.config.js
│
├── backend/                     # Express Backend
│   ├── src/
│   │   ├── index.ts           # Entry point
│   │   ├── config/            # Configuration
│   │   │   ├── database.ts
│   │   │   ├── redis.ts
│   │   │   └── propeller.ts
│   │   ├── middleware/        # Express middleware
│   │   │   ├── auth.ts
│   │   │   ├── validation.ts
│   │   │   ├── errorHandler.ts
│   │   │   └── rateLimit.ts
│   │   ├── routes/            # API routes
│   │   │   ├── auth.routes.ts
│   │   │   ├── customers.routes.ts
│   │   │   ├── contacts.routes.ts
│   │   │   ├── opportunities.routes.ts
│   │   │   ├── tasks.routes.ts
│   │   │   ├── routes.routes.ts
│   │   │   └── reports.routes.ts
│   │   ├── controllers/       # Route controllers
│   │   ├── services/          # Business logic
│   │   │   ├── auth.service.ts
│   │   │   ├── propeller.service.ts
│   │   │   ├── sync.service.ts
│   │   │   ├── route-optimization.service.ts
│   │   │   └── ...
│   │   ├── models/            # Database models (Prisma)
│   │   ├── utils/             # Utilities
│   │   ├── types/             # TypeScript types
│   │   └── jobs/              # Background jobs
│   │       └── sync.job.ts
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── tests/
│   │   ├── unit/
│   │   └── integration/
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
│
├── shared/                      # Shared code
│   ├── types/                 # Shared TypeScript types
│   └── constants/             # Shared constants
│
├── docs/                       # Documentation
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md
│   ├── USER_GUIDE.md
│   └── DEVELOPMENT.md
│
└── scripts/                    # Utility scripts
    ├── setup-dev.sh
    ├── migrate.sh
    └── deploy.sh
```

---

## 17. Risk Assessment & Mitigation

### 17.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Propeller API changes | Medium | High | Version API calls, maintain changelog, error handling |
| Performance issues with large datasets | Medium | High | Implement pagination, caching, database optimization |
| OAuth token expiry issues | Low | Medium | Robust token refresh logic, error recovery |
| Route optimization complexity | Medium | Medium | Use proven libraries (OR-Tools), start simple |
| Browser compatibility issues | Low | Low | Use modern stack, polyfills where needed |

### 17.2 Business Risks

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Data sync conflicts | Medium | High | Conflict resolution strategy, audit logging |
| User adoption resistance | Medium | High | Intuitive UI, training, gradual rollout |
| Feature parity gaps | Low | Medium | Thorough requirements gathering, iterative feedback |
| Security vulnerabilities | Low | Critical | Security audits, penetration testing, best practices |

### 17.3 Mitigation Strategies
1. **Regular Testing**: Continuous testing at all levels
2. **Staged Rollout**: Beta testing with small user group
3. **Monitoring**: Real-time monitoring and alerting
4. **Documentation**: Comprehensive docs for all aspects
5. **Backup Plan**: Ability to revert to Propeller if needed
6. **Communication**: Regular stakeholder updates

---

## 18. Success Metrics

### 18.1 Technical KPIs
- **Performance**:
  - Page load time < 2 seconds
  - API response time < 200ms (p95)
  - 99.9% uptime

- **Quality**:
  - Test coverage > 80%
  - Zero critical security vulnerabilities
  - < 5 bugs per release

- **Scalability**:
  - Support 100+ concurrent users
  - Handle 10,000+ customers
  - Process 1,000+ routes per day

### 18.2 User Experience KPIs
- **Adoption**:
  - 90% user adoption within 3 months
  - < 30 minute learning curve

- **Satisfaction**:
  - User satisfaction score > 4.5/5
  - Support ticket reduction by 40%

- **Productivity**:
  - 30% reduction in time to complete common tasks
  - 50% faster route planning
  - 25% increase in customer interactions tracked

### 18.3 Business KPIs
- **ROI**:
  - 20% improvement in sales rep productivity
  - 15% increase in customer visit frequency
  - 10% reduction in travel time/costs

- **Data Quality**:
  - 99% data sync accuracy
  - < 1% duplicate records
  - Complete activity tracking

---

## 19. Next Steps

### Immediate Actions (Week 1)
1. **Stakeholder Approval**: Review and approve this plan
2. **Access & Credentials**: Obtain Propeller API credentials and documentation
3. **Team Assembly**: Assign developers and define roles
4. **Environment Setup**: Set up development infrastructure
5. **Tool Selection**: Finalize any undecided technology choices

### Short-term Actions (Weeks 2-4)
1. **API Exploration**: Thoroughly test Propeller API endpoints
2. **Database Setup**: Create PostgreSQL database and run migrations
3. **Authentication POC**: Build OAuth integration proof-of-concept
4. **UI Mockups**: Create high-fidelity design mockups for approval
5. **Sprint Planning**: Break down Phase 1 into sprint tasks

### Questions to Address
1. **Propeller API**:
   - Full API documentation available?
   - Rate limits on API calls?
   - Webhook support for real-time updates?
   - Sandbox environment for testing?

2. **Requirements**:
   - Any specific custom fields needed?
   - Integration with other systems (email, calendar)?
   - Branding requirements (logo, colors)?
   - Custom reporting needs?

3. **Infrastructure**:
   - Preferred hosting provider?
   - Budget for infrastructure?
   - Existing domain/SSL certificates?
   - Backup and disaster recovery requirements?

---

## 20. Budget & Timeline Summary

### Timeline Overview
- **Phase 1 (Foundation)**: 3 weeks
- **Phase 2 (Core CRM)**: 3 weeks
- **Phase 3 (Extended CRM)**: 3 weeks
- **Phase 4 (Route Mapping)**: 3 weeks
- **Phase 5 (Advanced Features)**: 3 weeks
- **Phase 6 (Polish & Deployment)**: 3 weeks
- **Total**: ~18 weeks (4.5 months)

### Team Requirements
- **Frontend Developer**: 1 full-time
- **Backend Developer**: 1 full-time
- **Full-Stack Developer**: 1 full-time (can assist both)
- **UI/UX Designer**: 0.5 time (first 6 weeks)
- **QA Engineer**: 0.5 time (last 8 weeks)
- **Project Manager**: 0.25 time (throughout)

### Infrastructure Costs (Monthly Estimates)
- **Hosting (VPS/PaaS)**: $50-200/month
- **Database (Managed PostgreSQL)**: $25-100/month
- **Redis Cache**: $10-30/month
- **Object Storage (S3)**: $5-20/month
- **Monitoring/Logging**: $20-50/month
- **Domain & SSL**: $15/month
- **Total**: ~$125-415/month

### Third-Party Services (Optional)
- **Maps API** (Google Maps): $200-500/month (depending on usage)
- **Error Tracking** (Sentry): $0-29/month (Developer plan)
- **Email Service** (SendGrid): $0-20/month
- **SMS Notifications** (Twilio): Variable

---

## Conclusion

This plan provides a comprehensive roadmap for building a modern, enhanced version of the Propeller CRM system. The phased approach allows for iterative development, early feedback, and risk mitigation.

**Key Strengths:**
- ✅ Maintains full integration with existing Propeller system
- ✅ Modern, responsive UI with better UX
- ✅ Advanced route mapping and optimization
- ✅ Enhanced reporting and analytics
- ✅ Scalable architecture
- ✅ Comprehensive security measures

**Next Step**: Review this plan, gather feedback, and proceed with Phase 1 implementation upon approval.

---

**Document Version**: 1.0
**Last Updated**: 2025-11-11
**Status**: Draft - Awaiting Approval
