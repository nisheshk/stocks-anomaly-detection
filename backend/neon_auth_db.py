"""
Async database configuration for Neon Auth schema access.
Following the pattern from final_optimized/database.py for high-performance async operations.
"""

from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, AsyncEngine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy import text
from typing import AsyncGenerator
import os
from dotenv import load_dotenv
import logging

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Neon Auth Database URL from environment
NEON_AUTH_DATABASE_URL = os.getenv(
    "NEON_AUTH_DATABASE_URL",
    "postgresql+asyncpg://neondb_owner:npg_qlcKkvx3MH2y@ep-raspy-cake-adlvxwah-pooler.c-2.us-east-1.aws.neon.tech/neondb?ssl=require"
)

# SQLAlchemy Base for Neon Auth model declarations
AuthBase = declarative_base()

# Create the optimized async engine for Neon Auth
auth_engine: AsyncEngine = create_async_engine(
    NEON_AUTH_DATABASE_URL,
    echo=False,                     # Set to True for SQL debugging
    future=True,
    
    # Connection Pool Settings (optimized for admin operations)
    pool_size=20,                   # Smaller pool for admin operations
    max_overflow=30,                # Total: 50 connections
    pool_timeout=120,               # Connection timeout under load
    pool_recycle=3600,              # Recycle connections after 1 hour
    pool_pre_ping=True,             # Verify connections before use
    
    # Connection Arguments
    connect_args={
        "command_timeout": 30,      # 30 second query timeout
        "timeout": 30,              # 30 second connection timeout
        "server_settings": {
            "application_name": "stock_anomaly_admin",
            "jit": "off",           # Disable JIT for simple queries
            "search_path": "neon_auth,public"  # Search neon_auth schema first
        },
        "ssl": "require"            # Enforce SSL
    },
    
    # Performance optimizations
    pool_use_lifo=True,             # Use LIFO for better connection reuse
    echo_pool=False,                # Set to True to debug pool issues
)

# Create a session factory for Neon Auth
auth_session_maker = sessionmaker(
    bind=auth_engine,
    class_=AsyncSession,
    expire_on_commit=False,         # Don't expire objects after commit
    autoflush=False,                # Manual flush control
    autocommit=False,               # Explicit transaction management
)

# Dependency for FastAPI admin endpoints
async def get_auth_session() -> AsyncGenerator[AsyncSession, None]:
    """
    Async Neon Auth database session dependency for FastAPI admin endpoints.
    
    Provides proper session lifecycle management for neon_auth schema:
    - Creates new session with neon_auth schema access
    - Handles errors with rollback
    - Ensures session is closed
    
    Usage:
        @router.post("/admin/organizations")
        async def create_org(session: AsyncSession = Depends(get_auth_session)):
            result = await session.execute(query)
            await session.commit()
            return result
    """
    async with auth_session_maker() as session:
        try:
            yield session
        except Exception as e:
            await session.rollback()
            logger.error(f"Neon Auth session error: {e}", exc_info=True)
            raise
        finally:
            await session.close()

# Alternative: Direct session creation for manual management
async def create_auth_session() -> AsyncSession:
    """
    Create a new async session for neon_auth schema.
    Use this when you need manual session management outside FastAPI.
    Remember to close the session when done.
    """
    return auth_session_maker()

# Health check function for Neon Auth database
async def check_auth_db_connection() -> bool:
    """
    Check if Neon Auth database connection is healthy.
    Returns True if connection is working, False otherwise.
    """
    try:
        async with auth_engine.connect() as conn:
            # Test connection to neon_auth schema
            result = await conn.execute(text("SELECT 1 FROM neon_auth.user LIMIT 1"))
            return True
    except Exception as e:
        logger.error(f"Neon Auth database health check failed: {e}")
        return False

# Graceful shutdown
async def close_auth_db():
    """
    Close Neon Auth database connections gracefully.
    Call this on application shutdown.
    """
    try:
        await auth_engine.dispose()
        logger.info("Neon Auth database connections closed successfully")
    except Exception as e:
        logger.error(f"Error closing Neon Auth database connections: {e}", exc_info=True)
        raise

# Initialize function for testing connection
async def init_auth_db():
    """
    Test Neon Auth database connection on startup.
    This doesn't create tables (they already exist in neon_auth schema).
    """
    try:
        if await check_auth_db_connection():
            logger.info("Neon Auth database connection established successfully")
        else:
            logger.error("Failed to establish Neon Auth database connection")
            raise Exception("Neon Auth database connection failed")
    except Exception as e:
        logger.error(f"Error initializing Neon Auth database: {e}", exc_info=True)
        raise