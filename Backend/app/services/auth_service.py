
from sqlalchemy.orm import Session

from sqlalchemy import text
from app.enums.user_role import UserRole
from app.models.user import User
from app.models.patient import Patient
from app.schemas.auth import SignupRequest, LoginRequest
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)



def signup(db: Session, data: SignupRequest):

    try:
        # Check whether the email already exists
        existing_user = (
            db.query(User)
            .filter(User.email == data.email)
            .first()
        )

        if existing_user:
            raise ValueError("Email is already registered")

        # Generate ICPC ID using PostgreSQL sequence
        patient_icpc_id = db.execute(
            text("SELECT nextval('patient_icpc_id_seq')")
        ).scalar_one()

        # Create User
        user = User(
            email=data.email,
            phone=data.phone,
            password_hash=hash_password(data.password),
            role=UserRole.CUSTOMER,
        )

        db.add(user)
        db.flush()

        # Create Patient
        patient = Patient(
            patient_icpc_id=patient_icpc_id,
            user_id=user.id,
            full_name=data.full_name,
            age=data.age,
            gender=data.gender,
            phone=data.phone,
            email=data.email,
            address=data.address,
        )

        db.add(patient)

        db.commit()
        db.refresh(user)

        token = create_access_token(user.id)

        return {
            "access_token": token,
            "token_type": "bearer",
        }

    except Exception:
        db.rollback()
        raise


def login(db: Session, data: LoginRequest):
    user = (
        db.query(User)
        .filter(User.email == data.email)
        .first()
    )

    if not user:
        raise ValueError("Invalid email or password")

    if not user.password_hash:
        raise ValueError("Please use your registered login method")

    if not verify_password(data.password, user.password_hash):
        raise ValueError("Invalid email or password")

    if not user.is_active:
        raise ValueError("This account is inactive")

    token = create_access_token(user.id)

    return {
        "access_token": token,
        "token_type": "bearer",
    }
