from typing import Annotated

from fastapi import APIRouter, Depends, Query
from pydantic import StringConstraints
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import (
    BookingCreate,
    BookingRead,
    ErrorResponse,
    FlightCreate,
    FlightRead,
    RowId,
)
from app.services import bookings as booking_service
from app.services import flights as service

router = APIRouter(prefix="/flights", tags=["flights"])


@router.post(
    "/", response_model=FlightRead, status_code=201, operation_id="create_flight"
)
def create_flight(flight: FlightCreate, db: Annotated[Session, Depends(get_db)]):
    return service.create_flight(db, flight.code, flight.total_seats, flight.details)


@router.get("/", response_model=list[FlightRead], operation_id="list_flights")
def list_flights(
    db: Annotated[Session, Depends(get_db)],
    code: Annotated[
        str | None,
        StringConstraints(strip_whitespace=True, max_length=10),
        Query(description="Part of a flight code. Upper and lower case match."),
    ] = None,
):
    return service.list_flights(db, code)


@router.post(
    "/{id}/book",
    response_model=BookingRead,
    status_code=201,
    operation_id="book_flight",
    responses={404: {"model": ErrorResponse}, 409: {"model": ErrorResponse}},
)
def book_flight(
    id: RowId, booking: BookingCreate, db: Annotated[Session, Depends(get_db)]
):
    return booking_service.book_seat(
        db, id, booking.passenger_name, booking.seat_number, booking.request_id
    )
