import pytest

DETAILS = {
    "origin": "Delhi",
    "destination": "Mumbai",
    "departure_at": "2027-02-01T21:45:00",
    "arrival_at": "2027-02-02T00:05:00",
    "fare": 3899,
}


def add(client, details):
    body = {"code": "AI101", "total_seats": 5, "details": details}
    return client.post("/flights/", json=body)


def test_details_are_saved_and_listed(client):
    response = add(client, DETAILS)
    assert response.status_code == 201
    expected = {**DETAILS, "origin_code": "DEL", "destination_code": "BOM"}
    assert response.json()["details"] == expected
    assert client.get("/flights/").json()[0]["details"] == expected


def test_unknown_city_has_no_code(client):
    details = add(client, {**DETAILS, "origin": "Atlantis"}).json()["details"]
    assert (details["origin"], details["origin_code"]) == ("Atlantis", None)


@pytest.mark.parametrize(
    "change",
    [
        {"origin": " "},
        {"origin": "mumbai"},
        {"arrival_at": DETAILS["departure_at"]},
        {"departure_at": "2027-02-01T21:45:00+05:30"},
        {"departure_at": "soon"},
        {"fare": 0},
        {"fare": 99.5},
        {"gate": "4"},
    ],
)
def test_bad_details_are_rejected(client, change):
    response = add(client, {**DETAILS, **change})
    assert response.status_code == 422
    assert client.get("/flights/").json() == []
