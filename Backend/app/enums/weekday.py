"""ICPC physiotherapy clinic backend module: app > enums > weekday.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from enum import Enum


class WeekDay(str, Enum):
    """Data model or API component named WeekDay, based on str, Enum.
    """
    MONDAY = "MONDAY"
    TUESDAY = "TUESDAY"
    WEDNESDAY = "WEDNESDAY"
    THURSDAY = "THURSDAY"
    FRIDAY = "FRIDAY"
    SATURDAY = "SATURDAY"
    SUNDAY = "SUNDAY"
