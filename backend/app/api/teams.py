from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database.database import get_db
from app.core.deps import get_current_active_user, require_organization
from app.models.models import User, Organization, Team, TeamMember
from app.schemas.schemas import TeamCreate, Team as TeamSchema, TeamMemberCreate

router = APIRouter()


@router.get("/", response_model=List[TeamSchema])
def get_teams(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    teams = db.query(Team).filter(
        Team.organization_id == organization.id
    ).all()
    
    return teams


@router.post("/", response_model=TeamSchema)
def create_team(
    team_data: TeamCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    db_team = Team(
        name=team_data.name,
        description=team_data.description,
        organization_id=organization.id
    )
    
    db.add(db_team)
    db.commit()
    db.refresh(db_team)
    
    # Add creator as team admin
    team_member = TeamMember(
        user_id=current_user.id,
        team_id=db_team.id,
        role="admin"
    )
    db.add(team_member)
    db.commit()
    
    return db_team


@router.get("/{team_id}", response_model=TeamSchema)
def get_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    team = db.query(Team).filter(
        Team.id == team_id,
        Team.organization_id == organization.id
    ).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    return team


@router.post("/{team_id}/members")
def add_team_member(
    team_id: int,
    member_data: TeamMemberCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    # Verify team exists and belongs to organization
    team = db.query(Team).filter(
        Team.id == team_id,
        Team.organization_id == organization.id
    ).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    # Verify user exists and belongs to organization
    user = db.query(User).filter(
        User.id == member_data.user_id,
        User.organization_id == organization.id
    ).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Check if user is already a member
    existing_member = db.query(TeamMember).filter(
        TeamMember.user_id == member_data.user_id,
        TeamMember.team_id == team_id
    ).first()
    
    if existing_member:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already a team member"
        )
    
    team_member = TeamMember(
        user_id=member_data.user_id,
        team_id=team_id,
        role=member_data.role
    )
    
    db.add(team_member)
    db.commit()
    
    return {"message": "User added to team successfully"}


@router.delete("/{team_id}/members/{user_id}")
def remove_team_member(
    team_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
    organization: Organization = Depends(require_organization)
):
    # Verify team exists and belongs to organization
    team = db.query(Team).filter(
        Team.id == team_id,
        Team.organization_id == organization.id
    ).first()
    
    if not team:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found"
        )
    
    team_member = db.query(TeamMember).filter(
        TeamMember.user_id == user_id,
        TeamMember.team_id == team_id
    ).first()
    
    if not team_member:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team member not found"
        )
    
    db.delete(team_member)
    db.commit()
    
    return {"message": "User removed from team successfully"}
