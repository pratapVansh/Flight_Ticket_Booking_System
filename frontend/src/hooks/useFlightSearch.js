import { useState } from "react";
import { dayOf, durationOf } from "../format.js";

export const TIMES = [
  { id: "early", label: "Early morning", hours: "00:00 to 05:59", from: 0 },
  { id: "morning", label: "Morning", hours: "06:00 to 11:59", from: 6 },
  { id: "afternoon", label: "Afternoon", hours: "12:00 to 17:59", from: 12 },
  { id: "night", label: "Night", hours: "18:00 to 23:59", from: 18 },
];

const NO_FILTERS = { minFare: null, maxFare: null, times: [], seats: 0 };

const byDeparture = (a, b) =>
  a.details.departure_at.localeCompare(b.details.departure_at) || a.id - b.id;
const SORTS = {
  cheapest: (a, b) => a.details.fare - b.details.fare || byDeparture(a, b),
  fastest: (a, b) => durationOf(a.details) - durationOf(b.details) || byDeparture(a, b),
  earliest: byDeparture,
};

export function timeSlot(flight) {
  const hour = Number(flight.details.departure_at.slice(11, 13));
  return TIMES.findLast((slot) => hour >= slot.from).id;
}

function listCities(flights) {
  const codes = new Map();
  for (const { details } of flights) {
    codes.set(details.origin, details.origin_code);
    codes.set(details.destination, details.destination_code);
  }
  return [...codes]
    .map(([name, code]) => ({ name, code }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Every date with flights. `fare` is the lowest one that can still be booked, or null.
function listDates(flights) {
  const fares = new Map();
  for (const { details, available_seats } of flights) {
    const day = dayOf(details.departure_at);
    const fare = available_seats > 0 ? details.fare : Infinity;
    fares.set(day, Math.min(fares.get(day) ?? Infinity, fare));
  }
  return [...fares]
    .map(([day, fare]) => ({ day, fare: fare === Infinity ? null : fare }))
    .sort((a, b) => a.day.localeCompare(b.day));
}

// "Cheapest" and "Fastest" compare flights on one route and one day. A flight with
// nothing to compare to gets no tag. A full flight never gets one.
function findBest(flights) {
  const groups = Map.groupBy(
    flights,
    ({ details: d }) => `${d.origin}|${d.destination}|${dayOf(d.departure_at)}`,
  );
  const best = new Map();
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const open = group.filter((flight) => flight.available_seats > 0);
    const fare = Math.min(...open.map((flight) => flight.details.fare));
    const minutes = Math.min(...open.map((flight) => durationOf(flight.details)));
    for (const { id, details } of open) {
      best.set(id, {
        cheapest: details.fare === fare,
        fastest: durationOf(details) === minutes,
      });
    }
  }
  return best;
}

export function useFlightSearch(allFlights) {
  const [route, setRoute] = useState({ from: "", to: "" });
  const [pickedDay, setPickedDay] = useState(null); // null means the first date.
  const [code, setCode] = useState("");
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState("cheapest");

  const flights = allFlights ?? [];
  const scheduled = flights.filter((flight) => flight.details);
  const onRoute = ({ from, to }) =>
    scheduled.filter(
      ({ details }) =>
        (!from || details.origin === from) && (!to || details.destination === to),
    );

  // A flight code searches every route and date.
  const wantedCode = code.trim().toLowerCase();
  const hasCode = (flight) => flight.code.toLowerCase().includes(wantedCode);
  const dates = listDates(onRoute(route));
  const day = wantedCode ? null : (pickedDay ?? dates[0]?.day ?? null);
  const found = wantedCode
    ? scheduled.filter(hasCode)
    : onRoute(route).filter(({ details }) => dayOf(details.departure_at) === day);

  // Flights without details have no route, so a route search leaves them out.
  const unscheduled =
    wantedCode || (!route.from && !route.to)
      ? flights.filter((flight) => !flight.details && hasCode(flight))
      : [];

  const fares = scheduled.map((flight) => flight.details.fare);
  const fareRange = fares.length
    ? {
        min: Math.floor(Math.min(...fares) / 100) * 100,
        max: Math.ceil(Math.max(...fares) / 100) * 100,
      }
    : null;

  const { minFare, maxFare, times, seats } = filters;
  const visible = found
    .filter(
      (flight) =>
        flight.details.fare >= (minFare ?? 0) &&
        flight.details.fare <= (maxFare ?? Infinity) &&
        (times.length === 0 || times.includes(timeSlot(flight))) &&
        flight.available_seats >= seats,
    )
    // Full flights go last in every order.
    .sort(
      (a, b) =>
        (a.available_seats === 0) - (b.available_seats === 0) || SORTS[sort](a, b),
    );
  const needsDetails = minFare !== null || maxFare !== null || times.length > 0;
  const visibleUnscheduled = needsDetails
    ? []
    : unscheduled.filter((flight) => flight.available_seats >= seats);

  function changeRoute(next) {
    setCode(""); // A code search covers all routes, so it would hide this change.
    setRoute(next);
    // Keep the date if the new route flies then. If not, go to its first date.
    if (!listDates(onRoute(next)).some((date) => date.day === pickedDay)) setPickedDay(null);
  }

  return {
    cities: listCities(scheduled),
    dates,
    fareRange,
    best: findBest(scheduled),
    found,
    foundCount: found.length + unscheduled.length,
    visible,
    visibleUnscheduled,
    route,
    changeRoute,
    day,
    pickDay: setPickedDay,
    code,
    setCode,
    isCodeSearch: wantedCode !== "",
    filters,
    changeFilters: (change) => setFilters((old) => ({ ...old, ...change })),
    clearFilters: () => setFilters(NO_FILTERS),
    sort,
    setSort,
    // The first flight in each order, for the labels on the sort tabs.
    leaderOf: (id) =>
      visible.filter((flight) => flight.available_seats > 0).sort(SORTS[id])[0],
  };
}
