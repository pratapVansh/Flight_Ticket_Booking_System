export default function BoardingPass({ flightCode, passengerName, bookingId, children }) {
  return (
    <div className="pass">
      <dl className="pass-main">
        <div>
          <dt>Flight</dt>
          <dd className={flightCode.length > 6 ? "code code-long" : "code"}>{flightCode}</dd>
        </div>
        <div>
          <dt>Passenger</dt>
          <dd>{passengerName}</dd>
        </div>
      </dl>
      <div className="pass-stub">
        <dl>
          <dt>Booking ID</dt>
          <dd className="pass-id">{bookingId}</dd>
        </dl>
        {children}
      </div>
    </div>
  );
}
