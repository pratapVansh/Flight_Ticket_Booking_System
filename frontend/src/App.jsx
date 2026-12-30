import { useRef, useState } from "react";
import { cancelBooking } from "./api.js";
import Cabin from "./components/Cabin.jsx";
import CancelById from "./components/CancelById.jsx";
import FlightList from "./components/FlightList.jsx";
import MyBookings from "./components/MyBookings.jsx";
import SearchBar from "./components/SearchBar.jsx";
import { useFlights } from "./hooks/useFlights.js";
import { useSavedBookings } from "./hooks/useSavedBookings.js";

function Headline({ flights, error, code }) {
  if (!flights) return error ?? "Loading flights";
  if (flights.length === 0) {
    return code ? `No flight code contains “${code}”` : "No flights yet";
  }
  const left = flights.reduce((sum, flight) => sum + flight.available_seats, 0);
  return (
    <>
      <span className="figure">{left.toLocaleString("en")}</span>{" "}
      <span className="figure-label">
        {left === 1 ? "seat" : "seats"} left on {flights.length}{" "}
        {flights.length === 1 ? "flight" : "flights"}
      </span>
    </>
  );
}

export default function App() {
  const [search, setSearch] = useState("");
  const searchInput = useRef(null);
  const { flights, error, code, retry, refresh } = useFlights(search.trim());
  const { bookings, saveBooking, removeBooking } = useSavedBookings();

  function clearSearch() {
    setSearch("");
    searchInput.current.focus();
  }

  // The button disappears after a click, so move focus somewhere that stays.
  function tryAgain() {
    retry();
    searchInput.current.focus();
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
    <main>
      <header className="top">
        <div className="headline">
          <div role="status">
            <h1 className={error && !flights ? "error" : undefined}>
              <Headline flights={flights} error={error} code={code} />
            </h1>
            {error && flights && (
              <p className="stale error">{error}. These numbers may be out of date.</p>
            )}
          </div>
          {error && !flights && (
            <button type="button" className="button" onClick={tryAgain}>
              Try again
            </button>
          )}
          {flights?.length === 0 && code && (
            <button type="button" className="button" onClick={clearSearch}>
              Clear search
            </button>
          )}
        </div>
        <SearchBar
          value={search}
          onChange={setSearch}
          onClear={clearSearch}
          inputRef={searchInput}
        />
      </header>
      {flights?.length > 0 && (
        <FlightList flights={flights} onBooked={saveBooking} onRefresh={refresh} />
      )}
      {!flights && !error && (
        <div className="stage">
          <Cabin total={100} loading />
        </div>
      )}
      {((error && !flights) || flights?.length === 0) && (
        <div className="stage stage-dark" aria-hidden="true">
          <Cabin total={100} sold={100} />
        </div>
      )}
      <div className="bookings">
        <MyBookings bookings={bookings} onCancel={cancel} />
        <CancelById onCancel={cancel} />
      </div>
    </main>
  );
}
