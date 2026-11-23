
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
