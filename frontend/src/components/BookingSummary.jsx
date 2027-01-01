import { dayOf, formatDay, formatFare } from "../format.js";
import { parseSeat, seatKind } from "../seats.js";
import CodeTile from "./CodeTile.jsx";
import Trip from "./Trip.jsx";

// Beside the steps on wide screens, and a bar at the bottom on phones. Its button
// submits the form of the current step.
export default function BookingSummary({
  flight,
  seat,
  message,
  waiting,
  action,
  busy,
  disabled,
  full,
}) {
  const { code, details } = flight;
  return (
    <aside className="card summary" aria-label="Your booking">
      <div className="summary-flight">
        <div className="flight-id">
          <CodeTile code={code} />
          <div>
            <p className="code">{code}</p>
            <p>
              {details
                ? formatDay(dayOf(details.departure_at))
                : "Route and times to be announced"}
            </p>
          </div>
        </div>
        {details && <Trip details={details} />}
      </div>
      <div role="alert">
        {message && (
          <p className={waiting ? "summary-message waiting" : "summary-message"}>{message}</p>
        )}
      </div>
      <div className="summary-seat" role="status">
        {seat ? (
          // A new key plays the animation for each new seat.
          <p key={seat} className="seat-card">
            <strong>{seat}</strong>
            <span>, </span>
            {seatKind(parseSeat(seat).letter, flight.seat_columns)} seat
          </p>
        ) : (
          <p className="no-seat">No seat selected</p>
        )}
      </div>
      {details && (
        <p className="summary-fare">
          <span>Fare</span>
          <strong className="fare">{formatFare(details.fare)}</strong>
        </p>
      )}
      <button
        type="submit"
        form="step-form"
        className="button"
        disabled={disabled}
        aria-busy={busy}
        // The second click of a double-click would already answer the next step.
        onClick={(event) => event.detail > 1 && event.preventDefault()}
      >
        {action}
      </button>
      {full && (
        <a className="link-button" href="#flights">
          See other flights
        </a>
      )}
    </aside>
  );
}
