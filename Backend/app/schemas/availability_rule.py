from datetime import date, datetime, time

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    model_validator,
)

from app.enums.weekday import WeekDay


class AvailabilityRuleCreate(BaseModel):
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
    is_active: bool


class AvailabilityRuleResponse(BaseModel):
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