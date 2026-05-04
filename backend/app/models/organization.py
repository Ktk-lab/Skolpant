import uuid
from datetime import datetime
from enum import Enum
from typing import TYPE_CHECKING

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

if TYPE_CHECKING:
    from app.models.booking import Booking
    from app.models.user import User


class OrgType(str, Enum):
    SCHOOL = "SCHOOL"
    ASSOCIATION = "ASSOCIATION"


class OrgStatus(str, Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class Organization(Base):
    __tablename__ = "organizations"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name: Mapped[str] = mapped_column(String)
    org_number: Mapped[str] = mapped_column(String, unique=True)
    type: Mapped[str] = mapped_column(String)
    status: Mapped[str] = mapped_column(String, default=OrgStatus.PENDING)
    contact_email: Mapped[str] = mapped_column(String)
    city: Mapped[str] = mapped_column(String)
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())
    approved_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    members: Mapped[list["User"]] = relationship(back_populates="organization")
    bookings: Mapped[list["Booking"]] = relationship(back_populates="organization")
