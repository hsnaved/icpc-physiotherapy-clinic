"""ICPC physiotherapy clinic backend module: app > services > admin customer service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from math import ceil

from sqlalchemy import String, cast, func, or_, select
from sqlalchemy.orm import Session

from app.enums.user_role import UserRole

from app.models.patient import Patient
from app.models.user import User
from app.models.booking import Booking
from app.models.availability_slot import AvailabilitySlot

from app.schemas.admin_customer import CustomerAccountStatusUpdate

from app.services.booking_service import (
    get_booking_query,
    serialize_booking,
)


def get_admin_customers(
    db: Session,
    search: str | None = None,
    account_status: str = "all",
    page: int = 1,
    page_size: int = 20,
):
    """
    Retrieve customers with search, account-status filtering and pagination.

    Patients without linked User accounts are included as walk-in patients.
    The booking count represents all bookings associated with each patient.
    """

    filters = []

    # Search by patient name, phone, email or ICPC ID.
    if search and search.strip():
        term = f"%{search.strip()}%"

        filters.append(
            or_(
                Patient.full_name.ilike(term),
                Patient.phone.ilike(term),
                Patient.email.ilike(term),
                User.email.ilike(term),
                cast(Patient.patient_icpc_id, String).ilike(term),
            )
        )

    # Filter by login-account status.
    if account_status == "active":
        filters.extend(
            [
                Patient.user_id.is_not(None),
                User.role == UserRole.CUSTOMER,
                User.is_active.is_(True),
            ]
        )

    elif account_status == "inactive":
        filters.extend(
            [
                Patient.user_id.is_not(None),
                User.role == UserRole.CUSTOMER,
                User.is_active.is_(False),
            ]
        )

    elif account_status == "walk_in":
        filters.append(Patient.user_id.is_(None))

    elif account_status != "all":
        raise ValueError("Invalid customer account status filter.")

    # Count matching patients separately from the listing query.
    total_query = (
        select(func.count(Patient.id))
        .select_from(Patient)
        .outerjoin(User, Patient.user_id == User.id)
        .where(*filters)
    )

    total = db.scalar(total_query) or 0

    # Retrieve patients, linked accounts and booking counts.
    query = (
        select(
            Patient,
            User,
            func.count(Booking.id).label("booking_count"),
        )
        .outerjoin(User, Patient.user_id == User.id)
        .outerjoin(Booking, Booking.patient_id == Patient.id)
        .where(*filters)
        .group_by(Patient.id, User.id)
        .order_by(Patient.created_at.desc(), Patient.id.desc())
    )

    rows = db.execute(
        query
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    items = []

    for patient, user, booking_count in rows:

        if user is None:
            status = "WALK_IN"

        elif user.is_active:
            status = "ACTIVE"

        else:
            status = "INACTIVE"

        items.append(
            {
                "id": patient.id,
                "patient_icpc_id": patient.patient_icpc_id,
                "full_name": patient.full_name,
                "email": patient.email or (
                    user.email if user else None
                ),
                "phone": patient.phone,
                "age": patient.age,
                "gender": patient.gender,
                "account_status": status,
                "booking_count": booking_count,
                "created_at": patient.created_at,
            }
        )

    return {
        "items": items,
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": ceil(total / page_size) if total else 0,
    }


def get_admin_customer_details(
    db: Session,
    patient_id: int,
):
    """
    Retrieve the complete profile of a patient for the admin dashboard.

    Raises LookupError when the requested patient does not exist.
    """

    row = db.execute(
        select(Patient, User)
        .outerjoin(User, Patient.user_id == User.id)
        .where(Patient.id == patient_id)
    ).first()

    if not row:
        raise LookupError("Customer not found.")

    patient, user = row

    if user is None:
        account_status = "WALK_IN"

    elif user.is_active:
        account_status = "ACTIVE"

    else:
        account_status = "INACTIVE"

    return {
        "id": patient.id,
        "patient_icpc_id": patient.patient_icpc_id,
        "full_name": patient.full_name,
        "email": patient.email or (
            user.email if user else None
        ),
        "phone": patient.phone,
        "age": patient.age,
        "gender": patient.gender,
        "address": patient.address,
        "account_status": account_status,
        "created_at": patient.created_at,
        "updated_at": patient.updated_at,
    }


def get_admin_customer_booking_history(
    db: Session,
    patient_id: int,
    page: int = 1,
    page_size: int = 20,
):
    """
    Retrieve paginated booking history for a specific patient.

    Uses the existing booking serializer to maintain consistency with
    the customer and admin booking APIs.
    """

    patient = db.get(Patient, patient_id)

    if not patient:
        raise LookupError("Customer not found.")

    query = get_booking_query().where(
        Booking.patient_id == patient_id
    )

    total_query = (
        select(func.count(Booking.id))
        .where(Booking.patient_id == patient_id)
    )

    total = db.scalar(total_query) or 0

    rows = db.execute(
        query
        .order_by(
            AvailabilitySlot.start_at.desc(),
            Booking.id.desc(),
        )
        .offset((page - 1) * page_size)
        .limit(page_size)
    ).all()

    return {
        "items": [
            serialize_booking(row)
            for row in rows
        ],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": ceil(total / page_size) if total else 0,
    }


def update_customer_account_status(
    db: Session,
    patient_id: int,
    data: CustomerAccountStatusUpdate,
):
    """
    Activate or deactivate a customer's linked login account.

    Walk-in patients cannot be activated or deactivated because they
    do not have a User account.

    Deactivation prevents subsequent authenticated requests because
    the existing authentication dependency checks User.is_active.
    """

    patient = db.get(Patient, patient_id)

    if not patient:
        raise LookupError("Customer not found.")

    if patient.user_id is None:
        raise ValueError(
            "This walk-in patient does not have a login account."
        )

    user = db.get(User, patient.user_id)

    if not user or user.role != UserRole.CUSTOMER:
        raise ValueError(
            "A valid customer login account was not found."
        )

    user.is_active = data.is_active

    try:
        db.commit()
        db.refresh(user)

    except Exception:
        db.rollback()
        raise

    action = "activated" if user.is_active else "deactivated"

    return {
        "patient_id": patient.id,
        "is_active": user.is_active,
        "message": f"Customer account {action} successfully.",
    }
