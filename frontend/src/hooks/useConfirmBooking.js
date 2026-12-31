import { useEffect, useRef, useState } from "react";
import { bookSeat, errorMessage } from "../api.js";

const LATE = 3000;
const RETRY_PAUSE = 2000;
const GIVE_UP = 30000;

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Confirms one booking at a time. It lives in App, so leaving the booking page doesn't
// stop it. `attempt` is null, or the booking with one of these as its `status`:
//   sending      no answer yet
//   late         still no answer. It may be booked, so the seat can't change
//   unconfirmed  no answer for 30 seconds. Same as late, but the user has to try again
//   booked       done. `ticket` is set
//   refused      409: this seat can't be booked. `message` is set
//   failed       any other error answer. Nothing was booked. `message` is set
export function useConfirmBooking(onBooked, onAnswer) {
  const [attempt, setAttempt] = useState(null);
  // A ref, because state changes too late to stop a double-click.
  const current = useRef(null);
  const pending = ["sending", "late", "unconfirmed"].includes(attempt?.status);

  // The browser asks before it closes the page. Until the answer arrives, nothing else
  // knows the booking ID.
  useEffect(() => {
    if (!pending) return;
    const ask = (event) => event.preventDefault();
    window.addEventListener("beforeunload", ask);
    return () => window.removeEventListener("beforeunload", ask);
  }, [pending]);

  async function confirm(flight, seat, name) {
    const last = current.current;
    if (last?.sending) return;
    const booking = { flightId: flight.id, flightCode: flight.code, seat, name };
    // The same booking keeps its request ID when tried again, so it can't happen twice.
    const same = last?.flightId === flight.id && last.seat === seat && last.name === name;
    const requestId = same ? last.requestId : crypto.randomUUID();
    // An earlier request got no answer, so the seat may be booked.
    let unknown = Boolean(same && last.unknown);
    current.current = { ...booking, requestId, sending: true };

    const show = (change) => setAttempt({ ...booking, ...change });
    show({ status: "sending" });
    const timer = setTimeout(() => show({ status: "late" }), LATE);

    const start = Date.now();
    let answer;
    while (!answer) {
      try {
        answer = { saved: await bookSeat(flight.id, name, seat, requestId) };
      } catch (problem) {
        // A server error doesn't say what happened to an earlier, unanswered request.
        if (problem.response && !(unknown && problem.response.status >= 500)) {
          answer = { problem };
          break;
        }
        // No answer. The API may have booked the seat, so ask again with the same ID.
        unknown = true;
        if (Date.now() - start + RETRY_PAUSE >= GIVE_UP) {
          clearTimeout(timer);
          current.current = { ...booking, requestId, unknown, sending: false };
          show({ status: "unconfirmed" });
          return;
        }
        show({ status: "late" });
        await pause(RETRY_PAUSE);
      }
    }
    clearTimeout(timer);

    const { saved, problem } = answer;
    if (saved) {
      current.current = null;
      const ticket = {
        id: saved.id,
        flightId: saved.flight_id,
        flightCode: flight.code,
        passengerName: saved.passenger_name,
        seatNumber: saved.seat_number,
        details: flight.details,
      };
      onBooked(ticket);
      show({ status: "booked", ticket });
    } else {
      const refused = problem.response.status === 409;
      current.current = refused ? null : { ...current.current, sending: false };
      show({ status: refused ? "refused" : "failed", message: errorMessage(problem) });
    }
    onAnswer(); // After an error too: a taken seat means our map was old.
  }

  return {
    attempt,
    pending,
    confirm,
    forget: () => setAttempt(null),
    forgetBooked: () => setAttempt((old) => (old?.status === "booked" ? null : old)),
  };
}
