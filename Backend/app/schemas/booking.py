
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.enums.booking_status import BookingStatus


class CustomerBookingCreate(BaseModel):
    slot_id: int = Field(gt=0)
    pain_condition_id: int = Field(gt=0)
    other_pain_description: str | None = Field(default=None, max_length=1000)
    referral_doctor: str | None = Field(default=None, max_length=200)
    notes: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def clean_fields(self):
        for field in (
            "other_pain_description",
            "referral_doctor",
            "notes",
        ):
            value = getattr(self, field)
            if value is not None:
                setattr(self, field, value.strip() or None)
        return self


class AdminBookingCreate(BaseModel):
    patient_id: int = Field(gt=0)
    slot_id: int = Field(gt=0)
    pain_condition_id: int = Field(gt=0)
    other_pain_description: str | None = Field(default=None, max_length=1000)
    referral_doctor: str | None = Field(default=None, max_length=200)
    notes: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def clean_fields(self):
        for field in (
            "other_pain_description",
            "referral_doctor",
            "notes",
        ):
            value = getattr(self, field)
            if value is not None:
                setattr(self, field, value.strip() or None)
        return self


class WalkInPatientCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    age: int = Field(gt=0, le=120)
    gender: Literal["MALE", "FEMALE"]
    phone: str = Field(min_length=7, max_length=20)
    email: str | None = Field(default=None, max_length=255)
    address: str | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def clean_fields(self):
        self.full_name = self.full_name.strip()
        self.phone = self.phone.strip()

        for field in ("email", "address"):
            value = getattr(self, field)
            if value is not None:
                setattr(self, field, value.strip() or None)

        return self


class AdminWalkInBookingCreate(BaseModel):
    patient: WalkInPatientCreate
    slot_id: int = Field(gt=0)
    pain_condition_id: int = Field(gt=0)
    other_pain_description: str | None = Field(default=None, max_length=1000)
    referral_doctor: str | None = Field(default=None, max_length=200)
    notes: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def clean_fields(self):
        for field in (
            "other_pain_description",
            "referral_doctor",
            "notes",
        ):
            value = getattr(self, field)
            if value is not None:
                setattr(self, field, value.strip() or None)
        return self


class BookingDecisionRequest(BaseModel):
    admin_notes: str | None = Field(default=None, max_length=2000)


class BookingCancellationRequest(BaseModel):
    cancellation_reason: str | None = Field(default=None, max_length=1000)


class BookingRescheduleRequest(BaseModel):
    new_slot_id: int = Field(gt=0)

class BookingSummaryResponse(BaseModel):
    upcoming: int
    completed: int
    cancelled: int


class BookingResponse(BaseModel):
    id: int
    patient_id: int
    patient_icpc_id: int
    patient_name: str
    patient_phone: str
    patient_email: str | None

    slot_id: int
    appointment_start: datetime
    appointment_end: datetime

    pain_condition_id: int
    pain_condition_name: str
    other_pain_description: str | None
    referral_doctor: str | None
    notes: str | None

    status: BookingStatus
    admin_notes: str | None
    cancellation_reason: str | None

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class BookingListResponse(BaseModel):
    items: list["BookingResponse"]
    total: int
    page: int
    page_size: int
    pages: int

class BookingAdminResponse(BookingResponse):
    pass
