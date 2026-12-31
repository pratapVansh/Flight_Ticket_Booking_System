import { daysLater, durationOf, formatDuration, timeOf } from "../format.js";

function Stop({ dateTime, code, city, extraDays = 0 }) {
  return (
    <div className="stop">
      <p className="stop-time">
        {timeOf(dateTime)}
        {extraDays > 0 && (
          <sup aria-label={`${extraDays} ${extraDays === 1 ? "day" : "days"} later`}>
            +{extraDays}
          </sup>
        )}
      </p>
      <p className="stop-place">
        {code && <strong>{code}</strong>} {city}
      </p>
    </div>
  );
}

// Departure, route line, and arrival. `details` comes from the API.
export default function Trip({ details }) {
  return (
    <div className="trip">
      <Stop dateTime={details.departure_at} code={details.origin_code} city={details.origin} />
      <div className="route-line">
        <p>{formatDuration(durationOf(details))}</p>
        <div aria-hidden="true">
          <svg className="plane-icon" viewBox="0 0 24 24">
            <path d="M21.500 12c0-1-1.200-1.600-2.800-1.600h-4L10 3H8l2.200 7.400H5.800L4 8H2.500l1 4-1 4H4l1.800-2.400h4.400L8 21h2l4.700-7.400h4c1.600 0 2.800-.6 2.800-1.600z" />
          </svg>
        </div>
      </div>
      <Stop
        dateTime={details.arrival_at}
        code={details.destination_code}
        city={details.destination}
        extraDays={daysLater(details)}
      />
    </div>
  );
}
