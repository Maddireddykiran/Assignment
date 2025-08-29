from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.models.models import Organization, Service, Incident, IncidentStatusEnum
from app.schemas.schemas import StatusPageResponse, PublicService, PublicIncident

router = APIRouter()


@router.get("/{org_slug}", response_model=StatusPageResponse)
def get_public_status_page(
    org_slug: str,
    db: Session = Depends(get_db)
):
    # Get organization by slug
    organization = db.query(Organization).filter(
        Organization.slug == org_slug
    ).first()
    
    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found"
        )
    
    # Get all services for the organization
    services = db.query(Service).filter(
        Service.organization_id == organization.id
    ).all()
    
    # Get active incidents (not resolved)
    active_incidents = db.query(Incident).filter(
        Incident.organization_id == organization.id,
        Incident.status != IncidentStatusEnum.RESOLVED
    ).order_by(Incident.created_at.desc()).all()
    
    return StatusPageResponse(
        organization=organization,
        services=services,
        active_incidents=active_incidents
    )


@router.get("/{org_slug}/incidents", response_model=List[PublicIncident])
def get_public_incidents(
    org_slug: str,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    # Get organization by slug
    organization = db.query(Organization).filter(
        Organization.slug == org_slug
    ).first()
    
    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found"
        )
    
    # Get recent incidents
    incidents = db.query(Incident).filter(
        Incident.organization_id == organization.id
    ).order_by(Incident.created_at.desc()).limit(limit).all()
    
    return incidents
