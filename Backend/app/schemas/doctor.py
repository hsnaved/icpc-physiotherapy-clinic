"""ICPC physiotherapy clinic backend module: app > schemas > doctor.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class DoctorCreate(BaseModel):
    """Data model or API component named DoctorCreate, based on BaseModel.

    Attributes:
        name (str): Stores the name value for this component.
        qualification (str): Stores the qualification value for this component.
        experience (int): Stores the experience value for this component.
        specialization (str): Stores the specialization value for this component.
        bio (str): Stores the bio value for this component.
        image_url (str | None): Stores the image url value for this component.
    """
    name: str = Field(min_length=2, max_length=150)
    qualification: str = Field(min_length=2, max_length=200)
    experience: int = Field(ge=0)
    specialization: str = Field(min_length=2, max_length=200)
    bio: str | None = None
    image_url: str | None = Field(default=None, max_length=500)


class DoctorUpdate(BaseModel):
    """Data model or API component named DoctorUpdate, based on BaseModel.

    Attributes:
        name (str | None): Stores the name value for this component.
        qualification (str | None): Stores the qualification value for this component.
        experience (int | None): Stores the experience value for this component.
        specialization (str | None): Stores the specialization value for this component.
        bio (str | None): Stores the bio value for this component.
        image_url (str | None): Stores the image url value for this component.
    """
    name: str | None = Field(default=None, min_length=2, max_length=150)
    qualification: str | None = Field(
        default=None, min_length=2, max_length=200
    )
    experience: int | None = Field(default=None, ge=0)
    specialization: str | None = Field(
        default=None, min_length=2, max_length=200
    )
    bio: str | None = None
    image_url: str | None = Field(default=None, max_length=500)


class DoctorStatusUpdate(BaseModel):
    """Data model or API component named DoctorStatusUpdate, based on BaseModel.

    Attributes:
        is_active (bool): Stores the is active value for this component.
    """
    is_active: bool


class DoctorResponse(BaseModel):
    """Data model or API component named DoctorResponse, based on BaseModel.

    Attributes:
        id (int): Stores the id value for this component.
        name (str): Stores the name value for this component.
        qualification (str): Stores the qualification value for this component.
        experience (int): Stores the experience value for this component.
        specialization (str): Stores the specialization value for this component.
        bio (str): Stores the bio value for this component.
        image_url (str | None): Stores the image url value for this component.
        is_active (bool): Stores the is active value for this component.
        created_at (datetime): Stores the created at value for this component.
        updated_at (datetime): Stores the updated at value for this component.
    """
    id: int
    name: str
    qualification: str
    experience: int
    specialization: str
    bio: str | None = None
    image_url: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
