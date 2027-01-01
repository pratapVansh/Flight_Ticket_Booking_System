export default function ConfirmCancel({ bookingId, busy, onConfirm, onKeep }) {
  return (
    <div className="confirm" role="group" aria-label={`Cancel booking ${bookingId}?`}>
      <p>Cancel booking {bookingId}? You can’t undo this.</p>
      <button
        type="button"
        className="button"
        disabled={busy}
        aria-busy={busy}
        onClick={onConfirm}
      >
        {busy ? "Canceling" : "Yes, cancel"}
      </button>
      {/* Focus starts on the safe choice. */}
      <button
        type="button"
        className="button button-quiet"
        disabled={busy}
        onClick={onKeep}
        autoFocus
      >
        Keep it
      </button>
    </div>
  );
}
