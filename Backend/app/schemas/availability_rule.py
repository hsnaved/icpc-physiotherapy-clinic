"""ICPC physiotherapy clinic backend module: app > schemas > availability rule.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import date, datetime, time

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)

from app.enums.weekday import WeekDay


class AvailabilityRuleCreate(BaseModel):
    """Data model or API component named AvailabilityRuleCreate, based on BaseModel.

    Attributes:
        start_date (date): Stores the start date value for this component.
        end_date (date): Stores the end date value for this component.
        weekdays (list[WeekDay]): Stores the weekdays value for this component.
        start_time (time): Stores the start time value for this component.
        end_time (time): Stores the end time value for this component.
        slot_duration_minutes (int): Stores the slot duration minutes value for this component.
        break_start_time (time | None): Stores the break start time value for this component.
        break_end_time (time | None): Stores the break end time value for this component.
    """
    start_date: date
    end_date: date

    weekdays: list[WeekDay] = Field(min_length=1)

    start_time: time
    end_time: time

    slot_duration_minutes: int = Field(gt=0, le=480)

    break_start_time: time | None = None
    break_end_time: time | None = None

    @model_validator(mode="after")
    def validate_rule(self):
        """Validate rule.

        Returns:
            The result produced by this operation.

        Raises:
            ValueError: If the operation cannot complete because of an invalid state or input.
        """
        if self.end_date < self.start_date:
            raise ValueError(
                "End date cannot be earlier than start date"
            )

        if self.end_time <= self.start_time:
            raise ValueError(
                "End time must be later than start time"
            )

        if len(self.weekdays) != len(set(self.weekdays)):
            raise ValueError("Duplicate weekdays are not allowed")

        if (self.break_start_time is None) != (
            self.break_end_time is None
        ):
            raise ValueError(
                "Both break start time and break end time must be provided"
            )

        if self.break_start_time is not None:
            if not (
                self.start_time < self.break_start_time
                < self.break_end_time < self.end_time
            ):
                raise ValueError(
                    "Break must be completely within working hours"
                )

        return self


class AvailabilityRuleUpdate(BaseModel):
    """Data model or API component named AvailabilityRuleUpdate, based on BaseModel.

    Attributes:
        start_date (date | None): Stores the start date value for this component.
        end_date (date | None): Stores the end date value for this component.
        weekdays (list[WeekDay] | None): Stores the weekdays value for this component.
        start_time (time | None): Stores the start time value for this component.
        end_time (time | None): Stores the end time value for this component.
        slot_duration_minutes (int | None): Stores the slot duration minutes value for this component.
        break_start_time (time | None): Stores the break start time value for this component.
        break_end_time (time | None): Stores the break end time value for this component.
    """
    start_date: date | None = None
    end_date: date | None = None
    weekdays: list[WeekDay] | None = Field(
        default=None, min_length=1
    )
    start_time: time | None = None
    end_time: time | None = None
    slot_duration_minutes: int | None = Field(
        default=None, gt=0, le=480
    )
    break_start_time: time | None = None
    break_end_time: time | None = None


class AvailabilityRuleStatusUpdate(BaseModel):
    """Data model or API component named AvailabilityRuleStatusUpdate, based on BaseModel.

    Attributes:
        is_active (bool): Stores the is active value for this component.
    """
    is_active: bool


class AvailabilityRuleResponse(BaseModel):
    """Data model or API component named AvailabilityRuleResponse, based on BaseModel.

    Attributes:
        id (int): Stores the id value for this component.
        start_date (date): Stores the start date value for this component.
        end_date (date): Stores the end date value for this component.
        weekdays (list[str]): Stores the weekdays value for this component.
        start_time (time): Stores the start time value for this component.
        end_time (time): Stores the end time value for this component.
        slot_duration_minutes (int): Stores the slot duration minutes value for this component.
        break_start_time (time | None): Stores the break start time value for this component.
        break_end_time (time | None): Stores the break end time value for this component.
        is_active (bool): Stores the is active value for this component.
        created_at (datetime): Stores the created at value for this component.
        updated_at (datetime): Stores the updated at value for this component.
    """
    id: int
    start_date: date
    end_date: date
    weekdays: list[str]
    start_time: time
    end_time: time
    slot_duration_minutes: int
    break_start_time: time | None
    break_end_time: time | None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
