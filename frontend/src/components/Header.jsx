export default function Header({ view, bookingCount }) {
  return (
    <header className="header">
      <div className="wrap header-row">
        <a
          className="logo"
          href="#flights"
          // On the flight list, the address doesn't change, so nothing else scrolls.
          onClick={() => view === "flights" && window.scrollTo(0, 0)}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.5c-1 0-1.6 1.2-1.6 2.8v4L3 14v2l7.4-2.2v4.4L8 20v1.5l4-1 4 1V20l-2.4-1.8v-4.4L21 16v-2l-7.4-4.7v-4c0-1.6-.6-2.8-1.6-2.8z" />
          </svg>
          Flight Booking
        </a>
        <nav aria-label="Main">
          <a href="#flights" aria-current={view === "flights" ? "page" : undefined}>
            Flights
          </a>
          <a href="#bookings" aria-current={view === "bookings" ? "page" : undefined}>
            My bookings <span className="nav-count">{bookingCount}</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
