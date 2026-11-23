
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
    return datetime.now(timezone.utc)


class Service(Base):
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
