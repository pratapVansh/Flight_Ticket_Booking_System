import { useId } from "react";
import { formatFare } from "../format.js";
import { TIMES, timeSlot } from "../hooks/useFlightSearch.js";

const SEATS = [
  [0, "Any"],
  [1, "1+"],
  [10, "10+"],
  [50, "50+"],
];

const STEP = 100;

const TIME_ICONS = {
  early: "M3 18h18M7 18a5 5 0 0 1 10 0M12 4v4m-2-2 2-2 2 2M4.5 11.5 6 13m13.500-1.500L18 13",
  morning: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2m0 15v2M2.500 12h2m15 0h2M5.300 5.300l1.400 1.400m10.600 10.600 1.400 1.400m0-13.400-1.400 1.400M6.700 17.300l-1.400 1.400",
  afternoon: "M8 9a4 4 0 1 1 6.500 3M9 2.500V4M3 8.500h1.500m.4-4.600L6 5m7-1.100L12 5M7 20a3.500 3.500 0 0 1 0-7 5 5 0 0 1 9.500 1.200A3 3 0 0 1 17 20z",
  night: "M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z",
};

function FareRange({ range, filters, onChange }) {
  const id = useId();
  const low = Math.min(Math.max(filters.minFare ?? range.min, range.min), range.max);
  const high = Math.max(Math.min(filters.maxFare ?? range.max, range.max), range.min);
  const percent = (fare) => (100 * (fare - range.min)) / (range.max - range.min);

  // At the end of the scale, a limit does nothing, so it is taken off.
  const setLow = (fare) =>
    onChange({ minFare: fare <= range.min ? null : Math.min(fare, high) });
  const setHigh = (fare) =>
    onChange({ maxFare: fare >= range.max ? null : Math.max(fare, low) });

  const slider = (name, value, set) => (
    <input
      type="range"
      aria-label={name}
      aria-valuetext={formatFare(value)}
      min={range.min}
      max={range.max}
      step={STEP}
      value={value}
      onChange={(event) => set(Number(event.target.value))}
      // Keeps the low handle in reach when both are at the top end.
      style={{ zIndex: name === "Lowest fare" && percent(value) > 50 ? 2 : 1 }}
    />
  );

  return (
    <fieldset aria-describedby={id}>
      <legend>Price</legend>
      <p id={id} className="range-values">
        <span>{formatFare(low)}</span>
        <span>{formatFare(high)}</span>
      </p>
      <div className="range">
        <div
          className="range-fill"
          style={{ left: `${percent(low)}%`, right: `${100 - percent(high)}%` }}
        />
        {slider("Lowest fare", low, setLow)}
        {slider("Highest fare", high, setHigh)}
      </div>
    </fieldset>
  );
}

export default function Filters({ search }) {
  const { filters, changeFilters, fareRange, found } = search;
  const name = useId();

  return (
    <div className="filters">
      {fareRange && fareRange.max > fareRange.min && (
        <FareRange range={fareRange} filters={filters} onChange={changeFilters} />
      )}
      <fieldset>
        <legend>Departure time</legend>
        <div className="time-options">
          {TIMES.map(({ id, label, hours }) => {
            const count = found.filter((flight) => timeSlot(flight) === id).length;
            const on = filters.times.includes(id);
            return (
              <label key={id} className="option">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() =>
                    changeFilters({
                      times: on
                        ? filters.times.filter((time) => time !== id)
                        : [...filters.times, id],
                    })
                  }
                />
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={TIME_ICONS[id]} />
                </svg>
                <span>
                  {label}
                  <small>{hours}</small>
                </span>
                <small aria-label={`${count} ${count === 1 ? "flight" : "flights"}`}>{count}</small>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend>Seats left</legend>
        <div className="seat-options">
          {SEATS.map(([seats, label]) => (
            <label key={seats} className="option">
              <input
                type="radio"
                name={name}
                checked={filters.seats === seats}
                onChange={() => changeFilters({ seats })}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

// One entry for each active filter. `off` is the change that removes it.
export function activeFilters({ minFare, maxFare, times, seats }) {
  return [
    minFare !== null && { label: `From ${formatFare(minFare)}`, off: { minFare: null } },
    maxFare !== null && { label: `Up to ${formatFare(maxFare)}`, off: { maxFare: null } },
    ...TIMES.filter(({ id }) => times.includes(id)).map(({ id, label }) => ({
      label,
      off: { times: times.filter((time) => time !== id) },
    })),
    seats > 0 && {
      label: seats === 1 ? "Seats left" : `${seats}+ seats left`,
      off: { seats: 0 },
    },
  ].filter(Boolean);
}
