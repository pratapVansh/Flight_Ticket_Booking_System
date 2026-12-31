export default function SeatBar({ sold, total }) {
  return (
    <div className="seat-bar">
      <div className="seat-bar-track" aria-hidden="true">
        <span style={{ width: `${(100 * (total - sold)) / total}%` }} />
      </div>
      <p>
        {sold} of {total} sold
      </p>
    </div>
  );
}
