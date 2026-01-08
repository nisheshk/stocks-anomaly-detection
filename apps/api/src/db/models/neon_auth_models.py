"""
SQLAlchemy models for Neon Auth schema tables.
These models map to the actual neon_auth schema tables for admin operations.
Based on actual schema inspection from the database.
"""

from sqlalchemy import Column, String, Text, Boolean, DateTime, Integer, ForeignKey, JSON, TIMESTAMP
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from src.db.session import AuthBase
from datetime import datetime

class User(AuthBase):
    """
    Neon Auth user table model.
    Maps to neon_auth.user table.
    """
    __tablename__ = "user"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    name = Column(Text, nullable=False)
    email = Column(Text, nullable=False, unique=True)
    emailVerified = Column(Boolean, nullable=False)
    image = Column(Text, nullable=True)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    updatedAt = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    role = Column(Text, nullable=True)
    banned = Column(Boolean, nullable=True)
    banReason = Column(Text, nullable=True)
    banExpires = Column(TIMESTAMP(timezone=True), nullable=True)
    
    # Relationships
    accounts = relationship("Account", back_populates="user")
    sessions = relationship("Session", back_populates="user")
    memberships = relationship("Member", back_populates="user")
    sent_invitations = relationship("Invitation", back_populates="inviter")

class Account(AuthBase):
    """
    Neon Auth account table model for OAuth providers.
    Maps to neon_auth.account table.
    """
    __tablename__ = "account"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    accountId = Column(Text, nullable=False)
    providerId = Column(Text, nullable=False)
    userId = Column(UUID, ForeignKey("neon_auth.user.id"), nullable=False)
    accessToken = Column(Text, nullable=True)
    refreshToken = Column(Text, nullable=True)
    idToken = Column(Text, nullable=True)
    accessTokenExpiresAt = Column(TIMESTAMP(timezone=True), nullable=True)
    refreshTokenExpiresAt = Column(TIMESTAMP(timezone=True), nullable=True)
    scope = Column(Text, nullable=True)
    password = Column(Text, nullable=True)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    updatedAt = Column(TIMESTAMP(timezone=True), nullable=False)
    
    # Relationships
    user = relationship("User", back_populates="accounts")

class Session(AuthBase):
    """
    Neon Auth session table model.
    Maps to neon_auth.session table.
    """
    __tablename__ = "session"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    expiresAt = Column(TIMESTAMP(timezone=True), nullable=False)
    token = Column(Text, unique=True, nullable=False)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    updatedAt = Column(TIMESTAMP(timezone=True), nullable=False)
    ipAddress = Column(Text, nullable=True)
    userAgent = Column(Text, nullable=True)
    userId = Column(UUID, ForeignKey("neon_auth.user.id"), nullable=False)
    impersonatedBy = Column(Text, nullable=True)
    activeOrganizationId = Column(Text, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="sessions")

class Organization(AuthBase):
    """
    Neon Auth organization table model.
    Maps to neon_auth.organization table.
    """
    __tablename__ = "organization"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    name = Column(Text, nullable=False)
    slug = Column(Text, unique=True, nullable=False)
    logo = Column(Text, nullable=True)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False)
    org_metadata = Column("metadata", Text, nullable=True)  # Use column mapping to avoid conflict
    
    # Relationships
    members = relationship("Member", back_populates="organization")
    invitations = relationship("Invitation", back_populates="organization")

class Member(AuthBase):
    """
    Neon Auth member table model for organization membership.
    Maps to neon_auth.member table.
    """
    __tablename__ = "member"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    organizationId = Column(UUID, ForeignKey("neon_auth.organization.id"), nullable=False)
    userId = Column(UUID, ForeignKey("neon_auth.user.id"), nullable=False)
    role = Column(Text, nullable=False)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="members")
    user = relationship("User", back_populates="memberships")

class Invitation(AuthBase):
    """
    Neon Auth invitation table model.
    Maps to neon_auth.invitation table.
    """
    __tablename__ = "invitation"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    organizationId = Column(UUID, ForeignKey("neon_auth.organization.id"), nullable=False)
    email = Column(Text, nullable=False)
    role = Column(Text, nullable=True)
    status = Column(Text, nullable=False)
    expiresAt = Column(TIMESTAMP(timezone=True), nullable=False)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    inviterId = Column(UUID, ForeignKey("neon_auth.user.id"), nullable=False)
    
    # Relationships
    organization = relationship("Organization", back_populates="invitations")
    inviter = relationship("User", back_populates="sent_invitations")

class Verification(AuthBase):
    """
    Neon Auth verification table model.
    Maps to neon_auth.verification table.
    """
    __tablename__ = "verification"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    identifier = Column(Text, nullable=False)
    value = Column(Text, nullable=False)
    expiresAt = Column(TIMESTAMP(timezone=True), nullable=False)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    updatedAt = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")

class ProjectConfig(AuthBase):
    """
    Neon Auth project_config table model.
    Maps to neon_auth.project_config table.
    """
    __tablename__ = "project_config"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    name = Column(Text, nullable=False)
    endpoint_id = Column(Text, nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    updated_at = Column(TIMESTAMP(timezone=True), nullable=False, server_default="CURRENT_TIMESTAMP")
    trusted_origins = Column(JSONB, nullable=False)
    social_providers = Column(JSONB, nullable=False)
    email_provider = Column(JSONB, nullable=True)
    email_and_password = Column(JSONB, nullable=True)
    allow_localhost = Column(Boolean, nullable=False)

class JWKS(AuthBase):
    """
    Neon Auth jwks table model for JSON Web Key Sets.
    Maps to neon_auth.jwks table.
    """
    __tablename__ = "jwks"
    __table_args__ = {"schema": "neon_auth"}
    
    id = Column(UUID, primary_key=True, server_default="gen_random_uuid()")
    publicKey = Column(Text, nullable=False)
    privateKey = Column(Text, nullable=False)
    createdAt = Column(TIMESTAMP(timezone=True), nullable=False)
    expiresAt = Column(TIMESTAMP(timezone=True), nullable=True)