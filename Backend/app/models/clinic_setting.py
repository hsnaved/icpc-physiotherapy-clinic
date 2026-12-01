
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
    return datetime.now(timezone.utc)


class ClinicSetting(Base):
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
