
from enum import Enum

class CancellationPolicy(str, Enum):
    REOPEN_SLOT = "REOPEN_SLOT"
    KEEP_SLOT_BLOCKED = "KEEP_SLOT_BLOCKED"