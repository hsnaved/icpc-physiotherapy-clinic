"""ICPC physiotherapy clinic backend module: app > routers > booking.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import (
    get_current_user,
    get_current_admin,
    get_verified_customer,
)
from app.models.user import User
from app.enums.booking_status import BookingStatus

from app.schemas.booking import (
    CustomerBookingCreate,
    AdminBookingCreate,
    AdminWalkInBookingCreate,
    BookingDecisionRequest,
    BookingCancellationRequest,
    BookingRescheduleRequest,
    BookingResponse,
    BookingListResponse,
    BookingSummaryResponse,
)

from app.services.booking_service import (
    create_customer_booking,
    create_admin_booking,
    create_admin_walkin_booking,
    approve_booking,
    reject_booking,
    cancel_booking,
    admin_cancel_booking,
    reschedule_booking,
    mark_booking_completed,
    mark_booking_no_show,
    get_customer_bookings,
    get_customer_booking_summary,
    get_admin_bookings,
    get_booking_response,
)


router = APIRouter(prefix="/bookings", tags=["Bookings"])


def handle_booking_error(exc):
    """Handle booking error.

    Args:
        exc: The exc value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        exc: If the operation cannot complete because of an invalid state or input.
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    if isinstance(exc, LookupError):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    if isinstance(exc, ValueError):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    raise exc


def response_for(db: Session, booking):
    """Perform the response for operation.

    Args:
        db (Session): The db value supplied by the caller.
        booking: The booking value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return get_booking_response(db, booking.id)


def handle_integrity_error(exc):
    """Handle integrity error.

    Args:
        exc: The exc value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="The booking could not be completed because the slot or record conflicts with another request.",
    ) from exc


@router.post("/", response_model=BookingResponse, status_code=201)
def create_customer_booking_endpoint(
    data: CustomerBookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_customer),
):
    """Create customer booking endpoint.

    Args:
        data (CustomerBookingCreate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = create_customer_booking(db, current_user, data)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)
    except IntegrityError as exc:
        handle_integrity_error(exc)


@router.post("/admin/", response_model=BookingResponse, status_code=201)
def create_admin_booking_endpoint(
    data: AdminBookingCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Create admin booking endpoint.

    Args:
        data (AdminBookingCreate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = create_admin_booking(db, data)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)
    except IntegrityError as exc:
        handle_integrity_error(exc)


@router.post("/admin/walk-in", response_model=BookingResponse, status_code=201)
def create_walkin_booking_endpoint(
    data: AdminWalkInBookingCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Create walkin booking endpoint.

    Args:
        data (AdminWalkInBookingCreate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = create_admin_walkin_booking(db, data)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)
    except IntegrityError as exc:
        handle_integrity_error(exc)


@router.patch("/{booking_id}/approve", response_model=BookingResponse)
def approve_booking_endpoint(
    booking_id: int,
    data: BookingDecisionRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Approve booking endpoint.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        data (BookingDecisionRequest): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = approve_booking(db, booking_id, data.admin_notes)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.patch("/{booking_id}/reject", response_model=BookingResponse)
def reject_booking_endpoint(
    booking_id: int,
    data: BookingDecisionRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Reject booking endpoint.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        data (BookingDecisionRequest): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = reject_booking(db, booking_id, data.admin_notes)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.patch("/{booking_id}/cancel", response_model=BookingResponse)
def customer_cancel_booking_endpoint(
    booking_id: int,
    data: BookingCancellationRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_customer),
):
    """Perform the customer cancel booking endpoint operation.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        data (BookingCancellationRequest): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = cancel_booking(
            db,
            booking_id,
            current_user.id,
            data.cancellation_reason,
        )
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.patch("/admin/{booking_id}/cancel", response_model=BookingResponse)
def admin_cancel_booking_endpoint(
    booking_id: int,
    data: BookingCancellationRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Perform the admin cancel booking endpoint operation.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        data (BookingCancellationRequest): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = admin_cancel_booking(
            db,
            booking_id,
            data.cancellation_reason,
        )
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.patch("/{booking_id}/reschedule", response_model=BookingResponse)
def customer_reschedule_booking_endpoint(
    booking_id: int,
    data: BookingRescheduleRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_customer),
):
    """Perform the customer reschedule booking endpoint operation.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        data (BookingRescheduleRequest): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = reschedule_booking(
            db,
            booking_id,
            data.new_slot_id,
            current_user.id,
            is_admin=False,
        )
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.patch("/admin/{booking_id}/reschedule", response_model=BookingResponse)
def admin_reschedule_booking_endpoint(
    booking_id: int,
    data: BookingRescheduleRequest,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Perform the admin reschedule booking endpoint operation.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        data (BookingRescheduleRequest): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = reschedule_booking(
            db,
            booking_id,
            data.new_slot_id,
            current_user_id=0,
            is_admin=True,
        )
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.get("/my", response_model=BookingListResponse)
def customer_booking_history_endpoint(
    category: str = Query(default="all", pattern="^(all|upcoming|completed|cancelled)$"),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_customer),
):
    """Perform the customer booking history endpoint operation.

    Args:
        category (str): The category value supplied by the caller.
        page (int): The page value supplied by the caller.
        page_size (int): The page size value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        return get_customer_bookings(
            db,
            current_user.id,
            category,
            page,
            page_size,
        )
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.get("/my/summary", response_model=BookingSummaryResponse)
def customer_booking_summary_endpoint(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_customer),
):
    """Perform the customer booking summary endpoint operation.

    Args:
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        return get_customer_booking_summary(db, current_user.id)
    except LookupError as exc:
        handle_booking_error(exc)


@router.get("/admin", response_model=BookingListResponse)
def admin_booking_list_endpoint(
    search: str | None = None,
    booking_status: BookingStatus | None = None,
    appointment_date: date | None = None,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Perform the admin booking list endpoint operation.

    Args:
        search (str | None): The search value supplied by the caller.
        booking_status (BookingStatus | None): The booking status value supplied by the caller.
        appointment_date (date | None): The appointment date value supplied by the caller.
        page (int): The page value supplied by the caller.
        page_size (int): The page size value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        return get_admin_bookings(
            db,
            search,
            booking_status,
            appointment_date,
            page,
            page_size,
        )
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.patch("/admin/{booking_id}/complete", response_model=BookingResponse)
def complete_booking_endpoint(
    booking_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Perform the complete booking endpoint operation.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = mark_booking_completed(db, booking_id)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)


@router.patch("/admin/{booking_id}/no-show", response_model=BookingResponse)
def no_show_booking_endpoint(
    booking_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Perform the no show booking endpoint operation.

    Args:
        booking_id (int): The booking id value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    try:
        booking = mark_booking_no_show(db, booking_id)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)
