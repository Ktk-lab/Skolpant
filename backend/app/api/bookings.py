from fastapi import APIRouter

from app.core.deps import ApprovedOrgMember, CurrentUser, DbDep, HouseholdUser
from app.schemas.booking import BookingCreate, BookingResponse
from app.services import bookings as booking_service

router = APIRouter()


@router.post("/", response_model=BookingResponse)
def create_booking(data: BookingCreate, user: ApprovedOrgMember, db: DbDep) -> BookingResponse:
    return booking_service.create_booking(db, user, data)


@router.get("/my", response_model=list[BookingResponse])
def my_bookings(user: ApprovedOrgMember, db: DbDep) -> list[BookingResponse]:
    return booking_service.get_org_bookings(db, user)


@router.put("/{booking_id}/confirm", response_model=BookingResponse)
def confirm_booking(booking_id: str, user: HouseholdUser, db: DbDep) -> BookingResponse:
    return booking_service.confirm_booking(db, user, booking_id)


@router.put("/{booking_id}/complete", response_model=BookingResponse)
def complete_booking(booking_id: str, user: ApprovedOrgMember, db: DbDep) -> BookingResponse:
    return booking_service.complete_booking(db, user, booking_id)


@router.put("/{booking_id}/cancel", response_model=BookingResponse)
def cancel_booking(booking_id: str, user: CurrentUser, db: DbDep) -> BookingResponse:
    return booking_service.cancel_booking(db, user, booking_id)
