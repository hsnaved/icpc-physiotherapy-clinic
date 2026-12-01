
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.clinic_setting import ClinicSetting
from app.schemas.clinic_setting import ClinicSettingUpdate


def get_clinic_settings(db: Session):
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
    settings = get_clinic_settings(db)

    return settings
