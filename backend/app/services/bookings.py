from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.booking import Booking, BookingStatus
from app.models.listing import ListingStatus, PantListing
from app.models.user import User
from app.schemas.booking import BookingCreate, BookingResponse


def create_booking(db: Session, user: User, data: BookingCreate) -> BookingResponse:
    listing = db.get(PantListing, data.listing_id)
    if not listing or listing.status != ListingStatus.AVAILABLE:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Listing not available"
        )
    booking = Booking(
        listing_id=data.listing_id,
        organization_id=user.organization_id,
        booked_by_id=user.id,
        scheduled_time=data.scheduled_time,
    )
    listing.status = ListingStatus.BOOKED
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return BookingResponse.model_validate(booking)


def get_org_bookings(db: Session, user: User) -> list[BookingResponse]:
    bookings = (
        db.query(Booking)
        .filter(Booking.organization_id == user.organization_id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    return [BookingResponse.model_validate(b) for b in bookings]


def _get_booking(db: Session, booking_id: str) -> Booking:
    booking = db.get(Booking, booking_id)
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return booking


def confirm_booking(db: Session, user: User, booking_id: str) -> BookingResponse:
    booking = _get_booking(db, booking_id)
    if booking.listing.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your listing")
    booking.status = BookingStatus.CONFIRMED
    db.commit()
    db.refresh(booking)
    return BookingResponse.model_validate(booking)


def complete_booking(db: Session, user: User, booking_id: str) -> BookingResponse:
    booking = _get_booking(db, booking_id)
    if booking.organization_id != user.organization_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your booking")
    booking.status = BookingStatus.COMPLETED
    booking.listing.status = ListingStatus.COMPLETED
    db.commit()
    db.refresh(booking)
    return BookingResponse.model_validate(booking)


def cancel_booking(db: Session, user: User, booking_id: str) -> BookingResponse:
    booking = _get_booking(db, booking_id)
    is_org = booking.organization_id == user.organization_id
    is_household = booking.listing.user_id == user.id
    if not is_org and not is_household:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized")
    booking.status = BookingStatus.CANCELLED
    booking.listing.status = ListingStatus.AVAILABLE
    db.commit()
    db.refresh(booking)
    return BookingResponse.model_validate(booking)
