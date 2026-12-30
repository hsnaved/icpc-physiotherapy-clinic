"""ICPC physiotherapy clinic backend module: app > models > clinic holiday.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import date, datetime, timezone

from sqlalchemy import (
    Date,
    DateTime,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


def get_current_utc_time() -> datetime:
    """Return the current UTC timestamp."""
    return datetime.now(timezone.utc)


class ClinicHoliday(Base):
    """
    Stores dates on which the clinic is closed.

    A holiday applies to the entire clinic and is not associated
    with an individual doctor, service or availability rule.
    """

    __tablename__ = "clinic_holidays"

    __table_args__ = (
        UniqueConstraint(
            "holiday_date",
            name="uq_clinic_holidays_date",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    holiday_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        index=True,
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False,
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=get_current_utc_time,
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=get_current_utc_time,
        onupdate=get_current_utc_time,
        nullable=False,
    )
