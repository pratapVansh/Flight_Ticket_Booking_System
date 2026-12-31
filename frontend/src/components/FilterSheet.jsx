import { useEffect, useRef } from "react";
import Filters from "./Filters.jsx";

// The filters on small screens.
export default function FilterSheet({ search, onClose }) {
  const dialog = useRef(null);
  const count = search.visible.length + search.visibleUnscheduled.length;

  useEffect(() => {
    if (!dialog.current.open) dialog.current.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="sheet"
      aria-labelledby="sheet-title"
      onClose={onClose}
      // Only the backdrop hits the dialog itself. Its content fills the rest.
      onMouseDown={(event) => event.target === dialog.current && dialog.current.close()}
    >
      <div className="sheet-body">
        <header className="sheet-top">
          <h2 id="sheet-title">Filters</h2>
          <button type="button" className="link-button" onClick={search.clearFilters}>
            Clear all
          </button>
        </header>
        <Filters search={search} />
        <button
          type="button"
          className="button sheet-done"
          onClick={() => dialog.current.close()}
        >
          Show {count} {count === 1 ? "flight" : "flights"}
        </button>
      </div>
    </dialog>
  );
}
