from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import decode_token
from app.models.organization import OrgStatus
from app.models.user import User, UserRole

bearer = HTTPBearer()

DbDep = Annotated[Session, Depends(get_db)]


def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer)],
    db: DbDep,
) -> User:
    try:
        user_id = decode_token(credentials.credentials)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_household(user: CurrentUser) -> User:
    if user.role != UserRole.HOUSEHOLD:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Households only")
    return user


def require_org_member(user: CurrentUser) -> User:
    if user.role != UserRole.ORG_MEMBER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Organization members only")
    return user


def require_approved_org_member(user: CurrentUser) -> User:
    if user.role != UserRole.ORG_MEMBER:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Organization members only")
    if user.organization is None or user.organization.status != OrgStatus.APPROVED:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Organization not yet approved",
        )
    return user


def require_admin(user: CurrentUser) -> User:
    if user.role != UserRole.ADMIN:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admins only")
    return user


HouseholdUser = Annotated[User, Depends(require_household)]
OrgMemberUser = Annotated[User, Depends(require_org_member)]
ApprovedOrgMember = Annotated[User, Depends(require_approved_org_member)]
AdminUser = Annotated[User, Depends(require_admin)]
