from datetime import datetime

from pydantic import BaseModel, EmailStr

from app.models.user import UserRole


class UserResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    email: EmailStr
    name: str
    phone: str | None
    role: UserRole
    organization_id: str | None
    created_at: datetime
