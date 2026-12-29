import Cabin from "./Cabin.jsx";

export default function FlightList({ flights }) {
  return (
    <ul className="flights">
      {flights.map((flight) => {
        const sold = flight.total_seats - flight.available_seats;
        return (
          <li key={flight.id} className="flight">
            <h2 className={flight.code.length > 6 ? "code code-long" : "code"}>
              {flight.code}
            </h2>
            <p className="count">
              {flight.available_seats > 0 ? (
                <>
                  <strong>{flight.available_seats}</strong>{" "}
                  {flight.available_seats === 1 ? "seat left" : "seats left"}
                </>
              ) : (
                <strong>Full</strong>
              )}
              <span className="sold">
                {sold} sold of {flight.total_seats}
              </span>
            </p>
            <Cabin total={flight.total_seats} sold={sold} />
          </li>
        );
      })}
    </ul>
  );
}
