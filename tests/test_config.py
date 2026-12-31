import os
import sqlite3
import subprocess
import sys

import pytest

from app import config, database

NAMES = ("DATABASE_URL", "API_HOST", "API_PORT", "FRONTEND_URL")


def run(folder, *args, **settings):
    env = {name: value for name, value in os.environ.items() if name not in NAMES}
    result = subprocess.run(
        [sys.executable, *args],
        cwd=folder,
        env={**env, "PYTHONPATH": str(config.ROOT), **settings},
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, result.stderr
    return result.stdout


@pytest.mark.parametrize(
    "value, expected",
    [
        ("sqlite:///flights.db", str(config.ROOT / "flights.db")),
        ("sqlite:///data/x.db", str(config.ROOT / "data" / "x.db")),
        ("sqlite:///:memory:", ":memory:"),
    ],
)
def test_relative_path_starts_at_the_project_root(value, expected):
    assert config.database_url(value).database == expected


def test_absolute_path_stays(tmp_path):
    path = tmp_path / "x.db"
    assert config.database_url(f"sqlite:///{path}").database == str(path)


def test_tests_never_use_the_real_database():
    assert database.engine.url.database == ":memory:"


PRINT = (
    "from app import config as c; "
    "print(c.DATABASE_URL.database, c.API_HOST, c.API_PORT, c.FRONTEND_URL, sep='|')"
)


def test_env_file_and_defaults(tmp_path):
    # A copy of config.py in an empty project, so the real .env plays no part.
    (tmp_path / "app").mkdir()
    source = (config.ROOT / "app" / "config.py").read_text(encoding="utf-8")
    (tmp_path / "app" / "config.py").write_text(source, encoding="utf-8")
    copy = {"PYTHONPATH": str(tmp_path)}

    default = f"{tmp_path / 'flights.db'}|localhost|8000|http://localhost:3000"
    assert run(tmp_path, "-c", PRINT, **copy).strip() == default

    (tmp_path / ".env").write_text(
        "DATABASE_URL=sqlite:///other.db\nAPI_HOST=127.0.0.1\nAPI_PORT=8055\n"
        "FRONTEND_URL=http://localhost:3055/\n",
        encoding="utf-8-sig",
    )
    changed = f"{tmp_path / 'other.db'}|127.0.0.1|8055|http://localhost:3055"
    assert run(tmp_path, "-c", PRINT, **copy).strip() == changed


def test_alembic_seed_and_api_share_one_database(tmp_path):
    path = tmp_path / "shared.db"
    url = {"DATABASE_URL": f"sqlite:///{path}"}
    run(config.ROOT, "-m", "alembic", "upgrade", "head", **url)
    assert "Sample data loaded" in run(config.ROOT, "-m", "app.seed", **url)
    ask = (
        "from fastapi.testclient import TestClient; from main import app; "
        "print(len(TestClient(app).get('/flights/').json()))"
    )
    db = sqlite3.connect(path)
    flights = db.execute("SELECT COUNT(*) FROM flights").fetchone()[0]
    db.close()
    assert int(run(config.ROOT, "-c", ask, **url)) == flights > 0
