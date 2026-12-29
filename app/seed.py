from pathlib import Path

from sqlalchemy import text

from app.database import engine

SEED_FILE = Path(__file__).resolve().parent.parent / "seed_data.sql"


def seed(engine):
    """Load the sample data if there are no flights. Return True if loaded."""
    with engine.connect() as db:
        if db.scalar(text("SELECT EXISTS (SELECT 1 FROM flights)")):
            return False
        # The file has its own BEGIN and COMMIT. If it fails, closing rolls back.
        db.connection.executescript(SEED_FILE.read_text(encoding="utf-8"))
    return True


if __name__ == "__main__":
    print("Sample data loaded." if seed(engine) else "Flights already exist. Nothing changed.")
