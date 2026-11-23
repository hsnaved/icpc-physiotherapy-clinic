from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class DoctorCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    qualification: str = Field(min_length=2, max_length=200)
    experience: int = Field(ge=0)
    specialization: str = Field(min_length=2, max_length=200)
    bio: str = Field(min_length=2)
    image_url: str | None = Field(default=None, max_length=500)


class DoctorUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    qualification: str | None = Field(
        default=None, min_length=2, max_length=200
    )
    experience: int | None = Field(default=None, ge=0)
    specialization: str | None = Field(
        default=None, min_length=2, max_length=200
    )
    bio: str | None = Field(default=None, min_length=2)
    image_url: str | None = Field(default=None, max_length=500)


class DoctorStatusUpdate(BaseModel):
    is_active: bool


class DoctorResponse(BaseModel):
    id: int
    name: str
    qualification: str
    experience: int
    specialization: str
    bio: str
    image_url: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)