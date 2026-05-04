import uuid
from datetime import datetime
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.listing import PantListing
    from app.models.organization import Organization
    from app.models.user import User


class BookingStatus(str, Enum):
    PENDING = "PENDING"
    CONFIRMED = "CONFIRMED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class Booking(Base):
    __tablename__ = "bookings"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    listing_id: Mapped[str] = mapped_column(String, ForeignKey("pant_listings.id"))
    organization_id: Mapped[str] = mapped_column(String, ForeignKey("organizations.id"))
    booked_by_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"))
    scheduled_time: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String, default=BookingStatus.PENDING)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    listing: Mapped["PantListing"] = relationship(back_populates="bookings")
    organization: Mapped["Organization"] = relationship(back_populates="bookings")
    booked_by: Mapped["User"] = relationship(back_populates="bookings")
