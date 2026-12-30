"""ICPC physiotherapy clinic backend module: app > db > base.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Data model or API component named Base, based on DeclarativeBase.
    """
    pass
