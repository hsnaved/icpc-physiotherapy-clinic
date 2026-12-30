"""ICPC physiotherapy clinic backend module: app > dependencies > auth.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import ALGORITHM
from app.db.session import get_db
from app.enums.user_role import UserRole
from app.models.user import User


# Extract Bearer token from the Authorization header
bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:

    """Retrieve current user.

    Args:
        credentials (HTTPAuthorizationCredentials): The credentials value supplied by the caller.
        db (Session): The db value supplied by the caller.

    Returns:
        User: The result produced by this operation.

    Raises:
        credentials_exception: If the operation cannot complete because of an invalid state or input.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            settings.secret_key,
            algorithms=[ALGORITHM],
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise credentials_exception

        user_id = int(user_id)

    except (JWTError, ValueError):
        raise credentials_exception

    user = (
        db.query(User)
        .filter(User.id == user_id)
        .first()
    )

    if user is None or not user.is_active:
        raise credentials_exception

    return user


def get_current_admin(
    current_user: User = Depends(get_current_user),
) -> User:

    """Retrieve current admin.

    Args:
        current_user (User): The current user value supplied by the caller.

    Returns:
        User: The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required",
        )

    return current_user


def get_current_customer(
    current_user: User = Depends(get_current_user),
) -> User:

    """Retrieve current customer.

    Args:
        current_user (User): The current user value supplied by the caller.

    Returns:
        User: The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    if current_user.role != UserRole.CUSTOMER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Customer access required",
        )

    return current_user

def get_verified_customer(
    current_user: User = Depends(get_current_user),
) -> User:
    """Require an active customer account with a verified email."""

    if current_user.role != UserRole.CUSTOMER:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Customer access required",
        )

    if not current_user.is_email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Please verify your email before booking appointments",
        )

    return current_user
