import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000", // From frontend/.env.
  timeout: 10000,
});

// Keep the last slash in /flights/. Without it, every call gets redirected.
export async function listFlights(signal) {
  const response = await api.get("/flights/", { signal });
  return response.data;
}

export async function bookSeat(flightId, passengerName, seatNumber, requestId) {
  const response = await api.post(`/flights/${flightId}/book`, {
    passenger_name: passengerName,
    seat_number: seatNumber,
    request_id: requestId,
  });
  return response.data;
}

export async function getBooking(bookingId) {
  const response = await api.get(`/bookings/${bookingId}`);
  return response.data;
}

export async function cancelBooking(bookingId) {
  await api.delete(`/bookings/${bookingId}`);
}

export function errorMessage(error) {
  return error.response?.data?.detail ?? "Can’t reach the server";
}
