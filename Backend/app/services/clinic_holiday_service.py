"""ICPC physiotherapy clinic backend module: app > services > clinic holiday service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import date, datetime, time, timedelta

from sqlalchemy import select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.enums.slot_status import SlotStatus

from app.models.availability_slot import AvailabilitySlot
from app.models.clinic_holiday import ClinicHoliday

from app.schemas.clinic_holiday import (
    ClinicHolidayCreate,
    ClinicHolidayUpdate,
)

from app.services.availability_slot_service import (
    get_clinic_timezone,
)


def get_holiday_by_id(
    db: Session,
    holiday_id: int,
) -> ClinicHoliday | None:
    """
    Retrieve a clinic holiday by its primary key.

    Returns None when the holiday does not exist.
    """

    return db.get(ClinicHoliday, holiday_id)


def get_clinic_holidays(
    db: Session,
    start_date: date | None = None,
    end_date: date | None = None,
) -> list[ClinicHoliday]:
    """
    Retrieve clinic holidays ordered by date.

    Optional date boundaries allow the admin or customer calendar
    to retrieve holidays within a particular range.
    """

    if start_date and end_date and end_date < start_date:
        raise ValueError("End date cannot be earlier than start date.")

    query = select(ClinicHoliday)

    if start_date:
        query = query.where(
            ClinicHoliday.holiday_date >= start_date
        )

    if end_date:
        query = query.where(
            ClinicHoliday.holiday_date <= end_date
        )

    return list(
        db.scalars(
            query.order_by(
                ClinicHoliday.holiday_date.asc()
            )
        ).all()
    )


def block_available_slots_for_holiday(
    db: Session,
    holiday_date: date,
) -> dict[str, int]:
    """
    Block currently available slots falling on a clinic holiday.

    The clinic timezone determines the calendar-day boundaries.

    AVAILABLE slots become BLOCKED. Existing BLOCKED slots remain
    unchanged. PENDING and BOOKED slots are preserved because they
    represent appointments that require explicit administrative handling.
    """

    clinic_timezone = get_clinic_timezone(db)

    start_of_day = datetime.combine(
        holiday_date,
        time.min,
        tzinfo=clinic_timezone,
    )

    end_of_day = start_of_day + timedelta(days=1)

    slots = db.scalars(
        select(AvailabilitySlot)
        .where(
            AvailabilitySlot.is_active.is_(True),
            AvailabilitySlot.start_at >= start_of_day,
            AvailabilitySlot.start_at < end_of_day,
        )
        .with_for_update()
    ).all()

    slots_blocked = 0
    occupied_slots_preserved = 0

    for slot in slots:
        if slot.status == SlotStatus.AVAILABLE:
            slot.status = SlotStatus.BLOCKED
            slots_blocked += 1

        elif slot.status in (
            SlotStatus.PENDING,
            SlotStatus.BOOKED,
        ):
            occupied_slots_preserved += 1

    return {
        "slots_blocked": slots_blocked,
        "occupied_slots_preserved": occupied_slots_preserved,
    }


def create_clinic_holiday(
    db: Session,
    data: ClinicHolidayCreate,
) -> dict:
    """
    Create a clinic holiday and block existing available slots atomically.

    A PostgreSQL advisory transaction lock coordinates this operation
    with availability-slot generation, preventing generation from
    overlooking a holiday while the holiday is being created.
    """

    try:
        db.execute(
            text("SELECT pg_advisory_xact_lock(824731)")
        )

        holiday = ClinicHoliday(
            holiday_date=data.holiday_date,
            name=data.name,
            description=data.description,
        )

        db.add(holiday)
        db.flush()

        slot_result = block_available_slots_for_holiday(
            db,
            holiday.holiday_date,
        )

        db.commit()
        db.refresh(holiday)

        return {
            "holiday": holiday,
            **slot_result,
        }

    except IntegrityError as exc:
        db.rollback()
        raise ValueError(
            "A holiday already exists for this date."
        ) from exc

    except Exception:
        db.rollback()
        raise


def update_clinic_holiday(
    db: Session,
    holiday_id: int,
    data: ClinicHolidayUpdate,
) -> dict:
    """
    Update a clinic holiday and apply its new date to existing slots.

    If the date changes, available slots on the new date are blocked.
    Slots on the previous date are deliberately not reopened because
    they may have been manually blocked or otherwise reserved.
    """

    try:
        db.execute(
            text("SELECT pg_advisory_xact_lock(824731)")
        )

        holiday = db.scalar(
            select(ClinicHoliday)
            .where(ClinicHoliday.id == holiday_id)
            .with_for_update()
        )

        if not holiday:
            raise LookupError("Clinic holiday not found.")

        update_data = data.model_dump(exclude_unset=True)

        if not update_data:
            raise ValueError("No fields provided for update.")

        old_date = holiday.holiday_date

        for field, value in update_data.items():
            setattr(holiday, field, value)

        slot_result = {
            "slots_blocked": 0,
            "occupied_slots_preserved": 0,
        }

        if holiday.holiday_date != old_date:
            slot_result = block_available_slots_for_holiday(
                db,
                holiday.holiday_date,
            )

        db.commit()
        db.refresh(holiday)

        return {
            "holiday": holiday,
            **slot_result,
        }

    except IntegrityError as exc:
        db.rollback()
        raise ValueError(
            "Another holiday already exists for the selected date."
        ) from exc

    except Exception:
        db.rollback()
        raise


def delete_clinic_holiday(
    db: Session,
    holiday_id: int,
) -> dict:
    """
    Delete a holiday record without reopening previously blocked slots.

    Deleting a holiday removes the calendar restriction for future
    slot generation. Existing blocked slots remain blocked until an
    admin explicitly unblocks them.
    """

    try:
        db.execute(
            text("SELECT pg_advisory_xact_lock(824731)")
        )

        holiday = db.scalar(
            select(ClinicHoliday)
            .where(ClinicHoliday.id == holiday_id)
            .with_for_update()
        )

        if not holiday:
            raise LookupError("Clinic holiday not found.")

        deleted_id = holiday.id

        db.delete(holiday)
        db.commit()

        return {
            "id": deleted_id,
            "message": "Clinic holiday deleted successfully. "
                       "Previously blocked slots remain blocked.",
        }

    except Exception:
        db.rollback()
        raise
