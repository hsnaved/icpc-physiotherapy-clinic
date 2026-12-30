"""ICPC physiotherapy clinic backend module: app > models > service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SQLAlchemyEnum,
    Integer,
    JSON,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column
from decimal import Decimal
from app.db.base import Base
from app.enums.service_category import ServiceCategory


def get_current_utc_time():
    """Retrieve current utc time.

    Returns:
        The result produced by this operation.
    """
    return datetime.now(timezone.utc)


class Service(Base):
    """Data model or API component named Service, based on Base.

    Attributes:
        id (Mapped[int]): Stores the id value for this component.
        name (Mapped[str]): Stores the name value for this component.
        category (Mapped[ServiceCategory]): Stores the category value for this component.
        image_url (Mapped[str | None]): Stores the image url value for this component.
        short_description (Mapped[str]): Stores the short description value for this component.
        full_description (Mapped[str]): Stores the full description value for this component.
        benefits (Mapped[list | None]): Stores the benefits value for this component.
        duration_minutes (Mapped[int | None]): Stores the duration minutes value for this component.
        price (Mapped[Decimal | None]): Stores the price value for this component.
        is_active (Mapped[bool]): Stores the is active value for this component.
        display_order (Mapped[int]): Stores the display order value for this component.
        created_at (Mapped[datetime]): Stores the created at value for this component.
        updated_at (Mapped[datetime]): Stores the updated at value for this component.
    """
    __tablename__ = "icpc_services"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(150),
        unique=True,
        nullable=False
    )

    category: Mapped[ServiceCategory] = mapped_column(
        SQLAlchemyEnum(ServiceCategory),
        nullable=False
    )

    image_url: Mapped[str | None] = mapped_column(
        String(500),
        nullable=True
    )

    short_description: Mapped[str] = mapped_column(
        String(300),
        nullable=False
    )

    full_description: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    benefits: Mapped[list | None] = mapped_column(
        JSON,
        nullable=True
    )

    duration_minutes: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    price: Mapped[Decimal | None] = mapped_column(
    Numeric(10, 2),
    nullable=True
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
