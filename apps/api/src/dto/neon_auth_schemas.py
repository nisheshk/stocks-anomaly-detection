"""
Pydantic schemas for Neon Auth admin API responses and requests.
Following the pattern from existing schemas with proper validation.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# Base schemas
class UserBase(BaseModel):
    email: str
    name: str
    emailVerified: bool = False

class UserCreate(UserBase):
    pass

class UserResponse(UserBase):
    id: str
    image: Optional[str] = None
    role: Optional[str] = None
    banned: Optional[bool] = None
    banReason: Optional[str] = None
    banExpires: Optional[datetime] = None
    createdAt: datetime
    updatedAt: datetime
    
    class Config:
        from_attributes = True

class UserListResponse(BaseModel):
    users: List[UserResponse]
    total: int
    page: int
    size: int
    pages: int

# Organization schemas
class OrganizationBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    slug: str = Field(..., min_length=1, max_length=50)
    logo: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class OrganizationCreate(OrganizationBase):
    pass

class OrganizationUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    logo: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None

class OrganizationResponse(OrganizationBase):
    id: str
    createdAt: datetime
    member_count: Optional[int] = 0
    
    class Config:
        from_attributes = True

class OrganizationListResponse(BaseModel):
    organizations: List[OrganizationResponse]
    total: int
    page: int
    size: int
    pages: int

# Member schemas
class MemberBase(BaseModel):
    role: str = Field(default="member", pattern="^(admin|member|viewer)$")

class MemberCreate(MemberBase):
    userId: str
    organizationId: str

class MemberUpdate(BaseModel):
    role: str = Field(..., pattern="^(admin|member|viewer)$")

class MemberResponse(MemberBase):
    id: str
    organizationId: str
    userId: str
    createdAt: datetime
    
    # Nested user and organization info
    user: Optional[UserResponse] = None
    organization: Optional[OrganizationResponse] = None
    
    class Config:
        from_attributes = True

class MemberListResponse(BaseModel):
    members: List[MemberResponse]
    total: int
    page: int
    size: int
    pages: int

# Invitation schemas
class InvitationBase(BaseModel):
    email: str
    role: str = Field(default="member", pattern="^(admin|member|viewer)$")

class InvitationCreate(InvitationBase):
    organizationId: str
    expiresAt: Optional[datetime] = None

class InvitationResponse(InvitationBase):
    id: str
    organizationId: str
    status: str
    expiresAt: Optional[datetime]
    inviterId: str
    createdAt: datetime
    
    # Nested organization info
    organization: Optional[OrganizationResponse] = None
    
    class Config:
        from_attributes = True

class InvitationListResponse(BaseModel):
    invitations: List[InvitationResponse]
    total: int
    page: int
    size: int
    pages: int

# Bulk operations
class BulkInvitationCreate(BaseModel):
    organizationId: str
    invitations: List[InvitationBase] = Field(..., min_items=1, max_items=50)

class BulkInvitationResponse(BaseModel):
    success_count: int
    failed_count: int
    successful_invitations: List[InvitationResponse]
    failed_invitations: List[Dict[str, Any]]

# Admin dashboard stats
class AdminStatsResponse(BaseModel):
    total_users: int
    total_organizations: int
    total_members: int
    pending_invitations: int
    recent_signups: int
    active_sessions: int

# API response wrapper
class APIResponse(BaseModel):
    success: bool
    message: str
    data: Optional[Any] = None