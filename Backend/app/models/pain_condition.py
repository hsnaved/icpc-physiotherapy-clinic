
from datetime import datetime, timezone

from sqlalchemy import Boolean, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


def get_current_utc_time():
    return datetime.now(timezone.utc)


class PainCondition(Base):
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
