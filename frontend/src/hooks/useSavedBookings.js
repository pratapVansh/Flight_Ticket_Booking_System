import { useState } from "react";

const KEY = "flight-bookings";

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// The API has no endpoint that lists bookings, so this browser remembers its own.
export function useSavedBookings() {
  const [bookings, setBookings] = useState(read);

  function saveBooking(booking) {
    // Read again, because another tab may have saved one. The database can reuse
    // the ID of a canceled booking, so replace any old one with the same ID.
    const next = [...read().filter((saved) => saved.id !== booking.id), booking];
    setBookings(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage is full or blocked. The seat is booked, so don't report a failure.
    }
  }

  return { bookings, saveBooking };
}
