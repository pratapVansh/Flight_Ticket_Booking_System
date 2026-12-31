from sqlalchemy import Engine, create_engine, event
from sqlalchemy.orm import sessionmaker

from app.config import DATABASE_URL


# Listens on the Engine class, so test databases enforce foreign keys too.
@event.listens_for(Engine, "connect")
def enable_foreign_keys(dbapi_connection, _):
    dbapi_connection.execute("PRAGMA foreign_keys = ON")


engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(engine)


def get_db():
    with SessionLocal() as db:
        yield db
