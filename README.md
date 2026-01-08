# Stock Trading Anomaly Detection System

A real-time stock trading anomaly detection system with AI-powered analysis and monitoring capabilities.

## Architecture

This is a monorepo containing:

- **`apps/web`** - Next.js frontend application
- **`apps/api`** - FastAPI backend application
- **`data_pipeline/`** - Spark/Databricks data processing pipelines
- **`shared/`** - Shared utilities and types

## Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | Next.js (React) + WebSockets | Real-time dashboard |
| **Backend** | FastAPI | JWT-protected order entry and AI orchestration |
| **Stream Processing** | Databricks Spark Streaming | Handles 20k orders/sec |
| **AI Layer** | Databricks Mosaic AI Agent | RAG + Tool Calling |
| **Database** | Neon PostgreSQL | Application state & hot data |
| **Data Lake** | Delta Lake | Audit logs & historical context |

## Quick Start

### Prerequisites

- Node.js 18+ and npm 8+
- Python 3.8+
- [uv](https://docs.astral.sh/uv/) for Python dependency management

### Installation

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Start development servers:**
   ```bash
   npm run dev
   ```

This will start:
- API server at http://localhost:8000
- Web application at http://localhost:3000

### Individual Commands

```bash
# Frontend only
npm run dev:web
npm run build:web
npm run lint:web

# Backend only  
npm run dev:api
npm run test:api

# Combined
npm run dev        # Start both frontend and backend
npm run install:all # Install dependencies for both
```

## Project Structure

```
stocks_project/
├── apps/
│   ├── web/          # Next.js frontend
│   │   ├── src/
│   │   │   ├── app/           # App router pages
│   │   │   └── lib/           # Shared utilities
│   │   ├── public/            # Static assets
│   │   └── package.json
│   └── api/          # FastAPI backend
│       ├── main.py            # FastAPI app
│       ├── routers/           # API routes
│       ├── neon_auth_*.py     # Authentication
│       └── pyproject.toml
├── data_pipeline/    # Spark/Databricks
│   ├── databricks/
│   └── spark/
├── shared/           # Shared utilities
├── config/           # Configuration files
├── docs/             # Documentation
└── scripts/          # Build/deployment scripts
```

## Anomaly Detection

The system detects three types of anomalies:

1. **Fat-Finger Trades** - Orders > 5σ from user's 30-day mean
2. **Impossible Travel** - User login from >500km in <10 minutes  
3. **Balance Violations** - Order value exceeds cached balance

### Detection Flow

1. **High-volume data** → Spark Streaming (filter)
2. **Suspect events** → Databricks AI Agent (reasoning)
3. **AI decisions** → Autonomous approval/block or human review
4. **Real-time dashboard** → WebSocket updates

## Development

### Frontend (Next.js)

```bash
cd apps/web
npm run dev          # Development server
npm run build        # Production build
npm run lint         # ESLint
```

### Backend (FastAPI)

```bash
cd apps/api
uv run uvicorn main:app --reload  # Development server
uv run python -m pytest          # Run tests
```

## Authentication

- Uses Neon Auth with Better Auth
- JWT-based session management
- Email verification support
- Protected routes via middleware

## Deployment

### Production Build

```bash
npm run build        # Build frontend
```

### Environment Variables

Create `.env.local` in `apps/web/`:
```bash
NEON_DATABASE_URL=your_database_url
NEON_AUTH_URL=your_auth_url
```

## Contributing

1. Follow the monorepo structure
2. Use conventional commits
3. Run linting and type checking before PRs
4. Test both frontend and backend changes

## License

MIT