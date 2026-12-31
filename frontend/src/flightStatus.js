// "Almost full" means 20% of the seats or fewer are left, but not zero.
export function flightStatus({ total_seats, available_seats }) {
  if (available_seats === 0) return "full";
  return available_seats * 5 <= total_seats ? "almost-full" : "available";
}

export function statusLabel(flight) {
  const status = flightStatus(flight);
  if (status === "full") return "Full";
  return status === "almost-full" ? `Only ${flight.available_seats} left` : "Available";
}
