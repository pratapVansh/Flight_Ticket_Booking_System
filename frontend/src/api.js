import axios from "axios";

const api = axios.create({ baseURL: "http://localhost:8000", timeout: 10000 });

// Keep the last slash in /flights/. Without it, every call gets redirected.
export async function listFlights(code, signal) {
  const response = await api.get("/flights/", {
    params: { code: code || undefined },
    signal,
  });
  return response.data;
}

export async function addFlight(code, totalSeats) {
  const response = await api.post("/flights/", { code, total_seats: totalSeats });
  return response.data;
}

export async function bookSeat(flightId, passengerName) {
  const response = await api.post(`/flights/${flightId}/book`, {
    passenger_name: passengerName,
  });
  return response.data;
}

export async function cancelBooking(bookingId) {
  await api.delete(`/bookings/${bookingId}`);
}

export function errorMessage(error) {
  return error.response?.data?.detail ?? "Can’t reach the server";
}
