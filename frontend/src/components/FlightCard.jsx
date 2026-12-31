import { useState } from "react";
import { dayOf, formatDay, formatFare } from "../format.js";
import CodeTile from "./CodeTile.jsx";
import SeatBar from "./SeatBar.jsx";
import Trip from "./Trip.jsx";

function SeatsLeft({ left, total }) {
  // 20% of the seats or fewer.
  const few = left * 5 <= total;
  let text = `${left} ${left === 1 ? "seat" : "seats"} left`;
  if (left === 0) text = "Full";
  else if (few) text = `Only ${text}`;
  return (
    <div className={few ? "seats-left few" : "seats-left"}>
      <p>{text}</p>
      <SeatBar left={left} total={total} />
    </div>
  );
}

export default function FlightCard({ flight, best }) {
  const { code, details, available_seats: left, total_seats: total } = flight;
  const [seen, setSeen] = useState({ left, changes: 0 });
  if (seen.left !== left) setSeen({ left, changes: seen.changes + 1 });

  return (
    <li className={details ? "card flight" : "card flight flight-simple"}>
      {/* A new key restarts the highlight each time the count changes. */}
      {seen.changes > 0 && <span key={seen.changes} className="flight-changed" />}
      <div className="flight-id">
        <CodeTile code={code} />
        <div>
          <h3 className="code">{code}</h3>
          <p>{details ? formatDay(dayOf(details.departure_at)) : "Route and times to be announced"}</p>
        </div>
      </div>
      {details && <Trip details={details} />}
      {details && (
        <div className="price">
          {(best?.cheapest || best?.fastest) && (
            <p className="tags">
              {best.cheapest && <span className="tag tag-deal">Cheapest</span>}
              {best.fastest && <span className="tag">Fastest</span>}
            </p>
          )}
          <p className="fare">{formatFare(details.fare)}</p>
        </div>
      )}
      <div className="action">
        <a
          id={`book-${flight.id}`}
          className={left === 0 ? "button button-quiet" : "button"}
          href={`#book/${flight.id}`}
          aria-label={`Select seats on ${code}`}
        >
          Select seats
        </a>
        <SeatsLeft left={left} total={total} />
      </div>
    </li>
  );
}

// The same shape as a real card, so little moves when the flights arrive.
export function LoadingCards() {
  return (
    <div className="flight-list loading" aria-hidden="true">
      {[1, 2, 3].map((card) => (
        <div key={card} className="card flight">
          <span className="block" />
          <span className="block" />
          <span className="block" />
          <span className="block" />
        </div>
      ))}
    </div>
  );
}
