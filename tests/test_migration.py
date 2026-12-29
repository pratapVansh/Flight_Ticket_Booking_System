from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.pool import NullPool

ROOT = Path(__file__).resolve().parent.parent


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

    command.downgrade(config, "base")
    assert inspect(engine).get_table_names() == ["alembic_version"]
