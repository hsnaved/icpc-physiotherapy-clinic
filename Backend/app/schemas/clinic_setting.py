
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.enums.cancellation_policy import CancellationPolicy


class ClinicSettingUpdate(BaseModel):
    cancellation_window_hours: int = Field(ge=0)
    cancellation_policy: CancellationPolicy
    pending_expiry_hours: int = Field(gt=0)
    timezone: str = Field(min_length=1, max_length=100)

    discount_enabled: bool = False
    discount_message: str | None = None
    discount_end_date: datetime | None = None

    @field_validator("timezone")
    @classmethod
    def validate_timezone(cls, value):
        from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise ValueError("Invalid timezone")

        return value.strip()

    @field_validator("discount_message")
    @classmethod
    def clean_discount_message(cls, value):
        if value is not None:
            value = value.strip()
            return value or None
        return value


class ClinicSettingResponse(BaseModel):
    id: int
    cancellation_window_hours: int
    cancellation_policy: CancellationPolicy
    pending_expiry_hours: int
    timezone: str
    discount_enabled: bool
    discount_message: str | None
    discount_end_date: datetime | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PublicClinicSettingResponse(BaseModel):
    discount_enabled: bool
    discount_message: str | None
    discount_end_date: datetime | None
