from datetime import datetime

from pydantic import BaseModel, EmailStr

from app.models.organization import OrgStatus, OrgType


class OrgRegisterRequest(BaseModel):
    org_name: str
    org_number: str
    org_type: OrgType
    city: str
    contact_email: EmailStr
    user_name: str
    user_email: EmailStr
    user_password: str
    user_phone: str | None = None


class OrganizationResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    name: str
    org_number: str
    type: OrgType
    status: OrgStatus
    contact_email: str
    city: str
    created_at: datetime
    approved_at: datetime | None
