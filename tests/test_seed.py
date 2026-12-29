import sqlite3

import pytest
from sqlalchemy import create_engine, text

from app import seed as seed_module
from app.models import Base
from app.seed import seed

SEATS = text(
    "SELECT code, total_seats, available_seats, "
    "(SELECT COUNT(*) FROM bookings WHERE flight_id = flights.id) AS booked "
    "FROM flights"
)


@pytest.fixture
def engine(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}")
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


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
