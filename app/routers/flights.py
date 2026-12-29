from typing import Annotated

from fastapi import APIRouter, Depends, Query
from pydantic import StringConstraints
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import FlightCreate, FlightRead
from app.services import flights as service

router = APIRouter(prefix="/flights", tags=["flights"])


@router.post(
    "/", response_model=FlightRead, status_code=201, operation_id="create_flight"
)
def create_flight(flight: FlightCreate, db: Annotated[Session, Depends(get_db)]):
    return service.create_flight(db, flight.code, flight.total_seats)


@router.get("/", response_model=list[FlightRead], operation_id="list_flights")
def list_flights(
    db: Annotated[Session, Depends(get_db)],
    code: Annotated[
        str | None,
        StringConstraints(strip_whitespace=True, max_length=10),
        Query(description="Part of a flight code. Upper and lower case match."),
    ] = None,
):
    return service.list_flights(db, code)
