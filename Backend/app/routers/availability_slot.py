from datetime import date

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies.auth import get_current_admin
from app.models.user import User
from app.schemas.availability_slot import (
    AvailabilitySlotResponse,
    SlotBlockResponse,
    SlotGenerationResponse,
)
from app.services.availability_slot_service import (
    block_slot,
    generate_slots_for_rule,
    get_admin_slots,
    get_available_slots,
    unblock_slot,
)

router = APIRouter(
    prefix="/availability-slots",
    tags=["Availability Slots"],
)


@router.post(
    "/generate/{rule_id}",
    response_model=SlotGenerationResponse,
    status_code=status.HTTP_200_OK,
)
def generate_rule_slots(
    rule_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        return generate_slots_for_rule(db, rule_id)

    except LookupError as exc:
        raise HTTPException(
            status_code=404,
            detail=str(exc),
        )

    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


@router.get(
    "/available/{slot_date}",
    response_model=list[AvailabilitySlotResponse],
)
def list_available_slots(
    slot_date: date,
    db: Session = Depends(get_db),
):
    return get_available_slots(db, slot_date)


@router.get(
    "/admin/{slot_date}",
    response_model=list[AvailabilitySlotResponse],
)
def list_admin_slots(
    slot_date: date,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    return get_admin_slots(db, slot_date)


@router.patch(
    "/{slot_id}/block",
    response_model=SlotBlockResponse,
)
def block_availability_slot(
    slot_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        slot = block_slot(db, slot_id)

        return {
            "message": "Slot blocked successfully.",
            "slot": slot,
        }

    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))


@router.patch(
    "/{slot_id}/unblock",
    response_model=SlotBlockResponse,
)
def unblock_availability_slot(
    slot_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    try:
        slot = unblock_slot(db, slot_id)

        return {
            "message": "Slot unblocked successfully.",
            "slot": slot,
        }

    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc))