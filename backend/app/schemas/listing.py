from datetime import datetime

from pydantic import BaseModel

from app.models.listing import ListingQuantity, ListingStatus


class ListingCreate(BaseModel):
    address: str
    city: str
    postal_code: str
    quantity: ListingQuantity
    available_times: str
    notes: str | None = None


class ListingUpdate(BaseModel):
    address: str | None = None
    city: str | None = None
    postal_code: str | None = None
    quantity: ListingQuantity | None = None
    available_times: str | None = None
    notes: str | None = None


class ListingResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    user_id: str
    address: str
    city: str
    postal_code: str
    quantity: ListingQuantity
    available_times: str
    notes: str | None
    status: ListingStatus
    created_at: datetime
