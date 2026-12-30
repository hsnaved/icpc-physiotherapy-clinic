"""ICPC physiotherapy clinic backend module: app > schemas > admin customer.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.booking import BookingResponse


class AdminCustomerListItem(BaseModel):
    """
    Represents one customer in the admin customer listing.

    Includes patient information, account status and booking count.
    Walk-in patients are represented with account_status='WALK_IN'.
    """

    id: int
    patient_icpc_id: int
    full_name: str
    email: str | None
    phone: str
    age: int
    gender: str
    account_status: Literal["ACTIVE", "INACTIVE", "WALK_IN"]
    booking_count: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminCustomerListResponse(BaseModel):
    """
    Paginated response containing customer records and pagination metadata.
    """

    items: list[AdminCustomerListItem]
    total: int
    page: int
    page_size: int
    pages: int


class AdminCustomerDetailResponse(BaseModel):
    """
    Represents the detailed patient information visible to an admin.

    Includes account information where a linked User account exists.
    """

    id: int
    patient_icpc_id: int
    full_name: str
    email: str | None
    phone: str
    age: int
    gender: str
    address: str | None
    account_status: Literal["ACTIVE", "INACTIVE", "WALK_IN"]
    created_at: datetime
    updated_at: datetime


class CustomerAccountStatusUpdate(BaseModel):
    """
    Request schema for activating or deactivating a customer's login account.
    """

    is_active: bool


class CustomerAccountStatusResponse(BaseModel):
    """
    Confirms the updated login-account status of a customer.
    """

    patient_id: int
    is_active: bool
    message: str
