"""ICPC physiotherapy clinic backend module: app > schemas > availability slot.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import date, datetime

from pydantic import BaseModel, ConfigDict

from app.enums.slot_status import SlotStatus


class AvailabilitySlotResponse(BaseModel):
    """Data model or API component named AvailabilitySlotResponse, based on BaseModel.

    Attributes:
        id (int): Stores the id value for this component.
        availability_rule_id (int): Stores the availability rule id value for this component.
        start_at (datetime): Stores the start at value for this component.
        end_at (datetime): Stores the end at value for this component.
        status (SlotStatus): Stores the status value for this component.
        is_active (bool): Stores the is active value for this component.
        created_at (datetime): Stores the created at value for this component.
        updated_at (datetime): Stores the updated at value for this component.
    """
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
    """
    Summarizes the results of availability-slot generation.
    """

    availability_rule_id: int
    slots_created: int
    old_slots_deactivated: int
    occupied_slots_preserved: int
    holiday_dates_skipped: int


class SlotBlockResponse(BaseModel):
    """Data model or API component named SlotBlockResponse, based on BaseModel.

    Attributes:
        message (str): Stores the message value for this component.
        slot (AvailabilitySlotResponse): Stores the slot value for this component.
    """
    message: str
    slot: AvailabilitySlotResponse
