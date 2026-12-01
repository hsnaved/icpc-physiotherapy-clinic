from enum import Enum


class SlotStatus(str, Enum):
    AVAILABLE = "AVAILABLE"
    PENDING = "PENDING"
    BOOKED = "BOOKED"
    BLOCKED = "BLOCKED"
