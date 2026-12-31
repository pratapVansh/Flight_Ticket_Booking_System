export default function Notice({ title, children, action, onAction }) {
  return (
    <div className="card notice">
      <svg viewBox="0 0 120 64" aria-hidden="true">
        <path
          className="notice-cloud"
          d="M30 60a20 20 0 0 1 3-39 30 30 0 0 1 55-5 23 23 0 0 1 5 44z"
        />
        <path className="notice-path" d="M8 54c22-2 40-10 58-26" />
        <path
          className="notice-plane"
          d="m66 28 30-12-12 30-6-12z"
        />
      </svg>
      <h3>{title}</h3>
      <p>{children}</p>
      {action && (
        <button type="button" className="button" onClick={onAction}>
          {action}
        </button>
      )}
    </div>
  );
}
