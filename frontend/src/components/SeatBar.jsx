// Shows the share of seats sold. Every bar has the same width, so a small flight
// and a large one can be compared, which the planes above can't do.
export default function SeatBar({ sold, left }) {
  return (
    <div className="seat-bar">
      <div className="seat-bar-track" aria-hidden="true">
        {sold > 0 && <span className="bar-sold" style={{ flexGrow: sold }} />}
        {left > 0 && <span className="bar-left" style={{ flexGrow: left }} />}
      </div>
      <p className="seat-bar-key">
        <span className="key-sold">{sold} sold</span>
        <span className="key-left">{left} left</span>
      </p>
    </div>
  );
}
