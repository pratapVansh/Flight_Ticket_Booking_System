import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { errorMessage } from "../api.js";
import BoardingPass from "./BoardingPass.jsx";
import ConfirmCancel from "./ConfirmCancel.jsx";

export default function MyBookings({ bookings, onCancel }) {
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
      await onCancel(id);
      setMessage({ text: `Booking ${id} canceled` });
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
      {bookings.length === 0 ? (
        <div className="panel notice">
          <h2>No bookings yet</h2>
          <p>Seats you book in this browser appear here.</p>
          <a className="button" href="#flights">
            Find a flight
          </a>
        </div>
      ) : (
        <ul className="passes">
          {bookings.toReversed().map(({ id, flightCode, passengerName }) => (
            <li key={id}>
              <BoardingPass
                flightCode={flightCode}
                passengerName={passengerName}
                bookingId={id}
              >
                {askId === id ? (
                  <ConfirmCancel
                    bookingId={id}
                    busy={busy}
                    onConfirm={() => cancel(id)}
                    onKeep={() => {
                      flushSync(() => ask(null));
                      document.getElementById(`cancel-${id}`).focus();
                    }}
                  />
                ) : (
                  <button
                    id={`cancel-${id}`}
                    type="button"
                    className="button button-quiet"
                    aria-label={`Cancel booking ${id} for ${passengerName}`}
                    disabled={busy}
                    onClick={() => ask(id)}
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
