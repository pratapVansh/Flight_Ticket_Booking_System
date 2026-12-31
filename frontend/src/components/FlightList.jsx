import { useState } from "react";
import { flightStatus, statusLabel } from "../flightStatus.js";
import SeatBar from "./SeatBar.jsx";

function FlightRow({ flight, onBook }) {
  const left = flight.available_seats;
  const status = flightStatus(flight);
  const [seen, setSeen] = useState({ left, changes: 0 });
  if (seen.left !== left) setSeen({ left, changes: seen.changes + 1 });

  return (
    <li className="flight">
      {/* A new key restarts the highlight each time the count changes. */}
      {seen.changes > 0 && <span key={seen.changes} className="flight-changed" />}
      <h3 className={flight.code.length > 6 ? "code code-long" : "code"}>
        {flight.code}
      </h3>
      <p className={`status status-${status}`}>{statusLabel(flight)}</p>
      <SeatBar sold={flight.total_seats - left} total={flight.total_seats} />
      <p className="seats-left">
        <strong>{left}</strong> {left === 1 ? "seat left" : "seats left"}
      </p>
      {/* Stays on for a full flight, so the API can answer. */}
      <button
        id={`book-${flight.id}`}
        type="button"
        className={status === "full" ? "button button-quiet" : "button"}
        aria-label={`Book ${flight.code}`}
        onClick={() => onBook(flight)}
      >
        Book
      </button>
    </li>
  );
}

export default function FlightList({ flights, onBook }) {
  return (
    <ul className="panel flights">
      {flights.map((flight) => (
        <FlightRow key={flight.id} flight={flight} onBook={onBook} />
      ))}
    </ul>
  );
}

// The same grid as a real row, so nothing moves when the flights arrive.
export function LoadingRows() {
  return (
    <div className="panel flights loading" aria-hidden="true">
      {[1, 2, 3, 4].map((row) => (
        <div key={row} className="flight">
          <span className="code" />
          <span className="status" />
          <span className="seat-bar" />
          <span className="seats-left" />
          <span className="button" />
        </div>
      ))}
    </div>
  );
}
