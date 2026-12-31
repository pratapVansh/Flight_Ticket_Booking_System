import { dayOf, formatDay, formatFare } from "../format.js";
import CodeTile from "./CodeTile.jsx";
import Trip from "./Trip.jsx";

const LONG_DAY = { weekday: "short", day: "numeric", month: "short", year: "numeric" };

// `booking` is a saved booking. Ones saved by an older version can lack some fields.
export default function BoardingPass({ booking, children }) {
  const { id, flightCode, passengerName, seatNumber, details } = booking;
  return (
    <article className="pass" aria-label={`Ticket ${id}, flight ${flightCode}`}>
      <div className="pass-main">
        <div className="flight-id">
          <CodeTile code={flightCode} />
          <div>
            <p className="code">{flightCode}</p>
            {details && <p>{formatDay(dayOf(details.departure_at), LONG_DAY)}</p>}
          </div>
        </div>
        {details && <Trip details={details} />}
        <dl>
          <div>
            <dt>Passenger</dt>
            <dd>{passengerName}</dd>
          </div>
          {details && (
            <div>
              <dt>Fare</dt>
              <dd>{formatFare(details.fare)}</dd>
            </div>
          )}
        </dl>
      </div>
      <div className="pass-stub">
        <dl>
          {seatNumber && (
            <div>
              <dt>Seat</dt>
              <dd className="pass-seat">{seatNumber}</dd>
            </div>
          )}
          <div>
            <dt>Booking ID</dt>
            <dd className="pass-id">{id}</dd>
          </div>
        </dl>
        {children}
      </div>
    </article>
  );
}
