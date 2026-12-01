
from sqlalchemy.orm import Session

from app.models.patient import Patient
from app.models.user import User
from app.schemas.patient_profile import PatientProfileUpdate


def get_patient_profile(
    db: Session,
    current_user: User,
) -> Patient:

    patient = (
        db.query(Patient)
        .filter(Patient.user_id == current_user.id)
        .first()
    )

    if patient is None:
        raise LookupError(
            "Patient profile not found for this account"
        )

    return patient


def update_patient_profile(
    db: Session,
    current_user: User,
    data: PatientProfileUpdate,
) -> Patient:

    patient = get_patient_profile(db, current_user)

    update_data = data.model_dump(exclude_unset=True)

    for field, value in update_data.items():
        setattr(patient, field, value)

    try:
        db.commit()
        db.refresh(patient)

    except Exception:
        db.rollback()
        raise

    return patient
