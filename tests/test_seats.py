import time
from concurrent.futures import ThreadPoolExecutor

import pytest
from sqlalchemy import event, text

from app.seats import seat_columns, seat_numbers


@pytest.fixture
def flight_id(client):
    response = client.post("/flights/", json={"code": "AI101", "total_seats": 50})
    return response.json()["id"]


def book(client, flight_id, seat=None):
    body = {"passenger_name": "Asha"}
    if seat is not None:
        body["seat_number"] = seat
    return client.post(f"/flights/{flight_id}/book", json=body)


def state(client):
    flight = client.get("/flights/").json()[0]
    return flight["available_seats"], sorted(flight["taken_seats"])


@pytest.mark.parametrize(
    "total, widths",
    [
        (1, [1, 1]), (20, [1, 1]), (21, [2, 2]), (120, [2, 2]),
        (121, [3, 3]), (250, [3, 3]), (251, [3, 4, 3]), (1000, [3, 4, 3]),
    ],
)
def test_layout(total, widths):
    assert [len(block) for block in seat_columns(total)] == widths
    assert len(set(seat_numbers(total))) == total


def test_book_a_chosen_seat(client, flight_id):
    response = book(client, flight_id, " 12a ")
    assert response.status_code == 201
    assert response.json()["seat_number"] == "12A"
    assert state(client) == (49, ["12A"])


def test_taken_seat_uses_up_no_seat(client, flight_id):
    book(client, flight_id, "12A")
    response = book(client, flight_id, "12A")
    assert response.status_code == 409
    assert response.json() == {"detail": "Seat 12A is already taken"}
    assert state(client) == (49, ["12A"])


def test_same_seat_number_on_another_flight(client, flight_id):
    other = client.post("/flights/", json={"code": "OTHER", "total_seats": 50}).json()
    assert book(client, flight_id, "12A").status_code == 201
    assert book(client, other["id"], "12A").status_code == 201


# 50 seats in rows of 4: the last row is 13A and 13B.
@pytest.mark.parametrize("seat", ["13C", "14A", "1E", "0A", "01A", "A1", "12", "", "123456"])
def test_invalid_seat_uses_up_no_seat(client, flight_id, seat):
    assert book(client, flight_id, seat).status_code == 422
    assert state(client) == (50, [])


def test_invalid_seat_message(client, flight_id):
    response = book(client, flight_id, "99A")
    assert response.json() == {"detail": "Seat 99A does not exist on this flight"}


def test_automatic_seat_is_the_first_free_one(client, flight_id):
    book(client, flight_id, "1B")
    seats = [book(client, flight_id).json()["seat_number"] for _ in range(3)]
    assert seats == ["1A", "1C", "1D"]


def test_cancel_frees_the_exact_seat(client, engine, flight_id):
    booking_id = book(client, flight_id, "12A").json()["id"]
    assert client.delete(f"/bookings/{booking_id}").status_code == 204
    with engine.connect() as db:
        assert db.scalar(text("SELECT COUNT(*) FROM booking_seats")) == 0
    assert state(client) == (50, [])
    assert book(client, flight_id, "12A").status_code == 201
    assert state(client) == (49, ["12A"])


def test_two_requests_at_once_for_the_same_seat(client, engine, flight_id):
    # A pause before each UPDATE makes the requests overlap.
    @event.listens_for(engine, "before_cursor_execute")
    def pause(conn, cursor, statement, *_):
        if statement.startswith("UPDATE"):
            time.sleep(0.1)

    with ThreadPoolExecutor(2) as pool:
        responses = list(pool.map(lambda _: book(client, flight_id, "12A"), range(2)))
    assert sorted(r.status_code for r in responses) == [201, 409]
    assert state(client) == (49, ["12A"])
