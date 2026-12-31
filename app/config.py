"""Settings from .env in the project root. Without the file, the defaults apply."""

import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL, make_url

ROOT = Path(__file__).resolve().parent.parent


def database_url(value: str) -> URL:
    """Make a relative SQLite path start at the project root, not the current folder."""
    url = make_url(value)
    path = url.database
    if url.get_backend_name() != "sqlite" or not path or path.startswith((":", "file:")):
        return url
    return url.set(database=str(ROOT / path))  # An absolute path stays as it is.


# Real environment variables win over the file. Notepad can add a BOM, hence utf-8-sig.
load_dotenv(ROOT / ".env", encoding="utf-8-sig")

DATABASE_URL = database_url(os.getenv("DATABASE_URL") or "sqlite:///flights.db")
API_HOST = os.getenv("API_HOST") or "localhost"
API_PORT = int(os.getenv("API_PORT") or 8000)
# Browsers send an origin without a last slash.
FRONTEND_URL = (os.getenv("FRONTEND_URL") or "http://localhost:3000").rstrip("/")
