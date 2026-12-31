from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import BookingRead, ErrorResponse, RowId
from app.services import bookings as service

router = APIRouter(prefix="/bookings", tags=["bookings"])


@router.get(
    "/{id}",
    response_model=BookingRead,
    operation_id="get_booking",
    responses={404: {"model": ErrorResponse}},
)
def get_booking(id: RowId, db: Annotated[Session, Depends(get_db)]):
    return service.get_booking(db, id)


@router.delete(
    "/{id}",
    status_code=204,
    operation_id="cancel_booking",
    responses={404: {"model": ErrorResponse}},
)
def cancel_booking(id: RowId, db: Annotated[Session, Depends(get_db)]) -> None:
    service.cancel_booking(db, id)
