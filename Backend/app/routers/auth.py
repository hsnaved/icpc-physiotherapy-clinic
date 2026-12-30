"""ICPC physiotherapy clinic backend module: app > routers > auth.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_user
from app.models.user import User

from app.schemas.auth import (
    SignupRequest,
    SignupResponse,
    LoginRequest,
    GoogleAuthRequest,
    AuthResponse,
    EmailVerificationRequest,
    ResendVerificationRequest,
    MessageResponse,
    ChangePasswordRequest,
    ChangePasswordResponse,
)

from app.services.auth_service import (
    signup,
    login,
    verify_email,
    resend_verification_code,
    change_password,
)

from app.services.google_auth_service import google_login


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


@router.post(
    "/signup",
    response_model=SignupResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    data: SignupRequest,
    db: Session = Depends(get_db),
):
    """Register a customer and initiate email verification."""

    try:
        return signup(db, data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.post(
    "/verify-email",
    response_model=MessageResponse,
)
def verify_customer_email(
    data: EmailVerificationRequest,
    db: Session = Depends(get_db),
):
    """Verify a customer's email address using a one-time code."""

    try:
        return verify_email(
            db,
            str(data.email).lower(),
            data.code,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )


@router.post(
    "/resend-verification",
    response_model=MessageResponse,
)
def resend_customer_verification(
    data: ResendVerificationRequest,
    db: Session = Depends(get_db),
):
    """Request a replacement email verification code."""

    try:
        return resend_verification_code(
            db,
            str(data.email).lower(),
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process the request",
        )


@router.post(
    "/login",
    response_model=AuthResponse,
)
def authenticate(
    data: LoginRequest,
    db: Session = Depends(get_db),
):
    """Authenticate a customer or admin using email and password."""

    try:
        return login(db, data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(error),
        )

@router.post(
    "/google",
    response_model=AuthResponse,
)
def authenticate_with_google(
    data: GoogleAuthRequest,
    db: Session = Depends(get_db),
):
    """Authenticate a customer using a Google ID token."""

    try:
        return google_login(
            db=db,
            credential=data.credential,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(error),
        )



@router.get("/me")
def get_profile(
    current_user: User = Depends(get_current_user),
):
    """Return the currently authenticated user's profile."""

    return {
        "id": current_user.id,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": current_user.role,
        "is_active": current_user.is_active,
        "is_email_verified": current_user.is_email_verified,
    }



@router.patch(
    "/change-password",
    response_model=ChangePasswordResponse,
)
def update_password(
    data: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update password.

    Args:
        data (ChangePasswordRequest): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_user (User): The current user value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return change_password(
            db=db,
            current_user=current_user,
            data=data,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error),
        )
