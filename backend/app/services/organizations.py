from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password
from app.models.organization import Organization, OrgStatus
from app.models.user import User, UserRole
from app.schemas.auth import TokenResponse
from app.schemas.organization import OrgRegisterRequest, OrganizationResponse


def register_organization(db: Session, data: OrgRegisterRequest) -> TokenResponse:
    if db.query(Organization).filter(Organization.org_number == data.org_number).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Organization already registered"
        )
    if db.query(User).filter(User.email == data.user_email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT, detail="Email already registered"
        )
    org = Organization(
        name=data.org_name,
        org_number=data.org_number,
        type=data.org_type,
        city=data.city,
        contact_email=data.contact_email,
    )
    db.add(org)
    db.flush()
    user = User(
        email=data.user_email,
        hashed_password=hash_password(data.user_password),
        name=data.user_name,
        phone=data.user_phone,
        role=UserRole.ORG_MEMBER,
        organization_id=org.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return TokenResponse(access_token=create_access_token(user.id))


def approve_organization(db: Session, org_id: str) -> OrganizationResponse:
    org = db.get(Organization, org_id)
    if not org:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found")
    org.status = OrgStatus.APPROVED
    org.approved_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(org)
    return OrganizationResponse.model_validate(org)


def reject_organization(db: Session, org_id: str) -> OrganizationResponse:
    org = db.get(Organization, org_id)
    if not org:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Organization not found")
    org.status = OrgStatus.REJECTED
    db.commit()
    db.refresh(org)
    return OrganizationResponse.model_validate(org)
