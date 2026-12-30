"""ICPC physiotherapy clinic backend module: app > models > booking.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime, timezone

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.enums.booking_status import BookingStatus


def get_current_utc_time():
    """Retrieve current utc time.

    Returns:
        The result produced by this operation.
    """
    return datetime.now(timezone.utc)


class Booking(Base):
    """Data model or API component named Booking, based on Base.

    Attributes:
        id (Mapped[int]): Stores the id value for this component.
        patient_id (Mapped[int]): Stores the patient id value for this component.
        slot_id (Mapped[int]): Stores the slot id value for this component.
        pain_condition_id (Mapped[int]): Stores the pain condition id value for this component.
        other_pain_description (Mapped[str | None]): Stores the other pain description value for this component.
        referral_doctor (Mapped[str | None]): Stores the referral doctor value for this component.
        notes (Mapped[str | None]): Stores the notes value for this component.
        status (Mapped[BookingStatus]): Stores the status value for this component.
        admin_notes (Mapped[str | None]): Stores the admin notes value for this component.
        cancellation_reason (Mapped[str | None]): Stores the cancellation reason value for this component.
        created_at (Mapped[datetime]): Stores the created at value for this component.
        updated_at (Mapped[datetime]): Stores the updated at value for this component.
    """
    __tablename__ = "bookings"

    __table_args__ = (
        CheckConstraint(
            """
            other_pain_description IS NULL
            OR length(trim(other_pain_description)) > 0
            """,
            name="check_other_pain_description_not_blank",
        ),
        Index(
            "ix_bookings_patient_created",
            "patient_id",
            "created_at",
        ),
        Index(
            "ix_bookings_status_created",
            "status",
            "created_at",
        ),
        Index(
            "uq_active_booking_per_slot",
            "slot_id",
            unique=True,
            postgresql_where=text(
                "status IN ('PENDING', 'BOOKED')"
            ),
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    patient_id: Mapped[int] = mapped_column(
        ForeignKey("patients.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    slot_id: Mapped[int] = mapped_column(
        ForeignKey("availability_slots.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    pain_condition_id: Mapped[int] = mapped_column(
        ForeignKey("pain_conditions.id", ondelete="RESTRICT"),
        nullable=False,
        index=True,
    )

    other_pain_description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    referral_doctor: Mapped[str | None] = mapped_column(
        String(200),
        nullable=True,
    )

    notes: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    status: Mapped[BookingStatus] = mapped_column(
        SQLAlchemyEnum(
            BookingStatus,
            name="booking_status",
        ),
        default=BookingStatus.PENDING,
        nullable=False,
    )

    admin_notes: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    cancellation_reason: Mapped[str | None] = mapped_column(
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
