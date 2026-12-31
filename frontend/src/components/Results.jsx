import { useRef, useState } from "react";
import { durationOf, formatDay, formatDuration, formatFare } from "../format.js";
import DateStrip from "./DateStrip.jsx";
import Filters, { activeFilters } from "./Filters.jsx";
import FilterSheet from "./FilterSheet.jsx";
import FlightCard, { LoadingCards } from "./FlightCard.jsx";
import Notice from "./Notice.jsx";

const TABS = [
  ["cheapest", "Cheapest"],
  ["fastest", "Fastest"],
  ["earliest", "Earliest"],
];

const countFlights = (count) => `${count} ${count === 1 ? "flight" : "flights"}`;

function titleOf({ isCodeSearch, code, route: { from, to } }) {
  if (isCodeSearch) return `Flights matching “${code.trim()}”`;
  if (from && to) return `${from} to ${to}`;
  if (from) return `Flights from ${from}`;
  return to ? `Flights to ${to}` : "All flights";
}

// Says why the list is empty, and offers the closest way out.
function NothingFound({ search, onAction }) {
  const { isCodeSearch, code, route, dates, day, foundCount } = search;
  if (foundCount > 0) {
    return (
      <Notice
        title="No flights match these filters"
        action="Clear all filters"
        onAction={() => onAction(search.clearFilters)}
      >
        {countFlights(foundCount)} without them.
      </Notice>
    );
  }
  if (isCodeSearch) {
    return (
      <Notice
        title={`No flight code contains “${code.trim()}”`}
        action="Clear flight code"
        onAction={() => onAction(() => search.setCode(""))}
      >
        Check the code, or try a shorter part of it.
      </Notice>
    );
  }
  if (dates.length > 0) {
    const next = dates.find((date) => date.day > day) ?? dates.at(-1);
    return (
      <Notice
        title={`No flights on ${formatDay(day)}`}
        action={`Show ${formatDay(next.day)}`}
        onAction={() => onAction(() => search.pickDay(next.day))}
      >
        {next.fare === null
          ? "The closest date with flights is below."
          : `The closest date has fares from ${formatFare(next.fare)}.`}
      </Notice>
    );
  }
  if (route.from || route.to) {
    return (
      <Notice
        title="No flights on this route"
        action="Show all routes"
        onAction={() => onAction(() => search.changeRoute({ from: "", to: "" }))}
      >
        Try another city, or swap the two.
      </Notice>
    );
  }
  return <Notice title="No flights yet">Flights added through the API appear here.</Notice>;
}

export default function Results({ flights, error, onRetry, search, headingRef }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const filterButton = useRef(null);
  const { visible, visibleUnscheduled, dates, day, sort, best } = search;
  const tags = activeFilters(search.filters);
  const count = visible.length + visibleUnscheduled.length;

  // The clicked button can disappear, so move focus somewhere that stays.
  function act(change) {
    change();
    headingRef.current.focus();
  }

  if (!flights) {
    return (
      <section className="wrap results" aria-labelledby="results">
        <h2 id="results" ref={headingRef} tabIndex={-1} role="status">
          {error ? "No flights to show" : "Loading flights"}
        </h2>
        {error ? (
          <Notice title={error} action="Try again" onAction={onRetry}>
            Check that the backend window is still open. This page keeps trying.
          </Notice>
        ) : (
          <LoadingCards />
        )}
      </section>
    );
  }

  return (
    <section className="wrap results" aria-labelledby="results">
      {day && dates.length > 0 && <DateStrip dates={dates} day={day} onPick={search.pickDay} />}
      <div className="results-grid">
        <aside className="card sidebar" aria-label="Filters">
          <div className="sidebar-top">
            <h2>Filters</h2>
            {tags.length > 0 && (
              <button type="button" className="link-button" onClick={() => act(search.clearFilters)}>
                Clear all
              </button>
            )}
          </div>
          <Filters search={search} />
        </aside>
        <div className="results-main">
          <div className="results-top">
            <div role="status">
              <h2 id="results" ref={headingRef} tabIndex={-1}>
                {titleOf(search)}
              </h2>
              <p>
                {day && dates.length > 0 && `${formatDay(day)} · `}
                {countFlights(count)}
              </p>
            </div>
            <button
              ref={filterButton}
              type="button"
              className="button button-quiet filter-button"
              onClick={() => setSheetOpen(true)}
            >
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h9m5 0h2M4 17h2m5 0h9M15.500 4.500v5M8.500 14.500v5" />
              </svg>
              Filters{tags.length > 0 && ` (${tags.length})`}
            </button>
          </div>
          <div role="alert">
            {error && (
              <p className="stale">
                {error}. These fares and seats may be out of date. Trying again.
              </p>
            )}
          </div>
          {tags.length > 0 && (
            <ul className="filter-tags" aria-label="Active filters">
              {tags.map(({ label, off }) => (
                <li key={label}>
                  <button
                    type="button"
                    aria-label={`Remove filter: ${label}`}
                    onClick={() => act(() => search.changeFilters(off))}
                  >
                    {label}
                    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m7 7 10 10M17 7 7 17" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {visible.length > 1 && (
            <div className="card tabs" role="group" aria-label="Sort flights">
              {TABS.map(([id, label]) => {
                const leader = search.leaderOf(id)?.details;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={sort === id}
                    onClick={() => search.setSort(id)}
                  >
                    <strong>{label}</strong>
                    {leader && (
                      <span>
                        {formatFare(leader.fare)} · {formatDuration(durationOf(leader))}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          {count === 0 && <NothingFound search={search} onAction={act} />}
          {visible.length > 0 && (
            <ul className="flight-list">
              {visible.map((flight) => (
                <FlightCard
                  key={flight.id}
                  flight={flight}
                  best={best.get(flight.id)}
                />
              ))}
            </ul>
          )}
          {visibleUnscheduled.length > 0 && (
            <>
              <h3 className="list-title">Schedule to be announced</h3>
              <ul className="flight-list">
                {visibleUnscheduled.map((flight) => (
                  <FlightCard key={flight.id} flight={flight} />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      {sheetOpen && (
        <FilterSheet
          search={search}
          onClose={() => {
            setSheetOpen(false);
            filterButton.current.focus();
          }}
        />
      )}
    </section>
  );
}
