"""ICPC physiotherapy clinic backend module: app > routers > pain condition.

This module contains the implementation for this backend area and exposes its public symbols for use by other application components."""


from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.user import User

from app.schemas.pain_condition import (
    PainConditionCreate,
    PainConditionUpdate,
    PainConditionStatusUpdate,
    PainConditionResponse,
)

from app.services.pain_condition_service import (
    get_pain_conditions,
    create_pain_condition,
    update_pain_condition,
    update_pain_condition_status,
    delete_pain_condition,
)


router = APIRouter(
    prefix="/pain-conditions",
    tags=["Pain Conditions"],
)


# Public: Get active pain conditions
@router.get(
    "/",
    response_model=list[PainConditionResponse],
)
def list_pain_conditions(
    db: Session = Depends(get_db),
):
    """List pain conditions.

    Args:
        db (Session): The db value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return get_pain_conditions(db, active_only=True)


# Admin: Get all pain conditions
@router.get(
    "/admin",
    response_model=list[PainConditionResponse],
)
def list_all_pain_conditions(
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """List all pain conditions.

    Args:
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.
    """
    return get_pain_conditions(db, active_only=False)


# Admin: Create a pain condition
@router.post(
    "/",
    response_model=PainConditionResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_pain_condition(
    data: PainConditionCreate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Add pain condition.

    Args:
        data (PainConditionCreate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return create_pain_condition(db, data)

    except ValueError as error:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(error),
        )


# Admin: Update a pain condition
@router.patch(
    "/{condition_id}",
    response_model=PainConditionResponse,
)
def edit_pain_condition(
    condition_id: int,
    data: PainConditionUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Perform the edit pain condition operation.

    Args:
        condition_id (int): The condition id value supplied by the caller.
        data (PainConditionUpdate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return update_pain_condition(db, condition_id, data)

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


# Admin: Activate or deactivate a pain condition
@router.patch(
    "/{condition_id}/status",
    response_model=PainConditionResponse,
)
def change_pain_condition_status(
    condition_id: int,
    data: PainConditionStatusUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Perform the change pain condition status operation.

    Args:
        condition_id (int): The condition id value supplied by the caller.
        data (PainConditionStatusUpdate): The data value supplied by the caller.
        db (Session): The db value supplied by the caller.
        current_admin (User): The current admin value supplied by the caller.

    Returns:
        The result produced by this operation.

    Raises:
        HTTPException: If the operation cannot complete because of an invalid state or input.
    """
    try:
        return update_pain_condition_status(
            db,
            condition_id,
            data,
        )

    except LookupError as error:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error),
        )


@router.delete(
    "/{condition_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def remove_pain_condition(
    condition_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        delete_pain_condition(db, condition_id)
        return None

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
