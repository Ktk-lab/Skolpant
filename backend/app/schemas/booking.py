from datetime import datetime

from pydantic import BaseModel

from app.models.booking import BookingStatus


class BookingCreate(BaseModel):
    listing_id: str
    scheduled_time: str


class BookingResponse(BaseModel):
    model_config = {"from_attributes": True}

    id: str
    listing_id: str
    organization_id: str
    booked_by_id: str
    scheduled_time: str
    status: BookingStatus
    created_at: datetime
