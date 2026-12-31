import { useEffect, useRef, useState } from "react";
import { bookSeat, errorMessage } from "../api.js";
import BoardingPass from "./BoardingPass.jsx";
import Cabin from "./Cabin.jsx";

export default function BookingPanel({ flight, onBooked, onRefresh, onClose }) {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [booking, setBooking] = useState(null);
  const dialog = useRef(null);
  const input = useRef(null);
  const confirmed = useRef(null);
  const left = flight.available_seats;

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  // Runs when the panel opens, and each time it changes between form and ticket.
  useEffect(() => {
    (booking ? confirmed : input).current.focus();
  }, [booking]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    input.current.focus(); // The button turns off, so keep focus in the form.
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
      // A second click on the turned-off button drops the focus. Bring it back.
      input.current?.focus();
    }
    setBusy(false);
    onRefresh(); // After a failure too: "fully booked" means our count was old.
  }

  return (
    <dialog
      ref={dialog}
      className="booking-panel"
      aria-labelledby="panel-title"
      onClose={onClose}
      // Only the backdrop hits the dialog itself. Its content fills the rest.
      onMouseDown={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="panel-body">
        <header className="panel-top">
          <h2 id="panel-title" ref={confirmed} tabIndex={-1}>
            {booking ? "Seat booked" : "Book a seat"}
          </h2>
          <button
            type="button"
            className="close"
            aria-label="Close"
            onClick={() => dialog.current.close()}
          >
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        {booking ? (
          <>
            <BoardingPass
              flightCode={flight.code}
              passengerName={booking.passenger_name}
              bookingId={booking.id}
            />
            <div className="panel-actions">
              <a className="button" href="#bookings">
                View my bookings
              </a>
              <button
                type="button"
                className="button button-quiet"
                onClick={() => setBooking(null)}
              >
                Book another seat
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="panel-flight">
              <p className={flight.code.length > 6 ? "code code-long" : "code"}>
                {flight.code}
              </p>
              <p className="seats-left">
                <strong>{left}</strong> {left === 1 ? "seat left" : "seats left"}
              </p>
            </div>
            <div className="panel-cabin">
              <Cabin total={flight.total_seats} sold={flight.total_seats - left} />
            </div>
            <p className="hint">
              Amber shows how many seats are left, not which ones. You can’t choose a seat.
            </p>
            <form noValidate onSubmit={submit}>
              <label htmlFor="passenger">Passenger name</label>
              <input
                id="passenger"
                className="text-input"
                ref={input}
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={100}
                autoComplete="name"
                aria-invalid={error ? true : undefined}
                aria-describedby="passenger-message"
              />
              <p id="passenger-message" className="message error" role="status">
                {error}
              </p>
              <button type="submit" className="button" disabled={busy}>
                {busy ? "Booking" : "Confirm booking"}
              </button>
            </form>
          </>
        )}
      </div>
    </dialog>
  );
}
