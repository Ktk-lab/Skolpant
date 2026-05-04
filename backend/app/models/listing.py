import uuid
from datetime import datetime
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.booking import Booking
    from app.models.user import User


class ListingQuantity(str, Enum):
    FEW = "FEW"    # 1–20
    SOME = "SOME"  # 21–50
    MANY = "MANY"  # 51–100
    LOTS = "LOTS"  # 100+


class ListingStatus(str, Enum):
    AVAILABLE = "AVAILABLE"
    BOOKED = "BOOKED"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class PantListing(Base):
    __tablename__ = "pant_listings"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String, ForeignKey("users.id"))
    address: Mapped[str] = mapped_column(String)
    city: Mapped[str] = mapped_column(String)
    postal_code: Mapped[str] = mapped_column(String)
    quantity: Mapped[str] = mapped_column(String)
    available_times: Mapped[str] = mapped_column(Text)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[str] = mapped_column(String, default=ListingStatus.AVAILABLE)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped["User"] = relationship(back_populates="listings")
    bookings: Mapped[list["Booking"]] = relationship(back_populates="listing")
