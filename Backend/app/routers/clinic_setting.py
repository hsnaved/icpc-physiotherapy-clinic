
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.schemas.clinic_setting import (
    ClinicSettingUpdate,
    ClinicSettingResponse,
    PublicClinicSettingResponse,
)
from app.services.clinic_setting_service import (
    get_clinic_settings,
    get_public_clinic_settings,
    update_clinic_settings,
)

router = APIRouter(
    prefix="/clinic-settings",
    tags=["Clinic Settings"],
)


@router.get(
    "/",
    response_model=ClinicSettingResponse,
)
def read_clinic_settings(
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    try:
        return get_clinic_settings(db)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )


@router.put(
    "/",
    response_model=ClinicSettingResponse,
)
def update_settings(
    data: ClinicSettingUpdate,
    db: Session = Depends(get_db),
    current_admin=Depends(get_current_admin),
):
    try:
        return update_clinic_settings(db, data)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )


@router.get(
    "/public",
    response_model=PublicClinicSettingResponse,
)
def read_public_settings(
    db: Session = Depends(get_db),
):
    try:
        return get_public_clinic_settings(db)
    except LookupError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
