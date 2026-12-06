from pydantic import BaseModel

from app.schemas.booking import BookingResponse


class AdminDashboardSummaryResponse(BaseModel):
    today_appointments: int
    pending_appointments: int
    booked_appointments: int
    completed_appointments: int
    cancelled_appointments: int

    total_customers: int
    total_doctors: int
    total_services: int

    recent_bookings: list[BookingResponse]