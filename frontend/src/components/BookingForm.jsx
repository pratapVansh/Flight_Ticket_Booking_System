import { useRef, useState } from "react";
import { bookSeat, errorMessage } from "../api.js";

export default function BookingForm({ flight, onBooked, onRefresh, onClose }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(null);
  const input = useRef(null);
  const inputId = `passenger-${flight.id}`;
  const messageId = `${inputId}-message`;

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    input.current.focus(); // The button turns off, so keep focus in the form.
    setBooking(null);
    if (!name.trim()) {
      setError("Enter the passenger’s name");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const booked = await bookSeat(flight.id, name);
      onBooked({
        id: booked.id,
        flightCode: flight.code,
        passengerName: booked.passenger_name,
      });
      setBooking(booked);
      setName("");
    } catch (problem) {
      setError(errorMessage(problem));
    }
    setBusy(false);
    // A second click on the turned-off button drops the focus. Bring it back.
    if (document.activeElement === document.body) input.current?.focus();
    onRefresh(); // After a failure too: "fully booked" means our count was old.
  }

  return (
    <form
      className="booking"
      noValidate
      onSubmit={submit}
      onKeyDown={(event) => event.key === "Escape" && onClose()}
    >
      <label htmlFor={inputId}>Passenger name</label>
      <div className="booking-fields">
        <input
          id={inputId}
          ref={input}
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          autoComplete="name"
          autoFocus
          aria-invalid={error ? true : undefined}
          aria-describedby={messageId}
        />
        <button type="submit" className="button" disabled={busy}>
          {busy ? "Booking" : "Book seat"}
        </button>
      </div>
      <p id={messageId} className="booking-message" role="status">
        {error && <span className="error">{error}</span>}
        {booking && (
          <>
            Seat booked for {booking.passenger_name}. Booking ID:{" "}
            <strong>{booking.id}</strong>
          </>
        )}
      </p>
    </form>
  );
}
