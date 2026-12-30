"""ICPC physiotherapy clinic backend module: app > models > doctor.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import datetime, timezone

from sqlalchemy import Boolean, DateTime, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


def get_current_utc_time():
    """Retrieve current utc time.

    Returns:
        The result produced by this operation.
    """
    return datetime.now(timezone.utc)


class Doctor(Base):
    """Data model or API component named Doctor, based on Base.

    Attributes:
        id (Mapped[int]): Stores the id value for this component.
        name (Mapped[str]): Stores the name value for this component.
        qualification (Mapped[str]): Stores the qualification value for this component.
        experience (Mapped[int]): Stores the experience value for this component.
        specialization (Mapped[str]): Stores the specialization value for this component.
        bio (Mapped[str]): Stores the bio value for this component.
        image_url (Mapped[str | None]): Stores the image url value for this component.
        is_active (Mapped[bool]): Stores the is active value for this component.
        created_at (Mapped[datetime]): Stores the created at value for this component.
        updated_at (Mapped[datetime]): Stores the updated at value for this component.
    """
    __tablename__ = "doctors"

    id: Mapped[int] = mapped_column(
        Integer, primary_key=True, index=True
    )

    name: Mapped[str] = mapped_column(
        String(150), nullable=False
    )

    qualification: Mapped[str] = mapped_column(
        String(200), nullable=False
    )

    experience: Mapped[int] = mapped_column(
        Integer, nullable=False
    )

    specialization: Mapped[str] = mapped_column(
        String(200), nullable=False
    )

    bio: Mapped[str] = mapped_column(
        Text, nullable=True
    )

    image_url: Mapped[str | None] = mapped_column(
        String(500), nullable=True
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean, default=True, nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=get_current_utc_time,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=get_current_utc_time,
        onupdate=get_current_utc_time,
        nullable=False
    )
