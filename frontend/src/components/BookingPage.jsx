import { useCallback, useEffect, useRef, useState } from "react";
import { dayOf, formatDay, formatFare, timeOf } from "../format.js";
import { freeSeats, parseSeat, seatKind } from "../seats.js";
import BoardingPass from "./BoardingPass.jsx";
import BookingSummary from "./BookingSummary.jsx";
import SeatMap from "./SeatMap.jsx";

const STEPS = [
  { name: "Seat", title: "Choose your seat", action: "Continue" },
  { name: "Passenger", title: "Who is flying?", action: "Review booking" },
  { name: "Review", title: "Review your booking", action: "Confirm booking" },
];
const [SEAT, PASSENGER, REVIEW] = [0, 1, 2];

function Steps({ step, onStep, disabled }) {
  return (
    <ol className="steps" aria-label="Booking steps">
      {STEPS.map(({ name }, index) => (
        <li
          key={name}
          className={index < step ? "done" : undefined}
          aria-current={index === step ? "step" : undefined}
        >
          {index < step ? (
            <button
              type="button"
              aria-label={`Back to ${name}`}
              disabled={disabled}
              onClick={() => onStep(index)}
            >
              <span className="step-mark">
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m6 12.500 4 4 8-9" />
                </svg>
              </span>
              {name}
            </button>
          ) : (
            <span>
              <span className="step-mark">{index + 1}</span>
              {name}
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

function QuickPicks({ flight, seat, onPick }) {
  const free = freeSeats(flight);
  return (
    <div className="quick-picks">
      {["Window", "Aisle"].map((kind) => {
        const seats = free.filter((number) =>
          seatKind(parseSeat(number).letter, flight.seat_columns)
            .toLowerCase()
            .includes(kind.toLowerCase()),
        );
        return (
          <button
            key={kind}
            type="button"
            className="button button-quiet"
            disabled={seats.length === 0}
            // Each click goes to the next free one, from the nose.
            onClick={() => onPick(seats[(seats.indexOf(seat) + 1) % seats.length])}
          >
            Any {kind.toLowerCase()}
          </button>
        );
      })}
    </div>
  );
}

function Legend() {
  return (
    <ul className="legend" aria-label="What the seats mean">
      {["Available", "Selected", "Taken"].map((state) => (
        <li key={state}>
          <span className={`seat seat-${state.toLowerCase()}`} aria-hidden="true" />
          {state}
        </li>
      ))}
    </ul>
  );
}

function Review({ flight, seat, name, onStep, disabled }) {
  const { code, details } = flight;
  const rows = [
    ["Flight", code],
    details && ["Route", `${details.origin} to ${details.destination}`],
    details && [
      "Departure",
      `${formatDay(dayOf(details.departure_at))}, ${timeOf(details.departure_at)}`,
    ],
    details && [
      "Arrival",
      `${formatDay(dayOf(details.arrival_at))}, ${timeOf(details.arrival_at)}`,
    ],
    ["Seat", `${seat}, ${seatKind(parseSeat(seat).letter, flight.seat_columns)} seat`, SEAT],
    ["Passenger", name, PASSENGER],
    details && ["Fare", formatFare(details.fare)],
  ].filter(Boolean);
  return (
    <>
      <dl className="review">
        {rows.map(([label, value, step]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
            {step !== undefined && (
              <dd>
                <button
                  type="button"
                  className="link-button"
                  aria-label={`Change ${label.toLowerCase()}`}
                  disabled={disabled}
                  onClick={() => onStep(step)}
                >
                  Change
                </button>
              </dd>
            )}
          </div>
        ))}
      </dl>
      <p className="no-payment">
        <strong>No payment is taken.</strong> This site shows sample flights, so you are never
        asked for card details.
      </p>
    </>
  );
}

// The step is part of the browser history, so Back goes one step back.
const stepInHistory = () => window.history.state?.step ?? SEAT;

// `attempt` is the booking being confirmed on this flight, or null.
export default function BookingPage({
  flight,
  error,
  attempt,
  ownSeats, // The seats this browser booked on this flight.
  otherPending, // Another flight's booking is still being confirmed.
  onConfirm,
  onForget,
}) {
  // After leaving and coming back, an unfinished attempt fills in the form again.
  const [seat, setSeat] = useState(attempt?.seat ?? null);
  const [name, setName] = useState(attempt?.name ?? "");
  const [wantedStep, setWantedStep] = useState(stepInHistory);
  const [nameError, setNameError] = useState(null);
  const [message, setMessage] = useState(null);
  const heading = useRef(null);
  const nameInput = useRef(null);

  const full = flight.available_seats === 0;
  const unconfirmed = attempt?.status === "unconfirmed";
  const busy = attempt?.status === "sending" || attempt?.status === "late";
  const locked = busy || unconfirmed; // The seat may be booked already.
  const booked = attempt?.status === "booked" ? attempt.ticket : null;

  // Until the result is known, the page stays on Review. A refresh or the Forward
  // button can ask for a step whose seat or name is missing.
  let step = wantedStep;
  if (locked) step = REVIEW;
  else if (!seat) step = SEAT;
  else if (!name.trim()) step = Math.min(step, PASSENGER);

  // Live updates. During an attempt, the seat may be taken by us.
  if (seat && !attempt && (full || flight.taken_seats.includes(seat))) {
    setSeat(null);
    if (ownSeats.includes(seat)) setMessage(`You already booked seat ${seat}. Choose another one.`);
    else if (full) setMessage("This flight is now full.");
    else setMessage(`Seat ${seat} was just taken by someone else. Choose another one.`);
  }

  useEffect(() => {
    const onPopState = () => setWantedStep(stepInHistory());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // An error answer. The next live update then checks the seat again.
  useEffect(() => {
    if (attempt?.status !== "refused" && attempt?.status !== "failed") return;
    if (attempt.status === "refused") setSeat(null);
    setMessage(attempt.message);
    onForget();
  }, [attempt]);

  // The history can be ahead of the page: after a booking, a lost seat, or a refresh. Go
  // back to match it, so that the Back button always leads one step back.
  const target = booked ? SEAT : step;
  useEffect(() => {
    const extra = stepInHistory() - target;
    if (extra <= 0) return;
    const timer = setTimeout(() => window.history.go(-extra));
    return () => clearTimeout(timer);
  }, [target, wantedStep]);

  // Each step starts at its title. The first one keeps the page's own focus.
  const shown = booked ? "ticket" : step;
  const lastShown = useRef(shown);
  useEffect(() => {
    if (lastShown.current === shown) return;
    lastShown.current = shown;
    window.scrollTo(0, 0);
    (shown === PASSENGER ? nameInput : heading).current.focus({ preventScroll: true });
  }, [shown]);

  function goTo(next) {
    setMessage(null);
    const now = stepInHistory();
    if (next < now) {
      window.history.go(next - now);
    } else if (next > now) {
      window.history.pushState({ step: next }, "");
      setWantedStep(next);
    }
  }

  // Stays the same function, or every row of the seat map would render on each click.
  const chooseSeat = useCallback((next) => {
    setMessage(null);
    setSeat(next);
  }, []);

  function pickSeat(next) {
    chooseSeat(next);
    document.getElementById(`seat-${next}`).scrollIntoView({ block: "center" });
  }

  function submit(event) {
    event.preventDefault();
    if (busy) return;
    if (step === SEAT) {
      if (seat) goTo(PASSENGER);
      else setMessage("Choose a seat first.");
    } else if (step === PASSENGER) {
      if (name.trim()) {
        setNameError(null);
        goTo(REVIEW);
      } else {
        setNameError("Enter the passenger’s name");
        nameInput.current.focus();
      }
    } else {
      setMessage(null);
      onConfirm(flight, seat, name.trim());
    }
  }

  function bookAnother() {
    setSeat(null);
    setName("");
    setMessage(null);
    onForget();
  }

  let action = STEPS[step].action;
  if (busy) action = "Booking";
  else if (unconfirmed) action = "Try again";
  else if (full) action = "Fully booked";

  let notice = message;
  if (attempt?.status === "late") {
    notice = "Still confirming your booking. Keep this page open.";
  } else if (unconfirmed) {
    notice = "We couldn’t confirm your booking. The server isn’t responding.";
  } else if (otherPending) {
    notice = "Another booking isn’t confirmed yet. Finish that one first.";
  }

  if (booked) {
    return (
      <div className="wrap booking step-in">
        <h1 ref={heading} tabIndex={-1}>
          You’re booked
        </h1>
        <p className="booking-hint">Your ticket is saved in this browser, under My bookings.</p>
        <BoardingPass booking={booked} />
        <div className="booked-actions">
          <a className="button" href="#bookings">
            View my bookings
          </a>
          <button type="button" className="button button-quiet" onClick={bookAnother}>
            Book another seat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap booking">
      <div className="booking-top">
        <a className="link-button" href="#flights">
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m14 6-6 6 6 6" />
          </svg>
          All flights
        </a>
        <Steps step={step} onStep={goTo} disabled={locked} />
      </div>
      {error && (
        <p className="stale" role="alert">
          {error}. This seat map may be out of date. Trying again.
        </p>
      )}
      <div className="booking-grid">
        <form
          id="step-form"
          key={step} // Plays the animation for each step.
          className="card step step-in"
          noValidate
          onSubmit={submit}
        >
          <h1 ref={heading} tabIndex={-1}>
            {STEPS[step].title}
          </h1>
          {step === SEAT && (
            <>
              {full ? (
                <p className="full-message">
                  <strong>This flight is fully booked.</strong> A seat can come back if someone
                  cancels, and this map updates by itself.
                </p>
              ) : (
                <p className="booking-hint">
                  {flight.available_seats} of {flight.total_seats} seats left
                </p>
              )}
              <div className="map-tools">
                <Legend />
                <QuickPicks flight={flight} seat={seat} onPick={pickSeat} />
              </div>
              <SeatMap flight={flight} selected={seat} onSelect={chooseSeat} />
            </>
          )}
          {step === PASSENGER && (
            <div className="passenger">
              <label htmlFor="passenger">Passenger name</label>
              <input
                id="passenger"
                className="text-input"
                ref={nameInput}
                type="text"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setNameError(null);
                }}
                maxLength={100}
                autoComplete="name"
                aria-invalid={nameError ? true : undefined}
                aria-describedby="passenger-message"
              />
              <p id="passenger-message" className="message error" role="status">
                {nameError}
              </p>
            </div>
          )}
          {step === REVIEW && (
            <Review
              flight={flight}
              seat={seat}
              name={name.trim()}
              onStep={goTo}
              disabled={locked}
            />
          )}
        </form>
        <BookingSummary
          flight={flight}
          seat={seat}
          message={notice}
          waiting={busy || otherPending}
          action={action}
          busy={busy}
          full={full && !locked}
          // The unconfirmed booking itself may have filled the flight.
          disabled={busy || (full && !unconfirmed) || (otherPending && step === REVIEW)}
        />
      </div>
    </div>
  );
}
