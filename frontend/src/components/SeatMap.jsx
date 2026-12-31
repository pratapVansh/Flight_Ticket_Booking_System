import { memo, useMemo } from "react";
import { freeSeats, parseSeat, seatKind } from "../seats.js";

// Only rows whose own seats change render again, so 1,000 seats stay fast.
const Row = memo(function Row({ number, size, columns, free, selected, onSelect }) {
  const letters = columns.flat();
  return (
    <div className="seat-row">
      {columns.map((block, index) => [
        index > 0 && (
          <span key={`aisle-${index}`} className="row-number" aria-hidden="true">
            {number}
          </span>
        ),
        block.map((letter) => {
          // The last row can be short.
          if (letters.indexOf(letter) >= size) return <span key={letter} />;
          const seat = `${number}${letter}`;
          const kind = seatKind(letter, columns).toLowerCase();
          const isFree = free.includes(letter);
          const state = !isFree ? "taken" : letter === selected ? "selected" : "available";
          return (
            <input
              key={letter}
              id={`seat-${seat}`}
              className="seat"
              type="radio"
              name="seat"
              value={seat}
              checked={letter === selected}
              disabled={!isFree}
              onChange={() => onSelect(seat)}
              aria-label={`Row ${number}, seat ${letter}, ${kind}, ${state}`}
            />
          );
        }),
      ])}
    </div>
  );
});

function Nose() {
  return (
    <svg className="nose" viewBox="0 0 300 170" preserveAspectRatio="none" aria-hidden="true">
      <path className="hull" d="M1 170C1 74 78 2 150 2s149 72 149 168" />
      <path
        className="cockpit"
        d="M96 62q22-24 50-26v28q-26 2-44 14zM204 62q-22-24-50-26v28q26 2 44 14z"
      />
    </svg>
  );
}

function Tail() {
  return (
    <svg className="tail" viewBox="0 0 300 190" preserveAspectRatio="none" aria-hidden="true">
      <path className="wing-shape" d="M92 74-28 146q-8 6-7 16l1 14 150-32zM208 74l120 72q8 6 7 16l-1 14-150-32z" />
      <path className="hull" d="M1 0c0 62 60 164 149 188C239 164 299 62 299 0" />
      <path className="fin" d="M150 64l9 116q-9 10-18 0z" />
    </svg>
  );
}

function Wing({ side }) {
  return (
    <svg className={`wing wing-${side}`} viewBox="0 0 260 300" preserveAspectRatio="none" aria-hidden="true">
      <rect className="engine" x="112" y="96" width="38" height="70" rx="14" />
      <path className="wing-shape" d="M260 40 14 214q-12 10-10 28l2 12 254-70z" />
      <path className="wing-tip" d="m40 196-26 18q-12 10-10 28l2 12 34-9z" />
    </svg>
  );
}

export default function SeatMap({ flight, selected, onSelect }) {
  const { total_seats: total } = flight;
  // Every update brings a new but equal list. Keep the old one, so rows don't render.
  const columnsKey = JSON.stringify(flight.seat_columns);
  const columns = useMemo(() => JSON.parse(columnsKey), [columnsKey]);
  const letters = columns.flat();
  const chosen = selected && parseSeat(selected);

  const freeByRow = new Map();
  for (const seat of freeSeats(flight)) {
    const { row, letter } = parseSeat(seat);
    freeByRow.set(row, (freeByRow.get(row) ?? "") + letter);
  }
  const rowCount = Math.ceil(total / letters.length);

  // Left and Right already work in a radio group. Up and Down keep the column.
  function onKeyDown(event) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step || event.target.name !== "seat") return;
    event.preventDefault();
    const { row, letter } = parseSeat(event.target.value);
    for (let next = row + step; next >= 1 && next <= rowCount; next += step) {
      if (freeByRow.get(next)?.includes(letter)) {
        onSelect(`${next}${letter}`);
        document.getElementById(`seat-${next}${letter}`).focus();
        return;
      }
    }
  }

  return (
    <div
      className="plane"
      style={{
        "--columns": letters.length,
        "--aisles": columns.length - 1,
        "--layout": columns
          .map((block) => `repeat(${block.length}, var(--cell))`)
          .join(" var(--aisle) "),
      }}
    >
      <Wing side="left" />
      <Wing side="right" />
      <Nose />
      <div className="cabin" role="radiogroup" aria-label="Seats" onKeyDown={onKeyDown}>
        <div className="seat-row letters" aria-hidden="true">
          {columns.map((block, index) => [
            index > 0 && <span key={`aisle-${index}`} />,
            block.map((letter) => <span key={letter}>{letter}</span>),
          ])}
        </div>
        {Array.from({ length: rowCount }, (_, index) => {
          const number = index + 1;
          return (
            <Row
              key={number}
              number={number}
              size={Math.min(letters.length, total - index * letters.length)}
              columns={columns}
              free={freeByRow.get(number) ?? ""}
              selected={chosen?.row === number ? chosen.letter : null}
              onSelect={onSelect}
            />
          );
        })}
      </div>
      <Tail />
    </div>
  );
}
