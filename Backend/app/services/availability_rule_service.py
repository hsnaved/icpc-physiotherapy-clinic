"""ICPC physiotherapy clinic backend module: app > services > availability rule service.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from sqlalchemy.orm import Session

from app.models.availability_rule import AvailabilityRule
from app.schemas.availability_rule import (
    AvailabilityRuleCreate,
    AvailabilityRuleUpdate,
)


def get_availability_rules(
    db: Session,
    active_only: bool = True
):
    """Retrieve availability rules.

    Args:
        db (Session): The db value supplied by the caller.
        active_only (bool): The active only value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    query = db.query(AvailabilityRule)

    if active_only:
        query = query.filter(
            AvailabilityRule.is_active.is_(True)
        )

    return query.order_by(
        AvailabilityRule.start_date.asc()
    ).all()


def get_availability_rule_by_id(
    db: Session,
    rule_id: int
):
    """Retrieve availability rule by id.

    Args:
        db (Session): The db value supplied by the caller.
        rule_id (int): The rule id value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return (
        db.query(AvailabilityRule)
        .filter(AvailabilityRule.id == rule_id)
        .first()
    )


def validate_rule_data(data: dict):
    """Validate rule data.

    Args:
        data (dict): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    start_date = data["start_date"]
    end_date = data["end_date"]
    weekdays = data["weekdays"]
    start_time = data["start_time"]
    end_time = data["end_time"]
    duration = data["slot_duration_minutes"]
    break_start = data["break_start_time"]
    break_end = data["break_end_time"]

    if end_date < start_date:
        raise ValueError(
            "End date cannot be earlier than start date"
        )

    if not weekdays:
        raise ValueError("At least one weekday must be selected")

    if len(weekdays) != len(set(weekdays)):
        raise ValueError("Duplicate weekdays are not allowed")

    if end_time <= start_time:
        raise ValueError(
            "End time must be later than start time"
        )

    if duration <= 0 or duration > 480:
        raise ValueError(
            "Slot duration must be between 1 and 480 minutes"
        )

    if (break_start is None) != (break_end is None):
        raise ValueError(
            "Both break start time and break end time must be provided"
        )

    if break_start is not None:
        if not (
            start_time < break_start < break_end < end_time
        ):
            raise ValueError(
                "Break must be completely within working hours"
            )


def create_availability_rule(
    db: Session,
    data: AvailabilityRuleCreate
):
    """Create availability rule.

    Args:
        db (Session): The db value supplied by the caller.
        data (AvailabilityRuleCreate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    rule_data = data.model_dump()

    # Store weekday enum values as plain strings in JSON.
    rule_data["weekdays"] = [
        day.value for day in rule_data["weekdays"]
    ]

    validate_rule_data(rule_data)

    rule = AvailabilityRule(**rule_data)

    try:
        db.add(rule)
        db.commit()
        db.refresh(rule)
        return rule

    except Exception:
        db.rollback()
        raise


def update_availability_rule(
    db: Session,
    rule_id: int,
    data: AvailabilityRuleUpdate
):
    """Update availability rule.

    Args:
        db (Session): The db value supplied by the caller.
        rule_id (int): The rule id value supplied by the caller.
        data (AvailabilityRuleUpdate): The data value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
        ValueError: If the operation cannot complete because of an invalid state or input.
    """
    rule = get_availability_rule_by_id(db, rule_id)

    if not rule:
        raise LookupError("Availability rule not found")

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise ValueError("No fields provided for update")

    if "weekdays" in update_data and update_data["weekdays"] is not None:
        update_data["weekdays"] = [
            day.value for day in update_data["weekdays"]
        ]

    # Combine the existing values with the requested changes.
    merged_data = {
        "start_date": rule.start_date,
        "end_date": rule.end_date,
        "weekdays": rule.weekdays,
        "start_time": rule.start_time,
        "end_time": rule.end_time,
        "slot_duration_minutes": rule.slot_duration_minutes,
        "break_start_time": rule.break_start_time,
        "break_end_time": rule.break_end_time,
    }

    merged_data.update(update_data)

    try:
        validate_rule_data(merged_data)

        for field, value in update_data.items():
            setattr(rule, field, value)

        db.commit()
        db.refresh(rule)
        return rule

    except Exception:
        db.rollback()
        raise


def update_availability_rule_status(
    db: Session,
    rule_id: int,
    is_active: bool
):
    """Update availability rule status.

    Args:
        db (Session): The db value supplied by the caller.
        rule_id (int): The rule id value supplied by the caller.
        is_active (bool): The is active value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        LookupError: If the operation cannot complete because of an invalid state or input.
    """
    rule = get_availability_rule_by_id(db, rule_id)

    if not rule:
        raise LookupError("Availability rule not found")

    try:
        rule.is_active = is_active
        db.commit()
        db.refresh(rule)
        return rule

    except Exception:
        db.rollback()
        raise
