from datetime import date, datetime

from pydantic import BaseModel, ConfigDict

from app.enums.slot_status import SlotStatus


class AvailabilitySlotResponse(BaseModel):
    id: int
    availability_rule_id: int
    start_at: datetime
    end_at: datetime
    status: SlotStatus
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SlotGenerationResponse(BaseModel):
    availability_rule_id: int
    slots_created: int
    old_slots_deactivated: int
    occupied_slots_preserved: int


class SlotBlockResponse(BaseModel):
    message: str
    slot: AvailabilitySlotResponse