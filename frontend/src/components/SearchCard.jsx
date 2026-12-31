import { formatDay } from "../format.js";
import CityField from "./CityField.jsx";
import SkyScene from "./SkyScene.jsx";

export default function SearchCard({ search, onSubmit }) {
  const { cities, route, changeRoute, day, pickDay, code, setCode, isCodeSearch } = search;

  // The same city on both sides makes no trip, so the two trade places.
  function change(side, city) {
    const other = side === "from" ? "to" : "from";
    const next = { ...route, [side]: city };
    if (city && city === route[other]) next[other] = route[side];
    changeRoute(next);
  }

  return (
    <section className="hero">
      <SkyScene />
      <div className="wrap">
        <h1>Where to next?</h1>
        <p className="hero-text">Compare fares, times, and seats left.</p>
        <form
          className="search-card"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <div className="route-fields">
            <CityField
              label="From"
              value={route.from}
              cities={cities}
              onChange={(city) => change("from", city)}
            />
            <button
              type="button"
              className="swap"
              aria-label="Swap From and To"
              onClick={() => changeRoute({ from: route.to, to: route.from })}
            >
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4" />
              </svg>
            </button>
            <CityField
              label="To"
              value={route.to}
              cities={cities}
              onChange={(city) => change("to", city)}
            />
          </div>
          <div className="field date-field">
            <label htmlFor="date">Date</label>
            <span className="field-value" aria-hidden="true">
              {day ? formatDay(day, { day: "numeric", month: "short", year: "numeric" }) : "Any date"}
            </span>
            <span className="field-note" aria-hidden="true">
              {day ? formatDay(day, { weekday: "long" }) : "All dates"}
            </span>
            {/* Invisible, over the text above. It opens the browser's own calendar. */}
            <input
              id="date"
              type="date"
              value={day ?? ""}
              onChange={(event) => {
                setCode("");
                pickDay(event.target.value || null);
              }}
              onClick={(event) => event.target.showPicker?.()}
            />
          </div>
          <div className="field">
            <label htmlFor="flight-code">Flight code</label>
            <input
              id="flight-code"
              type="text"
              value={code}
              placeholder="Any flight"
              maxLength={10}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck="false"
              onChange={(event) => setCode(event.target.value)}
              aria-describedby="code-note"
            />
            <span id="code-note" className="field-note">
              {isCodeSearch ? "All routes and dates" : "Optional"}
            </span>
          </div>
          <button type="submit" className="button search-button">
            Search flights
          </button>
        </form>
      </div>
    </section>
  );
}
