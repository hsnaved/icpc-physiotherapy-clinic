
from datetime import date, datetime, time, timezone

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    Integer,
    JSON,
    Time,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


def get_current_utc_time():
    return datetime.now(timezone.utc)


class AvailabilityRule(Base):
    __tablename__ = "availability_rules"

    __table_args__ = (
        CheckConstraint(
            "end_date >= start_date",
            name="check_availability_rule_dates"
        ),
        CheckConstraint(
            "end_time > start_time",
            name="check_availability_rule_times"
        ),
        CheckConstraint(
            "slot_duration_minutes > 0",
            name="check_slot_duration_positive"
        ),
        CheckConstraint(
            """
            (break_start_time IS NULL AND break_end_time IS NULL)
            OR
            (
                break_start_time IS NOT NULL
                AND break_end_time IS NOT NULL
                AND break_start_time > start_time
                AND break_end_time > break_start_time
                AND break_end_time < end_time
            )
            """,
            name="check_availability_rule_break"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    # Date range during which this rule applies
    start_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    end_date: Mapped[date] = mapped_column(
        Date,
        nullable=False
    )

    # Selected working weekdays
    # Example: ["MONDAY", "TUESDAY", "WEDNESDAY"]
    weekdays: Mapped[list[str]] = mapped_column(
        JSON,
        nullable=False
    )

    # Clinic working hours
    start_time: Mapped[time] = mapped_column(
        Time,
        nullable=False
    )

    end_time: Mapped[time] = mapped_column(
        Time,
        nullable=False
    )

    # Duration of each appointment slot, in minutes
    slot_duration_minutes: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    # Optional lunch/break timings
    break_start_time: Mapped[time | None] = mapped_column(
        Time,
        nullable=True
    )

    break_end_time: Mapped[time | None] = mapped_column(
        Time,
        nullable=True
    )

    # Whether this availability rule is currently enabled
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    # Record timestamps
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
