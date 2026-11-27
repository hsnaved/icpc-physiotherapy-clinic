from fastapi import FastAPI

from app.core.config import settings
from app.routers.auth import router as auth_router
from app.routers.pain_condition import router as pain_condition_router
from app.routers.service import router as service_router
from app.routers.doctor import router as doctor_router
from app.routers.availability_rule import (
    router as availability_rule_router
)
from app.routers.availability_slot import router as availability_slot_router

app = FastAPI(title=settings.app_name)

app.include_router(auth_router)
app.include_router(pain_condition_router)
app.include_router(service_router)
app.include_router(doctor_router)
app.include_router(availability_rule_router)
app.include_router(availability_slot_router)


@app.get("/health", tags=["Health"])
def health_check() -> dict[str, str]:
    return {"status": "ok", "app": settings.app_name}
