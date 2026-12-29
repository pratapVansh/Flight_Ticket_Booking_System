import time
from concurrent.futures import ThreadPoolExecutor

from sqlalchemy import event, text


def add_flight(client, total_seats):
    body = {"code": "AI101", "total_seats": total_seats}
    return client.post("/flights/", json=body).json()["id"]


def book(client, flight_id):
    return client.post(f"/flights/{flight_id}/book", json={"passenger_name": "Asha"})


def seats_and_bookings(client, engine):
    with engine.connect() as db:
        bookings = db.scalar(text("SELECT COUNT(*) FROM bookings"))
    return client.get("/flights/").json()[0]["available_seats"], bookings


def test_101st_booking_is_rejected(client, engine):
    flight_id = add_flight(client, 100)
    for _ in range(100):
        assert book(client, flight_id).status_code == 201
    response = book(client, flight_id)
    assert response.status_code == 409
    assert response.json() == {"detail": "Flight is fully booked"}
    assert seats_and_bookings(client, engine) == (0, 100)


def test_20_requests_at_once_for_the_last_seat(client, engine):
    flight_id = add_flight(client, 1)

    # A pause before each UPDATE makes the requests overlap. Without it, this test
    # also passes for code that reads the seat count first and updates it later.
    @event.listens_for(engine, "before_cursor_execute")
    def pause(conn, cursor, statement, *_):
        if statement.startswith("UPDATE"):
            time.sleep(0.1)

    with ThreadPoolExecutor(20) as pool:
        responses = list(pool.map(lambda _: book(client, flight_id), range(20)))
    assert sorted(r.status_code for r in responses) == [201] + [409] * 19
    assert seats_and_bookings(client, engine) == (0, 1)
