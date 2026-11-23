from sqlalchemy.orm import Session

from app.models.doctor import Doctor
from app.schemas.doctor import DoctorCreate, DoctorUpdate


def get_doctors(db: Session, active_only: bool = True):
    query = db.query(Doctor)

    if active_only:
        query = query.filter(Doctor.is_active.is_(True))

    return query.order_by(Doctor.name.asc()).all()


def get_doctor_by_id(db: Session, doctor_id: int):
    return db.query(Doctor).filter(Doctor.id == doctor_id).first()


def create_doctor(db: Session, data: DoctorCreate):
    doctor_data = data.model_dump()

    doctor_data["name"] = doctor_data["name"].strip()
    doctor_data["qualification"] = doctor_data["qualification"].strip()
    doctor_data["specialization"] = doctor_data["specialization"].strip()
    doctor_data["bio"] = doctor_data["bio"].strip()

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
        "bio",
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