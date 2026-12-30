"""ICPC physiotherapy clinic backend module: app > routers > service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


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
    """List services.

    Args:
        category (ServiceCategory | None): The category value supplied by the caller.
        db (Session): The db value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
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
    """List all services.

    Args:
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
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
    """Retrieve service.

    Args:
        service_id (int): The service id value supplied by the caller.
        db (Session): The db value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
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
    """Add service.

    Args:
        data (ServiceCreate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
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
    """Perform the edit service operation.

    Args:
        service_id (int): The service id value supplied by the caller.
        data (ServiceUpdate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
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
    """Perform the change service status operation.

    Args:
        service_id (int): The service id value supplied by the caller.
        data (ServiceStatusUpdate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return update_service_status(db, service_id, data)

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )
