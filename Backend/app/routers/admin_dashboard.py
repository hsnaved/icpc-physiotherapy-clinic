"""ICPC physiotherapy clinic backend module: app > routers > admin dashboard.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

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
    """Perform the admin dashboard summary endpoint operation.

    Args:
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return get_admin_dashboard_summary(db)
