
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_user, get_current_admin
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
    return get_booking_response(db, booking.id)


def handle_integrity_error(exc):
    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="The booking could not be completed because the slot or record conflicts with another request.",
    ) from exc


@router.post("/", response_model=BookingResponse, status_code=201)
def create_customer_booking_endpoint(
    data: CustomerBookingCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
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
    current_user: User = Depends(get_current_user),
):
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
    current_user: User = Depends(get_current_user),
):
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
    current_user: User = Depends(get_current_user),
):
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
    current_user: User = Depends(get_current_user),
):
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
    try:
        booking = mark_booking_no_show(db, booking_id)
        return response_for(db, booking)
    except (LookupError, ValueError) as exc:
        handle_booking_error(exc)
