from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.user import User

from app.schemas.admin_dashboard import (
    AdminDashboardSummaryResponse,
)

from app.services.admin_dashboard_service import (
    get_admin_dashboard_summary,
)


router = APIRouter(
    prefix="/admin/dashboard",
    tags=["Admin Dashboard"],
)


@router.get(
    "/summary",
    response_model=AdminDashboardSummaryResponse,
)
def admin_dashboard_summary_endpoint(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    return get_admin_dashboard_summary(db)