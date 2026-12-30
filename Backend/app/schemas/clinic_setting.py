"""ICPC physiotherapy clinic backend module: app > schemas > clinic setting.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.enums.cancellation_policy import CancellationPolicy


class ClinicSettingUpdate(BaseModel):
    """Data model or API component named ClinicSettingUpdate, based on BaseModel.

    Attributes:
        cancellation_window_hours (int): Stores the cancellation window hours value for this component.
        cancellation_policy (CancellationPolicy): Stores the cancellation policy value for this component.
        pending_expiry_hours (int): Stores the pending expiry hours value for this component.
        timezone (str): Stores the timezone value for this component.
        discount_enabled (bool): Stores the discount enabled value for this component.
        discount_message (str | None): Stores the discount message value for this component.
        discount_end_date (datetime | None): Stores the discount end date value for this component.
    """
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
        """Validate timezone.

        Args:
            value: The value value supplied by the caller.

        Returns:
            The result produced by this operation.

        Raises:
            ValueError: If the operation cannot complete because of an invalid state or input.
        """
        from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError):
            raise ValueError("Invalid timezone")

        return value.strip()

    @field_validator("discount_message")
    @classmethod
    def clean_discount_message(cls, value):
        """Clean discount message.

        Args:
            value: The value value supplied by the caller.

        Returns:
            The result produced by this operation.
        """
        if value is not None:
            value = value.strip()
            return value or None
        return value


class ClinicSettingResponse(BaseModel):
    """Data model or API component named ClinicSettingResponse, based on BaseModel.

    Attributes:
        id (int): Stores the id value for this component.
        cancellation_window_hours (int): Stores the cancellation window hours value for this component.
        cancellation_policy (CancellationPolicy): Stores the cancellation policy value for this component.
        pending_expiry_hours (int): Stores the pending expiry hours value for this component.
        timezone (str): Stores the timezone value for this component.
        discount_enabled (bool): Stores the discount enabled value for this component.
        discount_message (str | None): Stores the discount message value for this component.
        discount_end_date (datetime | None): Stores the discount end date value for this component.
        created_at (datetime): Stores the created at value for this component.
        updated_at (datetime): Stores the updated at value for this component.
    """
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
    """Data model or API component named PublicClinicSettingResponse, based on BaseModel.

    Attributes:
        discount_enabled (bool): Stores the discount enabled value for this component.
        discount_message (str | None): Stores the discount message value for this component.
        discount_end_date (datetime | None): Stores the discount end date value for this component.
    """
    discount_enabled: bool
    discount_message: str | None
    discount_end_date: datetime | None
