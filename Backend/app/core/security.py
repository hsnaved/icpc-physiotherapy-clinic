"""ICPC physiotherapy clinic backend module: app > core > security.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime, timedelta, timezone

from jose import jwt
from passlib.context import CryptContext

from app.core.config import settings


# Password hashing configuration
pwd_context = CryptContext(
    schemes=["argon2"],
    deprecated="auto"
)

ALGORITHM = "HS256"


def hash_password(password: str) -> str:
    """Convert a plain-text password into a secure hash."""
    return pwd_context.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    """Check whether a password matches its stored hash."""
    return pwd_context.verify(plain_password, hashed_password)



def create_access_token(
    user_id: int,
    expires_minutes: int | None = None,
) -> str:
    """Generate a JWT access token with a configurable lifetime."""

    token_lifetime = (
        expires_minutes
        if expires_minutes is not None
        else settings.access_token_expire_minutes
    )

    expiry = datetime.now(timezone.utc) + timedelta(
        minutes=token_lifetime
    )

    payload = {
        "sub": str(user_id),
        "exp": expiry,
    }

    return jwt.encode(
        payload,
        settings.secret_key,
        algorithm=ALGORITHM,
    )
