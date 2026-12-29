import pytest


@pytest.fixture
def flight_id(client):
    response = client.post("/flights/", json={"code": "AI101", "total_seats": 2})
    return response.json()["id"]


def book(client, flight_id, name="Asha Rao"):
    return client.post(f"/flights/{flight_id}/book", json={"passenger_name": name})


def seats(client):
    return [flight["available_seats"] for flight in client.get("/flights/").json()]


def test_booking_takes_one_seat(client, flight_id):
    client.post("/flights/", json={"code": "OTHER", "total_seats": 9})
    response = book(client, flight_id, "  Asha Rao  ")
    assert response.status_code == 201
    assert response.json() == {
        "id": 1, "flight_id": flight_id, "passenger_name": "Asha Rao",
    }
    assert seats(client) == [1, 9]


def test_missing_flight(client):
    response = book(client, 999)
    assert response.status_code == 404
    assert response.json() == {"detail": "Flight not found"}


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"passenger_name": "   "},
        {"passenger_name": "A" * 101},
        {"passenger_name": "Asha", "seat": 1},
    ],
)
def test_bad_input_takes_no_seat(client, flight_id, body):
    assert client.post(f"/flights/{flight_id}/book", json=body).status_code == 422
    assert seats(client) == [2]


@pytest.mark.parametrize("bad_id", ["abc", 0, 2**63])
def test_bad_flight_id(client, bad_id):
    assert book(client, bad_id).status_code == 422
