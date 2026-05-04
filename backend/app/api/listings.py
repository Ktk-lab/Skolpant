from fastapi import APIRouter

from app.core.deps import ApprovedOrgMember, CurrentUser, DbDep, HouseholdUser
from app.schemas.listing import ListingCreate, ListingResponse, ListingUpdate
from app.services import listings as listing_service

router = APIRouter()


@router.post("/", response_model=ListingResponse)
def create_listing(data: ListingCreate, user: HouseholdUser, db: DbDep) -> ListingResponse:
    return listing_service.create_listing(db, user, data)


@router.get("/my", response_model=list[ListingResponse])
def my_listings(user: HouseholdUser, db: DbDep) -> list[ListingResponse]:
    return listing_service.get_my_listings(db, user)


@router.get("/", response_model=list[ListingResponse])
def browse_listings(user: ApprovedOrgMember, db: DbDep) -> list[ListingResponse]:
    return listing_service.get_available_listings(db)


@router.get("/{listing_id}", response_model=ListingResponse)
def get_listing(listing_id: str, user: CurrentUser, db: DbDep) -> ListingResponse:
    return listing_service.get_listing(db, listing_id)


@router.put("/{listing_id}", response_model=ListingResponse)
def update_listing(
    listing_id: str, data: ListingUpdate, user: HouseholdUser, db: DbDep
) -> ListingResponse:
    return listing_service.update_listing(db, user, listing_id, data)


@router.delete("/{listing_id}", status_code=204)
def cancel_listing(listing_id: str, user: HouseholdUser, db: DbDep) -> None:
    listing_service.cancel_listing(db, user, listing_id)
