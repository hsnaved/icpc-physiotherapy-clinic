"""ICPC physiotherapy clinic backend module: app > services > doctor service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from sqlalchemy.orm import Session

from app.models.doctor import Doctor
from app.schemas.doctor import DoctorCreate, DoctorUpdate


def get_doctors(db: Session, active_only: bool = True):
    """Retrieve doctors.

    Args:
        db (Session): The db value supplied by the caller.
        active_only (bool): The active only value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    query = db.query(Doctor)

    if active_only:
        query = query.filter(Doctor.is_active.is_(True))

    return query.order_by(Doctor.name.asc()).all()


def get_doctor_by_id(db: Session, doctor_id: int):
    """Retrieve doctor by id.

    Args:
        db (Session): The db value supplied by the caller.
        doctor_id (int): The doctor id value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return db.query(Doctor).filter(Doctor.id == doctor_id).first()


def create_doctor(db: Session, data: DoctorCreate):
    """Create doctor.

    Args:
        db (Session): The db value supplied by the caller.
        data (DoctorCreate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    doctor_data = data.model_dump()

    doctor_data["name"] = doctor_data["name"].strip()
    doctor_data["qualification"] = doctor_data["qualification"].strip()
    doctor_data["specialization"] = doctor_data["specialization"].strip()
    doctor_data["bio"] = doctor_data["bio"].strip() if doctor_data["bio"] is not None else None

    doctor = Doctor(**doctor_data)

    try:
        db.add(doctor)
        db.commit()
        db.refresh(doctor)
        return doctor
    except Exception:
        db.rollback()
        raise


def update_doctor(db: Session, doctor_id: int, data: DoctorUpdate):
    """Update doctor.

    Args:
        db (Session): The db value supplied by the caller.
        doctor_id (int): The doctor id value supplied by the caller.
        data (DoctorUpdate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    doctor = get_doctor_by_id(db, doctor_id)

    if not doctor:
        raise LookupError("Doctor not found")

    update_data = data.model_dump(exclude_unset=True)

    # These fields cannot be set to NULL.
    required_fields = {
        "name",
        "qualification",
        "experience",
        "specialization",
    }

    for field, value in update_data.items():
        if field in required_fields and value is None:
            raise ValueError(f"{field} cannot be null")

        if isinstance(value, str):
            value = value.strip()

        setattr(doctor, field, value)

    try:
        db.commit()
        db.refresh(doctor)
        return doctor
    except Exception:
        db.rollback()
        raise


def update_doctor_status(
    db: Session, doctor_id: int, is_active: bool
):
    """Update doctor status.

    Args:
        db (Session): The db value supplied by the caller.
        doctor_id (int): The doctor id value supplied by the caller.
        is_active (bool): The is active value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    doctor = get_doctor_by_id(db, doctor_id)

    if not doctor:
        raise LookupError("Doctor not found")

    try:
        doctor.is_active = is_active
        db.commit()
        db.refresh(doctor)
        return doctor
    except Exception:
        db.rollback()
        raise
