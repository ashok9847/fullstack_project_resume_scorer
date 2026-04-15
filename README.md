# Resume Analyser (MERN Edition)
# Resume Scorer 🎯
 
AI-powered resume analysis platform built as a TypeScript monorepo using the MERN stack.
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=flat&logo=graphql&logoColor=white)](https://graphql.org/)
[![Kafka](https://img.shields.io/badge/Apache%20Kafka-231F20?style=flat&logo=apache-kafka&logoColor=white)](https://kafka.apache.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)
 
## Tech Stack
AI-powered resume analysis platform built as a TypeScript monorepo. Upload resumes, get AI-powered scoring, and track analytics with event-driven architecture.
 
- **Monorepo**: Turborepo + npm workspaces
- **Frontend**: Next.js (React)
- **Backend API**: Express + Apollo GraphQL
- **Database**: MongoDB + Mongoose
- **Event Bus**: Kafka
- **Analytics**: ClickHouse
- **Cache**: Redis
- **Auth/Storage**: Supabase
## 📋 Table of Contents
 
## Setup
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Repository Structure](#repository-structure)
- [Environment Variables](#environment-variables)
- [Services Overview](#services-overview)
- [Setup](#setup)
- [Development Workflow](#development-workflow)
- [API Documentation](#api-documentation)
- [Troubleshooting](#troubleshooting)
- [Testing](#testing)
 
1. Start Infrastructure:
## 🏗️ Architecture

```mermaid
graph TB
    User[User/Browser] -->|HTTP/GraphQL| NextJS[Next.js Frontend<br/>Port: 3000]
    NextJS -->|GraphQL Queries| APIGateway[API Gateway<br/>Port: 4000]
    APIGateway -->|Auth| Supabase[(Supabase Auth)]
    APIGateway -->|Resume Upload| ResumeService[Resume Processor<br/>Port: 4001]
    APIGateway -->|Analytics| AnalyticsService[Analytics Service<br/>Port: 4002]
    ResumeService -->|Store| MongoDB[(MongoDB)]
    ResumeService -->|Events| Kafka[Apache Kafka]
    AnalyticsService -->|Read| ClickHouse[(ClickHouse)]
    Kafka -->|Consume| AnalyticsService
    APIGateway -->|Cache| Redis[(Redis)]
    
    style User fill:#e1f5fe
    style MongoDB fill:#e8f5e9
    style ClickHouse fill:#fff3e0
    style Kafka fill:#fce4ec
```

### Data Flow

1. **Authentication**: User authenticates via Supabase Auth (JWT tokens)
2. **Resume Upload**: Frontend → API Gateway → Resume Processor Service → MongoDB
3. **Event Processing**: Resume Processor publishes events to Kafka
4. **Analytics**: Analytics Service consumes Kafka events → Writes to ClickHouse
5. **Querying**: Frontend queries analytics via API Gateway → ClickHouse

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Monorepo** | Turborepo + npm workspaces |
| **Frontend** | Next.js 14 (React, TypeScript) |
| **API Gateway** | Express + Apollo GraphQL |
| **Database** | MongoDB (Mongoose ODM) |
| **Analytics DB** | ClickHouse |
| **Event Bus** | Apache Kafka |
| **Cache** | Redis |
| **Auth/Storage** | Supabase |
| **Containerization** | Docker + Docker Compose |

## 📁 Repository Structure

```
.
├── apps/
│   └── web/                    # Next.js frontend application
│       ├── app/                  # App router pages
│       ├── components/           # React components
│       └── lib/                  # Utilities, GraphQL client
├── services/
│   ├── api-gateway/            # Express + Apollo GraphQL gateway
│   │   ├── src/
│   │   │   ├── schema/           # GraphQL type definitions
│   │   │   ├── resolvers/        # GraphQL resolvers
│   │   │   └── index.ts          # Server entry
│   │   └── Dockerfile
│   ├── resume-processor/       # Resume analysis microservice
│   │   ├── src/
│   │   │   ├── handlers/         # Resume processing logic
│   │   │   ├── models/           # Mongoose models
│   │   │   └── index.ts
│   │   └── Dockerfile
│   └── analytics-service/        # ClickHouse analytics service
│       ├── src/
│       │   ├── consumers/        # Kafka consumers
│       │   ├── queries/          # ClickHouse queries
│       │   └── index.ts
│       └── Dockerfile
├── packages/
│   ├── ui/                     # Shared UI components
│   │   └── src/
│   │       ├── components/       # Button, Input, Card, etc.
│   │       └── code.tsx          # Code component
│   ├── db/                     # Database schemas & clients
│   │   ├── clickhouse/
│   │   │   └── schema.sql        # ClickHouse table definitions
│   │   └── mongodb/
│   │       └── connection.ts     # MongoDB connection
│   ├── types/                  # Shared TypeScript types
│   └── config/                 # Shared ESLint/TS configs
├── docker-compose.yml          # Infrastructure services
├── turbo.json                  # Turborepo configuration
└── package.json                # Root workspace config
```

## 🔐 Environment Variables

Create `.env` files in respective directories. See `.env.example` files in each service for reference.

### Global Infrastructure

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `MONGODB_URI` | MongoDB connection string | ✅ | `mongodb://localhost:27017/resume_scorer` |
| `REDIS_URL` | Redis connection URL | ✅ | `redis://localhost:6379` |
| `KAFKA_BROKERS` | Kafka broker list | ✅ | `localhost:9092` |
| `CLICKHOUSE_URL` | ClickHouse connection URL | ✅ | `http://localhost:8123` |
| `CLICKHOUSE_USER` | ClickHouse username | ❌ | `default` |
| `CLICKHOUSE_PASSWORD` | ClickHouse password | ❌ | - |

### Supabase Configuration

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | ✅ |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | ✅ |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side) | ✅ |

### Service-Specific

| Variable | Service | Description | Default |
|----------|---------|-------------|---------|
| `PORT` | API Gateway | GraphQL server port | `4000` |
| `RESUME_SERVICE_PORT` | Resume Processor | Service port | `4001` |
| `ANALYTICS_SERVICE_PORT` | Analytics | Service port | `4002` |
| `JWT_SECRET` | API Gateway | JWT signing secret | - |
| `OPENAI_API_KEY` | Resume Processor | AI analysis API key | - |

## 🚀 Services Overview

| Service | Port | Description | Dependencies |
|---------|------|-------------|------------|
| `apps/web` | 3000 | Next.js frontend with App Router | API Gateway |
| `services/api-gateway` | 4000 | GraphQL API Gateway | MongoDB, Redis, Kafka |
| `services/resume-processor` | 4001 | Resume upload & AI analysis | MongoDB, Kafka |
| `services/analytics-service` | 4002 | Analytics aggregation | ClickHouse, Kafka |
| `packages/ui` | - | Shared React components | - |
| `packages/db` | - | Database schemas & connections | - |

## 🏁 Setup

### Prerequisites

- Node.js >= 18
- Docker & Docker Compose
- npm >= 10

### 1. Start Infrastructure Services

Start all infrastructure containers (MongoDB, Kafka, ClickHouse, Redis, Zookeeper):

```bash
docker compose up -d
```

Verify services are running:
```bash
docker compose ps
```

### 2. Initialize ClickHouse Schema

Run the schema initialization script:

```bash
```

Or manually:
```bash
docker exec -i resume_clickhouse clickhouse-client --multiquery < packages/db/clickhouse/schema.sql
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Copy example environment files and fill in your values:

```bash
cp apps/web/.env.example apps/web/.env.local
```

### 5. Start Development Servers

**Start all services (recommended):**
```bash
npm run dev
```

**Or start specific services:**
```bash
# Frontend only
npx turbo run dev --filter=web

# API Gateway only
npx turbo run dev --filter=api-gateway

# Resume processor only
npx turbo run dev --filter=resume-processor
```

Access the application:
- Frontend: http://localhost:3000
- GraphQL Playground: http://localhost:4000/graphql

## 💻 Development Workflow

### Running Individual Services

Use Turborepo filters to run specific services:

```bash
# Run web app and its dependencies
npx turbo run dev --filter=web...

# Run only the API gateway
npx turbo run dev --filter=api-gateway

# Run multiple specific services
npx turbo run dev --filter=api-gateway --filter=resume-processor
```
### Building for Production

```bash
# Build all services
npm run build

# Build specific service
npx turbo run build --filter=web
```

### Linting and Type Checking

```bash
# Lint all packages
npm run lint

# Check types across monorepo
npm run check-types

# Format code
npm run format
```

### Database Operations

**MongoDB:**
```bash
# Access MongoDB shell

# View collections
use resume_scorer
```

**ClickHouse:**
```bash
# Access ClickHouse client

# View tables
SHOW TABLES;
SELECT * FROM resume_analytics LIMIT 10;
```

**Kafka:**
```bash
# List topics

# Consume messages
```

## 📚 API Documentation

### GraphQL Schema

The API Gateway exposes a GraphQL endpoint at `http://localhost:4000/graphql`.

#### Key Queries

```graphql
# Get resume by ID
query GetResume($id: ID!) {
  resume(id: $id) {
    id
    filename
    score
    status
    analysis {
      skills
      experience
      education
      recommendations
    }
    createdAt
  }
}

# List user resumes
query GetUserResumes {
  myResumes {
    id
    filename
    score
    status
    createdAt
  }
}

# Get analytics dashboard
query GetAnalytics($from: DateTime!, $to: DateTime!) {
  analytics(from: $from, to: $to) {
    totalResumes
    averageScore
    topSkills
    dailyUploads {
      date
      count
    }
  }
}
```

#### Key Mutations

```graphql
# Upload resume
mutation UploadResume($file: Upload!, $jobDescription: String) {
  uploadResume(file: $file, jobDescription: $jobDescription) {
    id
    filename
    status
    uploadUrl
  }
}

# Delete resume
mutation DeleteResume($id: ID!) {
  deleteResume(id: $id) {
    success
    message
  }
}
```

### Kafka Topics

| Topic | Producer | Consumer | Description |
|-------|----------|----------|-------------|
| `resume.uploaded` | API Gateway | Resume Processor | New resume uploaded |
| `resume.processed` | Resume Processor | Analytics Service | Resume analysis complete |
| `resume.scored` | Resume Processor | Analytics Service | Resume scored by AI |
| `analytics.event` | Resume Processor | Analytics Service | Generic analytics events |

### ClickHouse Schema

**Table: `resume_analytics`**
```sql
CREATE TABLE IF NOT EXISTS resume_analytics (
    event_id UUID,
    resume_id String,
    user_id String,
    event_type Enum('uploaded', 'processed', 'scored', 'viewed'),
    score Nullable(Float32),
    skills Array(String),
    experience_years Nullable(UInt8),
    education_level Nullable(String),
    processing_time_ms Nullable(UInt32),
    created_at DateTime DEFAULT now()
) ENGINE = MergeTree()
ORDER BY (created_at, user_id);
```

**Table: `daily_metrics`**
```sql
CREATE TABLE IF NOT EXISTS daily_metrics (
    date Date,
    total_uploads UInt32,
    total_processed UInt32,
    average_score Float32,
    unique_users UInt32
) ENGINE = SummingMergeTree()
ORDER BY date;
```

## 🐛 Troubleshooting

### Docker Issues

**Port already in use:**
```bash
# Kill processes using port 3000, 4000, etc.
lsof -ti:4000 | xargs kill -9
```

**Container won't start:**
```bash
# Reset all containers and volumes
```

### Kafka Issues

**Connection refused:**
Ensure Kafka is fully initialized (takes ~30s after container start):
```bash
# Check Kafka logs

# Wait for Kafka to be ready
```

**Consumer lag:**
```bash
# Check consumer groups
```

### ClickHouse Issues

**Schema not initialized:**
If queries fail with "Table doesn't exist", re-run schema initialization:
```bash
```

**Connection timeout:**
Verify ClickHouse is healthy:
```bash
```

### MongoDB Issues

**Connection errors:**
```bash
# Check MongoDB status

# View logs
```

### Build Issues

**Type errors across packages:**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm run check-types
```

**Turborepo cache issues:**
```bash
# Clear turbo cache
rm -rf .turbo
npx turbo run build --force
```

## 🧪 Testing

### Unit Tests

```bash
# Run all tests
npm test

# Run tests for specific package
npx turbo run test --filter=resume-processor

# Run with coverage
npx turbo run test -- --coverage
```

### Integration Tests

```bash
# Start test infrastructure

# Run integration tests
npm run test:integration
```

### E2E Tests (if configured)

```bash
# Start all services
npm run dev

# Run Playwright tests
npx playwright test
```

### Test Data

Seed the database with test data:
```bash
# Run seed script
npm run db:seed

# Or manually via MongoDB shell
```

## 📝 Differences from Original
 
 - Swapped PostgreSQL for MongoDB.
 - Replaced Prisma with Mongoose.
 - Updated all microservices and the API gateway to use Mongoose models.
 - Maintained exact same styling, GraphQL schema, and event-driven architecture.

## 🤝 Contributing

1. Create a feature branch: `git checkout -b feature/amazing-feature`
2. Commit changes: `git commit -m 'Add amazing feature'`
3. Push to branch: `git push origin feature/amazing-feature`
4. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.
