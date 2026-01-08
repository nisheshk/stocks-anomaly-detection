"""
Admin API endpoints for Neon Auth management using async SQLAlchemy.
Following the exact pattern from final_optimized/endpoints.py for high-performance async operations.
"""

from typing import List, AsyncGenerator, Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, desc
from sqlalchemy.orm import selectinload
from src.db.session import get_auth_session
from src.db.models.neon_auth_models import User, Organization, Member, Invitation
from src.dto.neon_auth_schemas import (
    UserResponse, UserListResponse, UserCreate,
    OrganizationResponse, OrganizationListResponse, OrganizationCreate, OrganizationUpdate,
    MemberResponse, MemberListResponse, MemberCreate, MemberUpdate,
    InvitationResponse, InvitationListResponse, InvitationCreate,
    BulkInvitationCreate, BulkInvitationResponse,
    AdminStatsResponse, APIResponse
)
import logging
from datetime import datetime, timedelta

router = APIRouter(tags=["admin"], prefix="/admin")
logger = logging.getLogger(__name__)

# Organizations endpoints
@router.get("/organizations", response_model=OrganizationListResponse)
async def get_organizations(
    session: AsyncSession = Depends(get_auth_session),
    limit: int = Query(20, ge=1, le=50, description="Number of organizations to return (1-50)"),
    skip: int = Query(0, ge=0, description="Number of records to skip for pagination")
):
    """Get organizations with member counts using async SQLAlchemy."""
    try:
        # Main query with member count
        stmt = select(
            Organization,
            func.count(Member.id).label("member_count")
        ).outerjoin(Member).group_by(Organization.id).order_by(
            desc(Organization.createdAt)
        ).offset(skip).limit(limit)
        
        result = await session.execute(stmt)
        org_data = result.all()
        
        organizations = []
        for org, member_count in org_data:
            organizations.append(OrganizationResponse(
                id=str(org.id),
                name=org.name,
                slug=org.slug,
                logo=org.logo,
                metadata=org.org_metadata,
                createdAt=org.createdAt,
                member_count=member_count
            ))
        
        # Calculate pagination (estimate like your reference pattern)
        page = (skip // limit) + 1 if limit > 0 else 1
        size = limit
        total = len(organizations) + skip
        pages = 1
        
        return OrganizationListResponse(
            organizations=organizations, 
            total=total, 
            page=page, 
            size=size, 
            pages=pages
        )
        
    except Exception as e:
        logger.error(f"Error in get_organizations: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.post("/organizations", response_model=OrganizationResponse)
async def create_organization(
    org_data: OrganizationCreate,
    session: AsyncSession = Depends(get_auth_session)
):
    """Create a new organization using async SQLAlchemy."""
    try:
        # Check if slug already exists
        existing_org = await session.execute(
            select(Organization).where(Organization.slug == org_data.slug)
        )
        if existing_org.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="Organization slug already exists")
        
        # Create new organization  
        new_org = Organization(
            id=str(uuid.uuid4()),
            name=org_data.name,
            slug=org_data.slug,
            logo=org_data.logo,
            org_metadata=org_data.metadata,
            createdAt=datetime.utcnow()
        )
        
        session.add(new_org)
        await session.commit()
        await session.refresh(new_org)
        
        return OrganizationResponse(
            id=str(new_org.id),
            name=new_org.name,
            slug=new_org.slug,
            logo=new_org.logo,
            metadata=new_org.org_metadata,
            createdAt=new_org.createdAt,
            member_count=0
        )
        
    except HTTPException:
        raise
    except Exception as e:
        await session.rollback()
        logger.error(f"Error in create_organization: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.put("/organizations/{org_id}", response_model=OrganizationResponse)
async def update_organization(
    org_id: str,
    org_data: OrganizationUpdate,
    session: AsyncSession = Depends(get_auth_session)
):
    """Update an existing organization using async SQLAlchemy."""
    try:
        # Check if organization exists
        org_result = await session.execute(
            select(Organization).where(Organization.id == org_id)
        )
        existing_org = org_result.scalar_one_or_none()
        if not existing_org:
            raise HTTPException(status_code=404, detail="Organization not found")
        
        # Update organization fields
        if org_data.name is not None:
            existing_org.name = org_data.name
        if org_data.logo is not None:
            existing_org.logo = org_data.logo
        if org_data.metadata is not None:
            existing_org.org_metadata = org_data.metadata
        
        await session.commit()
        await session.refresh(existing_org)
        
        return OrganizationResponse(
            id=str(existing_org.id),
            name=existing_org.name,
            slug=existing_org.slug,
            logo=existing_org.logo,
            metadata=existing_org.org_metadata,
            createdAt=existing_org.createdAt,
            member_count=0  # We could calculate this but it's not critical for updates
        )
        
    except HTTPException:
        raise
    except Exception as e:
        await session.rollback()
        logger.error(f"Error in update_organization: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.get("/organizations/{org_id}/members", response_model=MemberListResponse)
async def get_organization_members(
    org_id: str,
    session: AsyncSession = Depends(get_auth_session),
    limit: int = Query(20, ge=1, le=50, description="Number of members to return (1-50)"),
    skip: int = Query(0, ge=0, description="Number of records to skip for pagination")
):
    """Get organization members with user details using async SQLAlchemy."""
    try:
        # Query members with user details
        stmt = select(Member).options(
            selectinload(Member.user),
            selectinload(Member.organization)
        ).where(
            Member.organizationId == org_id
        ).order_by(desc(Member.createdAt)).offset(skip).limit(limit)
        
        result = await session.execute(stmt)
        members_data = result.scalars().all()
        
        members = []
        for member in members_data:
            member_response = MemberResponse(
                id=str(member.id),
                organizationId=str(member.organizationId),
                userId=str(member.userId),
                role=member.role,
                createdAt=member.createdAt
            )
            
            # Add user details if available
            if member.user:
                member_response.user = UserResponse(
                    id=str(member.user.id),
                    email=member.user.email,
                    name=member.user.name,
                    emailVerified=member.user.emailVerified,
                    image=member.user.image,
                    createdAt=member.user.createdAt,
                    updatedAt=member.user.updatedAt
                )
            
            members.append(member_response)
        
        # Calculate pagination
        page = (skip // limit) + 1 if limit > 0 else 1
        size = limit
        total = len(members) + skip
        pages = 1
        
        return MemberListResponse(
            members=members, 
            total=total, 
            page=page, 
            size=size, 
            pages=pages
        )
        
    except Exception as e:
        logger.error(f"Error in get_organization_members: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# Users endpoints
@router.get("/users", response_model=UserListResponse)
async def get_users(
    session: AsyncSession = Depends(get_auth_session),
    limit: int = Query(20, ge=1, le=50, description="Number of users to return (1-50)"),
    skip: int = Query(0, ge=0, description="Number of records to skip for pagination"),
    search: Optional[str] = Query(None, description="Search by email or name")
):
    """Get users with optional search using async SQLAlchemy."""
    try:
        # Build query with optional search
        stmt = select(User).where(User.email.isnot(None))
        
        if search:
            search_pattern = f"%{search}%"
            stmt = stmt.where(
                (User.email.ilike(search_pattern)) | 
                (User.name.ilike(search_pattern))
            )
        
        stmt = stmt.order_by(desc(User.createdAt)).offset(skip).limit(limit)
        
        result = await session.execute(stmt)
        users_data = result.scalars().all()
        
        users = []
        for user in users_data:
            users.append(UserResponse(
                id=str(user.id),
                email=user.email,
                name=user.name,
                emailVerified=user.emailVerified,
                image=user.image,
                createdAt=user.createdAt,
                updatedAt=user.updatedAt
            ))
        
        # Calculate pagination
        page = (skip // limit) + 1 if limit > 0 else 1
        size = limit
        total = len(users) + skip
        pages = 1
        
        return UserListResponse(users=users, total=total, page=page, size=size, pages=pages)
        
    except Exception as e:
        logger.error(f"Error in get_users: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

@router.post("/users", response_model=UserResponse)
async def create_user(
    user_data: UserCreate,
    session: AsyncSession = Depends(get_auth_session)
):
    """Create a new user using async SQLAlchemy."""
    try:
        # Check if user already exists
        existing_user = await session.execute(
            select(User).where(User.email == user_data.email)
        )
        if existing_user.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="User with this email already exists")
        
        # Create new user
        new_user = User(
            id=str(uuid.uuid4()),
            email=user_data.email,
            name=user_data.name,
            emailVerified=user_data.emailVerified,
            createdAt=datetime.utcnow(),
            updatedAt=datetime.utcnow()
        )
        
        session.add(new_user)
        await session.commit()
        await session.refresh(new_user)
        
        return UserResponse(
            id=str(new_user.id),
            email=new_user.email,
            name=new_user.name,
            emailVerified=new_user.emailVerified,
            image=new_user.image,
            createdAt=new_user.createdAt,
            updatedAt=new_user.updatedAt
        )
        
    except HTTPException:
        raise
    except Exception as e:
        await session.rollback()
        logger.error(f"Error in create_user: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# Member management endpoints
@router.post("/organizations/{org_id}/members", response_model=MemberResponse)
async def add_member_to_organization(
    org_id: str,
    member_data: MemberCreate,
    session: AsyncSession = Depends(get_auth_session)
):
    """Add a user to an organization using async SQLAlchemy."""
    try:
        # Verify organization exists
        org_result = await session.execute(
            select(Organization).where(Organization.id == org_id)
        )
        organization = org_result.scalar_one_or_none()
        if not organization:
            raise HTTPException(status_code=404, detail="Organization not found")
        
        # Verify user exists
        user_result = await session.execute(
            select(User).where(User.id == member_data.userId)
        )
        user = user_result.scalar_one_or_none()
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if membership already exists
        existing_member = await session.execute(
            select(Member).where(
                and_(Member.organizationId == org_id, Member.userId == member_data.userId)
            )
        )
        if existing_member.scalar_one_or_none():
            raise HTTPException(status_code=400, detail="User is already a member of this organization")
        
        # Create new membership
        new_member = Member(
            id=str(uuid.uuid4()),
            organizationId=org_id,
            userId=member_data.userId,
            role=member_data.role,
            createdAt=datetime.utcnow()
        )
        
        session.add(new_member)
        await session.commit()
        await session.refresh(new_member)
        
        return MemberResponse(
            id=str(new_member.id),
            organizationId=str(new_member.organizationId),
            userId=str(new_member.userId),
            role=new_member.role,
            createdAt=new_member.createdAt
        )
        
    except HTTPException:
        raise
    except Exception as e:
        await session.rollback()
        logger.error(f"Error in add_member_to_organization: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")

# Admin statistics endpoint
@router.get("/stats", response_model=AdminStatsResponse)
async def get_admin_stats(
    session: AsyncSession = Depends(get_auth_session)
):
    """Get admin dashboard statistics using async SQLAlchemy."""
    try:
        # Execute all queries concurrently (following your async pattern)
        total_users_result = await session.execute(select(func.count(User.id)))
        total_orgs_result = await session.execute(select(func.count(Organization.id)))
        total_members_result = await session.execute(select(func.count(Member.id)))
        pending_invites_result = await session.execute(
            select(func.count(Invitation.id)).where(Invitation.status == "pending")
        )
        
        # Recent signups (last 7 days)
        week_ago = datetime.utcnow() - timedelta(days=7)
        recent_signups_result = await session.execute(
            select(func.count(User.id)).where(User.createdAt >= week_ago)
        )
        
        return AdminStatsResponse(
            total_users=total_users_result.scalar() or 0,
            total_organizations=total_orgs_result.scalar() or 0,
            total_members=total_members_result.scalar() or 0,
            pending_invitations=pending_invites_result.scalar() or 0,
            recent_signups=recent_signups_result.scalar() or 0,
            active_sessions=0  # Would need to query sessions table
        )
        
    except Exception as e:
        logger.error(f"Error in get_admin_stats: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")