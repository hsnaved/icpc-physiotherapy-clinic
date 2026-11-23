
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
