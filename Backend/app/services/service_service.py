"""ICPC physiotherapy clinic backend module: app > services > service service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.service import Service
from app.schemas.service import (
    ServiceCreate,
    ServiceUpdate,
    ServiceStatusUpdate,
)


def get_services(
    db: Session,
    active_only: bool = True,
    category=None,
):
    """Retrieve services.

    Args:
        db (Session): The db value supplied by the caller.
        active_only (bool): The active only value supplied by the caller.
        category: The category value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    query = db.query(Service)

    if active_only:
        query = query.filter(Service.is_active.is_(True))

    if category is not None:
        query = query.filter(Service.category == category)

    return (
        query
        .order_by(
            Service.display_order.asc(),
            Service.name.asc()
        )
        .all()
    )


def get_service_by_id(db: Session, service_id: int):
    """Retrieve service by id.

    Args:
        db (Session): The db value supplied by the caller.
        service_id (int): The service id value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return (
        db.query(Service)
        .filter(Service.id == service_id)
        .first()
    )


def create_service(db: Session, data: ServiceCreate):
    """Create service.

    Args:
        db (Session): The db value supplied by the caller.
        data (ServiceCreate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    name = data.name.strip()

    existing = (
        db.query(Service)
        .filter(func.lower(Service.name) == name.lower())
        .first()
    )

    if existing:
        raise ValueError("A service with this name already exists")

    service = Service(
        **{
            **data.model_dump(exclude={"name"}),
            "name": name,
        }
    )

    try:
        db.add(service)
        db.commit()
        db.refresh(service)
        return service

    except IntegrityError:
        db.rollback()
        raise ValueError("A service with this name already exists")

    except Exception:
        db.rollback()
        raise


def update_service(
    db: Session,
    service_id: int,
    data: ServiceUpdate,
):
    """Update service.

    Args:
        db (Session): The db value supplied by the caller.
        service_id (int): The service id value supplied by the caller.
        data (ServiceUpdate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    service = get_service_by_id(db, service_id)

    if not service:
        raise LookupError("Service not found")

    updates = data.model_dump(exclude_unset=True)

    # Validate the service name if it is being changed
    if "name" in updates and updates["name"] is not None:
        updates["name"] = updates["name"].strip()

        if not updates["name"]:
            raise ValueError("Service name cannot be empty")

        existing = (
            db.query(Service)
            .filter(
                func.lower(Service.name) == updates["name"].lower(),
                Service.id != service_id,
            )
            .first()
        )

        if existing:
            raise ValueError("A service with this name already exists")

    # Do not allow required fields to be set to null
    required_fields = {
        "name",
        "category",
        "short_description",
        "full_description",
        "display_order",
    }

    for field, value in updates.items():
        if field in required_fields and value is None:
            raise ValueError(f"{field} cannot be empty")

        setattr(service, field, value)

    try:
        db.commit()
        db.refresh(service)
        return service

    except IntegrityError:
        db.rollback()
        raise ValueError("A service with this name already exists")

    except Exception:
        db.rollback()
        raise


def update_service_status(
    db: Session,
    service_id: int,
    data: ServiceStatusUpdate,
):
    """Update service status.

    Args:
        db (Session): The db value supplied by the caller.
        service_id (int): The service id value supplied by the caller.
        data (ServiceStatusUpdate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    service = get_service_by_id(db, service_id)

    if not service:
        raise LookupError("Service not found")

    service.is_active = data.is_active

    try:
        db.commit()
        db.refresh(service)
        return service

    except Exception:
        db.rollback()
        raise
