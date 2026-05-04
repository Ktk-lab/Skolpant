from fastapi import APIRouter

from app.core.deps import CurrentUser, DbDep
from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse
from app.schemas.user import UserResponse
from app.services import auth as auth_service

router = APIRouter()


@router.post("/register", response_model=TokenResponse)
def register(data: RegisterRequest, db: DbDep) -> TokenResponse:
    return auth_service.register_household(db, data)


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, db: DbDep) -> TokenResponse:
    return auth_service.login(db, data)


@router.get("/me", response_model=UserResponse)
def me(user: CurrentUser) -> UserResponse:
    return UserResponse.model_validate(user)
