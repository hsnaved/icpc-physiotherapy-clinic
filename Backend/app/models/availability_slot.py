
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    DateTime,
    Enum as SQLAlchemyEnum,
    ForeignKey,
    Index,
    Integer,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base
from app.enums.slot_status import SlotStatus


def get_current_utc_time():
    return datetime.now(timezone.utc)


class AvailabilitySlot(Base):
    __tablename__ = "availability_slots"

    __table_args__ = (
        CheckConstraint(
            "end_at > start_at",
            name="check_slot_end_after_start",
        ),
        Index(
            "ix_slots_start_status_active",
            "start_at",
            "status",
            "is_active",
        ),
        Index(
            "uq_active_slot_rule_start_end",
            "availability_rule_id",
            "start_at",
            "end_at",
            unique=True,
            postgresql_where=text("is_active IS TRUE"),
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True,
    )

    availability_rule_id: Mapped[int] = mapped_column(
        ForeignKey(
            "availability_rules.id",
            ondelete="RESTRICT",
        ),
        nullable=False,
        index=True,
    )

    start_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    end_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
    )

    status: Mapped[SlotStatus] = mapped_column(
        SQLAlchemyEnum(
            SlotStatus,
            name="slot_status",
        ),
        default=SlotStatus.AVAILABLE,
        nullable=False,
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False,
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
