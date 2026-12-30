import { useState } from "react";
import BookingForm from "./BookingForm.jsx";
import Cabin from "./Cabin.jsx";
import SeatBar from "./SeatBar.jsx";

export default function FlightList({ flights, onBooked, onRefresh }) {
  const [openId, setOpenId] = useState(null);

  function close(flightId) {
    setOpenId(null);
    document.getElementById(`book-${flightId}`).focus();
  }

  return (
    <ul className="flights">
      {flights.map((flight) => {
        const sold = flight.total_seats - flight.available_seats;
        const open = flight.id === openId;
        return (
          <li key={flight.id} className="flight">
            <h2 className={flight.code.length > 6 ? "code code-long" : "code"}>
              {flight.code}
            </h2>
            <p className="count">
              {flight.available_seats > 0 ? (
                <>
                  <strong>{flight.available_seats}</strong>{" "}
                  {flight.available_seats === 1 ? "seat left" : "seats left"}
                  <span className="sold">of {flight.total_seats}</span>
                </>
              ) : (
                <>
                  <strong>Full</strong>{" "}
                  <span className="sold">No seats left</span>
                </>
              )}
            </p>
            <Cabin total={flight.total_seats} sold={sold} />
            <SeatBar sold={sold} left={flight.available_seats} />
            {/* Stays on for a full flight, so the API can answer. */}
            <button
              id={`book-${flight.id}`}
              type="button"
              className={open ? "button button-quiet" : "button"}
              aria-label={`${open ? "Close booking for" : "Book"} ${flight.code}`}
              onClick={() => setOpenId(open ? null : flight.id)}
            >
              {open ? "Close" : "Book"}
            </button>
            {open && (
              <BookingForm
                flight={flight}
                onBooked={onBooked}
                onRefresh={onRefresh}
                onClose={() => close(flight.id)}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}
