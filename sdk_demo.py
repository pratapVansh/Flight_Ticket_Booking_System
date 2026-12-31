"""Lists flights, books a chosen seat, then cancels it. Start the API first."""

from uuid import uuid4

from app.config import API_PORT
from flight_sdk import ApiClient, BookingCreate, Configuration
from flight_sdk.api.bookings_api import BookingsApi
from flight_sdk.api.flights_api import FlightsApi

with ApiClient(Configuration(host=f"http://localhost:{API_PORT}")) as client:
    flights_api = FlightsApi(client)
    bookings_api = BookingsApi(client)

    flights = flights_api.list_flights()
    for flight in flights:
        print(f"{flight.code}: {flight.available_seats} of {flight.total_seats} seats left")
        if trip := flight.details:
            print(
                f"  {trip.origin} to {trip.destination}, "
                f"{trip.departure_at:%d %b %Y %H:%M}, Rs {trip.fare}"
            )

    flight = next(flight for flight in flights if flight.available_seats > 0)
    # Row 1 has every column, so take its first free seat. Without a seat_number,
    # the API assigns one.
    row_1 = [f"1{letter}" for block in flight.seat_columns for letter in block]
    seat = next((seat for seat in row_1 if seat not in flight.taken_seats), None)
    request = BookingCreate(
        passenger_name="SDK Demo", seat_number=seat, request_id=str(uuid4())
    )
    booking = flights_api.book_flight(flight.id, request)
    print(f"Booked seat {booking.seat_number} on {flight.code}. Booking ID: {booking.id}")

    # As after a lost answer: the same request_id returns the same booking.
    again = flights_api.book_flight(flight.id, request)
    print(f"Sent the same request again. Booking ID: {again.id}")

    found = bookings_api.get_booking(booking.id)
    print(f"Found booking {found.id}: {found.passenger_name}, seat {found.seat_number}")

    bookings_api.cancel_booking(booking.id)
    print(f"Canceled booking {booking.id}")
