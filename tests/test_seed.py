import sqlite3

import pytest
from sqlalchemy import text
from sqlalchemy.orm import Session

from app import seed as seed_module
from app.seats import seat_numbers
from app.seed import seed
from app.services.bookings import book_seat, cancel_booking

SEATS = text(
    "SELECT code, total_seats, available_seats, "
    "(SELECT COUNT(*) FROM bookings WHERE flight_id = flights.id) AS booked "
    "FROM flights"
)


def rows(engine):
    with engine.connect() as db:
        return db.execute(SEATS).all()


def test_seat_math_and_sample_cases(engine):
    assert seed(engine) is True
    flights = rows(engine)
    for flight in flights:
        assert flight.available_seats == flight.total_seats - flight.booked, flight.code
    assert any(f.total_seats == 100 and f.booked for f in flights)
    assert any(f.available_seats == 0 for f in flights)
    assert any(f.available_seats == 1 for f in flights)
    assert any(f.booked == 0 for f in flights)


def test_every_seeded_booking_has_a_real_seat(engine):
    seed(engine)
    with engine.connect() as db:
        booked = db.execute(
            text(
                "SELECT total_seats, seat_number FROM bookings "
                "JOIN flights ON flights.id = bookings.flight_id "
                "LEFT JOIN booking_seats ON booking_id = bookings.id "
                "AND booking_seats.flight_id = bookings.flight_id"
            )
        ).all()
        details = db.scalar(text("SELECT COUNT(*) FROM flight_details"))
    assert booked and all(seat in seat_numbers(total) for total, seat in booked)
    assert details == len(rows(engine))


def test_new_ids_start_after_the_sample_data(engine):
    seed(engine)
    with Session(engine) as db:
        highest = db.scalar(text("SELECT MAX(id) FROM bookings"))
        cancel_booking(db, highest)
        assert book_seat(db, 1, "Asha").id == highest + 1


def test_seeding_twice_changes_nothing(engine):
    seed(engine)
    before = rows(engine)
    assert seed(engine) is False
    assert rows(engine) == before


def test_failed_seed_leaves_nothing(engine, tmp_path, monkeypatch):
    bad_file = tmp_path / "bad.sql"
    good_sql = seed_module.SEED_FILE.read_text(encoding="utf-8")
    bad_file.write_text(good_sql.replace("COMMIT;", "INSERT INTO nope VALUES (1);"))
    monkeypatch.setattr(seed_module, "SEED_FILE", bad_file)
    with pytest.raises(sqlite3.OperationalError):
        seed(engine)
    assert rows(engine) == []
