"""ICPC physiotherapy clinic backend module: app > services > booking service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime, timedelta, timezone
from math import ceil
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from sqlalchemy import and_, func, or_, select, text
from sqlalchemy.orm import Session

from app.enums.booking_status import BookingStatus
from app.enums.slot_status import SlotStatus
from app.enums.cancellation_policy import CancellationPolicy

from app.models.booking import Booking
from app.models.patient import Patient
from app.models.pain_condition import PainCondition
from app.models.availability_slot import AvailabilitySlot
from app.models.clinic_setting import ClinicSetting
from app.models.user import User

from app.schemas.booking import (
    CustomerBookingCreate,
    AdminBookingCreate,
    AdminWalkInBookingCreate,
)


ACTIVE_BOOKING_STATUSES = (
    BookingStatus.PENDING,
    BookingStatus.BOOKED,
)

CANCELLED_DASHBOARD_STATUSES = (
    BookingStatus.CANCELLED,
    BookingStatus.REJECTED,
)


def utc_now():
    """Perform the utc now operation.

    Returns:
        The result produced by this operation.
    """
    return datetime.now(timezone.utc)


def get_clinic_settings(db: Session) -> ClinicSetting:
    """Retrieve clinic settings.

    Args:
        db (Session): The db value supplied by the caller.

    Returns:
        ClinicSetting: The result produced by this operation.

    Raises:
        RuntimeError: If the operation cannot complete because of an invalid state or input.
    """
    settings = db.get(ClinicSetting, 1)

    if not settings:
        raise RuntimeError(
            "Clinic settings have not been configured."
        )

    return settings


def get_clinic_timezone(db: Session):
    """Retrieve clinic timezone.

    Args:
        db (Session): The db value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        RuntimeError: If the operation cannot complete because of an invalid state or input.
    """
    settings = get_clinic_settings(db)

    try:
        return ZoneInfo(settings.timezone)
    except ZoneInfoNotFoundError:
        raise RuntimeError(
            f"Invalid clinic timezone: {settings.timezone}"
        )


def get_patient_by_user_id(db: Session, user_id: int):
    """Retrieve patient by user id.

    Args:
        db (Session): The db value supplied by the caller.
        user_id (int): The user id value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return db.scalar(
        select(Patient).where(Patient.user_id == user_id)
    )


def get_patient_by_id(db: Session, patient_id: int):
    """Retrieve patient by id.

    Args:
        db (Session): The db value supplied by the caller.
        patient_id (int): The patient id value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return db.scalar(
        select(Patient).where(Patient.id == patient_id)
    )


def validate_pain_condition(
    db: Session,
    pain_condition_id: int,
    other_pain_description: str | None,
):
    """Validate pain condition.

    Args:
        db (Session): The db value supplied by the caller.
        pain_condition_id (int): The pain condition id value supplied by the caller.
        other_pain_description (str | None): The other pain description value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    condition = db.scalar(
        select(PainCondition).where(
            PainCondition.id == pain_condition_id,
            PainCondition.is_active.is_(True),
        )
    )

    if not condition:
        raise LookupError("Pain condition not found or inactive.")

    if condition.name.strip().lower() == "others":
        if not other_pain_description:
            raise ValueError(
                "Please describe your pain when selecting Others."
            )

    return condition


def lock_available_slot(db: Session, slot_id: int):
    """Lock available slot.

    Args:
        db (Session): The db value supplied by the caller.
        slot_id (int): The slot id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    slot = db.scalar(
        select(AvailabilitySlot)
        .where(AvailabilitySlot.id == slot_id)
        .with_for_update()
    )

    if not slot:
        raise LookupError("Availability slot not found.")

    if not slot.is_active:
        raise ValueError("This slot is no longer active.")

    if slot.status != SlotStatus.AVAILABLE:
        raise ValueError("This slot is no longer available.")

    if slot.start_at <= utc_now():
        raise ValueError("Past or ongoing slots cannot be booked.")

    return slot


def create_booking_record(
    db: Session,
    patient: Patient,
    slot: AvailabilitySlot,
    data,
    booking_status: BookingStatus,
):
    """Create booking record.

    Args:
        db (Session): The db value supplied by the caller.
        patient (Patient): The patient value supplied by the caller.
        slot (AvailabilitySlot): The slot value supplied by the caller.
        data: The data value supplied by the caller.
        booking_status (BookingStatus): The booking status value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    booking = Booking(
        patient_id=patient.id,
        slot_id=slot.id,
        pain_condition_id=data.pain_condition_id,
        other_pain_description=data.other_pain_description,
        referral_doctor=data.referral_doctor,
        notes=data.notes,
        status=booking_status,
    )

    slot.status = (
        SlotStatus.PENDING
        if booking_status == BookingStatus.PENDING
        else SlotStatus.BOOKED
    )

    db.add(booking)
    db.flush()

    return booking


def create_customer_booking(
    db: Session,
    current_user: User,
    data: CustomerBookingCreate,
):
    """Create customer booking.

    Args:
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.
        data (CustomerBookingCreate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        patient = get_patient_by_user_id(db, current_user.id)

        if not patient:
            raise LookupError(
                "Patient profile not found. Please complete your profile."
            )

        validate_pain_condition(
            db,
            data.pain_condition_id,
            data.other_pain_description,
        )

        slot = lock_available_slot(db, data.slot_id)

        booking = create_booking_record(
            db,
            patient,
            slot,
            data,
            BookingStatus.PENDING,
        )

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def create_admin_booking(
    db: Session,
    data: AdminBookingCreate,
):
    """Create admin booking.

    Args:
        db (Session): The db value supplied by the caller.
        data (AdminBookingCreate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        patient = get_patient_by_id(db, data.patient_id)

        if not patient:
            raise LookupError("Patient not found.")

        validate_pain_condition(
            db,
            data.pain_condition_id,
            data.other_pain_description,
        )

        slot = lock_available_slot(db, data.slot_id)

        booking = create_booking_record(
            db,
            patient,
            slot,
            data,
            BookingStatus.BOOKED,
        )

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def create_admin_walkin_booking(
    db: Session,
    data: AdminWalkInBookingCreate,
):
    """Create admin walkin booking.

    Args:
        db (Session): The db value supplied by the caller.
        data (AdminWalkInBookingCreate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        validate_pain_condition(
            db,
            data.pain_condition_id,
            data.other_pain_description,
        )

        slot = lock_available_slot(db, data.slot_id)

        patient_icpc_id = db.execute(
            text("SELECT nextval('patient_icpc_id_seq')")
        ).scalar_one()

        patient = Patient(
            patient_icpc_id=patient_icpc_id,
            user_id=None,
            full_name=data.patient.full_name,
            age=data.patient.age,
            gender=data.patient.gender,
            phone=data.patient.phone,
            email=data.patient.email,
            address=data.patient.address,
        )

        db.add(patient)
        db.flush()

        booking = create_booking_record(
            db,
            patient,
            slot,
            data,
            BookingStatus.BOOKED,
        )

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def get_booking_for_update(db: Session, booking_id: int):
    """Retrieve booking for update.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    booking = db.scalar(
        select(Booking)
        .where(Booking.id == booking_id)
        .with_for_update()
    )

    if not booking:
        raise LookupError("Booking not found.")

    return booking


def get_slot_for_update(db: Session, slot_id: int):
    """Retrieve slot for update.

    Args:
        db (Session): The db value supplied by the caller.
        slot_id (int): The slot id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    slot = db.scalar(
        select(AvailabilitySlot)
        .where(AvailabilitySlot.id == slot_id)
        .with_for_update()
    )

    if not slot:
        raise LookupError("Associated availability slot not found.")

    return slot


def restore_slot_after_booking(
    slot: AvailabilitySlot,
    settings: ClinicSetting,
):
    """Perform the restore slot after booking operation.

    Args:
        slot (AvailabilitySlot): The slot value supplied by the caller.
        settings (ClinicSetting): The settings value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    if (
        settings.cancellation_policy
        == CancellationPolicy.REOPEN_SLOT
        and slot.is_active
        and slot.end_at > utc_now()
    ):
        slot.status = SlotStatus.AVAILABLE
    else:
        slot.status = SlotStatus.BLOCKED


def check_customer_cancellation_window(
    db: Session,
    slot: AvailabilitySlot,
):
    """Check customer cancellation window.

    Args:
        db (Session): The db value supplied by the caller.
        slot (AvailabilitySlot): The slot value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    settings = get_clinic_settings(db)
    clinic_tz = get_clinic_timezone(db)

    appointment_local = slot.start_at.astimezone(clinic_tz)
    now_local = utc_now().astimezone(clinic_tz)

    remaining = appointment_local - now_local

    if remaining.total_seconds() <= 0:
        raise ValueError("Past appointments cannot be cancelled.")

    if remaining < timedelta(
        hours=settings.cancellation_window_hours
    ):
        raise ValueError(
            f"Appointments can only be cancelled at least "
            f"{settings.cancellation_window_hours} hours before "
            f"their scheduled time."
        )

    return settings


def approve_booking(
    db: Session,
    booking_id: int,
    admin_notes: str | None = None,
):
    """Approve booking.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.
        admin_notes (str | None): The admin notes value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        booking = get_booking_for_update(db, booking_id)

        if booking.status != BookingStatus.PENDING:
            raise ValueError("Only pending bookings can be approved.")

        slot = get_slot_for_update(db, booking.slot_id)

        if slot.status != SlotStatus.PENDING:
            raise ValueError("Associated slot is not pending.")

        if not slot.is_active:
            raise ValueError("This availability slot is inactive.")

        if slot.start_at <= utc_now():
            raise ValueError("Past or ongoing appointments cannot be approved.")

        booking.status = BookingStatus.BOOKED
        booking.admin_notes = admin_notes
        slot.status = SlotStatus.BOOKED

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def reject_booking(
    db: Session,
    booking_id: int,
    admin_notes: str | None = None,
):
    """Reject booking.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.
        admin_notes (str | None): The admin notes value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        booking = get_booking_for_update(db, booking_id)

        if booking.status != BookingStatus.PENDING:
            raise ValueError("Only pending bookings can be rejected.")

        slot = get_slot_for_update(db, booking.slot_id)

        if slot.status != SlotStatus.PENDING:
            raise ValueError("Associated slot is not pending.")

        booking.status = BookingStatus.REJECTED
        booking.admin_notes = admin_notes
        booking.cancellation_reason = "ADMIN_REJECTED"

        restore_slot_after_booking(
            slot,
            get_clinic_settings(db),
        )

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def cancel_booking(
    db: Session,
    booking_id: int,
    current_user_id: int,
    cancellation_reason: str | None = None,
):
    """Cancel booking.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.
        current_user_id (int): The current user id value supplied by the caller.
        cancellation_reason (str | None): The cancellation reason value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        patient = get_patient_by_user_id(db, current_user_id)

        if not patient:
            raise LookupError("Patient profile not found.")

        booking = get_booking_for_update(db, booking_id)

        if booking.patient_id != patient.id:
            raise LookupError("Booking not found.")

        if booking.status not in ACTIVE_BOOKING_STATUSES:
            raise ValueError("This booking cannot be cancelled.")

        slot = get_slot_for_update(db, booking.slot_id)

        settings = check_customer_cancellation_window(db, slot)

        booking.status = BookingStatus.CANCELLED
        booking.cancellation_reason = cancellation_reason

        restore_slot_after_booking(slot, settings)

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def admin_cancel_booking(
    db: Session,
    booking_id: int,
    cancellation_reason: str | None = None,
):
    """Perform the admin cancel booking operation.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.
        cancellation_reason (str | None): The cancellation reason value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        booking = get_booking_for_update(db, booking_id)

        if booking.status not in ACTIVE_BOOKING_STATUSES:
            raise ValueError("This booking cannot be cancelled.")

        slot = get_slot_for_update(db, booking.slot_id)

        booking.status = BookingStatus.CANCELLED
        booking.cancellation_reason = cancellation_reason or "ADMIN_CANCELLED"

        restore_slot_after_booking(
            slot,
            get_clinic_settings(db),
        )

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def reschedule_booking(
    db: Session,
    booking_id: int,
    new_slot_id: int,
    current_user_id: int,
    is_admin: bool = False,
):
    """Reschedule booking.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.
        new_slot_id (int): The new slot id value supplied by the caller.
        current_user_id (int): The current user id value supplied by the caller.
        is_admin (bool): The is admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        patient = None

        if not is_admin:
            patient = get_patient_by_user_id(db, current_user_id)

            if not patient:
                raise LookupError("Patient profile not found.")

        booking = get_booking_for_update(db, booking_id)

        if patient and booking.patient_id != patient.id:
            raise LookupError("Booking not found.")

        if booking.status not in ACTIVE_BOOKING_STATUSES:
            raise ValueError("Only pending or booked appointments can be rescheduled.")

        old_slot_id = booking.slot_id

        if old_slot_id == new_slot_id:
            raise ValueError("Please select a different appointment slot.")

        # Lock both slots in ascending ID order to reduce deadlock risk.
        slot_ids = sorted([old_slot_id, new_slot_id])

        locked_slots = db.scalars(
            select(AvailabilitySlot)
            .where(AvailabilitySlot.id.in_(slot_ids))
            .order_by(AvailabilitySlot.id)
            .with_for_update()
        ).all()

        slots_by_id = {slot.id: slot for slot in locked_slots}

        old_slot = slots_by_id.get(old_slot_id)
        new_slot = slots_by_id.get(new_slot_id)

        if not old_slot or not new_slot:
            raise LookupError("Appointment slot not found.")

        if not is_admin:
            settings = check_customer_cancellation_window(db, old_slot)
        else:
            settings = get_clinic_settings(db)

        if not new_slot.is_active:
            raise ValueError("The selected slot is inactive.")

        if new_slot.status != SlotStatus.AVAILABLE:
            raise ValueError("The selected slot is no longer available.")

        if new_slot.start_at <= utc_now():
            raise ValueError("Past or ongoing slots cannot be selected.")

        new_slot.status = (
            SlotStatus.PENDING
            if booking.status == BookingStatus.PENDING
            else SlotStatus.BOOKED
        )

        restore_slot_after_booking(old_slot, settings)

        booking.slot_id = new_slot.id

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def mark_booking_completed(db: Session, booking_id: int):
    """Perform the mark booking completed operation.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        booking = get_booking_for_update(db, booking_id)

        if booking.status != BookingStatus.BOOKED:
            raise ValueError("Only approved bookings can be completed.")

        slot = get_slot_for_update(db, booking.slot_id)

        if slot.end_at > utc_now():
            raise ValueError("Appointment has not finished yet.")

        booking.status = BookingStatus.COMPLETED

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def mark_booking_no_show(db: Session, booking_id: int):
    """Perform the mark booking no show operation.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    try:
        booking = get_booking_for_update(db, booking_id)

        if booking.status != BookingStatus.BOOKED:
            raise ValueError("Only approved bookings can be marked as no-show.")

        slot = get_slot_for_update(db, booking.slot_id)

        if slot.end_at > utc_now():
            raise ValueError("Appointment has not finished yet.")

        booking.status = BookingStatus.NO_SHOW

        db.commit()
        db.refresh(booking)

        return booking

    except Exception:
        db.rollback()
        raise


def get_booking_query():
    """Retrieve booking query.

    Returns:
        The result produced by this operation.
    """
    return (
        select(
            Booking,
            Patient.patient_icpc_id,
            Patient.full_name,
            Patient.phone,
            Patient.email,
            AvailabilitySlot.start_at,
            AvailabilitySlot.end_at,
            PainCondition.name,
        )
        .join(Patient, Patient.id == Booking.patient_id)
        .join(AvailabilitySlot, AvailabilitySlot.id == Booking.slot_id)
        .join(PainCondition, PainCondition.id == Booking.pain_condition_id)
    )


def serialize_booking(row):
    """Perform the serialize booking operation.

    Args:
        row: The row value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    (
        booking,
        patient_icpc_id,
        patient_name,
        patient_phone,
        patient_email,
        appointment_start,
        appointment_end,
        pain_condition_name,
    ) = row

    return {
        "id": booking.id,
        "patient_id": booking.patient_id,
        "patient_icpc_id": patient_icpc_id,
        "patient_name": patient_name,
        "patient_phone": patient_phone,
        "patient_email": patient_email,
        "slot_id": booking.slot_id,
        "appointment_start": appointment_start,
        "appointment_end": appointment_end,
        "pain_condition_id": booking.pain_condition_id,
        "pain_condition_name": pain_condition_name,
        "other_pain_description": booking.other_pain_description,
        "referral_doctor": booking.referral_doctor,
        "notes": booking.notes,
        "status": booking.status,
        "admin_notes": booking.admin_notes,
        "cancellation_reason": booking.cancellation_reason,
        "created_at": booking.created_at,
        "updated_at": booking.updated_at,
    }


def get_customer_bookings(
    db: Session,
    user_id: int,
    category: str = "all",
    page: int = 1,
    page_size: int = 20,
):
    """Retrieve customer bookings.

    Args:
        db (Session): The db value supplied by the caller.
        user_id (int): The user id value supplied by the caller.
        category (str): The category value supplied by the caller.
        page (int): The page value supplied by the caller.
        page_size (int): The page size value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    patient = get_patient_by_user_id(db, user_id)

    if not patient:
        raise LookupError("Patient profile not found.")

    query = get_booking_query().where(
        Booking.patient_id == patient.id
    )

    now = utc_now()

    if category == "upcoming":
        query = query.where(
            Booking.status.in_(ACTIVE_BOOKING_STATUSES),
            AvailabilitySlot.start_at > now,
        )
    elif category == "completed":
        query = query.where(
            Booking.status == BookingStatus.COMPLETED
        )
    elif category == "cancelled":
        query = query.where(
            Booking.status.in_(CANCELLED_DASHBOARD_STATUSES)
        )
    elif category != "all":
        raise ValueError("Invalid booking category.")

    count_query = select(func.count()).select_from(query.subquery())
    total = db.scalar(count_query) or 0

    query = query.order_by(
        AvailabilitySlot.start_at.desc()
        if category in ("completed", "cancelled")
        else AvailabilitySlot.start_at.asc()
    )

    rows = db.execute(
        query.offset((page - 1) * page_size).limit(page_size)
    ).all()

    return {
        "items": [serialize_booking(row) for row in rows],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": ceil(total / page_size) if total else 0,
    }


def get_customer_booking_summary(db: Session, user_id: int):
    """Retrieve customer booking summary.

    Args:
        db (Session): The db value supplied by the caller.
        user_id (int): The user id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    patient = get_patient_by_user_id(db, user_id)

    if not patient:
        raise LookupError("Patient profile not found.")

    now = utc_now()

    upcoming = db.scalar(
        select(func.count())
        .select_from(Booking)
        .join(AvailabilitySlot)
        .where(
            Booking.patient_id == patient.id,
            Booking.status.in_(ACTIVE_BOOKING_STATUSES),
            AvailabilitySlot.start_at > now,
        )
    ) or 0

    completed = db.scalar(
        select(func.count())
        .select_from(Booking)
        .where(
            Booking.patient_id == patient.id,
            Booking.status == BookingStatus.COMPLETED,
        )
    ) or 0

    cancelled = db.scalar(
        select(func.count())
        .select_from(Booking)
        .where(
            Booking.patient_id == patient.id,
            Booking.status.in_(CANCELLED_DASHBOARD_STATUSES),
        )
    ) or 0

    return {
        "upcoming": upcoming,
        "completed": completed,
        "cancelled": cancelled,
    }


def get_admin_bookings(
    db: Session,
    search: str | None = None,
    booking_status: BookingStatus | None = None,
    appointment_date=None,
    page: int = 1,
    page_size: int = 20,
):
    """Retrieve admin bookings.

    Args:
        db (Session): The db value supplied by the caller.
        search (str | None): The search value supplied by the caller.
        booking_status (BookingStatus | None): The booking status value supplied by the caller.
        appointment_date: The appointment date value supplied by the caller.
        page (int): The page value supplied by the caller.
        page_size (int): The page size value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    query = get_booking_query()

    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                Patient.full_name.ilike(term),
                Patient.phone.ilike(term),
                Patient.email.ilike(term),
                PainCondition.name.ilike(term),
            )
        )

    if booking_status:
        query = query.where(Booking.status == booking_status)

    if appointment_date:
        clinic_tz = get_clinic_timezone(db)

        local_start = datetime.combine(
            appointment_date,
            datetime.min.time(),
            tzinfo=clinic_tz,
        )
        local_end = local_start + timedelta(days=1)

        query = query.where(
            AvailabilitySlot.start_at >= local_start.astimezone(timezone.utc),
            AvailabilitySlot.start_at < local_end.astimezone(timezone.utc),
        )

    count_query = select(func.count()).select_from(query.subquery())
    total = db.scalar(count_query) or 0

    rows = db.execute(
        query.order_by(AvailabilitySlot.start_at.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    return {
        "items": [serialize_booking(row) for row in rows],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": ceil(total / page_size) if total else 0,
    }


def expire_pending_bookings(db: Session):
    """Perform the expire pending bookings operation.

    Args:
        db (Session): The db value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    settings = get_clinic_settings(db)
    cutoff = utc_now() - timedelta(hours=settings.pending_expiry_hours)

    booking_ids = db.scalars(
        select(Booking.id)
        .where(
            Booking.status == BookingStatus.PENDING,
            Booking.created_at <= cutoff,
        )
        .order_by(Booking.id)
        .limit(200)
    ).all()

    expired_count = 0

    for booking_id in booking_ids:
        try:
            booking = get_booking_for_update(db, booking_id)

            if (
                booking.status != BookingStatus.PENDING
                or booking.created_at > cutoff
            ):
                db.rollback()
                continue

            slot = get_slot_for_update(db, booking.slot_id)

            booking.status = BookingStatus.REJECTED
            booking.cancellation_reason = "PENDING_TIMEOUT"

            restore_slot_after_booking(
                slot,
                settings,
            )

            db.commit()
            expired_count += 1

        except Exception:
            db.rollback()
            raise

    return expired_count


def get_booking_response(db: Session, booking_id: int):
    """Retrieve booking response.

    Args:
        db (Session): The db value supplied by the caller.
        booking_id (int): The booking id value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    row = db.execute(
        get_booking_query().where(Booking.id == booking_id)
    ).first()

    if not row:
        raise LookupError("Booking not found.")

    return serialize_booking(row)
