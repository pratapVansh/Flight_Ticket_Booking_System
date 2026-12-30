import { useRef, useState } from "react";
import { errorMessage } from "../api.js";

export default function CancelById({ onCancel }) {
  const [id, setId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const input = useRef(null);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    input.current.focus(); // The button turns off, so keep focus in the form.
    const bookingId = /^\d+$/.test(id.trim()) ? Number(id) : 0;
    if (bookingId === 0) {
      setMessage({ text: "Enter a booking ID, a whole number from 1", failed: true });
      return;
    }
    setMessage(null);
    setBusy(true);
    try {
      await onCancel(bookingId);
      setMessage({ text: `Booking ${bookingId} canceled` });
      setId("");
    } catch (error) {
      setMessage({ text: errorMessage(error), failed: true });
    }
    setBusy(false);
    // A second click on the turned-off button drops the focus. Bring it back.
    if (document.activeElement === document.body) input.current?.focus();
  }

  return (
    <form className="booking cancel-by-id" noValidate onSubmit={submit}>
      <label htmlFor="booking-id">Cancel by booking ID</label>
      <div className="booking-fields">
        <input
          id="booking-id"
          ref={input}
          type="text"
          inputMode="numeric"
          value={id}
          onChange={(event) => setId(event.target.value)}
          maxLength={15} // Longer numbers lose digits in JavaScript.
          autoComplete="off"
          aria-invalid={message?.failed ? true : undefined}
          aria-describedby="booking-id-message"
        />
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Canceling" : "Cancel booking"}
        </button>
      </div>
      <p id="booking-id-message" className="booking-message" role="status">
        {message && (
          <span className={message.failed ? "error" : undefined}>{message.text}</span>
        )}
      </p>
    </form>
  );
}
