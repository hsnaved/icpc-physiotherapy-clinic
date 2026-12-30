"""ICPC physiotherapy clinic backend module: app > enums > slot status.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from enum import Enum


class SlotStatus(str, Enum):
    """Data model or API component named SlotStatus, based on str, Enum.
    """
    AVAILABLE = "AVAILABLE"
    PENDING = "PENDING"
    BOOKED = "BOOKED"
    BLOCKED = "BLOCKED"
