"""create flights and bookings

Revision ID: 0001
Revises: 
Create Date: 2026-12-29 23:37:44.104363

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = '0001'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # Raw SQL keeps the tables exactly as the challenge defines them.
    op.execute(
        "CREATE TABLE flights (id INTEGER PRIMARY KEY, code TEXT, "
        "total_seats INT, available_seats INT)"
    )
    op.execute(
        "CREATE TABLE bookings (id INTEGER PRIMARY KEY, flight_id INT, "
        "passenger_name TEXT, FOREIGN KEY(flight_id) REFERENCES flights(id))"
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.execute("DROP TABLE bookings")
    op.execute("DROP TABLE flights")
