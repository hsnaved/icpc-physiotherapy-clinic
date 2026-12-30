"""ICPC physiotherapy clinic backend module: app > services > availability slot service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

import os
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.core.config import settings

from app.enums.slot_status import SlotStatus

from app.models.availability_rule import AvailabilityRule
from app.models.availability_slot import AvailabilitySlot
from app.models.clinic_holiday import ClinicHoliday
from app.models.clinic_setting import ClinicSetting


def get_clinic_timezone(db: Session | None = None):
    """
    Return the clinic's configured timezone.

    The database ClinicSetting record is the primary source.
    Application configuration is used as a fallback when the
    database setting is not available.
    """

    timezone_name = settings.clinic_timezone

    if db is not None:
        clinic_setting = db.get(ClinicSetting, 1)

        if clinic_setting and clinic_setting.timezone:
            timezone_name = clinic_setting.timezone

    try:
        return ZoneInfo(timezone_name)

    except ZoneInfoNotFoundError as exc:
        raise ValueError(
            f"Invalid clinic timezone: {timezone_name}"
        ) from exc

def get_weekday_name(day: date) -> str:
    """Retrieve weekday name.

    Args:
        day (date): The day value supplied by the caller.

    Returns:
        str: The result produced by this operation.
    """
    return day.strftime("%A").upper()


def make_aware_datetime(
    slot_date: date,
    slot_time: time,
    clinic_timezone,
) -> datetime:
    """Perform the make aware datetime operation.

    Args:
        slot_date (date): The slot date value supplied by the caller.
        slot_time (time): The slot time value supplied by the caller.
        clinic_timezone: The clinic timezone value supplied by the caller.

    Returns:
        datetime: The result produced by this operation.
    """
    return datetime.combine(
        slot_date,
        slot_time,
    ).replace(tzinfo=clinic_timezone)


def get_working_windows(rule: AvailabilityRule):
    """
    Returns the working windows for one day.
    A lunch break divides the working day into two windows.
    """

    if rule.break_start_time and rule.break_end_time:
        return [
            (rule.start_time, rule.break_start_time),
            (rule.break_end_time, rule.end_time),
        ]

    return [(rule.start_time, rule.end_time)]


def intervals_overlap(
    start_a: datetime,
    end_a: datetime,
    start_b: datetime,
    end_b: datetime,
) -> bool:
    """Perform the intervals overlap operation.

    Args:
        start_a (datetime): The start a value supplied by the caller.
        end_a (datetime): The end a value supplied by the caller.
        start_b (datetime): The start b value supplied by the caller.
        end_b (datetime): The end b value supplied by the caller.

    Returns:
        bool: The result produced by this operation.
    """
    return start_a < end_b and start_b < end_a


def generate_slots_for_rule(
    db: Session,
    rule_id: int,
) -> dict:
    """
    Generate availability slots for one active availability rule.

    The function:
    - Locks the availability rule and clinic-wide generation process.
    - Deactivates previous active, unoccupied slots belonging to the rule.
    - Preserves PENDING and BOOKED slots.
    - Skips all dates registered as clinic holidays.
    - Prevents overlaps with existing active slots.
    - Creates the new slots in one database transaction.
    """

    try:
        # Lock the rule so two admins cannot regenerate it simultaneously.
        rule = db.scalar(
            select(AvailabilityRule)
            .where(AvailabilityRule.id == rule_id)
            .with_for_update()
        )

        if not rule:
            raise LookupError("Availability rule not found.")

        if not rule.is_active:
            raise ValueError(
                "Cannot generate slots for an inactive availability rule."
            )

        # Coordinate slot generation with holiday creation and updates.
        db.execute(
            text("SELECT pg_advisory_xact_lock(824731)")
        )

        # Find all holidays falling within this availability rule's date range.
        holiday_dates = set(
            db.scalars(
                select(ClinicHoliday.holiday_date).where(
                    ClinicHoliday.holiday_date >= rule.start_date,
                    ClinicHoliday.holiday_date <= rule.end_date,
                )
            ).all()
        )

        # Deactivate old available and blocked slots belonging to this rule.
        old_slots = db.scalars(
            select(AvailabilitySlot).where(
                AvailabilitySlot.availability_rule_id == rule_id,
                AvailabilitySlot.is_active.is_(True),
                AvailabilitySlot.status.in_([
                    SlotStatus.AVAILABLE,
                    SlotStatus.BLOCKED,
                ]),
            )
        ).all()

        old_slots_deactivated = 0

        for slot in old_slots:
            slot.is_active = False
            old_slots_deactivated += 1

        # Preserve occupied slots and active slots from other rules.
        existing_slots = db.scalars(
            select(AvailabilitySlot).where(
                AvailabilitySlot.is_active.is_(True)
            )
        ).all()

        clinic_timezone = get_clinic_timezone(db)

        reserved_intervals = [
            (slot.start_at, slot.end_at)
            for slot in existing_slots
        ]

        slots_to_create = []

        current_date = rule.start_date

        while current_date <= rule.end_date:

            # Do not generate any slots on a clinic holiday.
            if current_date in holiday_dates:
                current_date += timedelta(days=1)
                continue

            # Skip dates that are not working weekdays for this rule.
            if get_weekday_name(current_date) not in rule.weekdays:
                current_date += timedelta(days=1)
                continue

            for window_start, window_end in get_working_windows(rule):

                window_start_at = make_aware_datetime(
                    current_date,
                    window_start,
                    clinic_timezone,
                )

                window_end_at = make_aware_datetime(
                    current_date,
                    window_end,
                    clinic_timezone,
                )

                cursor = window_start_at

                duration = timedelta(
                    minutes=rule.slot_duration_minutes
                )

                while cursor + duration <= window_end_at:

                    candidate_end = cursor + duration

                    conflicts = [
                        (start, end)
                        for start, end in reserved_intervals
                        if intervals_overlap(
                            cursor,
                            candidate_end,
                            start,
                            end,
                        )
                    ]

                    if conflicts:
                        # Move past the conflicting interval.
                        cursor = max(
                            end for _, end in conflicts
                        )
                        continue

                    new_slot = AvailabilitySlot(
                        availability_rule_id=rule.id,
                        start_at=cursor,
                        end_at=candidate_end,
                        status=SlotStatus.AVAILABLE,
                        is_active=True,
                    )

                    slots_to_create.append(new_slot)

                    # Reserve this interval immediately to avoid
                    # overlaps with subsequent generated slots.
                    reserved_intervals.append(
                        (cursor, candidate_end)
                    )

                    cursor = candidate_end

            current_date += timedelta(days=1)

        db.add_all(slots_to_create)
        db.commit()

        return {
            "availability_rule_id": rule_id,
            "slots_created": len(slots_to_create),
            "old_slots_deactivated": old_slots_deactivated,
            "occupied_slots_preserved": sum(
                1
                for slot in existing_slots
                if slot.availability_rule_id == rule_id
                and slot.status in [
                    SlotStatus.PENDING,
                    SlotStatus.BOOKED,
                ]
            ),
            "holiday_dates_skipped": len(holiday_dates),
        }

    except Exception:
        db.rollback()
        raise

def get_available_slots(
    db: Session,
    slot_date: date,
):
    """Retrieve available slots.

    Args:
        db (Session): The db value supplied by the caller.
        slot_date (date): The slot date value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    clinic_timezone = get_clinic_timezone(db)

    start_of_day = datetime.combine(
        slot_date,
        time.min,
    ).replace(tzinfo=clinic_timezone)

    end_of_day = start_of_day + timedelta(days=1)

    now = datetime.now(clinic_timezone)

    return db.scalars(
        select(AvailabilitySlot)
        .where(
            AvailabilitySlot.is_active.is_(True),
            AvailabilitySlot.status == SlotStatus.AVAILABLE,
            AvailabilitySlot.start_at >= now,
            AvailabilitySlot.start_at < end_of_day,
            AvailabilitySlot.end_at > start_of_day,
        )
        .order_by(AvailabilitySlot.start_at)
    ).all()


def get_admin_slots(
    db: Session,
    slot_date: date,
):
    """Retrieve admin slots.

    Args:
        db (Session): The db value supplied by the caller.
        slot_date (date): The slot date value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    clinic_timezone = get_clinic_timezone(db)

    start_of_day = datetime.combine(
        slot_date,
        time.min,
    ).replace(tzinfo=clinic_timezone)

    end_of_day = start_of_day + timedelta(days=1)

    return db.scalars(
        select(AvailabilitySlot)
        .where(
            AvailabilitySlot.start_at >= start_of_day,
            AvailabilitySlot.start_at < end_of_day,
        )
        .order_by(AvailabilitySlot.start_at)
    ).all()


def get_slot_by_id(
    db: Session,
    slot_id: int,
):
    """Retrieve slot by id.

    Args:
        db (Session): The db value supplied by the caller.
        slot_id (int): The slot id value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return db.scalar(
        select(AvailabilitySlot).where(
            AvailabilitySlot.id == slot_id
        )
    )


def block_slot(
    db: Session,
    slot_id: int,
):
    """Perform the block slot operation.

    Args:
        db (Session): The db value supplied by the caller.
        slot_id (int): The slot id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    slot = get_slot_by_id(db, slot_id)

    if not slot or not slot.is_active:
        raise LookupError("Active slot not found.")

    if slot.status in [
        SlotStatus.PENDING,
        SlotStatus.BOOKED,
    ]:
        raise ValueError(
            "A pending or booked slot cannot be blocked. "
            "Resolve its booking first."
        )

    if slot.status == SlotStatus.BLOCKED:
        raise ValueError("This slot is already blocked.")

    try:
        slot.status = SlotStatus.BLOCKED
        db.commit()
        db.refresh(slot)
        return slot

    except Exception:
        db.rollback()
        raise


def unblock_slot(
    db: Session,
    slot_id: int,
):
    """Perform the unblock slot operation.

    Args:
        db (Session): The db value supplied by the caller.
        slot_id (int): The slot id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    slot = get_slot_by_id(db, slot_id)

    if not slot or not slot.is_active:
        raise LookupError("Active slot not found.")

    if slot.status != SlotStatus.BLOCKED:
        raise ValueError("Only blocked slots can be unblocked.")

    try:
        slot.status = SlotStatus.AVAILABLE
        db.commit()
        db.refresh(slot)
        return slot

    except Exception:
        db.rollback()
        raise
