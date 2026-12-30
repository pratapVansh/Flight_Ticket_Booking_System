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

  function store(next) {
    setBookings(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage is full or blocked. The API call worked, so don't report a failure.
    }
  }

  // Both read again first, because another tab may have changed the list.
  function removeBooking(id) {
    store(read().filter((saved) => saved.id !== id));
  }

  function saveBooking(booking) {
    // The database can reuse the ID of a canceled booking, so replace any old one.
    store([...read().filter((saved) => saved.id !== booking.id), booking]);
  }

  return { bookings, saveBooking, removeBooking };
}
