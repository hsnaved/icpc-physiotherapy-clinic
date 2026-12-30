"""ICPC physiotherapy clinic backend module: app > services > patient profile service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from sqlalchemy import text
from sqlalchemy.orm import Session

from app.models.patient import Patient
from app.models.user import User

from app.schemas.patient_profile import (
    PatientProfileComplete,
    PatientProfileUpdate,
)


def get_patient_profile(
    db: Session,
    current_user: User,
) -> Patient:

    """Retrieve patient profile.

    Args:
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        Patient: The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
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


def complete_patient_profile(
    db: Session,
    current_user: User,
    data: PatientProfileComplete,
) -> Patient:
    """
    Create the Patient record for a Google-authenticated customer
    after they provide the required clinic profile information.
    """

    try:
        # Lock the user row to prevent simultaneous profile creation.
        user = (
            db.query(User)
            .filter(User.id == current_user.id)
            .with_for_update()
            .first()
        )

        if user is None or not user.is_active:
            raise LookupError("Customer account not found")

        if not user.is_email_verified:
            raise ValueError(
                "Please verify your email before completing your profile"
            )

        # Prevent creating a second Patient record for the same user.
        existing_patient = (
            db.query(Patient)
            .filter(Patient.user_id == user.id)
            .first()
        )

        if existing_patient:
            raise ValueError(
                "Your patient profile has already been completed"
            )

        # User.phone is unique in the users table.
        existing_phone = (
            db.query(User)
            .filter(
                User.phone == data.phone,
                User.id != user.id,
            )
            .first()
        )

        if existing_phone:
            raise ValueError(
                "This phone number is already registered"
            )

        # Obtain the next ICPC number from the existing sequence.
        patient_icpc_id = db.execute(
            text("SELECT nextval('patient_icpc_id_seq')")
        ).scalar_one()

        patient = Patient(
            patient_icpc_id=patient_icpc_id,
            user_id=user.id,
            full_name=data.full_name,
            age=data.age,
            gender=data.gender,
            phone=data.phone,
            email=user.email,
            address=data.address,
        )

        # Keep the phone number consistent in both tables.
        user.phone = data.phone

        db.add(patient)
        db.commit()
        db.refresh(patient)

        return patient

    except (ValueError, LookupError):
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise


def update_patient_profile(
    db: Session,
    current_user: User,
    data: PatientProfileUpdate,
) -> Patient:

    """Update patient profile.

    Args:
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.
        data (PatientProfileUpdate): The data value supplied by the caller.

    Returns:
        Patient: The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    patient = get_patient_profile(db, current_user)

    update_data = data.model_dump(exclude_unset=True)

    try:
        # If the customer changes their phone, keep User and Patient
        # records consistent and enforce the unique User phone number.
        if "phone" in update_data:
            existing_phone = (
                db.query(User)
                .filter(
                    User.phone == update_data["phone"],
                    User.id != current_user.id,
                )
                .first()
            )

            if existing_phone:
                raise ValueError(
                    "This phone number is already registered"
                )

            current_user.phone = update_data["phone"]

        for field, value in update_data.items():
            setattr(patient, field, value)

        db.commit()
        db.refresh(patient)

        return patient

    except Exception:
        db.rollback()
        raise
