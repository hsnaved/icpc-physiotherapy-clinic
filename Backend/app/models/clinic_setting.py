"""ICPC physiotherapy clinic backend module: app > models > clinic setting.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.enums.cancellation_policy import CancellationPolicy


def get_current_utc_time():
    """Retrieve current utc time.

    Returns:
        The result produced by this operation.
    """
    return datetime.now(timezone.utc)


class ClinicSetting(Base):
    """Data model or API component named ClinicSetting, based on Base.

    Attributes:
        id (Mapped[int]): Stores the id value for this component.
        cancellation_window_hours (Mapped[int]): Stores the cancellation window hours value for this component.
        cancellation_policy (Mapped[CancellationPolicy]): Stores the cancellation policy value for this component.
        pending_expiry_hours (Mapped[int]): Stores the pending expiry hours value for this component.
        timezone (Mapped[str]): Stores the timezone value for this component.
        discount_enabled (Mapped[bool]): Stores the discount enabled value for this component.
        discount_message (Mapped[str | None]): Stores the discount message value for this component.
        discount_end_date (Mapped[datetime | None]): Stores the discount end date value for this component.
        created_at (Mapped[datetime]): Stores the created at value for this component.
        updated_at (Mapped[datetime]): Stores the updated at value for this component.
    """
    __tablename__ = "clinic_settings"

    __table_args__ = (
        CheckConstraint(
            "id = 1",
            name="check_single_clinic_setting",
        ),
        CheckConstraint(
            "cancellation_window_hours >= 0",
            name="check_cancellation_window_non_negative",
        ),
        CheckConstraint(
            "pending_expiry_hours > 0",
            name="check_pending_expiry_positive",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        default=1,
    )

    cancellation_window_hours: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    cancellation_policy: Mapped[CancellationPolicy] = mapped_column(
        SQLAlchemyEnum(CancellationPolicy, name="cancellation_policy"),
        nullable=False,
    )

    pending_expiry_hours: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    timezone: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
    )

    discount_enabled: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False,
    )

    discount_message: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    discount_end_date: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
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
