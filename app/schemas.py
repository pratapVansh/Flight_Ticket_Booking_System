from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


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
