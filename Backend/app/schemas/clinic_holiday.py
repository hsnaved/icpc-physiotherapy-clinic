"""ICPC physiotherapy clinic backend module: app > schemas > clinic holiday.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import date, datetime

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)


class ClinicHolidayCreate(BaseModel):
    """
    Validates the information required to create a clinic holiday.
    """

    holiday_date: date
    name: str = Field(min_length=2, max_length=150)
    description: str | None = Field(default=None, max_length=1000)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        """Reject holiday names containing only whitespace."""
        value = value.strip()

        if not value:
            raise ValueError("Holiday name cannot be empty.")

        return value

    @field_validator("description")
    @classmethod
    def validate_description(
        cls,
        value: str | None,
    ) -> str | None:
        """Normalize optional holiday descriptions."""
        if value is None:
            return None

        value = value.strip()
        return value or None


class ClinicHolidayUpdate(BaseModel):
    """
    Validates partial updates to an existing clinic holiday.

    At least one field must be supplied. The description can
    explicitly be set to null to clear its existing value.
    """

    holiday_date: date | None = None
    name: str | None = Field(default=None, min_length=2, max_length=150)
    description: str | None = Field(default=None, max_length=1000)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str | None) -> str | None:
        """Reject an explicitly supplied empty holiday name."""
        if value is None:
            return None

        value = value.strip()

        if not value:
            raise ValueError("Holiday name cannot be empty.")

        return value

    @field_validator("description")
    @classmethod
    def validate_description(
        cls,
        value: str | None,
    ) -> str | None:
        """Normalize an optional description while allowing it to be cleared."""
        if value is None:
            return None

        value = value.strip()
        return value or None

    @model_validator(mode="after")
    def validate_update_fields(self):
        """Require at least one valid field and reject null dates or names."""
        if not self.model_fields_set:
            raise ValueError("Provide at least one field to update.")

        if "holiday_date" in self.model_fields_set:
            if self.holiday_date is None:
                raise ValueError("Holiday date cannot be null.")

        if "name" in self.model_fields_set:
            if self.name is None:
                raise ValueError("Holiday name cannot be null.")

        return self


class ClinicHolidayResponse(BaseModel):
    """
    Represents a clinic holiday returned by the API.
    """

    id: int
    holiday_date: date
    name: str
    description: str | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ClinicHolidayMutationResponse(BaseModel):
    """
    Returns a holiday together with the slot changes caused by the operation.

    Occupied slots are reported but are never automatically modified.
    """

    holiday: ClinicHolidayResponse
    slots_blocked: int
    occupied_slots_preserved: int


class ClinicHolidayDeleteResponse(BaseModel):
    """
    Confirms deletion of a clinic holiday record.
    """

    id: int
    message: str
