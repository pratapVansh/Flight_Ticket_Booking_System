import uvicorn
from fastapi import FastAPI

from app.errors import AppError, handle_app_error
from app.routers import bookings, flights

app = FastAPI(
    title="Flight Ticket Booking System",
    version="1.0.0",
    servers=[{"url": "http://localhost:8000"}],
)
app.add_exception_handler(AppError, handle_app_error)
app.include_router(flights.router)
app.include_router(bookings.router)

if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8000)
