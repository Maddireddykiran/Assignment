from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.models import StatusEnum, IncidentStatusEnum, IncidentTypeEnum


# User schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    is_active: bool = True


class UserCreate(UserBase):
    password: str
    organization_id: Optional[int] = None


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    full_name: Optional[str] = None
    is_active: Optional[bool] = None


class User(UserBase):
    id: int
    organization_id: Optional[int]
    created_at: datetime
    
    class Config:
        from_attributes = True


# Organization schemas
class OrganizationBase(BaseModel):
    name: str
    slug: str
    description: Optional[str] = None


class OrganizationCreate(OrganizationBase):
    pass


class JoinOrganizationRequest(BaseModel):
    invite_code: str


class Organization(OrganizationBase):
    id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Team schemas
class TeamBase(BaseModel):
    name: str
    description: Optional[str] = None


class TeamCreate(TeamBase):
    pass


class Team(TeamBase):
    id: int
    organization_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True


class TeamMemberCreate(BaseModel):
    user_id: int
    role: str = "member"  # member, admin


# Service schemas
class ServiceBase(BaseModel):
    name: str
    description: Optional[str] = None
    status: StatusEnum = StatusEnum.OPERATIONAL


class ServiceCreate(ServiceBase):
    team_id: Optional[int] = None


class ServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[StatusEnum] = None
    team_id: Optional[int] = None


class Service(ServiceBase):
    id: int
    organization_id: int
    team_id: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# Incident schemas
class IncidentBase(BaseModel):
    title: str
    description: str
    incident_type: IncidentTypeEnum = IncidentTypeEnum.INCIDENT


class IncidentCreate(IncidentBase):
    affected_service_ids: List[int] = []


class IncidentUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[IncidentStatusEnum] = None


class Incident(IncidentBase):
    id: int
    status: IncidentStatusEnum
    organization_id: int
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime]
    resolved_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# Incident Update schemas
class IncidentUpdateBase(BaseModel):
    title: str
    message: str
    status: IncidentStatusEnum


class IncidentUpdateCreate(IncidentUpdateBase):
    pass


class IncidentUpdateResponse(IncidentUpdateBase):
    id: int
    incident_id: int
    created_by: int
    created_at: datetime
    
    class Config:
        from_attributes = True


# Auth schemas
class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    username: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


# Public status page schemas
class PublicService(BaseModel):
    id: int
    name: str
    description: Optional[str]
    status: StatusEnum
    
    class Config:
        from_attributes = True


class PublicIncident(BaseModel):
    id: int
    title: str
    description: str
    status: IncidentStatusEnum
    incident_type: IncidentTypeEnum
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


class StatusPageResponse(BaseModel):
    organization: Organization
    services: List[PublicService]
    active_incidents: List[PublicIncident]
