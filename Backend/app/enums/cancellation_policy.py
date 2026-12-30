"""ICPC physiotherapy clinic backend module: app > enums > cancellation policy.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from enum import Enum

class CancellationPolicy(str, Enum):
    """Data model or API component named CancellationPolicy, based on str, Enum.
    """
    REOPEN_SLOT = "REOPEN_SLOT"
    KEEP_SLOT_BLOCKED = "KEEP_SLOT_BLOCKED"
