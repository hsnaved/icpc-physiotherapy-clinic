"""ICPC physiotherapy clinic backend module: app > routers > clinic holiday.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import date

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.user import User

from app.schemas.clinic_holiday import (
    ClinicHolidayCreate,
    ClinicHolidayUpdate,
    ClinicHolidayResponse,
    ClinicHolidayMutationResponse,
    ClinicHolidayDeleteResponse,
)

from app.services.clinic_holiday_service import (
    create_clinic_holiday,
    get_clinic_holidays,
    update_clinic_holiday,
    delete_clinic_holiday,
)


router = APIRouter(
    prefix="/clinic-holidays",
    tags=["Clinic Holiday Management"],
)


@router.post(
    "/",
    response_model=ClinicHolidayMutationResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_holiday_endpoint(
    data: ClinicHolidayCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Create a clinic holiday and block existing available slots.
    """

    try:
        return create_clinic_holiday(db, data)

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc


@router.get(
    "/",
    response_model=list[ClinicHolidayResponse],
)
def list_admin_holidays_endpoint(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    List clinic holidays for the admin dashboard.

    Optional date filters restrict the results to a calendar range.
    """

    try:
        return get_clinic_holidays(
            db=db,
            start_date=start_date,
            end_date=end_date,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc


@router.get(
    "/public",
    response_model=list[ClinicHolidayResponse],
)
def list_public_holidays_endpoint(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    db: Session = Depends(get_db),
):
    """
    List clinic holidays for the public customer booking calendar.

    This endpoint exposes holiday information only; it does not
    allow customers to create, update or delete holidays.
    """

    try:
        return get_clinic_holidays(
            db=db,
            start_date=start_date,
            end_date=end_date,
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc),
        ) from exc


@router.patch(
    "/{holiday_id}",
    response_model=ClinicHolidayMutationResponse,
)
def update_holiday_endpoint(
    holiday_id: int,
    data: ClinicHolidayUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Update a holiday and block available slots on its new date if changed.
    """

    try:
        return update_clinic_holiday(
            db=db,
            holiday_id=holiday_id,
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


@router.delete(
    "/{holiday_id}",
    response_model=ClinicHolidayDeleteResponse,
)
def delete_holiday_endpoint(
    holiday_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Delete a clinic holiday without automatically reopening blocked slots.
    """

    try:
        return delete_clinic_holiday(
            db=db,
            holiday_id=holiday_id,
        )

    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
