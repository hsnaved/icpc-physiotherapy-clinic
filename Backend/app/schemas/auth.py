"""ICPC physiotherapy clinic backend module: app > schemas > auth.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from pydantic import BaseModel, EmailStr, Field


class SignupRequest(BaseModel):
    """Validate customer registration details."""

    full_name: str = Field(min_length=2, max_length=255)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    age: int = Field(ge=1, le=120)
    gender: str = Field(min_length=1, max_length=30)
    phone: str = Field(min_length=7, max_length=20)
    address: str | None = Field(default=None, max_length=1000)


class LoginRequest(BaseModel):
    """Validate email/password login credentials."""

    email: EmailStr
    password: str

class GoogleAuthRequest(BaseModel):
    """Accept a Google ID token from the frontend."""

    credential: str = Field(min_length=1)

class AuthResponse(BaseModel):
    """Represent a successful login response."""

    access_token: str
    token_type: str = "bearer"


class SignupResponse(BaseModel):
    """Represent a signup response before email verification."""

    email: EmailStr
    message: str
    verification_email_sent: bool


class EmailVerificationRequest(BaseModel):
    """Validate an email verification submission."""

    email: EmailStr
    code: str = Field(pattern=r"^\d{6}$")


class ResendVerificationRequest(BaseModel):
    """Validate a request to resend an email verification code."""

    email: EmailStr


class MessageResponse(BaseModel):
    """Represent a simple authentication operation response."""

    message: str

class ChangePasswordRequest(BaseModel):
    """Validate a user's current and new passwords."""

    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class ChangePasswordResponse(BaseModel):
    """Represent a successful password change."""

    message: str
