export default function SearchBar({ value, onChange, onClear, inputRef }) {
  return (
    <form className="search" role="search" onSubmit={(event) => event.preventDefault()}>
      <label htmlFor="flight-code">Search by flight code</label>
      <div className="search-box">
        <input
          id="flight-code"
          ref={inputRef}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          maxLength={10}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck="false"
          enterKeyHint="search"
        />
        {value && (
          <button type="button" className="search-clear" onClick={onClear}>
            Clear
          </button>
        )}
      </div>
    </form>
  );
}
