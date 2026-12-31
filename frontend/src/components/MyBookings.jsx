import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { errorMessage } from "../api.js";
import BoardingPass from "./BoardingPass.jsx";
import ConfirmCancel from "./ConfirmCancel.jsx";

export default function MyBookings({ bookings, removed, onCancel }) {
  const [askId, setAskId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const heading = useRef(null);

  function ask(id) {
    setMessage(null);
    setAskId(id);
  }

  async function cancel(id) {
    setBusy(true);
    try {
      const problem = await onCancel(id);
      setMessage(
        problem
          ? { text: `Nothing was canceled. Ticket ${id} was removed: ${problem}.`, failed: true }
          : { text: `Booking ${id} canceled` },
      );
    } catch (error) {
      setMessage({ text: errorMessage(error), failed: true });
    }
    setBusy(false);
    setAskId(null);
    heading.current?.focus(); // The ticket and its button may be gone.
  }

  return (
    <section aria-labelledby="my-bookings">
      <h1 id="my-bookings" ref={heading} tabIndex={-1}>
        My bookings
      </h1>
      <p className={message?.failed ? "message error" : "message"} role="status">
        {message?.text}
      </p>
      <div role="alert">
        {removed.length > 0 && (
          <ul className="removed">
            {removed.map(({ id, flightCode, seatNumber, reason }) => (
              <li key={id}>
                Ticket {id} ({flightCode}
                {seatNumber && `, seat ${seatNumber}`}) was removed: {reason}.
              </li>
            ))}
          </ul>
        )}
      </div>
      {bookings.length === 0 ? (
        <div className="card notice">
          <h2>No bookings yet</h2>
          <p>Seats you book in this browser appear here.</p>
          <a className="button" href="#flights">
            Find a flight
          </a>
        </div>
      ) : (
        <ul className="passes">
          {bookings.toReversed().map((booking) => (
            <li key={booking.id}>
              <BoardingPass booking={booking}>
                {askId === booking.id ? (
                  <ConfirmCancel
                    bookingId={booking.id}
                    busy={busy}
                    onConfirm={() => cancel(booking.id)}
                    onKeep={() => {
                      flushSync(() => ask(null));
                      document.getElementById(`cancel-${booking.id}`).focus();
                    }}
                  />
                ) : (
                  <button
                    id={`cancel-${booking.id}`}
                    type="button"
                    className="button button-quiet"
                    aria-label={`Cancel booking ${booking.id} for ${booking.passengerName}`}
                    disabled={busy}
                    onClick={() => ask(booking.id)}
                  >
                    Cancel
                  </button>
                )}
              </BoardingPass>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
