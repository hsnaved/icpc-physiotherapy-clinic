"""ICPC physiotherapy clinic backend module: app > services > admin dashboard service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import datetime, time, timedelta, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.enums.booking_status import BookingStatus

from app.models.booking import Booking
from app.models.availability_slot import AvailabilitySlot
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.service import Service

from app.services.booking_service import (
    get_clinic_timezone,
    get_booking_query,
    serialize_booking,
)


def get_admin_dashboard_summary(db: Session):
    """
    Fetch all metrics required by the admin dashboard.
    """

    # -------------------------------------------------
    # 1. Get clinic timezone and today's date
    # -------------------------------------------------

    clinic_tz = get_clinic_timezone(db)

    today = datetime.now(clinic_tz).date()

    local_start = datetime.combine(
        today,
        time.min,
        tzinfo=clinic_tz,
    )

    local_end = local_start + timedelta(days=1)

    # Convert local clinic boundaries to UTC because
    # appointment timestamps are stored in UTC.
    utc_start = local_start.astimezone(timezone.utc)
    utc_end = local_end.astimezone(timezone.utc)

    # -------------------------------------------------
    # 2. Today's appointments
    # -------------------------------------------------

    today_appointments = db.scalar(
        select(func.count(Booking.id))
        .join(
            AvailabilitySlot,
            AvailabilitySlot.id == Booking.slot_id,
        )
        .where(
            AvailabilitySlot.start_at >= utc_start,
            AvailabilitySlot.start_at < utc_end,
            Booking.status.notin_(
                [
                    BookingStatus.CANCELLED,
                    BookingStatus.REJECTED,
                ]
            ),
        )
    ) or 0

    # -------------------------------------------------
    # 3. Pending appointments
    # -------------------------------------------------

    pending_appointments = db.scalar(
        select(func.count(Booking.id))
        .where(
            Booking.status == BookingStatus.PENDING
        )
    ) or 0

    # -------------------------------------------------
    # 4. Booked / approved appointments
    # -------------------------------------------------

    booked_appointments = db.scalar(
        select(func.count(Booking.id))
        .where(
            Booking.status == BookingStatus.BOOKED
        )
    ) or 0

    # -------------------------------------------------
    # 5. Completed appointments
    # -------------------------------------------------

    completed_appointments = db.scalar(
        select(func.count(Booking.id))
        .where(
            Booking.status == BookingStatus.COMPLETED
        )
    ) or 0

    # -------------------------------------------------
    # 6. Cancelled appointments
    # -------------------------------------------------

    # Rejected bookings are included in this dashboard
    # count, matching the customer's cancelled category.

    cancelled_appointments = db.scalar(
        select(func.count(Booking.id))
        .where(
            Booking.status.in_(
                [
                    BookingStatus.CANCELLED,
                    BookingStatus.REJECTED,
                ]
            )
        )
    ) or 0

    # -------------------------------------------------
    # 7. Total customers
    # -------------------------------------------------

    # Count Patient records, including walk-in patients
    # who do not necessarily have a User login account.

    total_customers = db.scalar(
        select(func.count(Patient.id))
    ) or 0

    # -------------------------------------------------
    # 8. Total doctors
    # -------------------------------------------------

    total_doctors = db.scalar(
        select(func.count(Doctor.id))
    ) or 0

    # -------------------------------------------------
    # 9. Total services
    # -------------------------------------------------

    total_services = db.scalar(
        select(func.count(Service.id))
    ) or 0

    # -------------------------------------------------
    # 10. Recent bookings
    # -------------------------------------------------

    recent_booking_rows = db.execute(
        get_booking_query()
        .order_by(Booking.created_at.desc())
        .limit(5)
    ).all()

    recent_bookings = [
        serialize_booking(row)
        for row in recent_booking_rows
    ]

    # -------------------------------------------------
    # 11. Return dashboard response
    # -------------------------------------------------

    return {
        "today_appointments": today_appointments,
        "pending_appointments": pending_appointments,
        "booked_appointments": booked_appointments,
        "completed_appointments": completed_appointments,
        "cancelled_appointments": cancelled_appointments,
        "total_customers": total_customers,
        "total_doctors": total_doctors,
        "total_services": total_services,
        "recent_bookings": recent_bookings,
    }
