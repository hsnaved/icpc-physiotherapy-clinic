"""ICPC physiotherapy clinic backend module: app > routers > admin customer.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.user import User

from app.schemas.admin_customer import (
    AdminCustomerListResponse,
    AdminCustomerDetailResponse,
    CustomerAccountStatusUpdate,
    CustomerAccountStatusResponse,
)

from app.schemas.booking import BookingListResponse

from app.services.admin_customer_service import (
    get_admin_customers,
    get_admin_customer_details,
    get_admin_customer_booking_history,
    update_customer_account_status,
)


router = APIRouter(
    prefix="/admin/customers",
    tags=["Admin Customer Management"],
)


@router.get(
    "/",
    response_model=AdminCustomerListResponse,
)
def list_customers_endpoint(
    search: str | None = Query(default=None, max_length=255),
    account_status: str = Query(
        default="all",
        pattern="^(all|active|inactive|walk_in)$",
    ),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    List clinic patients for the admin dashboard.

    Supports searching, account-status filtering and pagination.
    """

    return get_admin_customers(
        db=db,
        search=search,
        account_status=account_status,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/{patient_id}",
    response_model=AdminCustomerDetailResponse,
)
def customer_details_endpoint(
    patient_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Retrieve the profile and account status of one patient.
    """

    try:
        return get_admin_customer_details(
            db=db,
            patient_id=patient_id,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.get(
    "/{patient_id}/bookings",
    response_model=BookingListResponse,
)
def customer_booking_history_endpoint(
    patient_id: int,
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Retrieve the paginated appointment history of one patient.
    """

    try:
        return get_admin_customer_booking_history(
            db=db,
            patient_id=patient_id,
            page=page,
            page_size=page_size,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc


@router.patch(
    "/{patient_id}/status",
    response_model=CustomerAccountStatusResponse,
)
def update_customer_status_endpoint(
    patient_id: int,
    data: CustomerAccountStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Activate or deactivate the customer's linked login account.

    Walk-in patients without login accounts cannot use this operation.
    """

    try:
        return update_customer_account_status(
            db=db,
            patient_id=patient_id,
            data=data,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc
