import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import API_HOST, API_PORT, FRONTEND_URL
from app.errors import add_error_handlers
from app.routers import bookings, flights
from app.schemas import ErrorResponse

app = FastAPI(
    title="Flight Ticket Booking System",
    version="1.0.0",
    servers=[{"url": f"http://localhost:{API_PORT}"}],
    # Every endpoint can return these. Routers add their own 404 and 409.
    responses={code: {"model": ErrorResponse} for code in (422, 500, 503)},
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type"],
)
add_error_handlers(app)
app.include_router(flights.router)
app.include_router(bookings.router)

if __name__ == "__main__":
    uvicorn.run(app, host=API_HOST, port=API_PORT)
