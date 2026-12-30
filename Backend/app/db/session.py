"""ICPC physiotherapy clinic backend module: app > db > session.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings

engine = create_engine(settings.database_url, pool_pre_ping=True)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


def get_db() -> Generator[Session, None, None]:
    """Retrieve db.

    Returns:
        Generator[Session, None, None]: The result produced by this operation.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
