"""ICPC physiotherapy clinic backend module: app > routers > patient profile.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_customer
from app.models.user import User

from app.schemas.patient_profile import (
    PatientProfileResponse,
    PatientProfileComplete,
    PatientProfileUpdate,
)

from app.services.patient_profile_service import (
    get_patient_profile,
    complete_patient_profile,
    update_patient_profile,
)


router = APIRouter(
    prefix="/patients",
    tags=["Patient Profile"],
)


@router.get(
    "/me",
    response_model=PatientProfileResponse,
)
def read_my_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer),
):
    """Perform the read my profile operation.

    Args:
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return get_patient_profile(db, current_user)

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )


@router.post(
    "/me/complete-profile",
    response_model=PatientProfileResponse,
    status_code=status.HTTP_201_CREATED,
)
def complete_my_profile(
    data: PatientProfileComplete,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer),
):
    """Perform the complete my profile operation.

    Args:
        data (PatientProfileComplete): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return complete_patient_profile(
            db=db,
            current_user=current_user,
            data=data,
        )

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )

    except IntegrityError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Unable to complete profile because of a conflicting record",
        )


@router.patch(
    "/me",
    response_model=PatientProfileResponse,
)
def update_my_profile(
    data: PatientProfileUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_customer),
):
    """Update my profile.

    Args:
        data (PatientProfileUpdate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return update_patient_profile(
            db,
            current_user,
            data,
        )

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
