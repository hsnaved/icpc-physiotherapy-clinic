"""ICPC physiotherapy clinic backend module: app > schemas > admin dashboard.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from pydantic import BaseModel

from app.schemas.booking import BookingResponse


class AdminDashboardSummaryResponse(BaseModel):
    """Data model or API component named AdminDashboardSummaryResponse, based on BaseModel.

    Attributes:
        today_appointments (int): Stores the today appointments value for this component.
        pending_appointments (int): Stores the pending appointments value for this component.
        booked_appointments (int): Stores the booked appointments value for this component.
        completed_appointments (int): Stores the completed appointments value for this component.
        cancelled_appointments (int): Stores the cancelled appointments value for this component.
        total_customers (int): Stores the total customers value for this component.
        total_doctors (int): Stores the total doctors value for this component.
        total_services (int): Stores the total services value for this component.
        recent_bookings (list[BookingResponse]): Stores the recent bookings value for this component.
    """
    today_appointments: int
    pending_appointments: int
    booked_appointments: int
    completed_appointments: int
    cancelled_appointments: int

    total_customers: int
    total_doctors: int
    total_services: int

    recent_bookings: list[BookingResponse]
