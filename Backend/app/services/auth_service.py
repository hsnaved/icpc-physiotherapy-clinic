"""ICPC physiotherapy clinic backend module: app > services > auth service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


import hashlib
import hmac
import logging
import secrets

from datetime import datetime, timedelta, timezone

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)

from app.enums.user_role import UserRole

from app.models.user import User
from app.models.patient import Patient
from app.models.email_verification import EmailVerificationCode

from app.schemas.auth import (
    SignupRequest,
    LoginRequest,
    ChangePasswordRequest,
)

from app.services.email_service import (
    send_verification_email,
    send_welcome_email,
)


logger = logging.getLogger(__name__)

VERIFICATION_CODE_EXPIRY_MINUTES = 10
MAX_VERIFICATION_ATTEMPTS = 5
RESEND_COOLDOWN_SECONDS = 60
CUSTOMER_ACCESS_TOKEN_MINUTES = 120


def utc_now() -> datetime:
    """Return the current UTC timestamp."""
    return datetime.now(timezone.utc)


def generate_verification_code() -> str:
    """Generate a cryptographically secure six-digit verification code."""
    return f"{secrets.randbelow(1_000_000):06d}"


def hash_verification_code(user_id: int, code: str) -> str:
    """Create a keyed hash of a verification code."""

    message = f"email-verification:{user_id}:{code}".encode("utf-8")

    return hmac.new(
        settings.secret_key.encode("utf-8"),
        message,
        hashlib.sha256,
    ).hexdigest()


def create_verification_record(
    db: Session,
    user: User,
) -> str:
    """Create a new verification code and invalidate previous codes."""

    now = utc_now()

    db.query(EmailVerificationCode).filter(
        EmailVerificationCode.user_id == user.id,
        EmailVerificationCode.consumed_at.is_(None),
    ).update(
        {"consumed_at": now},
        synchronize_session=False,
    )

    code = generate_verification_code()

    verification = EmailVerificationCode(
        user_id=user.id,
        code_hash=hash_verification_code(user.id, code),
        expires_at=now + timedelta(
            minutes=VERIFICATION_CODE_EXPIRY_MINUTES
        ),
    )

    db.add(verification)

    return code


def signup(db: Session, data: SignupRequest) -> dict:
    """Create a customer account and send an email verification code."""

    try:
        email = str(data.email).lower()

        existing_user = (
            db.query(User)
            .filter(User.email == email)
            .first()
        )

        if existing_user:
            raise ValueError("Email is already registered")

        patient_icpc_id = db.execute(
            text("SELECT nextval('patient_icpc_id_seq')")
        ).scalar_one()

        user = User(
            email=email,
            phone=data.phone,
            password_hash=hash_password(data.password),
            role=UserRole.CUSTOMER,
            is_email_verified=False,
        )

        db.add(user)
        db.flush()

        patient = Patient(
            patient_icpc_id=patient_icpc_id,
            user_id=user.id,
            full_name=data.full_name,
            age=data.age,
            gender=data.gender,
            phone=data.phone,
            email=email,
            address=data.address,
        )

        db.add(patient)

        verification_code = create_verification_record(
            db,
            user,
        )

        # Commit the account and verification record before sending email.
        db.commit()
        db.refresh(user)

    except Exception:
        db.rollback()
        raise

    email_sent = send_verification_email(
        recipient=email,
        full_name=data.full_name,
        code=verification_code,
    )

    return {
        "email": email,
        "message": (
            "Account created. Please verify your email "
            "using the verification code sent to you."
        ),
        "verification_email_sent": email_sent,
    }


def verify_email(
    db: Session,
    email: str,
    code: str,
) -> dict:
    """Validate a verification code and activate the customer's email."""

    email = email.lower()
    now = utc_now()

    try:
        user = (
            db.query(User)
            .filter(User.email == email)
            .with_for_update()
            .first()
        )

        if not user or user.role != UserRole.CUSTOMER:
            raise ValueError("Invalid or expired verification code")

        if user.is_email_verified:
            return {"message": "Email is already verified"}

        verification = (
            db.query(EmailVerificationCode)
            .filter(
                EmailVerificationCode.user_id == user.id,
                EmailVerificationCode.consumed_at.is_(None),
            )
            .order_by(EmailVerificationCode.created_at.desc())
            .with_for_update()
            .first()
        )

        if not verification:
            raise ValueError("No active verification code found")

        if verification.expires_at <= now:
            verification.consumed_at = now
            db.commit()
            raise ValueError("Verification code has expired")

        if verification.attempts >= MAX_VERIFICATION_ATTEMPTS:
            verification.consumed_at = now
            db.commit()
            raise ValueError("Maximum verification attempts exceeded")

        submitted_hash = hash_verification_code(
            user.id,
            code,
        )

        if not hmac.compare_digest(
            verification.code_hash,
            submitted_hash,
        ):
            verification.attempts += 1

            if verification.attempts >= MAX_VERIFICATION_ATTEMPTS:
                verification.consumed_at = now

            db.commit()

            raise ValueError("Invalid verification code")

        verification.consumed_at = now
        user.is_email_verified = True

        db.commit()
        db.refresh(user)

    except ValueError:
        raise
    except Exception:
        db.rollback()
        raise

    # Welcome email is sent after successful verification and commit.
    if not user.welcome_email_sent_at:
        patient = (
            db.query(Patient)
            .filter(Patient.user_id == user.id)
            .first()
        )

        if patient:
            email_sent = send_welcome_email(
                recipient=user.email,
                full_name=patient.full_name,
            )

            if email_sent:
                user.welcome_email_sent_at = utc_now()
                db.commit()

    return {
        "message": "Email verified successfully. You can now log in."
    }


def resend_verification_code(
    db: Session,
    email: str,
) -> dict:
    """Generate and send a replacement verification code."""

    email = email.lower()
    now = utc_now()

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    generic_response = {
        "message": (
            "If the account requires verification, "
            "a new code will be sent when permitted."
        )
    }

    # Avoid revealing whether an email address has an account.
    if (
        not user
        or user.role != UserRole.CUSTOMER
        or user.is_email_verified
    ):
        return generic_response

    latest_code = (
        db.query(EmailVerificationCode)
        .filter(EmailVerificationCode.user_id == user.id)
        .order_by(EmailVerificationCode.created_at.desc())
        .first()
    )

    if latest_code:
        cooldown_end = latest_code.created_at + timedelta(
            seconds=RESEND_COOLDOWN_SECONDS
        )

        if now < cooldown_end:
            return generic_response

    try:
        code = create_verification_record(db, user)
        db.commit()

    except Exception:
        db.rollback()
        raise

    patient = (
        db.query(Patient)
        .filter(Patient.user_id == user.id)
        .first()
    )

    if patient:
        send_verification_email(
            recipient=user.email,
            full_name=patient.full_name,
            code=code,
        )

    return generic_response


def login(db: Session, data: LoginRequest) -> dict:
    """Authenticate a user and generate a role-appropriate access token."""

    email = str(data.email).lower()

    user = (
        db.query(User)
        .filter(User.email == email)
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

    if (
        user.role == UserRole.CUSTOMER
        and not user.is_email_verified
    ):
        raise ValueError(
            "Please verify your email before logging in"
        )

    if user.role == UserRole.CUSTOMER:
        token = create_access_token(
            user.id,
            expires_minutes=CUSTOMER_ACCESS_TOKEN_MINUTES,
        )
    else:
        # Admin refresh-token authentication will be implemented
        # in the next authentication milestone.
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
    """Perform the change password operation.

    Args:
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.
        data (ChangePasswordRequest): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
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
