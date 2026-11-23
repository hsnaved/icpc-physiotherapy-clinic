
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.enums.service_category import ServiceCategory


class ServiceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    category: ServiceCategory

    image_url: str | None = None

    short_description: str = Field(
        min_length=2,
        max_length=300
    )

    full_description: str = Field(min_length=2)

    benefits: list[str] | None = None

    duration_minutes: int | None = Field(
        default=None,
        gt=0
    )

    price: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=10,
        decimal_places=2
    )

    display_order: int = Field(default=0, ge=0)


class ServiceUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=150
    )

    category: ServiceCategory | None = None
    image_url: str | None = None

    short_description: str | None = Field(
        default=None,
        min_length=2,
        max_length=300
    )

    full_description: str | None = Field(
        default=None,
        min_length=2
    )

    benefits: list[str] | None = None

    duration_minutes: int | None = Field(
        default=None,
        gt=0
    )

    price: Decimal | None = Field(
        default=None,
        ge=0,
        max_digits=10,
        decimal_places=2
    )

    display_order: int | None = Field(
        default=None,
        ge=0
    )


class ServiceStatusUpdate(BaseModel):
    is_active: bool


class ServiceResponse(BaseModel):
    id: int
    name: str
    category: ServiceCategory
    image_url: str | None
    short_description: str
    full_description: str
    benefits: list[str] | None
    duration_minutes: int | None
    price: Decimal | None
    is_active: bool
    display_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
