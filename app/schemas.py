from typing import Annotated

from fastapi import Path
from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    NaiveDatetime,
    StringConstraints,
    model_validator,
)

# The upper limit is SQLite's largest integer. A bigger ID would crash the query.
RowId = Annotated[int, Path(ge=1, le=2**63 - 1)]


City = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)
]


class FlightDetailsCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    origin: City
    destination: City
    # Local times without a time zone, as printed on a ticket.
    departure_at: NaiveDatetime
    arrival_at: NaiveDatetime
    fare: Annotated[int, Field(strict=True, ge=1, le=1_000_000, description="Rupees")]

    @model_validator(mode="after")
    def check_route_and_times(self):
        if self.origin.casefold() == self.destination.casefold():
            raise ValueError("origin and destination must be different")
        if self.arrival_at <= self.departure_at:
            raise ValueError("arrival_at must be after departure_at")
        return self


class FlightDetailsRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    origin: str
    origin_code: str | None
    destination: str
    destination_code: str | None
    departure_at: NaiveDatetime
    arrival_at: NaiveDatetime
    fare: int


class FlightCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=10)
    ]
    # Strict, so true and "5" are not accepted as numbers.
    total_seats: Annotated[int, Field(strict=True, ge=1, le=1000)]
    details: FlightDetailsCreate | None = None


class FlightRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    total_seats: int
    available_seats: int
    details: FlightDetailsRead | None
    seat_columns: list[list[str]]
    taken_seats: list[str]


class BookingCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    passenger_name: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
    ]
    # Without one, the first free seat is assigned.
    seat_number: (
        Annotated[
            str,
            StringConstraints(
                strip_whitespace=True, to_upper=True, min_length=1, max_length=5
            ),
        ]
        | None
    ) = None
    # The same request_id never books twice, so a client can safely send it again.
    request_id: (
        Annotated[
            str, StringConstraints(strip_whitespace=True, min_length=1, max_length=64)
        ]
        | None
    ) = None


class BookingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    flight_id: int
    passenger_name: str
    # None only for a booking made before seats were added.
    seat_number: str | None


class ErrorResponse(BaseModel):
    detail: str
