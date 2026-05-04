from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.listing import ListingStatus, PantListing
from app.models.user import User
from app.schemas.listing import ListingCreate, ListingResponse, ListingUpdate


def create_listing(db: Session, user: User, data: ListingCreate) -> ListingResponse:
    listing = PantListing(user_id=user.id, **data.model_dump())
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return ListingResponse.model_validate(listing)


def get_available_listings(db: Session) -> list[ListingResponse]:
    listings = (
        db.query(PantListing)
        .filter(PantListing.status == ListingStatus.AVAILABLE)
        .order_by(PantListing.created_at.desc())
        .all()
    )
    return [ListingResponse.model_validate(lst) for lst in listings]


def get_my_listings(db: Session, user: User) -> list[ListingResponse]:
    listings = (
        db.query(PantListing)
        .filter(PantListing.user_id == user.id)
        .order_by(PantListing.created_at.desc())
        .all()
    )
    return [ListingResponse.model_validate(lst) for lst in listings]


def get_listing(db: Session, listing_id: str) -> ListingResponse:
    listing = db.get(PantListing, listing_id)
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found")
    return ListingResponse.model_validate(listing)


def update_listing(db: Session, user: User, listing_id: str, data: ListingUpdate) -> ListingResponse:
    listing = db.get(PantListing, listing_id)
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found")
    if listing.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your listing")
    for field, value in data.model_dump(exclude_none=True).items():
        setattr(listing, field, value)
    db.commit()
    db.refresh(listing)
    return ListingResponse.model_validate(listing)


def cancel_listing(db: Session, user: User, listing_id: str) -> None:
    listing = db.get(PantListing, listing_id)
    if not listing:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Listing not found")
    if listing.user_id != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your listing")
    listing.status = ListingStatus.CANCELLED
    db.commit()
