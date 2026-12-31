import pytest


def add(client, code, total_seats=5):
    return client.post("/flights/", json={"code": code, "total_seats": total_seats})


def codes(client, search):
    response = client.get("/flights/", params={"code": search})
    assert response.status_code == 200
    return [flight["code"] for flight in response.json()]


def test_add_and_list(client):
    assert client.get("/flights/").json() == []
    response = add(client, "  AI101  ", 100)
    assert response.status_code == 201
    flight = {
        "id": 1, "code": "AI101", "total_seats": 100, "available_seats": 100,
        "details": None, "seat_columns": [["A", "B"], ["C", "D"]], "taken_seats": [],
    }
    assert response.json() == flight
    assert client.get("/flights/").json() == [flight]


def test_search(client):
    for code in ("AI101", "6E202", "AI_9"):
        assert add(client, code).status_code == 201
    assert codes(client, "ai") == ["AI101", "AI_9"]
    assert codes(client, " 20 ") == ["6E202"]
    assert codes(client, "ZZ") == []
    assert codes(client, "") == ["AI101", "6E202", "AI_9"]
    # Wildcards are plain text.
    assert codes(client, "_") == ["AI_9"]
    assert codes(client, "%") == []


def test_search_too_long(client):
    assert client.get("/flights/", params={"code": "A" * 11}).status_code == 422


@pytest.mark.parametrize("seats", [1, 1000])
def test_limits_are_allowed(client, seats):
    assert add(client, "A" * 10, seats).status_code == 201


@pytest.mark.parametrize(
    "body",
    [
        {"code": "   ", "total_seats": 5},
        {"code": "A" * 11, "total_seats": 5},
        {"code": "AI101", "total_seats": 0},
        {"code": "AI101", "total_seats": 1001},
        {"code": "AI101", "total_seats": 1.5},
        {"code": "AI101", "total_seats": True},
        {"code": "AI101"},
        {"total_seats": 5},
        {"code": "AI101", "total_seats": 5, "available_seats": 3},
    ],
)
def test_bad_input_is_rejected(client, body):
    assert client.post("/flights/", json=body).status_code == 422
    assert client.get("/flights/").json() == []
