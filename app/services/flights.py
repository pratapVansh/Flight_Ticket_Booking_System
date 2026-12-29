from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Flight


def create_flight(db: Session, code: str, total_seats: int) -> Flight:
    flight = Flight(code=code, total_seats=total_seats, available_seats=total_seats)
    db.add(flight)
    db.commit()
    db.refresh(flight)
    return flight


def list_flights(db: Session, code: str | None = None) -> list[Flight]:
    query = select(Flight).order_by(Flight.id)
    if code:
        query = query.where(Flight.code.icontains(code, autoescape=True))
    return list(db.scalars(query))
