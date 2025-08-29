from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database.database import get_db
from app.core.deps import get_current_active_user, require_organization
from app.models.models import (
    User, Organization, Incident, IncidentService, IncidentUpdate,
    Service, IncidentStatusEnum
)
from app.schemas.schemas import (
    IncidentCreate, IncidentUpdate as IncidentUpdateSchema, 
    Incident as IncidentSchema, IncidentUpdateCreate, IncidentUpdateResponse
)

router = APIRouter()


@router.get("/", response_model=List[IncidentSchema])
def get_incidents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    incidents = db.query(Incident).filter(
        Incident.organization_id == organization.id
    ).order_by(Incident.created_at.desc()).all()
    
    return incidents


@router.post("/", response_model=IncidentSchema)
def create_incident(
    incident_data: IncidentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    # Create incident
    db_incident = Incident(
        title=incident_data.title,
        description=incident_data.description,
        incident_type=incident_data.incident_type,
        organization_id=organization.id,
        created_by=current_user.id
    )
    
    db.add(db_incident)
    db.commit()
    db.refresh(db_incident)
    
    # Associate affected services
    for service_id in incident_data.affected_service_ids:
        # Verify service belongs to organization
        service = db.query(Service).filter(
            Service.id == service_id,
            Service.organization_id == organization.id
        ).first()
        
        if service:
            incident_service = IncidentService(
                incident_id=db_incident.id,
                service_id=service_id
            )
            db.add(incident_service)
    
    db.commit()
    
    return db_incident


@router.get("/{incident_id}", response_model=IncidentSchema)
def get_incident(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    incident = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.organization_id == organization.id
    ).first()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found"
        )
    
    return incident


@router.put("/{incident_id}", response_model=IncidentSchema)
def update_incident(
    incident_id: int,
    incident_data: IncidentUpdateSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    incident = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.organization_id == organization.id
    ).first()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found"
        )
    
    # Update incident fields
    update_data = incident_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(incident, field, value)
    
    # Set resolved_at if status is resolved
    if incident_data.status == IncidentStatusEnum.RESOLVED:
        incident.resolved_at = datetime.utcnow()
    
    db.commit()
    db.refresh(incident)
    
    return incident


@router.post("/{incident_id}/updates", response_model=IncidentUpdateResponse)
def create_incident_update(
    incident_id: int,
    update_data: IncidentUpdateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    # Verify incident exists and belongs to organization
    incident = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.organization_id == organization.id
    ).first()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found"
        )
    
    # Create incident update
    db_update = IncidentUpdate(
        incident_id=incident_id,
        title=update_data.title,
        message=update_data.message,
        status=update_data.status,
        created_by=current_user.id
    )
    
    db.add(db_update)
    
    # Update incident status
    incident.status = update_data.status
    if update_data.status == IncidentStatusEnum.RESOLVED:
        incident.resolved_at = datetime.utcnow()
    
    db.commit()
    db.refresh(db_update)
    
    return db_update


@router.get("/{incident_id}/updates", response_model=List[IncidentUpdateResponse])
def get_incident_updates(
    incident_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    # Verify incident exists and belongs to organization
    incident = db.query(Incident).filter(
        Incident.id == incident_id,
        Incident.organization_id == organization.id
    ).first()
    
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Incident not found"
        )
    
    updates = db.query(IncidentUpdate).filter(
        IncidentUpdate.incident_id == incident_id
    ).order_by(IncidentUpdate.created_at.desc()).all()
    
    return updates
