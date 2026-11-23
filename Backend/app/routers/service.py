
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.enums.service_category import ServiceCategory
from app.models.user import User

from app.schemas.service import (
    ServiceCreate,
    ServiceUpdate,
    ServiceStatusUpdate,
    ServiceResponse,
)

from app.services.service_service import (
    get_services,
    get_service_by_id,
    create_service,
    update_service,
    update_service_status,
)


router = APIRouter(
    prefix="/services",
    tags=["Services"],
)


# Public: Get all active services
@router.get(
    "/",
    response_model=list[ServiceResponse],
)
def list_services(
    category: ServiceCategory | None = None,
    db: Session = Depends(get_db),
):
    return get_services(
        db,
        active_only=True,
        category=category,
    )


# Admin: Get all services, including inactive ones
@router.get(
    "/admin",
    response_model=list[ServiceResponse],
)
def list_all_services(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    return get_services(db, active_only=False)


# Public: Get one active service
@router.get(
    "/{service_id}",
    response_model=ServiceResponse,
)
def get_service(
    service_id: int,
    db: Session = Depends(get_db),
):
    service = get_service_by_id(db, service_id)

    if not service or not service.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service not found",
        )

    return service


# Admin: Create a service
@router.post(
    "/",
    response_model=ServiceResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_service(
    data: ServiceCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        return create_service(db, data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        )


# Admin: Update a service
@router.patch(
    "/{service_id}",
    response_model=ServiceResponse,
)
def edit_service(
    service_id: int,
    data: ServiceUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        return update_service(db, service_id, data)

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        )


# Admin: Activate or deactivate a service
@router.patch(
    "/{service_id}/status",
    response_model=ServiceResponse,
)
def change_service_status(
    service_id: int,
    data: ServiceStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        return update_service_status(db, service_id, data)

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
