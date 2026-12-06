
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
from app.schemas.auth import ChangePasswordRequest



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


def change_password(
    db: Session,
    current_user: User,
    data: ChangePasswordRequest,
):
    # 1. Check whether the account has a password.
    # Google-only accounts may not have one.
    if not current_user.password_hash:
        raise ValueError(
            "This account does not have a password. "
            "Please use your registered login method."
        )

    # 2. Verify the existing password.
    if not verify_password(
        data.current_password,
        current_user.password_hash,
    ):
        raise ValueError("Current password is incorrect")

    # 3. Hash the new password.
    new_password_hash = hash_password(data.new_password)

    # 4. Update the user's password.
    current_user.password_hash = new_password_hash

    # 5. Save the change.
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    return {
        "message": "Password changed successfully"
    }

