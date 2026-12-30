"""ICPC physiotherapy clinic backend module: app > models > user.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base
from app.enums.user_role import UserRole


def utc_now() -> datetime:
    """Perform the utc now operation.

    Returns:
        datetime: The result produced by this operation.
    """
    return datetime.now(timezone.utc)


class User(Base):
    """Data model or API component named User, based on Base.

    Attributes:
        id (Mapped[int]): Stores the id value for this component.
        email (Mapped[str | None]): Stores the email value for this component.
        phone (Mapped[str | None]): Stores the phone value for this component.
        password_hash (Mapped[str | None]): Stores the password hash value for this component.
        google_id (Mapped[str | None]): Stores the google id value for this component.
        role (Mapped[UserRole]): Stores the role value for this component.
        is_active (Mapped[bool]): Stores the is active value for this component.
        is_email_verified (Mapped[bool]): Stores the is email verified value for this component.
        is_phone_verified (Mapped[bool]): Stores the is phone verified value for this component.
        welcome_email_sent_at (Mapped[datetime | None]): Stores the welcome email sent at value for this component.
        created_at (Mapped[datetime]): Stores the created at value for this component.
        updated_at (Mapped[datetime]): Stores the updated at value for this component.
        patient (Mapped["Patient | None"]): Stores the patient value for this component.
    """
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    email: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True, index=True)
    phone: Mapped[str | None] = mapped_column(String(20), unique=True, nullable=True, index=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    google_id: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True)
    role: Mapped[UserRole] = mapped_column(String(20), default=UserRole.CUSTOMER, nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    is_email_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    is_phone_verified: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    welcome_email_sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    patient: Mapped["Patient | None"] = relationship(back_populates="user", uselist=False)
