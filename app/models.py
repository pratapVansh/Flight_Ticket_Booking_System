from sqlalchemy import Column, DateTime, ForeignKey, Integer, Text, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, relationship

from app.airports import AIRPORT_CODES
from app.seats import seat_columns


class Base(DeclarativeBase):
    pass


class Flight(Base):
    __tablename__ = "flights"

    id = Column(Integer, primary_key=True)
    code = Column(Text)
    total_seats = Column(Integer)
    available_seats = Column(Integer)

    details = relationship("FlightDetails", uselist=False, lazy="selectin")
    booked_seats = relationship("BookingSeat", lazy="selectin")

    @property
    def seat_columns(self) -> list[list[str]]:
        return seat_columns(self.total_seats)

    @property
    def taken_seats(self) -> list[str]:
        return [seat.seat_number for seat in self.booked_seats]


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True)
    flight_id = Column(Integer, ForeignKey("flights.id"))
    passenger_name = Column(Text)

    seat = relationship("BookingSeat", uselist=False)

    @property
    def seat_number(self) -> str | None:
        # A booking made before seats were added has none.
        return self.seat.seat_number if self.seat else None


class FlightDetails(Base):
    __tablename__ = "flight_details"

    flight_id = Column(Integer, ForeignKey("flights.id"), primary_key=True)
    origin = Column(Text, nullable=False)
    destination = Column(Text, nullable=False)
    # Local times, as printed on a ticket.
    departure_at = Column(DateTime, nullable=False)
    arrival_at = Column(DateTime, nullable=False)
    fare = Column(Integer, nullable=False)

    @property
    def origin_code(self) -> str | None:
        return AIRPORT_CODES.get(self.origin)

    @property
    def destination_code(self) -> str | None:
        return AIRPORT_CODES.get(self.destination)


class BookingSeat(Base):
    __tablename__ = "booking_seats"
    __table_args__ = (UniqueConstraint("flight_id", "seat_number"),)

    booking_id = Column(
        Integer, ForeignKey("bookings.id", ondelete="CASCADE"), primary_key=True
    )
    flight_id = Column(Integer, ForeignKey("flights.id"), nullable=False)
    seat_number = Column(Text, nullable=False)


class BookingRequest(Base):
    """Gives out booking IDs. A row stays after a cancel, so no ID is used twice."""

    __tablename__ = "booking_requests"
    __table_args__ = {"sqlite_autoincrement": True}

    booking_id = Column(Integer, primary_key=True)
    request_id = Column(Text, unique=True)
