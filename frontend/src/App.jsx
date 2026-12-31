import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cancelBooking } from "./api.js";
import BookingPanel from "./components/BookingPanel.jsx";
import CancelById from "./components/CancelById.jsx";
import FlightFilters from "./components/FlightFilters.jsx";
import FlightList, { LoadingRows } from "./components/FlightList.jsx";
import Header from "./components/Header.jsx";
import MyBookings from "./components/MyBookings.jsx";
import SearchBar from "./components/SearchBar.jsx";
import { flightStatus } from "./flightStatus.js";
import { useFlights } from "./hooks/useFlights.js";
import { useSavedBookings } from "./hooks/useSavedBookings.js";

const byCode = (a, b) =>
  a.code.localeCompare(b.code, "en", { numeric: true }) || a.id - b.id;
const SORTS = {
  code: byCode,
  most: (a, b) => b.available_seats - a.available_seats || byCode(a, b),
  fewest: (a, b) => a.available_seats - b.available_seats || byCode(a, b),
};

const viewFromHash = () =>
  window.location.hash === "#bookings" ? "bookings" : "flights";

function useView() {
  const [view, setView] = useState(viewFromHash);
  useEffect(() => {
    function onChange() {
      flushSync(() => setView(viewFromHash()));
      window.scrollTo(0, 0);
      // The link that was clicked may be gone, so give the focus a new place.
      if (document.activeElement === document.body) document.querySelector("main").focus();
    }
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return view;
}

function resultCount(flights, visible, error) {
  if (!flights) return error ? "No flights to show" : "Loading flights";
  const noun = flights.length === 1 ? "flight" : "flights";
  return visible.length === flights.length
    ? `${flights.length} ${noun}`
    : `${visible.length} of ${flights.length} ${noun}`;
}

function Notice({ title, children, action, onAction }) {
  return (
    <div className="panel notice">
      <h3>{title}</h3>
      <p>{children}</p>
      {action && (
        <button type="button" className="button" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}

export default function App() {
  const view = useView();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("code");
  const [booking, setBooking] = useState(null); // The flight in the booking panel.
  const searchInput = useRef(null);
  const allFilter = useRef(null);
  const { flights, error, code, retry, refresh } = useFlights(search.trim());
  const { bookings, saveBooking, removeBooking } = useSavedBookings();

  // The panel follows live updates. If its flight leaves the list, it keeps the last one.
  const latest = flights?.find((flight) => flight.id === booking?.id);
  if (latest && latest !== booking) setBooking(latest);
  // The Back button can change the view while the panel is open.
  if (booking && view !== "flights") setBooking(null);

  const visible = (flights ?? [])
    .filter((flight) => filter === "all" || flightStatus(flight) === filter)
    .sort(SORTS[sort]);

  function clearSearch() {
    setSearch("");
    searchInput.current.focus();
  }

  // These buttons disappear after a click, so move focus somewhere that stays.
  function tryAgain() {
    retry();
    searchInput.current.focus();
  }

  function resetFilter() {
    setFilter("all");
    allFilter.current.focus();
  }

  function closePanel() {
    setBooking(null);
    // The row may be filtered out by now.
    (document.getElementById(`book-${booking.id}`) ?? allFilter.current).focus();
  }

  async function cancel(bookingId) {
    try {
      await cancelBooking(bookingId);
      removeBooking(bookingId);
    } catch (problem) {
      // Already gone from the database, so drop it from this browser too.
      if (problem.response?.status === 404) removeBooking(bookingId);
      throw problem;
    } finally {
      refresh();
    }
  }

  return (
    <>
      <Header view={view} bookingCount={bookings.length} />
      {view === "flights" ? (
        <main tabIndex={-1}>
          <SearchBar
            value={search}
            onChange={setSearch}
            onClear={clearSearch}
            inputRef={searchInput}
          />
          <section className="wrap" aria-labelledby="results">
            <div className="results-bar">
              <div role="status">
                <h2 id="results">{resultCount(flights, visible, error)}</h2>
              </div>
              <FlightFilters
                filter={filter}
                onFilter={setFilter}
                sort={sort}
                onSort={setSort}
                allRef={allFilter}
              />
            </div>
            <div role="alert">
              {error && flights && (
                <p className="stale">
                  {error}. These seat counts may be out of date. Trying again.
                </p>
              )}
            </div>
            {!flights && !error && <LoadingRows />}
            {!flights && error && (
              <Notice title={error} action="Try again" onAction={tryAgain}>
                Check that the backend window is still open.
              </Notice>
            )}
            {flights?.length === 0 && code && (
              <Notice
                title={`No flight code contains “${code}”`}
                action="Clear search"
                onAction={clearSearch}
              >
                Check the code, or search for a shorter part of it.
              </Notice>
            )}
            {flights?.length === 0 && !code && (
              <Notice title="No flights yet">Flights added through the API appear here.</Notice>
            )}
            {flights?.length > 0 && visible.length === 0 && (
              <Notice
                title="No flights match this filter"
                action="Show all flights"
                onAction={resetFilter}
              >
                Seat counts change as people book and cancel.
              </Notice>
            )}
            {visible.length > 0 && <FlightList flights={visible} onBook={setBooking} />}
          </section>
          {booking && (
            <BookingPanel
              flight={booking}
              onBooked={saveBooking}
              onRefresh={refresh}
              onClose={closePanel}
            />
          )}
        </main>
      ) : (
        <main className="wrap bookings" tabIndex={-1}>
          <MyBookings bookings={bookings} onCancel={cancel} />
          <CancelById onCancel={cancel} />
        </main>
      )}
    </>
  );
}
