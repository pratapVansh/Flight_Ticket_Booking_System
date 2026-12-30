import { useRef, useState } from "react";
import { errorMessage } from "../api.js";

export default function MyBookings({ bookings, onCancel }) {
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState(null);
  const heading = useRef(null);

  async function cancel(booking) {
    setMessage(null);
    setBusyId(booking.id);
    try {
      await onCancel(booking.id);
      setMessage({ text: `Booking ${booking.id} canceled` });
    } catch (error) {
      setMessage({ text: errorMessage(error), failed: true });
    }
    setBusyId(null);
    heading.current.focus(); // The row and its button may be gone.
  }

  return (
    <section aria-labelledby="my-bookings">
      <h2 id="my-bookings" ref={heading} tabIndex={-1}>
        My bookings
      </h2>
      <p className="booking-message" role="status">
        {message && (
          <span className={message.failed ? "error" : undefined}>{message.text}</span>
        )}
      </p>
      {bookings.length === 0 ? (
        <p className="sold">Seats you book in this browser appear here.</p>
      ) : (
        <ul className="saved">
          {bookings.map((booking) => (
            <li key={booking.id}>
              <span className="saved-code">{booking.flightCode}</span>
              <span className="saved-name">
                {booking.passengerName}
                <span className="sold">Booking ID: {booking.id}</span>
              </span>
              <button
                type="button"
                className="button button-quiet"
                aria-label={`Cancel booking ${booking.id} for ${booking.passengerName}`}
                disabled={busyId !== null}
                onClick={() => cancel(booking)}
              >
                {busyId === booking.id ? "Canceling" : "Cancel"}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
