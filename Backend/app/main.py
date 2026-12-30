"""ICPC physiotherapy clinic backend module: app > main.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.core.config import settings
from fastapi.middleware.cors import CORSMiddleware

from app.routers.auth import router as auth_router
from app.routers.pain_condition import router as pain_condition_router
from app.routers.service import router as service_router
from app.routers.doctor import router as doctor_router
from app.routers.availability_rule import router as availability_rule_router
from app.routers.availability_slot import router as availability_slot_router
from app.routers.booking import router as booking_router
from app.routers.clinic_setting import router as clinic_setting_router
from app.routers.patient_profile import router as patient_router
from app.routers.admin_dashboard import router as admin_dashboard_router
from app.services.booking_scheduler import (
    start_booking_scheduler,
    stop_booking_scheduler,
)
from app.routers.admin_customer import router as admin_customer_router
from app.routers.clinic_holiday import router as clinic_holiday_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage the application startup and shutdown lifecycle.

    Args:
        app (FastAPI): The app value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    start_booking_scheduler()

    yield

    stop_booking_scheduler()


app = FastAPI(
    title=settings.app_name,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://192.168.1.37:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(pain_condition_router)
app.include_router(service_router)
app.include_router(doctor_router)
app.include_router(availability_rule_router)
app.include_router(availability_slot_router)
app.include_router(booking_router)
app.include_router(clinic_setting_router)
app.include_router(patient_router)
app.include_router(admin_dashboard_router)
app.include_router(admin_customer_router)
app.include_router(clinic_holiday_router)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    """Return a basic service health response.

    Returns:
        dict[str, str]: The result produced by this operation.
    """
    return {
        "status": "ok",
        "app": settings.app_name,
    }
