"""ICPC physiotherapy clinic backend module: app > routers > availability rule.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.user import User

from app.schemas.availability_rule import (
    AvailabilityRuleCreate,
    AvailabilityRuleUpdate,
    AvailabilityRuleStatusUpdate,
    AvailabilityRuleResponse,
)

from app.services.availability_rule_service import (
    get_availability_rules,
    get_availability_rule_by_id,
    create_availability_rule,
    update_availability_rule,
    update_availability_rule_status,
)


router = APIRouter(
    prefix="/availability-rules",
    tags=["Availability Rules"]
)


@router.post(
    "/",
    response_model=AvailabilityRuleResponse,
    status_code=status.HTTP_201_CREATED
)
def add_availability_rule(
    data: AvailabilityRuleCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Add availability rule.

    Args:
        data (AvailabilityRuleCreate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return create_availability_rule(db, data)
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.get(
    "/admin",
    response_model=list[AvailabilityRuleResponse]
)
def list_all_availability_rules(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """List all availability rules.

    Args:
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return get_availability_rules(db, active_only=False)


@router.get(
    "/{rule_id}",
    response_model=AvailabilityRuleResponse
)
def get_availability_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Retrieve availability rule.

    Args:
        rule_id (int): The rule id value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    rule = get_availability_rule_by_id(db, rule_id)

    if not rule:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Availability rule not found"
        )

    return rule


@router.patch(
    "/{rule_id}",
    response_model=AvailabilityRuleResponse
)
def edit_availability_rule(
    rule_id: int,
    data: AvailabilityRuleUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Perform the edit availability rule operation.

    Args:
        rule_id (int): The rule id value supplied by the caller.
        data (AvailabilityRuleUpdate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return update_availability_rule(db, rule_id, data)

    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )

    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )


@router.patch(
    "/{rule_id}/status",
    response_model=AvailabilityRuleResponse
)
def change_availability_rule_status(
    rule_id: int,
    data: AvailabilityRuleStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin)
):
    """Perform the change availability rule status operation.

    Args:
        rule_id (int): The rule id value supplied by the caller.
        data (AvailabilityRuleStatusUpdate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return update_availability_rule_status(
            db, rule_id, data.is_active
        )

    except LookupError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
