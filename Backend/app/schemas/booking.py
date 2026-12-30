"""ICPC physiotherapy clinic backend module: app > schemas > booking.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.enums.booking_status import BookingStatus


class CustomerBookingCreate(BaseModel):
    """Data model or API component named CustomerBookingCreate, based on BaseModel.

    Attributes:
        slot_id (int): Stores the slot id value for this component.
        pain_condition_id (int): Stores the pain condition id value for this component.
        other_pain_description (str | None): Stores the other pain description value for this component.
        referral_doctor (str | None): Stores the referral doctor value for this component.
        notes (str | None): Stores the notes value for this component.
    """
    slot_id: int = Field(gt=0)
    pain_condition_id: int = Field(gt=0)
    other_pain_description: str | None = Field(default=None, max_length=1000)
    referral_doctor: str | None = Field(default=None, max_length=200)
    notes: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def clean_fields(self):
        """Clean fields.

        Returns:
            The result produced by this operation.
        """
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
    """Data model or API component named AdminBookingCreate, based on BaseModel.

    Attributes:
        patient_id (int): Stores the patient id value for this component.
        slot_id (int): Stores the slot id value for this component.
        pain_condition_id (int): Stores the pain condition id value for this component.
        other_pain_description (str | None): Stores the other pain description value for this component.
        referral_doctor (str | None): Stores the referral doctor value for this component.
        notes (str | None): Stores the notes value for this component.
    """
    patient_id: int = Field(gt=0)
    slot_id: int = Field(gt=0)
    pain_condition_id: int = Field(gt=0)
    other_pain_description: str | None = Field(default=None, max_length=1000)
    referral_doctor: str | None = Field(default=None, max_length=200)
    notes: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def clean_fields(self):
        """Clean fields.

        Returns:
            The result produced by this operation.
        """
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
    """Data model or API component named WalkInPatientCreate, based on BaseModel.

    Attributes:
        full_name (str): Stores the full name value for this component.
        age (int): Stores the age value for this component.
        gender (Literal["MALE", "FEMALE"]): Stores the gender value for this component.
        phone (str): Stores the phone value for this component.
        email (str | None): Stores the email value for this component.
        address (str | None): Stores the address value for this component.
    """
    full_name: str = Field(min_length=2, max_length=150)
    age: int = Field(gt=0, le=120)
    gender: Literal["MALE", "FEMALE"]
    phone: str = Field(min_length=7, max_length=20)
    email: str | None = Field(default=None, max_length=255)
    address: str | None = Field(default=None, max_length=500)

    @model_validator(mode="after")
    def clean_fields(self):
        """Clean fields.

        Returns:
            The result produced by this operation.
        """
        self.full_name = self.full_name.strip()
        self.phone = self.phone.strip()

        for field in ("email", "address"):
            value = getattr(self, field)
            if value is not None:
                setattr(self, field, value.strip() or None)

        return self


class AdminWalkInBookingCreate(BaseModel):
    """Data model or API component named AdminWalkInBookingCreate, based on BaseModel.

    Attributes:
        patient (WalkInPatientCreate): Stores the patient value for this component.
        slot_id (int): Stores the slot id value for this component.
        pain_condition_id (int): Stores the pain condition id value for this component.
        other_pain_description (str | None): Stores the other pain description value for this component.
        referral_doctor (str | None): Stores the referral doctor value for this component.
        notes (str | None): Stores the notes value for this component.
    """
    patient: WalkInPatientCreate
    slot_id: int = Field(gt=0)
    pain_condition_id: int = Field(gt=0)
    other_pain_description: str | None = Field(default=None, max_length=1000)
    referral_doctor: str | None = Field(default=None, max_length=200)
    notes: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def clean_fields(self):
        """Clean fields.

        Returns:
            The result produced by this operation.
        """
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
    """Data model or API component named BookingDecisionRequest, based on BaseModel.

    Attributes:
        admin_notes (str | None): Stores the admin notes value for this component.
    """
    admin_notes: str | None = Field(default=None, max_length=2000)


class BookingCancellationRequest(BaseModel):
    """Data model or API component named BookingCancellationRequest, based on BaseModel.

    Attributes:
        cancellation_reason (str | None): Stores the cancellation reason value for this component.
    """
    cancellation_reason: str | None = Field(default=None, max_length=1000)


class BookingRescheduleRequest(BaseModel):
    """Data model or API component named BookingRescheduleRequest, based on BaseModel.

    Attributes:
        new_slot_id (int): Stores the new slot id value for this component.
    """
    new_slot_id: int = Field(gt=0)

class BookingSummaryResponse(BaseModel):
    """Data model or API component named BookingSummaryResponse, based on BaseModel.

    Attributes:
        upcoming (int): Stores the upcoming value for this component.
        completed (int): Stores the completed value for this component.
        cancelled (int): Stores the cancelled value for this component.
    """
    upcoming: int
    completed: int
    cancelled: int


class BookingResponse(BaseModel):
    """Data model or API component named BookingResponse, based on BaseModel.

    Attributes:
        id (int): Stores the id value for this component.
        patient_id (int): Stores the patient id value for this component.
        patient_icpc_id (int): Stores the patient icpc id value for this component.
        patient_name (str): Stores the patient name value for this component.
        patient_phone (str): Stores the patient phone value for this component.
        patient_email (str | None): Stores the patient email value for this component.
        slot_id (int): Stores the slot id value for this component.
        appointment_start (datetime): Stores the appointment start value for this component.
        appointment_end (datetime): Stores the appointment end value for this component.
        pain_condition_id (int): Stores the pain condition id value for this component.
        pain_condition_name (str): Stores the pain condition name value for this component.
        other_pain_description (str | None): Stores the other pain description value for this component.
        referral_doctor (str | None): Stores the referral doctor value for this component.
        notes (str | None): Stores the notes value for this component.
        status (BookingStatus): Stores the status value for this component.
        admin_notes (str | None): Stores the admin notes value for this component.
        cancellation_reason (str | None): Stores the cancellation reason value for this component.
        created_at (datetime): Stores the created at value for this component.
        updated_at (datetime): Stores the updated at value for this component.
    """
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
    """Data model or API component named BookingListResponse, based on BaseModel.

    Attributes:
        items (list["BookingResponse"]): Stores the items value for this component.
        total (int): Stores the total value for this component.
        page (int): Stores the page value for this component.
        page_size (int): Stores the page size value for this component.
        pages (int): Stores the pages value for this component.
    """
    items: list["BookingResponse"]
    total: int
    page: int
    page_size: int
    pages: int

class BookingAdminResponse(BookingResponse):
    """Data model or API component named BookingAdminResponse, based on BookingResponse.
    """
    pass
