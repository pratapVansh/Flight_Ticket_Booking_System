from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Flight, FlightDetails
from app.schemas import FlightDetailsCreate


def create_flight(
    db: Session,
    code: str,
    total_seats: int,
    details: FlightDetailsCreate | None = None,
) -> Flight:
    flight = Flight(code=code, total_seats=total_seats, available_seats=total_seats)
    if details:
        flight.details = FlightDetails(**details.model_dump())
    db.add(flight)
    db.commit()
    db.refresh(flight)
    return flight


def list_flights(db: Session, code: str | None = None) -> list[Flight]:
    query = select(Flight).order_by(Flight.id)
    if code:
        query = query.where(Flight.code.icontains(code, autoescape=True))
    return list(db.scalars(query))
