"""
Admin authentication middleware for protecting admin endpoints.
"""

from typing import Callable
from fastapi import HTTPException, Depends, status, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from starlette.middleware.base import BaseHTTPMiddleware
from src.db.session import get_auth_session
from src.db.models.neon_auth_models import User
import logging

logger = logging.getLogger(__name__)


class AdminMiddleware(BaseHTTPMiddleware):
    """Middleware for admin route protection."""
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # For now, just pass through - admin checking will be done in endpoints
        response = await call_next(request)
        return response

# List of admin emails - you can modify this or move to environment variables
ADMIN_EMAILS = [
    "admin@example.com",
    # Add your admin email here
]

async def verify_admin_access(
    user_email: str,
    session: AsyncSession = Depends(get_auth_session)
) -> bool:
    """
    Verify if a user has admin access.
    This is a simplified version - you can extend this to check roles in database.
    """
    try:
        # Method 1: Check against predefined admin emails
        if user_email in ADMIN_EMAILS:
            return True
        
        # Method 2: Check if email contains 'admin'
        if 'admin' in user_email.lower():
            return True
        
        # Method 3: Query user role from database
        stmt = select(User).where(User.email == user_email)
        result = await session.execute(stmt)
        user = result.scalar_one_or_none()
        
        if user and user.role == 'admin':
            return True
        
        return False
        
    except Exception as e:
        logger.error(f"Error checking admin access for {user_email}: {e}")
        return False

def require_admin():
    """
    Dependency to require admin access for endpoints.
    For now, this is a placeholder since we need to integrate with Neon Auth tokens.
    """
    def admin_check():
        # TODO: Integrate with Neon Auth JWT token validation
        # For now, we'll handle admin checks in the frontend
        pass
    
    return admin_check

async def check_admin_permissions(email: str, session: AsyncSession) -> bool:
    """
    Check if user has admin permissions based on email and database role.
    """
    return await verify_admin_access(email, session)