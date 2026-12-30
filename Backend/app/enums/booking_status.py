"""ICPC physiotherapy clinic backend module: app > enums > booking status.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from enum import Enum


class BookingStatus(str, Enum):
    """Data model or API component named BookingStatus, based on str, Enum.
    """
    PENDING = "PENDING"
    BOOKED = "BOOKED"
    REJECTED = "REJECTED"
    CANCELLED = "CANCELLED"
    COMPLETED = "COMPLETED"
    NO_SHOW = "NO_SHOW"
