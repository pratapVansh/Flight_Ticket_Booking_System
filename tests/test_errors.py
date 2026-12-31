import sqlite3

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import event

from app.models import Base
from app.services import flights as flight_service
from main import app

FRONTEND = {"Origin": "http://localhost:3000"}


def assert_error(response, status_code, detail):
    assert response.status_code == status_code
    assert response.json() == {"detail": detail}


def add_flight(client, **body):
    return client.post("/flights/", json=body, headers=FRONTEND)


def test_404_and_409(client):
    name = {"passenger_name": "Asha"}
    assert_error(client.post("/flights/1/book", json=name), 404, "Flight not found")
    assert_error(client.delete("/bookings/1"), 404, "Booking not found")
    add_flight(client, code="AI101", total_seats=1)
    assert client.post("/flights/1/book", json=name).status_code == 201
    response = client.post("/flights/1/book", json=name)
    assert_error(response, 409, "Flight is fully booked")


def test_422_names_every_bad_field(client):
    response = add_flight(client, code=" ", total_seats=0)
    assert_error(
        response,
        422,
        "code: String should have at least 1 character; "
        "total_seats: Input should be greater than or equal to 1",
    )
    assert client.delete("/bookings/abc").json()["detail"].startswith("id: ")


def test_422_for_broken_json(client):
    response = client.post(
        "/flights/", content="{oops", headers={"Content-Type": "application/json"}
    )
    assert_error(response, 422, "body: JSON decode error")


def test_503_when_database_is_locked(client, engine, tmp_path):
    @event.listens_for(engine, "checkout")
    def do_not_wait(connection, *_):
        connection.execute("PRAGMA busy_timeout = 0")

    other = sqlite3.connect(tmp_path / "test.db")
    other.execute("BEGIN IMMEDIATE")
    try:
        response = add_flight(client, code="AI101", total_seats=5)
    finally:
        other.close()
    assert_error(response, 503, "Database is busy. Try again")
    assert response.headers["access-control-allow-origin"] == FRONTEND["Origin"]
    assert add_flight(client, code="AI101", total_seats=5).status_code == 201


def test_500_hides_the_database_error_but_logs_it(client, engine, caplog):
    Base.metadata.drop_all(engine)
    response = client.get("/flights/", headers=FRONTEND)
    assert_error(response, 500, "Database error")
    assert response.headers["access-control-allow-origin"] == FRONTEND["Origin"]
    assert "no such table" in caplog.text


def test_500_hides_an_unexpected_error(client, monkeypatch):
    def fail(*_):
        raise RuntimeError("secret")

    monkeypatch.setattr(flight_service, "list_flights", fail)
    response = TestClient(app, raise_server_exceptions=False).get("/flights/")
    assert_error(response, 500, "Internal server error")


def test_cors_allows_only_the_frontend(client):
    def preflight(origin):
        headers = {
            "Origin": origin,
            "Access-Control-Request-Method": "DELETE",
            "Access-Control-Request-Headers": "content-type",
        }
        return client.options("/bookings/1", headers=headers).status_code

    assert preflight("http://localhost:3000") == 200
    assert preflight("http://evil.example") == 400


@pytest.mark.parametrize(
    "method, path, codes",
    [
        ("post", "/flights/", {"201", "422", "500", "503"}),
        ("get", "/flights/", {"200", "422", "500", "503"}),
        ("post", "/flights/{id}/book", {"201", "404", "409", "422", "500", "503"}),
        ("get", "/bookings/{id}", {"200", "404", "422", "500", "503"}),
        ("delete", "/bookings/{id}", {"204", "404", "422", "500", "503"}),
    ],
)
def test_openapi_lists_every_error(method, path, codes):
    responses = app.openapi()["paths"][path][method]["responses"]
    assert set(responses) == codes
    for code in codes - {"200", "201", "204"}:
        schema = responses[code]["content"]["application/json"]["schema"]
        assert schema == {"$ref": "#/components/schemas/ErrorResponse"}
