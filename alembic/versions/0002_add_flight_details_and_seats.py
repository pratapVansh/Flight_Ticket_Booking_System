"""add flight details and seats

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-31 19:30:00

"""
from typing import Sequence, Union

from alembic import op


# revision identifiers, used by Alembic.
revision: str = '0002'
down_revision: Union[str, Sequence[str], None] = '0001'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    # New tables, because flights and bookings must stay as the challenge defines them.
    op.execute(
        "CREATE TABLE flight_details (flight_id INTEGER PRIMARY KEY, "
        "origin TEXT NOT NULL, destination TEXT NOT NULL, "
        "departure_at DATETIME NOT NULL, arrival_at DATETIME NOT NULL, "
        "fare INT NOT NULL, FOREIGN KEY(flight_id) REFERENCES flights(id))"
    )
    op.execute(
        "CREATE TABLE booking_seats (booking_id INTEGER PRIMARY KEY, "
        "flight_id INT NOT NULL, seat_number TEXT NOT NULL, "
        "UNIQUE(flight_id, seat_number), "
        "FOREIGN KEY(booking_id) REFERENCES bookings(id) ON DELETE CASCADE, "
        "FOREIGN KEY(flight_id) REFERENCES flights(id))"
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.execute("DROP TABLE booking_seats")
    op.execute("DROP TABLE flight_details")
