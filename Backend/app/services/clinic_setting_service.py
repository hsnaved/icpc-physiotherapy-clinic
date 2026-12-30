"""ICPC physiotherapy clinic backend module: app > services > clinic setting service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.clinic_setting import ClinicSetting
from app.schemas.clinic_setting import ClinicSettingUpdate


def get_clinic_settings(db: Session):
    """Retrieve clinic settings.

    Args:
        db (Session): The db value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    settings = db.scalar(
        select(ClinicSetting).where(ClinicSetting.id == 1)
    )

    if settings is None:
        raise LookupError(
            "Clinic settings have not been initialized"
        )

    return settings


def update_clinic_settings(
    db: Session,
    data: ClinicSettingUpdate,
):
    """Update clinic settings.

    Args:
        db (Session): The db value supplied by the caller.
        data (ClinicSettingUpdate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    settings = get_clinic_settings(db)

    try:
        update_data = data.model_dump()

        for field, value in update_data.items():
            setattr(settings, field, value)

        db.commit()
        db.refresh(settings)

        return settings

    except Exception:
        db.rollback()
        raise


def get_public_clinic_settings(db: Session):
    """Retrieve public clinic settings.

    Args:
        db (Session): The db value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    settings = get_clinic_settings(db)

    return settings
