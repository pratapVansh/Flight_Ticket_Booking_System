import { useRef, useState } from "react";
import { errorMessage } from "../api.js";
import ConfirmCancel from "./ConfirmCancel.jsx";

export default function CancelById({ onCancel }) {
  const [id, setId] = useState("");
  const [askId, setAskId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const input = useRef(null);

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    const bookingId = /^\d+$/.test(id.trim()) ? Number(id) : 0;
    if (bookingId === 0) {
      setMessage({ text: "Enter a booking ID, a whole number from 1", failed: true });
      input.current.focus();
      return;
    }
    setMessage(null);
    setAskId(bookingId);
  }

  function closeQuestion() {
    setAskId(null);
    input.current?.focus();
  }

  async function cancel() {
    setBusy(true);
    try {
      const problem = await onCancel(askId);
      setMessage(
        problem
          ? { text: `Nothing was canceled. Ticket ${askId} was removed: ${problem}.`, failed: true }
          : { text: `Booking ${askId} canceled` },
      );
      setId("");
    } catch (error) {
      setMessage({ text: errorMessage(error), failed: true });
    }
    setBusy(false);
    closeQuestion();
  }

  return (
    <section className="cancel-by-id">
      <form noValidate onSubmit={submit}>
        <label htmlFor="booking-id">Cancel by booking ID</label>
        <div className="cancel-fields">
          <input
            id="booking-id"
            className="text-input"
            ref={input}
            type="text"
            inputMode="numeric"
            value={id}
            onChange={(event) => {
              setId(event.target.value);
              setAskId(null); // The question was about the old number.
            }}
            readOnly={busy}
            maxLength={15} // Longer numbers lose digits in JavaScript.
            autoComplete="off"
            aria-invalid={message?.failed ? true : undefined}
            aria-describedby="booking-id-message"
          />
          {askId === null && (
            <button type="submit" className="button button-quiet">
              Cancel booking
            </button>
          )}
        </div>
      </form>
      {askId !== null && (
        <ConfirmCancel
          bookingId={askId}
          busy={busy}
          onConfirm={cancel}
          onKeep={closeQuestion}
        />
      )}
      <p
        id="booking-id-message"
        className={message?.failed ? "message error" : "message"}
        role="status"
      >
        {message?.text}
      </p>
    </section>
  );
}
