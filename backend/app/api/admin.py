from fastapi import APIRouter
from sqlalchemy.orm import Session

from app.core.deps import AdminUser, DbDep
from app.models.organization import Organization
from app.schemas.organization import OrganizationResponse
from app.services import organizations as org_service

router = APIRouter()


@router.get("/organizations", response_model=list[OrganizationResponse])
def list_organizations(user: AdminUser, db: DbDep) -> list[OrganizationResponse]:
    orgs = db.query(Organization).order_by(Organization.created_at.desc()).all()
    return [OrganizationResponse.model_validate(o) for o in orgs]


@router.put("/organizations/{org_id}/approve", response_model=OrganizationResponse)
def approve_org(org_id: str, user: AdminUser, db: DbDep) -> OrganizationResponse:
    return org_service.approve_organization(db, org_id)


@router.put("/organizations/{org_id}/reject", response_model=OrganizationResponse)
def reject_org(org_id: str, user: AdminUser, db: DbDep) -> OrganizationResponse:
    return org_service.reject_organization(db, org_id)
