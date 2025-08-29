from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.core.deps import get_current_active_user
from app.models.models import Organization, User
from app.schemas.schemas import Organization as OrganizationSchema, OrganizationCreate, JoinOrganizationRequest
import secrets
import string

router = APIRouter()


@router.post("/", response_model=OrganizationSchema)
def create_organization(
    org: OrganizationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    # Check if user already belongs to an organization
    if current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already belongs to an organization"
        )
    
    # Check if slug is already taken
    existing_org = db.query(Organization).filter(Organization.slug == org.slug).first()
    if existing_org:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Organization slug already exists"
        )
    
    # Create organization
    db_org = Organization(**org.dict())
    db.add(db_org)
    db.commit()
    db.refresh(db_org)
    
    # Assign user to organization
    current_user.organization_id = db_org.id
    db.commit()
    
    return db_org


@router.get("/me", response_model=OrganizationSchema)
def get_my_organization(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User is not part of any organization"
        )
    
    organization = db.query(Organization).filter(Organization.id == current_user.organization_id).first()
    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Organization not found"
        )
    
    return organization


@router.post("/join")
def join_organization(
    request: JoinOrganizationRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    # Check if user already has an organization
    if current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already belongs to an organization"
        )
    
    # For demo purposes, we'll use hardcoded invite codes
    # In production, you'd store these in the database
    demo_invites = {
        "DEMO123": {"org_id": 1, "org_name": "Demo Organization"},
        "TEST456": {"org_id": 2, "org_name": "Test Company"},
        "INVITE789": {"org_id": 3, "org_name": "Sample Corp"}
    }
    
    if request.invite_code not in demo_invites:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid invite code"
        )
    
    # Get the organization (in production, you'd get it from the database)
    invite_info = demo_invites[request.invite_code]
    
    # For demo, create organization if it doesn't exist
    organization = db.query(Organization).filter(
        Organization.name == invite_info["org_name"]
    ).first()
    
    if not organization:
        organization = Organization(
            name=invite_info["org_name"],
            slug=invite_info["org_name"].lower().replace(" ", "-"),
            description=f"Organization created via invite code {request.invite_code}"
        )
        db.add(organization)
        db.commit()
        db.refresh(organization)
    
    # Add user to organization
    current_user.organization_id = organization.id
    db.commit()
    
    return {"message": f"Successfully joined {organization.name}", "organization": organization}


@router.post("/join-by-name")
def join_organization_by_name(
    request: dict,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    organization_name = request.get("organization_name")
    if not organization_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Organization name is required"
        )
    
    # Find organization by name
    organization = db.query(Organization).filter(
        Organization.name.ilike(f"%{organization_name}%")
    ).first()
    
    if not organization:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Organization '{organization_name}' not found"
        )
    
    # Add user to organization
    current_user.organization_id = organization.id
    db.commit()
    
    return {"message": f"Successfully joined {organization.name}", "organization": organization}


@router.post("/invite-code")
def generate_invite_code(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User must belong to an organization"
        )
    
    # Generate a random invite code
    code = ''.join(secrets.choice(string.ascii_uppercase + string.digits) for _ in range(8))
    
    # In production, you'd store this in database with expiration
    return {"invite_code": code, "message": "Invite code generated (demo purposes only)"}


@router.get("/invite-codes")
def list_invite_codes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    if not current_user.organization_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User must belong to an organization"
        )
    
    # Demo codes for testing
    return {
        "active_codes": [
            {"code": "DEMO123", "created_at": "2024-01-01T00:00:00Z", "expires_at": None},
            {"code": "TEST456", "created_at": "2024-01-01T00:00:00Z", "expires_at": None},
            {"code": "INVITE789", "created_at": "2024-01-01T00:00:00Z", "expires_at": None}
        ]
    }
