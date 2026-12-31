from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from sqlalchemy.pool import NullPool

from app.services.bookings import book_seat, cancel_booking, get_booking

ROOT = Path(__file__).resolve().parent.parent


def test_new_ids_start_after_bookings_from_before_the_upgrade(tmp_path):
    url = f"sqlite:///{tmp_path / 'old.db'}"
    config = Config(ROOT / "alembic.ini")
    config.set_main_option("sqlalchemy.url", url)
    engine = create_engine(url, poolclass=NullPool)
    command.upgrade(config, "0002")
    with engine.begin() as db:
        db.execute(text("INSERT INTO flights VALUES (1, 'AI101', 9, 8)"))
        db.execute(text("INSERT INTO bookings VALUES (70, 1, 'Before seats')"))
    command.upgrade(config, "head")
    with Session(engine) as db:
        assert get_booking(db, 70).seat_number is None
        cancel_booking(db, 70)
        assert book_seat(db, 1, "Asha").id == 71


def test_migration_up_and_down(tmp_path):
    url = f"sqlite:///{tmp_path / 'test.db'}"
    config = Config(ROOT / "alembic.ini")
    config.set_main_option("sqlalchemy.url", url)
    engine = create_engine(url, poolclass=NullPool)

    command.upgrade(config, "head")

    tables = inspect(engine)
    assert [c["name"] for c in tables.get_columns("flights")] == [
        "id", "code", "total_seats", "available_seats",
    ]
    assert [c["name"] for c in tables.get_columns("bookings")] == [
        "id", "flight_id", "passenger_name",
    ]
    with engine.begin() as db, pytest.raises(IntegrityError):
        db.execute(text("INSERT INTO bookings (flight_id) VALUES (999)"))
    assert [c["name"] for c in tables.get_columns("flight_details")] == [
        "flight_id", "origin", "destination", "departure_at", "arrival_at", "fare",
    ]
    assert [c["name"] for c in tables.get_columns("booking_seats")] == [
        "booking_id", "flight_id", "seat_number",
    ]
    with engine.connect() as db:
        requests_sql = db.scalar(
            text("SELECT sql FROM sqlite_master WHERE name = 'booking_requests'")
        )
    assert requests_sql == (
        "CREATE TABLE booking_requests (booking_id INTEGER PRIMARY KEY AUTOINCREMENT, "
        "request_id TEXT UNIQUE)"
    )
    with engine.begin() as db:
        db.execute(text("INSERT INTO flights (id) VALUES (1)"))
        db.execute(text("INSERT INTO bookings (id, flight_id) VALUES (1, 1), (2, 1)"))
        db.execute(text("INSERT INTO booking_seats VALUES (1, 1, '1A')"))
    with engine.begin() as db, pytest.raises(IntegrityError):
        db.execute(text("INSERT INTO booking_seats VALUES (2, 1, '1A')"))
    with engine.begin() as db:
        db.execute(text("DELETE FROM bookings WHERE id = 1"))
        assert db.scalar(text("SELECT COUNT(*) FROM booking_seats")) == 0

    command.downgrade(config, "base")
    assert inspect(engine).get_table_names() == ["alembic_version"]
