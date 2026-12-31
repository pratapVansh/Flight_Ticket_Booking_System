// Shows the share of seats left.
export default function SeatBar({ left, total }) {
  return (
    <div className="seat-bar" aria-hidden="true">
      <span style={{ width: `${(100 * left) / total}%` }} />
    </div>
  );
}
