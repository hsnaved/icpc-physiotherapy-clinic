"""ICPC physiotherapy clinic backend module: app > services > pain condition service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from sqlalchemy import func
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.models.pain_condition import PainCondition
from app.schemas.pain_condition import (
    PainConditionCreate,
    PainConditionUpdate,
    PainConditionStatusUpdate,
)


def get_pain_conditions(db: Session, active_only: bool = True):
    """Retrieve pain conditions.

    Args:
        db (Session): The db value supplied by the caller.
        active_only (bool): The active only value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    query = db.query(PainCondition)

    if active_only:
        query = query.filter(PainCondition.is_active.is_(True))

    return (
        query
        .order_by(
            PainCondition.display_order.asc(),
            PainCondition.name.asc()
        )
        .all()
    )


def create_pain_condition(
    db: Session,
    data: PainConditionCreate
):
    """Create pain condition.

    Args:
        db (Session): The db value supplied by the caller.
        data (PainConditionCreate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    name = data.name.strip()

    existing = (
        db.query(PainCondition)
        .filter(func.lower(PainCondition.name) == name.lower())
        .first()
    )

    if existing:
        raise ValueError("This pain condition already exists")

    condition = PainCondition(
        name=name,
        display_order=data.display_order,
    )

    try:
        db.add(condition)
        db.commit()
        db.refresh(condition)
        return condition

    except IntegrityError:
        db.rollback()
        raise ValueError("This pain condition already exists")

    except Exception:
        db.rollback()
        raise


def update_pain_condition(
    db: Session,
    condition_id: int,
    data: PainConditionUpdate
):
    """Update pain condition.

    Args:
        db (Session): The db value supplied by the caller.
        condition_id (int): The condition id value supplied by the caller.
        data (PainConditionUpdate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    condition = (
        db.query(PainCondition)
        .filter(PainCondition.id == condition_id)
        .first()
    )

    if not condition:
        raise LookupError("Pain condition not found")

    updates = data.model_dump(exclude_unset=True)

    if "name" in updates and updates["name"] is not None:
        updates["name"] = updates["name"].strip()

        if not updates["name"]:
            raise ValueError("Pain condition name cannot be empty")

        existing = (
            db.query(PainCondition)
            .filter(
                func.lower(PainCondition.name) == updates["name"].lower(),
                PainCondition.id != condition_id,
            )
            .first()
        )

        if existing:
            raise ValueError("This pain condition already exists")

    for field, value in updates.items():
        setattr(condition, field, value)

    try:
        db.commit()
        db.refresh(condition)
        return condition

    except IntegrityError:
        db.rollback()
        raise ValueError("This pain condition already exists")

    except Exception:
        db.rollback()
        raise


def update_pain_condition_status(
    db: Session,
    condition_id: int,
    data: PainConditionStatusUpdate
):
    """Update pain condition status.

    Args:
        db (Session): The db value supplied by the caller.
        condition_id (int): The condition id value supplied by the caller.
        data (PainConditionStatusUpdate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    condition = (
        db.query(PainCondition)
        .filter(PainCondition.id == condition_id)
        .first()
    )

    if not condition:
        raise LookupError("Pain condition not found")

    condition.is_active = data.is_active

    db.commit()
    db.refresh(condition)

    return condition


def delete_pain_condition(db: Session, condition_id: int):
    """Delete only unused conditions to protect booking history."""
    from app.models.booking import Booking

    condition = (
        db.query(PainCondition)
        .filter(PainCondition.id == condition_id)
        .first()
    )

    if not condition:
        raise LookupError("Pain condition not found")

    used_by_booking = (
        db.query(Booking.id)
        .filter(Booking.pain_condition_id == condition_id)
        .first()
    )

    if used_by_booking:
        raise ValueError(
            "This pain condition is used by existing bookings "
            "and cannot be deleted. Deactivate it instead."
        )

    db.delete(condition)
    db.commit()

    return True
