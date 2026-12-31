import logging
import sqlite3

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import SQLAlchemyError

logger = logging.getLogger(__name__)


class AppError(Exception):
    status_code: int

    def __init__(self, detail: str):
        super().__init__(detail)
        self.detail = detail


class NotFoundError(AppError):
    status_code = 404


class FlightFullError(AppError):
    status_code = 409


class SeatTakenError(AppError):
    status_code = 409


class RequestConflictError(AppError):
    status_code = 409


class InvalidSeatError(AppError):
    status_code = 422


def handle_app_error(request: Request, error: AppError) -> JSONResponse:
    return JSONResponse({"detail": error.detail}, status_code=error.status_code)


def handle_validation_error(
    request: Request, error: RequestValidationError
) -> JSONResponse:
    messages = []
    for problem in error.errors():
        # loc is like ("body", "code"). Broken JSON has a position, not a field name.
        field = problem["loc"][-1]
        if not isinstance(field, str):
            field = problem["loc"][0]
        messages.append(f"{field}: {problem['msg']}")
    return JSONResponse({"detail": "; ".join(messages)}, status_code=422)


def handle_database_error(request: Request, error: SQLAlchemyError) -> JSONResponse:
    logger.error("Database error", exc_info=error)
    # The low byte is the main SQLite code. The rest only adds detail.
    code = getattr(getattr(error, "orig", None), "sqlite_errorcode", 0) & 0xFF
    if code in (sqlite3.SQLITE_BUSY, sqlite3.SQLITE_LOCKED):
        return JSONResponse({"detail": "Database is busy. Try again"}, status_code=503)
    return JSONResponse({"detail": "Database error"}, status_code=500)


def handle_unexpected_error(request: Request, error: Exception) -> JSONResponse:
    # Uvicorn already logs these with a stack trace.
    return JSONResponse({"detail": "Internal server error"}, status_code=500)


def add_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, handle_app_error)
    app.add_exception_handler(RequestValidationError, handle_validation_error)
    app.add_exception_handler(SQLAlchemyError, handle_database_error)
    app.add_exception_handler(Exception, handle_unexpected_error)
