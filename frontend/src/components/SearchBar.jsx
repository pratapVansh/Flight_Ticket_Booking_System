import Cabin from "./Cabin.jsx";

export default function SearchBar({ value, onChange, onClear, inputRef }) {
  return (
    <section className="hero">
      <div className="wrap">
        <h1>Find your flight</h1>
        <form
          className="search"
          role="search"
          onSubmit={(event) => event.preventDefault()}
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <div className="search-field">
            <label htmlFor="flight-code">Search by flight code</label>
            <input
              id="flight-code"
              ref={inputRef}
              type="text"
              value={value}
              onChange={(event) => onChange(event.target.value)}
              placeholder="All flights"
              maxLength={10}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck="false"
              enterKeyHint="search"
            />
          </div>
          {value && (
            <button type="button" className="link-button" onClick={onClear}>
              Clear
            </button>
          )}
        </form>
      </div>
      {/* Decoration. It shows no flight, so its seats aren't amber. */}
      <div className="hero-plane" aria-hidden="true">
        <Cabin total={100} />
      </div>
    </section>
  );
}
