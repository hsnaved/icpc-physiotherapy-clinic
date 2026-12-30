"""add pending to slot status

Revision ID: 7ce0d68c855c
Revises: 2c81eca69cbe
Create Date: 2026-11-28 10:40:16.955088
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '7ce0d68c855c'
down_revision: Union[str, None] = '2c81eca69cbe'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Apply upgrade.

    Returns:
        None: The result produced by this operation.
    """
    op.execute(
        "ALTER TYPE slot_status ADD VALUE IF NOT EXISTS 'PENDING'"
    )


def downgrade() -> None:
    """Reverse downgrade.

    Returns:
        None: The result produced by this operation.
    """
    pass
