const FILTERS = [
  ["all", "All"],
  ["available", "Available"],
  ["almost-full", "Almost full"],
  ["full", "Full"],
];

export default function FlightFilters({ filter, onFilter, sort, onSort, allRef }) {
  return (
    <>
      <div className="filters" role="group" aria-label="Filter flights">
        {FILTERS.map(([id, label]) => (
          <button
            key={id}
            ref={id === "all" ? allRef : undefined}
            type="button"
            className="chip"
            aria-pressed={filter === id}
            onClick={() => onFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="sort">
        <label htmlFor="sort">Sort by</label>
        <select id="sort" value={sort} onChange={(event) => onSort(event.target.value)}>
          <option value="code">Flight code</option>
          <option value="most">Most seats left</option>
          <option value="fewest">Fewest seats left</option>
        </select>
      </div>
    </>
  );
}
