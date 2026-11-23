
from datetime import datetime

from pydantic import BaseModel, Field, ConfigDict


class PainConditionCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    display_order: int = Field(default=0, ge=0)


class PainConditionUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=100)
    display_order: int | None = Field(default=None, ge=0)


class PainConditionStatusUpdate(BaseModel):
    is_active: bool


class PainConditionResponse(BaseModel):
    id: int
    name: str
    is_active: bool
    display_order: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
