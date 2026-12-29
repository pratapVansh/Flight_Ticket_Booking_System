"""Lists flights, books a seat, then cancels it. Start the API first."""

from flight_sdk import ApiClient, BookingCreate
from flight_sdk.api.bookings_api import BookingsApi
from flight_sdk.api.flights_api import FlightsApi

with ApiClient() as client:
    flights_api = FlightsApi(client)
    bookings_api = BookingsApi(client)

    flights = flights_api.list_flights()
    for flight in flights:
        print(f"{flight.code}: {flight.available_seats} of {flight.total_seats} seats left")

    flight = next(flight for flight in flights if flight.available_seats > 0)
    booking = flights_api.book_flight(flight.id, BookingCreate(passenger_name="SDK Demo"))
    print(f"Booked a seat on {flight.code}. Booking ID: {booking.id}")

    bookings_api.cancel_booking(booking.id)
    print(f"Canceled booking {booking.id}")
