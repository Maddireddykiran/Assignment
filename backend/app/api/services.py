from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.core.deps import get_current_active_user, require_organization
from app.models.models import User, Organization, Service, ServiceStatusHistory
from app.schemas.schemas import ServiceCreate, ServiceUpdate, Service as ServiceSchema

router = APIRouter()


@router.get("/", response_model=List[ServiceSchema])
def get_services(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    services = db.query(Service).filter(
        Service.organization_id == organization.id
    ).all()
    
    return services


@router.post("/", response_model=ServiceSchema)
def create_service(
    service_data: ServiceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    db_service = Service(
        name=service_data.name,
        description=service_data.description,
        status=service_data.status,
        organization_id=organization.id,
        team_id=service_data.team_id
    )
    
    db.add(db_service)
    db.commit()
    db.refresh(db_service)
    
    # Create status history entry
    status_history = ServiceStatusHistory(
        service_id=db_service.id,
        status=db_service.status,
        changed_by=current_user.id
    )
    db.add(status_history)
    db.commit()
    
    return db_service


@router.get("/{service_id}", response_model=ServiceSchema)
def get_service(
    service_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    service = db.query(Service).filter(
        Service.id == service_id,
        Service.organization_id == organization.id
    ).first()
    
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found"
        )
    
    return service


@router.put("/{service_id}", response_model=ServiceSchema)
def update_service(
    service_id: int,
    service_data: ServiceUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    service = db.query(Service).filter(
        Service.id == service_id,
        Service.organization_id == organization.id
    ).first()
    
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found"
        )
    
    # Track status changes
    old_status = service.status
    
    # Update service fields
    update_data = service_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(service, field, value)
    
    db.commit()
    db.refresh(service)
    
    # Create status history entry if status changed
    if service_data.status and service_data.status != old_status:
        status_history = ServiceStatusHistory(
            service_id=service.id,
            status=service.status,
            changed_by=current_user.id
        )
        db.add(status_history)
        db.commit()
    
    return service


@router.delete("/{service_id}")
def delete_service(
    service_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    
    service = db.query(Service).filter(
        Service.id == service_id,
        Service.organization_id == organization.id
    ).first()
    
    if not service:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found"
        )
    
    db.delete(service)
    db.commit()
    
    return {"message": "Service deleted successfully"}
