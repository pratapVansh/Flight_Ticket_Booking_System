import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cancelBooking } from "./api.js";
import BookingPage from "./components/BookingPage.jsx";
import CancelById from "./components/CancelById.jsx";
import Header from "./components/Header.jsx";
import MyBookings from "./components/MyBookings.jsx";
import Notice from "./components/Notice.jsx";
import Results from "./components/Results.jsx";
import SearchCard from "./components/SearchCard.jsx";
import { useConfirmBooking } from "./hooks/useConfirmBooking.js";
import { useFlights } from "./hooks/useFlights.js";
import { useFlightSearch } from "./hooks/useFlightSearch.js";
import { useSavedBookings } from "./hooks/useSavedBookings.js";

// #bookings, #book/12 for flight 12, or anything else for the flight list.
function viewFromHash() {
  const { hash } = window.location;
  const flightId = Number(hash.match(/^#book\/(\d+)$/)?.[1]);
  if (flightId) return { name: "book", flightId };
  return { name: hash === "#bookings" ? "bookings" : "flights" };
}

function useView() {
  const [view, setView] = useState(viewFromHash);
  const current = useRef(view);
  useEffect(() => {
    function onChange() {
      const last = current.current;
      current.current = viewFromHash();
      flushSync(() => setView(current.current));
      window.scrollTo(0, 0);
      // Back from a booking, return to that flight's card.
      if (last.name === "book" && current.current.name === "flights") {
        document.getElementById(`book-${last.flightId}`)?.focus();
      }
      // The link that was clicked may be gone, so give the focus a new place.
      if (document.activeElement === document.body) {
        document.querySelector("main").focus({ preventScroll: true });
      }
    }
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return view;
}

export default function App() {
  const view = useView();
  const results = useRef(null);
  const { flights, error, retry, refresh } = useFlights();
  const search = useFlightSearch(flights);
  const saved = useSavedBookings(flights);
  const { attempt, pending, confirm, forget, forgetBooked } = useConfirmBooking(
    saved.saveBooking,
    refresh,
  );

  const flight = flights?.find(({ id }) => id === view.flightId);

  // This flight's page shows its own attempt. Elsewhere, a line on top does.
  const onItsPage = view.name === "book" && attempt?.flightId === view.flightId;

  // A finished booking shows once. After leaving the page, it is under My bookings.
  useEffect(() => forgetBooked, [view]);

  useEffect(() => {
    if (view.name !== "bookings") return;
    saved.checkBookings();
    return saved.clearRemoved;
  }, [view.name]);

  // Runs after every render, so it always checks with the newest flights.
  useEffect(() => {
    const onShow = () => !document.hidden && saved.checkBookings();
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
  });

  // The results already follow every change. This brings them into view.
  function showResults() {
    results.current.focus({ preventScroll: true });
    results.current.closest("section").scrollIntoView();
  }

  // The button disappears after a click, so move focus somewhere that stays.
  function tryAgain() {
    retry();
    document.querySelector("main").focus();
  }

  // Returns null, or why there was nothing to cancel.
  async function cancel(bookingId) {
    try {
      const reason = await saved.checkBooking(bookingId);
      if (reason) return reason;
      await cancelBooking(bookingId);
      saved.removeBooking(bookingId);
      return null;
    } catch (problem) {
      // Already gone from the database, so drop it from this browser too.
      if (problem.response?.status === 404) saved.removeBooking(bookingId);
      throw problem;
    } finally {
      refresh();
    }
  }

  return (
    <>
      <Header view={view.name} bookingCount={saved.bookings.length} />
      <div role="status">
        {attempt && !onItsPage && (
          <p className="wrap attempt">
            {pending &&
              (attempt.status === "unconfirmed"
                ? `We couldn’t confirm seat ${attempt.seat} on ${attempt.flightCode}. The server isn’t responding. `
                : `Still confirming seat ${attempt.seat} on ${attempt.flightCode}. `)}
            {attempt.status === "booked" &&
              `Seat ${attempt.seat} on ${attempt.flightCode} is booked. The ticket is under My bookings. `}
            {attempt.message &&
              `Seat ${attempt.seat} on ${attempt.flightCode} was not booked. ${attempt.message}. `}
            {pending ? (
              <a className="link-button" href={`#book/${attempt.flightId}`}>
                View
              </a>
            ) : (
              <button type="button" className="link-button" onClick={forget}>
                Close
              </button>
            )}
          </p>
        )}
      </div>
      {view.name === "flights" && (
        <main tabIndex={-1}>
          <SearchCard search={search} onSubmit={showResults} />
          <Results
            flights={flights}
            error={error}
            onRetry={tryAgain}
            search={search}
            headingRef={results}
          />
        </main>
      )}
      {view.name === "book" && (
        <main tabIndex={-1}>
          {flight ? (
            <BookingPage
              key={flight.id}
              flight={flight}
              error={error}
              attempt={onItsPage ? attempt : null}
              ownSeats={saved.bookings
                .filter((ticket) => ticket.flightId === flight.id)
                .map((ticket) => ticket.seatNumber)}
              otherPending={pending && !onItsPage}
              onConfirm={confirm}
              onForget={forget}
            />
          ) : (
            <div className="wrap booking">
              {flights && (
                <Notice
                  title="This flight doesn’t exist"
                  action="See all flights"
                  onAction={() => (window.location.hash = "#flights")}
                >
                  The link may be old.
                </Notice>
              )}
              {!flights && error && (
                <Notice title={error} action="Try again" onAction={tryAgain}>
                  Check that the backend window is still open. This page keeps trying.
                </Notice>
              )}
              {!flights && !error && <p role="status">Loading seats</p>}
            </div>
          )}
        </main>
      )}
      {view.name === "bookings" && (
        <main className="wrap bookings" tabIndex={-1}>
          <MyBookings bookings={saved.bookings} removed={saved.removed} onCancel={cancel} />
          <CancelById onCancel={cancel} />
        </main>
      )}
      <footer className="footer">
        <p className="wrap">
          <strong>Sample data</strong> These are not real flights, and no payment is taken.
        </p>
      </footer>
    </>
  );
}
