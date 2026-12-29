from typing import Annotated

from fastapi import Path
from pydantic import BaseModel, ConfigDict, Field, StringConstraints

# The upper limit is SQLite's largest integer. A bigger ID would crash the query.
RowId = Annotated[int, Path(ge=1, le=2**63 - 1)]


class FlightCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    code: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=10)
    ]
    # Strict, so true and "5" are not accepted as numbers.
    total_seats: Annotated[int, Field(strict=True, ge=1, le=1000)]


class FlightRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    total_seats: int
    available_seats: int


class BookingCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    passenger_name: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
    ]


class BookingRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    flight_id: int
    passenger_name: str


class ErrorResponse(BaseModel):
    detail: str
