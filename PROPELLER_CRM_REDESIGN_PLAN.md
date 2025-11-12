# Propeller CRM Redesign - Comprehensive Implementation Plan

## 1. Project Overview

### 1.1 Objectives
- Create a modern, functional copy of Propeller CRM with improved design and UX
- Maintain full compatibility with existing Propeller API and database
- Enhance existing CRM features with modern capabilities
- Develop advanced route mapping and optimization features
- **Integrate AI capabilities** for report polishing, data insights, and automation
- Implement role-based AI access for field users and administrators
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
│  - AI Integration Service (Multi-Provider)                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┬────────────────┐
        │               │               │                │
        ▼               ▼               ▼                ▼
┌──────────────┐ ┌────────────┐ ┌──────────────┐ ┌─────────────┐
│   Local DB   │ │ Propeller  │ │ Cache Layer  │ │ AI Providers│
│ (PostgreSQL) │ │   API      │ │ (Redis)      │ │ - DeepSeek  │
│              │ │            │ │              │ │ - GPT       │
│              │ │            │ │              │ │ - Gemini    │
│              │ │            │ │              │ │ - Qwen      │
└──────────────┘ └────────────┘ └──────────────┘ └─────────────┘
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
- **AI Integration**: Multi-provider AI service (DeepSeek, GPT, Gemini, Qwen)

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
  },
  "ai": {
    "openai": "^4.20.0",
    "@google/generative-ai": "^0.2.0",
    "anthropic": "^0.10.0",
    "axios": "^1.6.0"
  }
}
```

**Note**: DeepSeek and Qwen typically use OpenAI-compatible APIs, so the `openai` SDK can be used with custom base URLs.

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

## 7. AI Integration & Intelligent Automation

### 7.1 Overview

The CRM will integrate multiple AI providers to enhance productivity, automate tasks, and provide intelligent insights. Super admins can grant AI access to field users for specific features like report polishing.

### 7.2 Supported AI Providers

#### Multi-Provider Architecture
```typescript
interface AIProvider {
  name: 'deepseek' | 'gpt' | 'gemini' | 'qwen';
  apiKey: string;
  baseUrl: string;
  model: string;
  enabled: boolean;
}
```

#### Provider Details

1. **DeepSeek**
   - **Models**: deepseek-chat, deepseek-coder
   - **API**: OpenAI-compatible REST API
   - **Base URL**: https://api.deepseek.com/v1
   - **Use Cases**: Code generation, technical analysis, cost-effective reasoning
   - **Cost**: ~$0.14/$1.10 per 1M tokens (input/output)

2. **GPT (OpenAI)**
   - **Models**: gpt-4o, gpt-4-turbo, gpt-3.5-turbo
   - **API**: OpenAI REST API
   - **Base URL**: https://api.openai.com/v1
   - **Use Cases**: Natural language processing, creative content, complex reasoning
   - **Cost**: Varies by model ($2.50-$15 per 1M tokens)

3. **Gemini (Google)**
   - **Models**: gemini-2.0-flash-exp, gemini-1.5-pro, gemini-1.5-flash
   - **API**: Google Generative AI API
   - **Base URL**: https://generativelanguage.googleapis.com/v1
   - **Use Cases**: Multimodal analysis, fast responses, long context
   - **Cost**: Free tier available, then $0.15-$7 per 1M tokens

4. **Qwen (Alibaba)**
   - **Models**: qwen-turbo, qwen-plus, qwen-max
   - **API**: OpenAI-compatible or Dashscope API
   - **Base URL**: https://dashscope.aliyuncs.com/compatible-mode/v1
   - **Use Cases**: Multilingual support, Chinese language excellence
   - **Cost**: Competitive pricing, varies by region

### 7.3 AI Features & Use Cases

#### 7.3.1 Report Polishing (Field Users + Admins)
**Access Control**: Can be enabled by super admins for field users

**Capabilities**:
- **Grammar & Style Correction**: Fix typos, improve readability
- **Professional Tone**: Rewrite casual notes in professional language
- **Summarization**: Condense long reports into executive summaries
- **Expansion**: Add detail and context to brief notes
- **Translation**: Multi-language support for international teams

**Implementation**:
```typescript
// Report polishing endpoint
POST /api/ai/polish-report
{
  "reportId": "uuid",
  "content": "original report text",
  "action": "correct" | "summarize" | "expand" | "translate",
  "provider": "deepseek" | "gpt" | "gemini" | "qwen",
  "targetLanguage": "en" | "es" | "fr" | "zh" // for translation
}

Response:
{
  "polishedContent": "improved text",
  "provider": "gpt",
  "model": "gpt-4o",
  "tokensUsed": 450,
  "cost": 0.0023
}
```

**UI/UX**:
- AI polish button in report editor
- Side-by-side comparison (original vs polished)
- Accept/reject changes
- Provider selection dropdown (if user has access to multiple)

#### 7.3.2 Smart Data Insights (Admin Only)
**Access Control**: Admin role required

**Capabilities**:
- **Sales Forecasting**: Predict revenue based on pipeline data
- **Customer Segmentation**: AI-driven customer grouping
- **Churn Prediction**: Identify at-risk customers
- **Opportunity Scoring**: AI-based lead scoring
- **Sentiment Analysis**: Analyze customer communication tone
- **Anomaly Detection**: Flag unusual patterns in data

**Implementation**:
```typescript
// Data insights endpoint
POST /api/ai/insights
{
  "type": "forecast" | "segment" | "churn" | "score" | "sentiment",
  "entityType": "customer" | "opportunity" | "activity",
  "entityId": "uuid",
  "timeframe": "30d" | "90d" | "1y",
  "provider": "gpt"
}
```

#### 7.3.3 Intelligent Email Drafting (Field Users + Admins)
**Access Control**: Enabled by super admin

**Capabilities**:
- **Email Generation**: Draft emails based on context
- **Response Suggestions**: Quick replies to customer emails
- **Follow-up Reminders**: AI suggests follow-up content
- **Tone Adjustment**: Formal, casual, persuasive styles

**Implementation**:
```typescript
POST /api/ai/draft-email
{
  "context": {
    "customerId": "uuid",
    "previousEmails": [],
    "purpose": "follow-up" | "proposal" | "meeting-request"
  },
  "tone": "formal" | "casual" | "persuasive",
  "provider": "gpt"
}
```

#### 7.3.4 Meeting Notes Summarization (Field Users + Admins)
**Access Control**: Enabled by super admin

**Capabilities**:
- **Transcript to Summary**: Convert meeting notes to structured summaries
- **Action Item Extraction**: Automatically identify tasks
- **Key Points Highlighting**: Extract main discussion points
- **Next Steps Generation**: Suggest follow-up actions

**Implementation**:
```typescript
POST /api/ai/summarize-meeting
{
  "notes": "long meeting transcript...",
  "extractActionItems": true,
  "provider": "deepseek"
}

Response:
{
  "summary": "Executive summary...",
  "keyPoints": ["point 1", "point 2"],
  "actionItems": [
    { "task": "Follow up with client", "assignee": "John", "dueDate": "2025-11-15" }
  ],
  "nextSteps": ["Schedule demo", "Send proposal"]
}
```

#### 7.3.5 Customer Communication Assistant (Admin Only)
**Access Control**: Admin role required

**Capabilities**:
- **Conversation Analysis**: Analyze customer interactions
- **Response Quality Scoring**: Evaluate rep responses
- **Best Practice Suggestions**: Recommend improvements
- **Objection Handling**: Suggest responses to common objections

#### 7.3.6 Route Optimization Enhancement (Admin Only)
**Access Control**: Admin role required

**Capabilities**:
- **Predictive Visit Duration**: AI estimates based on historical data
- **Best Visit Time Suggestions**: Analyze customer preferences
- **Route Commentary**: Natural language route descriptions
- **Alternative Route Reasoning**: Explain why alternative routes suggested

### 7.4 Role-Based AI Access Control

#### User Roles & Permissions

```typescript
enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  MANAGER = 'manager',
  FIELD_USER = 'field_user',
  VIEWER = 'viewer'
}

interface AIPermissions {
  userId: string;
  role: UserRole;
  aiAccess: {
    enabled: boolean;
    providers: Array<'deepseek' | 'gpt' | 'gemini' | 'qwen'>;
    features: {
      reportPolishing: boolean;
      emailDrafting: boolean;
      meetingNotes: boolean;
      dataInsights: boolean;
      customerAnalysis: boolean;
      routeOptimization: boolean;
    };
    monthlyTokenLimit?: number;
    costLimit?: number; // USD per month
  };
}
```

#### Permission Matrix

| Feature | Super Admin | Admin | Manager | Field User* | Viewer |
|---------|------------|-------|---------|-------------|--------|
| Report Polishing | ✅ | ✅ | ✅ | 🔓 | ❌ |
| Email Drafting | ✅ | ✅ | ✅ | 🔓 | ❌ |
| Meeting Summarization | ✅ | ✅ | ✅ | 🔓 | ❌ |
| Data Insights | ✅ | ✅ | 🔓 | ❌ | ❌ |
| Customer Analysis | ✅ | ✅ | ❌ | ❌ | ❌ |
| Route AI Enhancement | ✅ | ✅ | ❌ | ❌ | ❌ |
| Manage AI Access | ✅ | ❌ | ❌ | ❌ | ❌ |
| View AI Usage Stats | ✅ | ✅ | ✅ | 🔓 | ❌ |

**Legend**:
- ✅ = Always allowed
- ❌ = Not allowed
- 🔓 = Can be enabled by Super Admin

#### Super Admin Controls

**AI Access Management Interface**:
```typescript
// Super admin can grant/revoke AI access
POST /api/admin/users/:userId/ai-access
{
  "enabled": true,
  "providers": ["deepseek", "gpt"],
  "features": {
    "reportPolishing": true,
    "emailDrafting": true,
    "meetingNotes": true,
    "dataInsights": false
  },
  "limits": {
    "monthlyTokens": 100000,
    "monthlyCost": 10.00
  }
}
```

**UI Components**:
1. **User Management Page**:
   - Toggle AI access per user
   - Select which providers they can use
   - Enable/disable specific features
   - Set usage limits

2. **AI Usage Dashboard**:
   - Total API calls per provider
   - Cost breakdown by user
   - Most used features
   - Token consumption trends

### 7.5 Technical Implementation

#### 7.5.1 AI Service Architecture

```typescript
// backend/src/services/ai/ai-provider.service.ts

interface AIRequest {
  prompt: string;
  systemPrompt?: string;
  maxTokens?: number;
  temperature?: number;
  userId: string;
}

interface AIResponse {
  content: string;
  provider: string;
  model: string;
  tokensUsed: number;
  cost: number;
  latency: number;
}

class AIProviderService {
  private providers: Map<string, AIProvider>;

  async generate(request: AIRequest, provider: string): Promise<AIResponse> {
    // 1. Check user permissions
    await this.checkPermissions(request.userId, provider);

    // 2. Check usage limits
    await this.checkUsageLimits(request.userId);

    // 3. Call AI provider
    const response = await this.callProvider(provider, request);

    // 4. Log usage
    await this.logUsage(request.userId, provider, response);

    // 5. Return response
    return response;
  }

  private async callProvider(provider: string, request: AIRequest) {
    switch(provider) {
      case 'deepseek':
        return this.callDeepSeek(request);
      case 'gpt':
        return this.callOpenAI(request);
      case 'gemini':
        return this.callGemini(request);
      case 'qwen':
        return this.callQwen(request);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  }

  private async callDeepSeek(request: AIRequest) {
    const openai = new OpenAI({
      apiKey: process.env.DEEPSEEK_API_KEY,
      baseURL: 'https://api.deepseek.com/v1'
    });

    const completion = await openai.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: request.systemPrompt || '' },
        { role: 'user', content: request.prompt }
      ],
      max_tokens: request.maxTokens || 1000,
      temperature: request.temperature || 0.7
    });

    return {
      content: completion.choices[0].message.content,
      provider: 'deepseek',
      model: 'deepseek-chat',
      tokensUsed: completion.usage.total_tokens,
      cost: this.calculateCost('deepseek', completion.usage),
      latency: 0 // measure actual latency
    };
  }

  private async callOpenAI(request: AIRequest) {
    // Similar implementation for OpenAI
  }

  private async callGemini(request: AIRequest) {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });

    const result = await model.generateContent(request.prompt);
    const response = result.response;

    return {
      content: response.text(),
      provider: 'gemini',
      model: 'gemini-2.0-flash-exp',
      tokensUsed: response.usageMetadata?.totalTokenCount || 0,
      cost: this.calculateCost('gemini', response.usageMetadata),
      latency: 0
    };
  }

  private async callQwen(request: AIRequest) {
    // Qwen with OpenAI-compatible API
    const openai = new OpenAI({
      apiKey: process.env.QWEN_API_KEY,
      baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    });

    // Similar to DeepSeek implementation
  }
}
```

#### 7.5.2 Prompt Engineering

**Report Polishing Prompt Template**:
```typescript
const REPORT_POLISH_PROMPT = `
You are a professional business writing assistant. Your task is to improve the following report.

Action: {{action}} (correct/summarize/expand)
Original Report:
---
{{content}}
---

Instructions:
- Maintain factual accuracy
- Keep the core message intact
- Improve clarity and readability
- Use professional business language
- ${action === 'summarize' ? 'Create a concise executive summary' : ''}
- ${action === 'expand' ? 'Add relevant context and details' : ''}
- ${action === 'correct' ? 'Fix grammar, spelling, and style issues' : ''}

Improved Report:
`;
```

**Meeting Summarization Prompt Template**:
```typescript
const MEETING_SUMMARY_PROMPT = `
Analyze the following meeting notes and provide a structured summary.

Meeting Notes:
---
{{notes}}
---

Please provide:
1. Executive Summary (2-3 sentences)
2. Key Discussion Points (bullet list)
3. Decisions Made (bullet list)
4. Action Items (with suggested assignees if mentioned)
5. Next Steps

Format the response as JSON:
{
  "summary": "...",
  "keyPoints": [],
  "decisions": [],
  "actionItems": [{ "task": "", "assignee": "", "priority": "high|medium|low" }],
  "nextSteps": []
}
`;
```

### 7.6 Database Schema for AI Features

```sql
-- AI Provider Configuration (Admin only)
CREATE TABLE ai_providers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE, -- deepseek, gpt, gemini, qwen
    api_key_encrypted TEXT NOT NULL,
    base_url VARCHAR(255),
    default_model VARCHAR(100),
    enabled BOOLEAN DEFAULT true,
    rate_limit_per_minute INTEGER DEFAULT 60,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User AI Permissions
CREATE TABLE user_ai_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    ai_enabled BOOLEAN DEFAULT false,
    allowed_providers JSONB DEFAULT '[]', -- ["deepseek", "gpt"]
    allowed_features JSONB DEFAULT '{}', -- {"reportPolishing": true, ...}
    monthly_token_limit INTEGER,
    monthly_cost_limit DECIMAL(10, 2),
    granted_by UUID REFERENCES users(id),
    granted_at TIMESTAMP DEFAULT NOW(),
    revoked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id)
);

-- AI Usage Logs
CREATE TABLE ai_usage_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    provider VARCHAR(50) NOT NULL,
    model VARCHAR(100),
    feature VARCHAR(100), -- report_polish, email_draft, etc.
    prompt_tokens INTEGER,
    completion_tokens INTEGER,
    total_tokens INTEGER,
    cost DECIMAL(10, 4),
    latency_ms INTEGER,
    entity_type VARCHAR(50), -- report, email, meeting, etc.
    entity_id UUID,
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- AI Generated Content (for audit trail)
CREATE TABLE ai_generated_content (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    provider VARCHAR(50),
    feature VARCHAR(100),
    original_content TEXT,
    generated_content TEXT,
    accepted BOOLEAN, -- user accepted or rejected
    entity_type VARCHAR(50),
    entity_id UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_ai_usage_logs_user ON ai_usage_logs(user_id);
CREATE INDEX idx_ai_usage_logs_created ON ai_usage_logs(created_at);
CREATE INDEX idx_ai_usage_logs_provider ON ai_usage_logs(provider);
CREATE INDEX idx_user_ai_permissions_user ON user_ai_permissions(user_id);
```

### 7.7 Cost Management & Monitoring

#### Cost Tracking
```typescript
// Real-time cost calculation
interface CostCalculator {
  calculateCost(provider: string, usage: TokenUsage): number;
  getUserMonthlyCost(userId: string): Promise<number>;
  getOrganizationMonthlyCost(): Promise<number>;
  predictMonthlyCost(currentUsage: number, daysElapsed: number): number;
}

// Cost per provider (example rates)
const COST_PER_1M_TOKENS = {
  deepseek: { input: 0.14, output: 1.10 },
  'gpt-4o': { input: 2.50, output: 10.00 },
  'gpt-3.5-turbo': { input: 0.50, output: 1.50 },
  'gemini-flash': { input: 0.15, output: 0.60 },
  qwen: { input: 0.20, output: 0.80 }
};
```

#### Usage Alerts
```typescript
// Alert super admins when thresholds reached
interface UsageAlert {
  type: 'user_limit' | 'org_limit' | 'cost_spike';
  userId?: string;
  currentUsage: number;
  limit: number;
  percentage: number;
}

// Send alert when user reaches 80% of limit
// Send alert when org reaches 90% of budget
```

### 7.8 UI/UX for AI Features

#### AI Polish Button Component
```typescript
// Example React component
interface AIPolishButtonProps {
  content: string;
  onPolished: (polishedContent: string) => void;
  feature: 'report' | 'email' | 'note';
}

const AIPolishButton: React.FC<AIPolishButtonProps> = ({ content, onPolished, feature }) => {
  const [loading, setLoading] = useState(false);
  const [showDiff, setShowDiff] = useState(false);
  const { user } = useAuth();

  // Check if user has AI access
  const hasAIAccess = user.aiPermissions?.features?.reportPolishing;

  if (!hasAIAccess) return null;

  const handlePolish = async (action: 'correct' | 'summarize' | 'expand') => {
    setLoading(true);
    const result = await api.post('/api/ai/polish-report', {
      content,
      action,
      provider: user.preferredAIProvider || 'deepseek'
    });
    setShowDiff(true);
    onPolished(result.polishedContent);
    setLoading(false);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={loading}>
          <Sparkles className="mr-2 h-4 w-4" />
          {loading ? 'Processing...' : 'AI Polish'}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => handlePolish('correct')}>
          Fix Grammar & Style
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handlePolish('summarize')}>
          Summarize
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handlePolish('expand')}>
          Expand Details
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
```

#### Super Admin AI Management Interface
```
┌─────────────────────────────────────────────────────────┐
│  AI Access Management                                    │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  User: John Doe (Field User)                           │
│                                                          │
│  ☑ Enable AI Access                                    │
│                                                          │
│  Allowed Providers:                                     │
│  ☑ DeepSeek (Cost-effective)                           │
│  ☑ GPT-3.5 Turbo                                       │
│  ☐ GPT-4 (Premium)                                     │
│  ☐ Gemini                                              │
│  ☐ Qwen                                                │
│                                                          │
│  Allowed Features:                                      │
│  ☑ Report Polishing                                    │
│  ☑ Email Drafting                                      │
│  ☑ Meeting Summarization                               │
│  ☐ Data Insights (Admin only)                         │
│                                                          │
│  Usage Limits:                                          │
│  Monthly Tokens: [100,000] tokens                      │
│  Monthly Cost:   [$10.00] USD                          │
│                                                          │
│  Current Usage This Month:                             │
│  Tokens Used: 24,500 / 100,000 (25%)                  │
│  Cost: $2.34 / $10.00 (23%)                           │
│                                                          │
│  [Save Changes]  [View Usage History]                  │
└─────────────────────────────────────────────────────────┘
```

### 7.9 Security & Privacy Considerations

#### Data Privacy
- **No Training**: Opt-out of model training (use OpenAI's no-training tier)
- **Data Retention**: AI provider doesn't store requests (zero retention)
- **PII Filtering**: Strip sensitive data before sending to AI
- **Encryption**: All API calls over HTTPS/TLS
- **Audit Trail**: Log all AI interactions

#### Content Filtering
```typescript
// Before sending to AI, filter sensitive data
interface ContentFilter {
  removePII(content: string): string;
  redactSensitiveInfo(content: string): string;
  checkContentPolicy(content: string): boolean;
}

// Example filters
- Remove credit card numbers
- Redact SSN/Tax IDs
- Mask email addresses (optional)
- Remove internal system IDs
```

#### Rate Limiting
```typescript
// Prevent abuse
const AI_RATE_LIMITS = {
  field_user: {
    requests_per_hour: 20,
    requests_per_day: 100
  },
  admin: {
    requests_per_hour: 100,
    requests_per_day: 500
  },
  super_admin: {
    requests_per_hour: 200,
    requests_per_day: 1000
  }
};
```

### 7.10 Future AI Enhancements

**Planned Features**:
1. **Voice to Text**: Meeting transcription with AI summarization
2. **Image Analysis**: OCR and analysis of business cards, documents
3. **Predictive Routing**: AI suggests optimal routes based on ML
4. **Chatbot Assistant**: Conversational AI for CRM queries
5. **Automated Reporting**: AI generates reports automatically
6. **Smart Recommendations**: Next best action suggestions
7. **Customer Intent Detection**: Analyze customer signals
8. **Competitive Intelligence**: AI-powered market analysis

---

## 8. Advanced Route Mapping Features

### 8.1 Route Planning & Optimization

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

## 9. UI/UX Design Principles

### 9.1 Design Philosophy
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

## 10. Development Phases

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

### Phase 5: Advanced Features & AI Integration (Weeks 13-16)
**Deliverables:**
- ✅ Advanced reporting and analytics
- ✅ Territory management
- ✅ Team collaboration features
- ✅ Route analytics
- ✅ Notifications system
- ✅ **AI Integration (Multi-Provider)**
- ✅ **Role-based AI access control**
- ✅ **AI report polishing for field users**

**Tasks:**
1. Build custom report builder
2. Create territory management interface
3. Implement @mentions and notifications
4. Build route analytics dashboard
5. Add scheduled report delivery
6. Create team calendar view
7. Implement real-time updates (WebSocket/SSE)
8. **Integrate AI providers (DeepSeek, GPT, Gemini, Qwen)**
9. **Build AI service layer with permission checking**
10. **Implement report polishing feature**
11. **Create super admin AI management interface**
12. **Add AI usage tracking and cost monitoring**

### Phase 6: Polish & Optimization (Weeks 17-19)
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

## 11. Security Considerations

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

## 12. Testing Strategy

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

## 13. Performance Optimization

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

## 14. Deployment Strategy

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

## 15. Documentation Plan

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

## 16. Migration from Propeller CRM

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

## 17. Project Structure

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

## 18. Risk Assessment & Mitigation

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

## 19. Success Metrics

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

## 20. Next Steps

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

## 21. Budget & Timeline Summary

### Timeline Overview
- **Phase 1 (Foundation)**: 3 weeks
- **Phase 2 (Core CRM)**: 3 weeks
- **Phase 3 (Extended CRM)**: 3 weeks
- **Phase 4 (Route Mapping)**: 3 weeks
- **Phase 5 (Advanced Features & AI Integration)**: 4 weeks
- **Phase 6 (Polish & Deployment)**: 3 weeks
- **Total**: ~19 weeks (4.75 months)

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

### AI Services Costs (Variable, Usage-Based)
**Cost depends on usage patterns. Estimates below assume moderate usage:**

- **DeepSeek API**: $20-100/month
  - Most cost-effective option (~$0.14-$1.10 per 1M tokens)
  - Recommended for field users with report polishing

- **GPT (OpenAI)**: $50-300/month
  - GPT-3.5 Turbo: $10-50/month (field users)
  - GPT-4: $100-500/month (admin insights only)

- **Gemini (Google)**: $0-100/month
  - Free tier available for low usage
  - Flash models very cost-effective ($0.15-$0.60 per 1M tokens)

- **Qwen (Alibaba)**: $20-80/month
  - Similar pricing to DeepSeek
  - Good for multilingual support

**Total AI Costs Estimate**: $50-300/month (varies by team size and usage)

**Cost Control Strategies**:
- Set per-user monthly token limits
- Use DeepSeek/Gemini Flash for field users (most cost-effective)
- Reserve GPT-4 for admin-only advanced insights
- Monitor usage dashboard and adjust limits
- Expected cost per field user: $5-15/month with limits

---

## Conclusion

This plan provides a comprehensive roadmap for building a modern, enhanced version of the Propeller CRM system. The phased approach allows for iterative development, early feedback, and risk mitigation.

**Key Strengths:**
- ✅ Maintains full integration with existing Propeller system
- ✅ Modern, responsive UI with better UX
- ✅ Advanced route mapping and optimization
- ✅ **Multi-provider AI integration (DeepSeek, GPT, Gemini, Qwen)**
- ✅ **Role-based AI access control for field users**
- ✅ **AI-powered report polishing and automation**
- ✅ Enhanced reporting and analytics
- ✅ Scalable architecture
- ✅ Comprehensive security measures

**Next Step**: Review this plan, gather feedback, and proceed with Phase 1 implementation upon approval.

---

**Document Version**: 2.0
**Last Updated**: 2025-11-12
**Status**: Draft - Awaiting Approval

**Version 2.0 Updates**:
- Added comprehensive AI integration section (Section 7)
- Integrated DeepSeek, GPT, Gemini, and Qwen AI providers
- Implemented role-based AI access control for field users
- Added AI-powered report polishing capabilities
- Included AI cost estimates and usage monitoring
- Extended Phase 5 to include AI integration (4 weeks)
- Updated total timeline to 19 weeks
