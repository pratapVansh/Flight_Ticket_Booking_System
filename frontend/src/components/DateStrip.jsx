import { useEffect, useRef, useState } from "react";
import { formatDay, formatFare } from "../format.js";

export default function DateStrip({ dates, day, onPick }) {
  const list = useRef(null);
  const [overflows, setOverflows] = useState(false);

  // A date picked in the calendar can have no flights. Show it in its place anyway.
  const tiles = dates.some((date) => date.day === day)
    ? dates
    : [...dates, { day, fare: undefined }].sort((a, b) => a.day.localeCompare(b.day));
  const lowest = Math.min(...dates.map((date) => date.fare ?? Infinity));

  useEffect(() => {
    const observer = new ResizeObserver(([{ target }]) =>
      setOverflows(target.scrollWidth > target.clientWidth),
    );
    observer.observe(list.current);
    return () => observer.disconnect();
  }, [tiles.length]);

  // Bring the chosen date to the middle, without scrolling the page.
  useEffect(() => {
    const tile = list.current.querySelector("[aria-pressed=true]");
    list.current.scrollLeft =
      tile.offsetLeft - (list.current.clientWidth - tile.offsetWidth) / 2;
  }, [day, overflows]);

  const scroll = (direction) =>
    list.current.scrollBy({ left: direction * list.current.clientWidth * 0.7 });

  return (
    <div className="date-strip card">
      {overflows && (
        <button type="button" className="strip-arrow" aria-label="Earlier dates" onClick={() => scroll(-1)}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 5-7 7 7 7" />
          </svg>
        </button>
      )}
      <div className="dates" ref={list} role="group" aria-label="Date and lowest fare">
        {tiles.map((date) => (
          <button
            key={date.day}
            type="button"
            className="date"
            aria-pressed={date.day === day}
            onClick={() => onPick(date.day)}
          >
            <span>{formatDay(date.day)}</span>
            {date.fare ? (
              <strong className={date.fare === lowest ? "lowest" : undefined}>
                {formatFare(date.fare)}
              </strong>
            ) : (
              <strong className="none">{date.fare === null ? "Full" : "No flights"}</strong>
            )}
          </button>
        ))}
      </div>
      {overflows && (
        <button type="button" className="strip-arrow" aria-label="Later dates" onClick={() => scroll(1)}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 5 7 7-7 7" />
          </svg>
        </button>
      )}
    </div>
  );
}
