from fastapi import Request
from fastapi.responses import JSONResponse


class AppError(Exception):
    status_code: int

    def __init__(self, detail: str):
        super().__init__(detail)
        self.detail = detail


class NotFoundError(AppError):
    status_code = 404


class FlightFullError(AppError):
    status_code = 409


def handle_app_error(request: Request, error: AppError) -> JSONResponse:
    return JSONResponse({"detail": error.detail}, status_code=error.status_code)
