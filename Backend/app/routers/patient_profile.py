
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_customer
from app.models.user import User
from app.schemas.patient_profile import (
    PatientProfileResponse,
    PatientProfileUpdate,
)
from app.services.patient_profile_service import (
    get_patient_profile,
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
    try:
        return get_patient_profile(db, current_user)

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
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
