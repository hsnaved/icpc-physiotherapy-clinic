"""ICPC physiotherapy clinic backend module: app > models > patient.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime, timezone

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utc_now() -> datetime:
    """Perform the utc now operation.

    Returns:
        datetime: The result produced by this operation.
    """
    return datetime.now(timezone.utc)


class Patient(Base):
    """Data model or API component named Patient, based on Base.

    Attributes:
        id (Mapped[int]): Stores the id value for this component.
        patient_icpc_id (Mapped[int]): Stores the patient icpc id value for this component.
        user_id (Mapped[int | None]): Stores the user id value for this component.
        full_name (Mapped[str]): Stores the full name value for this component.
        age (Mapped[int]): Stores the age value for this component.
        gender (Mapped[str]): Stores the gender value for this component.
        phone (Mapped[str]): Stores the phone value for this component.
        email (Mapped[str | None]): Stores the email value for this component.
        address (Mapped[str | None]): Stores the address value for this component.
        op_form_path (Mapped[str | None]): Stores the op form path value for this component.
        created_at (Mapped[datetime]): Stores the created at value for this component.
        updated_at (Mapped[datetime]): Stores the updated at value for this component.
        user (Mapped["User | None"]): Stores the user value for this component.
    """
    __tablename__ = "patients"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    patient_icpc_id: Mapped[int] = mapped_column(
        Integer,
        unique=True,
        nullable=False,
    )

    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=True,
        index=True,
    )

    full_name: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
    )

    age: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
    )

    gender: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
    )

    phone: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    email: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
    )

    address: Mapped[str | None] = mapped_column(
        Text,
        nullable=True,
    )

    op_form_path: Mapped[str | None] = mapped_column(
        String(1000),
        nullable=True,
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        nullable=False,
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=utc_now,
        onupdate=utc_now,
        nullable=False,
    )

    user: Mapped["User | None"] = relationship(
        back_populates="patient",
    )
