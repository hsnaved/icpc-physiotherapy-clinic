"""ICPC physiotherapy clinic backend module: app > schemas > pain condition.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict


class PainConditionCreate(BaseModel):
    """Data model or API component named PainConditionCreate, based on BaseModel.

    Attributes:
        name (str): Stores the name value for this component.
        display_order (int): Stores the display order value for this component.
    """
    name: str = Field(min_length=2, max_length=100)
    display_order: int = Field(default=0, ge=0)


class PainConditionUpdate(BaseModel):
    """Data model or API component named PainConditionUpdate, based on BaseModel.

    Attributes:
        name (str | None): Stores the name value for this component.
        display_order (int | None): Stores the display order value for this component.
    """
    name: str | None = Field(default=None, min_length=2, max_length=100)
    display_order: int | None = Field(default=None, ge=0)


class PainConditionStatusUpdate(BaseModel):
    """Data model or API component named PainConditionStatusUpdate, based on BaseModel.

    Attributes:
        is_active (bool): Stores the is active value for this component.
    """
    is_active: bool


class PainConditionResponse(BaseModel):
    """Data model or API component named PainConditionResponse, based on BaseModel.

    Attributes:
        id (int): Stores the id value for this component.
        name (str): Stores the name value for this component.
        is_active (bool): Stores the is active value for this component.
        display_order (int): Stores the display order value for this component.
        created_at (datetime): Stores the created at value for this component.
        updated_at (datetime): Stores the updated at value for this component.
    """
    id: int
    name: str
    is_active: bool
    display_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
