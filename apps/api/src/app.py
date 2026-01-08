from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time
from datetime import datetime
from contextlib import asynccontextmanager
import logging

from src.config import settings
from src.v1.endpoints.admin import router as admin_router
from src.db.session import init_auth_db, close_auth_db
from src.middleware.admin_middleware import AdminMiddleware


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager."""
    # Startup
    try:
        await init_auth_db()
        logging.info("Application startup completed successfully")
        yield
    finally:
        # Shutdown
        try:
            await close_auth_db()
            logging.info("Application shutdown completed successfully")
        except Exception as e:
            logging.error(f"Application shutdown failed: {e}")


app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.DESCRIPTION,
    version=settings.VERSION,
    lifespan=lifespan,
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add custom middleware
app.add_middleware(AdminMiddleware)

# Configure logging
logging.basicConfig(level=getattr(logging, settings.LOG_LEVEL))
logger = logging.getLogger(__name__)

# Include routers
app.include_router(admin_router, prefix=f"{settings.API_V1_PREFIX}/admin", tags=["admin"])

# Startup and shutdown events
@app.on_event("startup")
async def startup_event():
    """Initialize database connections on startup."""
    try:
        await init_auth_db()
        logger.info("Application startup completed successfully")
    except Exception as e:
        logger.error(f"Application startup failed: {e}")
        raise

@app.on_event("shutdown")
async def shutdown_event():
    """Close database connections on shutdown."""
    try:
        await close_auth_db()
        logger.info("Application shutdown completed successfully")
    except Exception as e:
        logger.error(f"Application shutdown failed: {e}")

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "service": "stock-anomaly-detection-api",
        "version": "1.0.0"
    }

@app.get("/")
async def root():
    return {"message": "Stock Anomaly Detection API is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)