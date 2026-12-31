// The API sends local times without a time zone, such as 2027-02-01T06:10:00.
// They are read as UTC here, so the browser's own time zone never changes them.

const RUPEES = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatFare = (fare) => RUPEES.format(fare);
export const dayOf = (dateTime) => dateTime.slice(0, 10);
export const timeOf = (dateTime) => dateTime.slice(11, 16);

export function formatDay(day, options = { weekday: "short", day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(
    new Date(day),
  );
}

export function durationOf({ departure_at, arrival_at }) {
  return (new Date(`${arrival_at}Z`) - new Date(`${departure_at}Z`)) / 60000;
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${String(Math.round(minutes % 60)).padStart(2, "0")}m`;
}

// How many midnights a flight crosses.
export function daysLater({ departure_at, arrival_at }) {
  return (new Date(dayOf(arrival_at)) - new Date(dayOf(departure_at))) / 86400000;
}
