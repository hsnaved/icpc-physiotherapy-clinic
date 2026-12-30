"""ICPC physiotherapy clinic backend module: app > enums > service category.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from enum import Enum


class ServiceCategory(str, Enum):
    """Data model or API component named ServiceCategory, based on str, Enum.
    """
    SPECIALIZED = "SPECIALIZED"
    GENERAL = "GENERAL"
