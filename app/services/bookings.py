from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from app.errors import (
    FlightFullError,
    InvalidSeatError,
    NotFoundError,
    RequestConflictError,
    SeatTakenError,
)
from app.models import Booking, BookingRequest, BookingSeat, Flight
from app.seats import seat_numbers


def choose_seat(flight: Flight, wanted: str | None) -> str:
    taken = set(flight.taken_seats)
    if wanted is None:
        return next(seat for seat in seat_numbers(flight.total_seats) if seat not in taken)
    if wanted not in seat_numbers(flight.total_seats):
        raise InvalidSeatError(f"Seat {wanted} does not exist on this flight")
    if wanted in taken:
        raise SeatTakenError(f"Seat {wanted} is already taken")
    return wanted


def find_repeat(
    db: Session,
    request_id: str | None,
    flight_id: int,
    passenger_name: str,
    seat_number: str | None,
) -> Booking | None:
    """Return the booking this request_id already made, or None for a new request."""
    if request_id is None:
        return None
    booking_id = db.scalar(
        select(BookingRequest.booking_id).where(BookingRequest.request_id == request_id)
    )
    if booking_id is None:
        return None
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise RequestConflictError("This booking was already canceled")
    if (
        booking.flight_id != flight_id
        or booking.passenger_name != passenger_name
        # Without a seat_number, any seat was fine.
        or seat_number not in (None, booking.seat_number)
    ):
        raise RequestConflictError("This request_id was used for a different booking")
    return booking


def book_seat(
    db: Session,
    flight_id: int,
    passenger_name: str,
    seat_number: str | None = None,
    request_id: str | None = None,
) -> Booking:
    request = (request_id, flight_id, passenger_name, seat_number)
    if repeat := find_repeat(db, *request):
        return repeat

    # One statement checks for a seat and takes it, so two requests can't share one.
    taken = db.execute(
        update(Flight)
        .where(Flight.id == flight_id, Flight.available_seats > 0)
        .values(available_seats=Flight.available_seats - 1)
    )
    # The UPDATE holds the write lock until the commit, even if it changed no row. So
    # nothing below can change in between. An error rolls the UPDATE back.

    # A copy of this request may have booked while this one waited for the lock.
    if repeat := find_repeat(db, *request):
        db.rollback()  # Gives the second seat back.
        return repeat

    flight = db.get(Flight, flight_id)
    if taken.rowcount == 0:
        if flight is None:
            raise NotFoundError("Flight not found")
        raise FlightFullError("Flight is fully booked")

    seat = choose_seat(flight, seat_number)
    new_request = BookingRequest(request_id=request_id)
    db.add(new_request)
    db.flush()  # Sets booking_id.
    booking = Booking(
        id=new_request.booking_id,
        flight_id=flight_id,
        passenger_name=passenger_name,
        seat=BookingSeat(flight_id=flight_id, seat_number=seat),
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


def get_booking(db: Session, booking_id: int) -> Booking:
    booking = db.get(Booking, booking_id)
    if booking is None:
        raise NotFoundError("Booking not found")
    return booking


def cancel_booking(db: Session, booking_id: int) -> None:
    # Delete first. Only the request that really removed the row gives a seat back.
    # The database deletes its booking_seats row too, which frees the exact seat.
    # Its booking_requests row stays, so the ID is never used again.
    flight_id = db.scalar(
        delete(Booking).where(Booking.id == booking_id).returning(Booking.flight_id)
    )
    if flight_id is None:
        raise NotFoundError("Booking not found")
    db.execute(
        update(Flight)
        .where(Flight.id == flight_id)
        .values(available_seats=Flight.available_seats + 1)
    )
    db.commit()
