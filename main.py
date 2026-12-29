import uvicorn
from fastapi import FastAPI

from app.routers import flights

app = FastAPI(
    title="Flight Ticket Booking System",
    version="1.0.0",
    servers=[{"url": "http://localhost:8000"}],
)
app.include_router(flights.router)

if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8000)
