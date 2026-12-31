"""add booking requests

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-31 22:00:00

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = '0003'
down_revision: Union[str, Sequence[str], None] = '0002'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Gives out booking IDs. AUTOINCREMENT never repeats one, even after a cancel.
    # The bookings table can't do that and stay as the challenge defines it.
    op.execute(
        "CREATE TABLE booking_requests ("
        "booking_id INTEGER PRIMARY KEY AUTOINCREMENT, request_id TEXT UNIQUE)"
    )
    # New IDs start after the ones already in use.
    op.execute("INSERT INTO booking_requests (booking_id) SELECT id FROM bookings")


def downgrade() -> None:
    """Downgrade schema."""
    op.execute("DROP TABLE booking_requests")
