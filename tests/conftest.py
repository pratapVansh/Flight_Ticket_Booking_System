import os

# Before any app import, and stronger than .env: tests never open the real database.
os.environ.update(
    DATABASE_URL="sqlite:///:memory:",
    API_HOST="localhost",
    API_PORT="8000",
    FRONTEND_URL="http://localhost:3000",
)

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Base
from main import app


@pytest.fixture
def engine(tmp_path):
    engine = create_engine(f"sqlite:///{tmp_path / 'test.db'}")
    Base.metadata.create_all(engine)
    yield engine
    engine.dispose()


@pytest.fixture
def client(engine):
    def get_test_db():
        with Session(engine) as db:
            yield db

    app.dependency_overrides[get_db] = get_test_db
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()
