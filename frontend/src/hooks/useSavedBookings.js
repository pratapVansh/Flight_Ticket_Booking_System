import { useEffect, useState } from "react";
import { getBooking } from "../api.js";

const KEY = "flight-bookings";

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Asks the API about a ticket. Returns why it is no longer valid, or null if it is fine.
// Throws if the API gives no clear answer.
async function findProblem(ticket, flights) {
  let booking;
  try {
    booking = await getBooking(ticket.id);
  } catch (error) {
    if (error.response?.status === 404) return "the booking was canceled";
    throw error;
  }
  // Tickets saved by an older version have no flight ID, and maybe no seat.
  const code = flights?.find((flight) => flight.id === booking.flight_id)?.code;
  const sameFlight = ticket.flightId
    ? ticket.flightId === booking.flight_id
    : !code || code === ticket.flightCode;
  const sameSeat = !ticket.seatNumber || ticket.seatNumber === booking.seat_number;
  const same = sameFlight && sameSeat && ticket.passengerName === booking.passenger_name;
  return same ? null : "its ID belongs to a different booking";
}

// The API has no endpoint that lists bookings, so this browser remembers its own.
// `removed` says which tickets disappeared without the user asking, and why.
export function useSavedBookings(flights) {
  const [bookings, setBookings] = useState(read);
  const [removed, setRemoved] = useState([]);

  // Another tab changed the list.
  useEffect(() => {
    function onStorage(event) {
      if (event.key !== KEY && event.key !== null) return;
      const next = read();
      const gone = bookings.filter(({ id }) => !next.some((saved) => saved.id === id));
      setBookings(next);
      report(gone, "it was removed in another tab");
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [bookings]);

  function report(tickets, reason) {
    if (tickets.length === 0) return;
    setRemoved((old) => [...old, ...tickets.map((ticket) => ({ ...ticket, reason }))]);
  }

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
    store([...read().filter((saved) => saved.id !== booking.id), booking]);
  }

  // Returns why the ticket was removed, or null if it is fine or not saved here.
  async function checkBooking(id) {
    const ticket = read().find((saved) => saved.id === id);
    const reason = ticket ? await findProblem(ticket, flights) : null;
    if (reason) removeBooking(id);
    return reason;
  }

  function checkBookings() {
    for (const ticket of read()) {
      findProblem(ticket, flights).then(
        (reason) => {
          // Two checks can overlap. Only the first one still finds the ticket.
          if (!reason || !read().some((saved) => saved.id === ticket.id)) return;
          removeBooking(ticket.id);
          report([ticket], reason);
        },
        () => {}, // No clear answer, such as a stopped backend. Keep the ticket.
      );
    }
  }

  return {
    bookings,
    removed,
    clearRemoved: () => setRemoved([]),
    saveBooking,
    removeBooking,
    checkBooking,
    checkBookings,
  };
}
