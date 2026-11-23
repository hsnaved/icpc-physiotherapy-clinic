from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.user import User
from app.schemas.doctor import (
    DoctorCreate,
    DoctorUpdate,
    DoctorStatusUpdate,
    DoctorResponse,
)
from app.services.doctor_service import (
    get_doctors,
    get_doctor_by_id,
    create_doctor,
    update_doctor,
    update_doctor_status,
)


router = APIRouter(
    prefix="/doctors",
    tags=["Doctors"]
)


@router.post(
    "/",
    response_model=DoctorResponse,
    status_code=status.HTTP_201_CREATED
)
def add_doctor(
    data: DoctorCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    return create_doctor(db, data)


@router.get(
    "/",
    response_model=list[DoctorResponse]
)
def list_doctors(db: Session = Depends(get_db)):
    return get_doctors(db, active_only=True)


@router.get(
    "/admin",
    response_model=list[DoctorResponse]
)
def list_all_doctors(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    return get_doctors(db, active_only=False)


@router.get(
    "/{doctor_id}",
    response_model=DoctorResponse
)
def get_doctor(
    doctor_id: int,
    db: Session = Depends(get_db)
):
    doctor = get_doctor_by_id(db, doctor_id)

    if not doctor or not doctor.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor not found"
        )

    return doctor


@router.patch(
    "/{doctor_id}",
    response_model=DoctorResponse
)
def edit_doctor(
    doctor_id: int,
    data: DoctorUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    try:
        return update_doctor(db, doctor_id, data)
    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.patch(
    "/{doctor_id}/status",
    response_model=DoctorResponse
)
def change_doctor_status(
    doctor_id: int,
    data: DoctorStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    try:
        return update_doctor_status(
            db, doctor_id, data.is_active
        )
    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )