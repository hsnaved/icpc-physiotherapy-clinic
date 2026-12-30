"""ICPC physiotherapy clinic backend module: app > models > pain condition.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime, timezone

from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


def get_current_utc_time():
    """Retrieve current utc time.

    Returns:
        The result produced by this operation.
    """
    return datetime.now(timezone.utc)


class PainCondition(Base):
    """Data model or API component named PainCondition, based on Base.

    Attributes:
        id (Mapped[int]): Stores the id value for this component.
        name (Mapped[str]): Stores the name value for this component.
        is_active (Mapped[bool]): Stores the is active value for this component.
        display_order (Mapped[int]): Stores the display order value for this component.
        created_at (Mapped[datetime]): Stores the created at value for this component.
        updated_at (Mapped[datetime]): Stores the updated at value for this component.
    """
    __tablename__ = "pain_conditions"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    display_order: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        default=get_current_utc_time,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        default=get_current_utc_time,
        onupdate=get_current_utc_time,
        nullable=False
    )
