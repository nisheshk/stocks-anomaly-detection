# Stock Anomaly Detection Backend

FastAPI backend for the stock trading anomaly detection system.

## Setup

1. Install dependencies with uv:
```bash
uv sync
```

2. Run the server:
```bash
uv run python main.py
```

Or using uvicorn directly:
```bash
uv run uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Or from project root:
```bash
npm run dev
```

## Endpoints

- `GET /health` - Health check endpoint
- `GET /` - Root endpoint

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`