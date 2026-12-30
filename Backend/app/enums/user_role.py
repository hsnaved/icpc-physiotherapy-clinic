"""ICPC physiotherapy clinic backend module: app > enums > user role.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from enum import Enum


class UserRole(str, Enum):
    """Data model or API component named UserRole, based on str, Enum.
    """
    CUSTOMER = "CUSTOMER"
    ADMIN = "ADMIN"
