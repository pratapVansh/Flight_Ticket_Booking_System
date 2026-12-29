from sqlalchemy import Column, ForeignKey, Integer, Text
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


class Flight(Base):
    __tablename__ = "flights"

    id = Column(Integer, primary_key=True)
    code = Column(Text)
    total_seats = Column(Integer)
    available_seats = Column(Integer)


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True)
    flight_id = Column(Integer, ForeignKey("flights.id"))
    passenger_name = Column(Text)
