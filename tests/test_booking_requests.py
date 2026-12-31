import time
from concurrent.futures import ThreadPoolExecutor

import pytest
from sqlalchemy import event, text


@pytest.fixture
def flight_id(client):
    response = client.post("/flights/", json={"code": "AI101", "total_seats": 3})
    return response.json()["id"]


def book(client, flight_id, **body):
    return client.post(
        f"/flights/{flight_id}/book", json={"passenger_name": "Asha", **body}
    )


def state(client, engine):
    with engine.connect() as db:
        bookings = db.scalar(text("SELECT COUNT(*) FROM bookings"))
        seats = db.scalar(text("SELECT COUNT(*) FROM booking_seats"))
    return client.get("/flights/").json()[0]["available_seats"], bookings, seats


def test_canceled_id_is_never_used_again(client, flight_id):
    first = book(client, flight_id).json()["id"]
    assert client.delete(f"/bookings/{first}").status_code == 204
    second = book(client, flight_id).json()["id"]
    assert second == first + 1
    assert client.delete(f"/bookings/{first}").status_code == 404
    assert client.get(f"/bookings/{second}").status_code == 200


def test_failed_booking_leaves_no_request(client, engine, flight_id):
    book(client, flight_id, seat_number="1A")
    assert book(client, flight_id, seat_number="1A", request_id="r1").status_code == 409
    assert book(client, flight_id, seat_number="9Z", request_id="r1").status_code == 422
    assert state(client, engine) == (2, 1, 1)
    # So the same request_id still works for a free seat.
    assert book(client, flight_id, seat_number="1B", request_id="r1").status_code == 201


@pytest.mark.parametrize("seat", [{}, {"seat_number": "2A"}])
def test_same_request_returns_the_same_booking(client, engine, flight_id, seat):
    first = book(client, flight_id, request_id="r1", **seat)
    again = book(client, flight_id, request_id="r1", **seat)
    assert (first.status_code, again.status_code) == (201, 201)
    assert again.json() == first.json()
    assert state(client, engine) == (2, 1, 1)


def test_same_request_works_when_the_flight_is_full(client, engine, flight_id):
    first = book(client, flight_id, request_id="r1", seat_number="1A").json()
    book(client, flight_id)
    book(client, flight_id)
    assert book(client, flight_id, request_id="r2").status_code == 409
    assert book(client, flight_id, request_id="r1", seat_number="1A").json() == first
    assert state(client, engine) == (0, 3, 3)


@pytest.mark.parametrize("change", [{"passenger_name": "Ravi"}, {"seat_number": "1B"}])
def test_same_request_with_other_details(client, engine, flight_id, change):
    book(client, flight_id, request_id="r1", seat_number="1A")
    body = {"request_id": "r1", "seat_number": "1A", **change}
    response = book(client, flight_id, **body)
    assert response.status_code == 409
    assert response.json() == {"detail": "This request_id was used for a different booking"}
    assert state(client, engine) == (2, 1, 1)


def test_same_request_on_another_flight(client, flight_id):
    other = client.post("/flights/", json={"code": "OTHER", "total_seats": 3}).json()["id"]
    book(client, flight_id, request_id="r1")
    assert book(client, other, request_id="r1").status_code == 409


def test_same_request_after_a_cancel(client, engine, flight_id):
    booking_id = book(client, flight_id, request_id="r1").json()["id"]
    client.delete(f"/bookings/{booking_id}")
    response = book(client, flight_id, request_id="r1")
    assert response.status_code == 409
    assert response.json() == {"detail": "This booking was already canceled"}
    assert state(client, engine) == (3, 0, 0)


@pytest.mark.parametrize("request_id", ["", "  ", "x" * 65, 5])
def test_bad_request_id(client, engine, flight_id, request_id):
    assert book(client, flight_id, request_id=request_id).status_code == 422
    assert state(client, engine) == (3, 0, 0)


# The last seat, a chosen seat, and an assigned seat fail in different ways.
@pytest.mark.parametrize(
    "total, seat", [(1, {}), (1, {"seat_number": "1A"}), (9, {"seat_number": "1A"}), (9, {})]
)
def test_copies_at_the_same_time_make_one_booking(client, engine, total, seat):
    body = {"code": "AI101", "total_seats": total}
    flight_id = client.post("/flights/", json=body).json()["id"]

    # A pause before each UPDATE, so every copy passes the first check.
    @event.listens_for(engine, "before_cursor_execute")
    def pause(conn, cursor, statement, *_):
        if statement.startswith("UPDATE"):
            time.sleep(0.1)

    with ThreadPoolExecutor(8) as pool:
        responses = list(
            pool.map(lambda _: book(client, flight_id, request_id="r1", **seat), range(8))
        )
    assert [r.status_code for r in responses] == [201] * 8
    assert len({r.text for r in responses}) == 1
    assert state(client, engine) == (total - 1, 1, 1)


def test_get_booking(client, flight_id):
    booking = book(client, flight_id, seat_number="1B").json()
    response = client.get(f"/bookings/{booking['id']}")
    assert response.status_code == 200
    assert response.json() == booking == {
        "id": 1, "flight_id": flight_id, "passenger_name": "Asha", "seat_number": "1B",
    }
    client.delete(f"/bookings/{booking['id']}")
    response = client.get(f"/bookings/{booking['id']}")
    assert response.status_code == 404
    assert response.json() == {"detail": "Booking not found"}
