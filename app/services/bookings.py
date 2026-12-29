from sqlalchemy import update
from sqlalchemy.orm import Session

from app.errors import FlightFullError, NotFoundError
from app.models import Booking, Flight


def book_seat(db: Session, flight_id: int, passenger_name: str) -> Booking:
    # One statement checks for a seat and takes it, so two requests can't share one.
    taken = db.execute(
        update(Flight)
        .where(Flight.id == flight_id, Flight.available_seats > 0)
        .values(available_seats=Flight.available_seats - 1)
    )
    if taken.rowcount == 0:
        if db.get(Flight, flight_id) is None:
            raise NotFoundError("Flight not found")
        raise FlightFullError("Flight is fully booked")

    booking = Booking(flight_id=flight_id, passenger_name=passenger_name)
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking
