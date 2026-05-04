from fastapi import APIRouter

from app.core.deps import DbDep, OrgMemberUser
from app.schemas.auth import TokenResponse
from app.schemas.organization import OrgRegisterRequest, OrganizationResponse
from app.services import organizations as org_service

router = APIRouter()


@router.post("/register", response_model=TokenResponse)
def register_organization(data: OrgRegisterRequest, db: DbDep) -> TokenResponse:
    return org_service.register_organization(db, data)


@router.get("/me", response_model=OrganizationResponse)
def get_my_org(user: OrgMemberUser) -> OrganizationResponse:
    return OrganizationResponse.model_validate(user.organization)
