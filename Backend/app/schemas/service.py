"""ICPC physiotherapy clinic backend module: app > schemas > service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.enums.service_category import ServiceCategory


class ServiceCreate(BaseModel):
    """Data model or API component named ServiceCreate, based on BaseModel.

    Attributes:
        name (str): Stores the name value for this component.
        category (ServiceCategory): Stores the category value for this component.
        image_url (str | None): Stores the image url value for this component.
        short_description (str): Stores the short description value for this component.
        full_description (str): Stores the full description value for this component.
        benefits (list[str] | None): Stores the benefits value for this component.
        duration_minutes (int | None): Stores the duration minutes value for this component.
        price (Decimal | None): Stores the price value for this component.
        display_order (int): Stores the display order value for this component.
    """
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
    """Data model or API component named ServiceUpdate, based on BaseModel.

    Attributes:
        name (str | None): Stores the name value for this component.
        category (ServiceCategory | None): Stores the category value for this component.
        image_url (str | None): Stores the image url value for this component.
        short_description (str | None): Stores the short description value for this component.
        full_description (str | None): Stores the full description value for this component.
        benefits (list[str] | None): Stores the benefits value for this component.
        duration_minutes (int | None): Stores the duration minutes value for this component.
        price (Decimal | None): Stores the price value for this component.
        display_order (int | None): Stores the display order value for this component.
    """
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
    """Data model or API component named ServiceStatusUpdate, based on BaseModel.

    Attributes:
        is_active (bool): Stores the is active value for this component.
    """
    is_active: bool


class ServiceResponse(BaseModel):
    """Data model or API component named ServiceResponse, based on BaseModel.

    Attributes:
        id (int): Stores the id value for this component.
        name (str): Stores the name value for this component.
        category (ServiceCategory): Stores the category value for this component.
        image_url (str | None): Stores the image url value for this component.
        short_description (str): Stores the short description value for this component.
        full_description (str): Stores the full description value for this component.
        benefits (list[str] | None): Stores the benefits value for this component.
        duration_minutes (int | None): Stores the duration minutes value for this component.
        price (Decimal | None): Stores the price value for this component.
        is_active (bool): Stores the is active value for this component.
        display_order (int): Stores the display order value for this component.
        created_at (datetime): Stores the created at value for this component.
        updated_at (datetime): Stores the updated at value for this component.
    """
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
