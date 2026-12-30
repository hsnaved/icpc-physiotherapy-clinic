"""ICPC physiotherapy clinic backend module: app > services > google auth service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


import logging

from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import create_access_token
from app.enums.user_role import UserRole
from app.models.patient import Patient
from app.models.user import User
from app.services.email_service import send_welcome_email
from datetime import datetime, timezone


logger = logging.getLogger(__name__)

CUSTOMER_ACCESS_TOKEN_MINUTES = 120


def verify_google_identity(credential: str) -> dict:
    """
    Verify the Google ID token.

    Google verifies the token signature and its claims.
    We also check the configured audience and verified email.
    """

    if not settings.google_client_id:
        raise ValueError(
            "Google authentication is not configured"
        )

    try:
        google_user = id_token.verify_oauth2_token(
            credential,
            google_requests.Request(),
            settings.google_client_id,
        )

    except Exception:
        logger.warning(
            "Google ID token verification failed",
            exc_info=True,
        )
        raise ValueError("Invalid Google authentication token")

    google_id = google_user.get("sub")
    email = google_user.get("email")
    email_verified = google_user.get("email_verified")
    full_name = google_user.get("name")

    if not google_id or not email:
        raise ValueError(
            "Google account did not provide the required identity details"
        )

    if email_verified is not True:
        raise ValueError(
            "Your Google email address must be verified"
        )

    return {
        "google_id": google_id,
        "email": email.lower(),
        "full_name": full_name or "",
    }


def google_login(
    db: Session,
    credential: str,
) -> dict:
    """
    Authenticate a customer using a verified Google identity.

    The ICPC database remains the source of truth for user roles.
    """

    google_user = verify_google_identity(credential)

    google_id = google_user["google_id"]
    email = google_user["email"]
    full_name = google_user["full_name"]

    try:
        # First, look for an account already linked to this Google ID.
        user = (
            db.query(User)
            .filter(User.google_id == google_id)
            .with_for_update()
            .first()
        )

        is_new_account = False

        if user is None:
            # Check whether this email already belongs to an ICPC account.
            existing_user = (
                db.query(User)
                .filter(User.email == email)
                .with_for_update()
                .first()
            )

            if existing_user:
                # Google authentication is for customer accounts only.
                if existing_user.role != UserRole.CUSTOMER:
                    raise ValueError(
                        "Please use the registered admin login method"
                    )

                # Do not automatically link an unverified local account.
                if not existing_user.is_email_verified:
                    raise ValueError(
                        "Please verify your existing ICPC account "
                        "before linking Google Sign-In"
                    )

                # Never replace a different Google identity.
                if (
                    existing_user.google_id
                    and existing_user.google_id != google_id
                ):
                    raise ValueError(
                        "This email is already linked to another Google account"
                    )

                user = existing_user
                user.google_id = google_id

            else:
                # Create a new customer identity.
                user = User(
                    email=email,
                    google_id=google_id,
                    password_hash=None,
                    role=UserRole.CUSTOMER,
                    is_active=True,
                    is_email_verified=True,
                    is_phone_verified=False,
                )

                db.add(user)
                is_new_account = True

        else:
            if user.role != UserRole.CUSTOMER:
                raise ValueError(
                    "Please use the registered admin login method"
                )

            if user.email != email:
                raise ValueError(
                    "Google account email does not match the linked account"
                )

        if not user.is_active:
            raise ValueError("This account is inactive")

        # Save the new account or Google account link.
        db.commit()
        db.refresh(user)

    except ValueError:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        logger.exception("Google authentication database operation failed")
        raise

    # Send the welcome email only for a newly created Google account.
    # Do not send it on every subsequent Google login.
    if is_new_account:
        email_sent = send_welcome_email(
            recipient=email,
            full_name=full_name or "Customer",
        )

        if email_sent:
            try:
                user.welcome_email_sent_at = datetime.now(timezone.utc)
                db.commit()
            except Exception:
                db.rollback()
                logger.exception(
                    "Unable to update Google welcome email status"
                )

    # Check whether the customer has completed their Patient profile.
    patient = (
        db.query(Patient)
        .filter(Patient.user_id == user.id)
        .first()
    )

    token = create_access_token(
        user.id,
        expires_minutes=CUSTOMER_ACCESS_TOKEN_MINUTES,
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "profile_completed": patient is not None,
    }
