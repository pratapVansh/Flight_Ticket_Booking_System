import { useId, useRef, useState } from "react";

// A text box that suggests cities. `value` is a city name, or "" for any city.
export default function CityField({ label, value, cities, onChange }) {
  const [text, setText] = useState(null); // null while the user isn't typing.
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef(null);
  const id = useId();

  const typed = (text ?? "").trim().toLowerCase();
  const options = [
    ...(typed ? [] : [{ name: "", code: null }]),
    ...cities.filter(
      ({ name, code }) =>
        name.toLowerCase().includes(typed) || code?.toLowerCase().startsWith(typed),
    ),
  ];
  const selected = cities.find((city) => city.name === value);

  function close() {
    setOpen(false);
    setText(null);
    setActive(-1);
  }

  function choose(city) {
    onChange(city.name);
    close();
  }

  function onKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      const step = event.key === "ArrowDown" ? 1 : -1;
      if (options.length) {
        setActive((old) => (Math.max(old, step > 0 ? -1 : 0) + step + options.length) % options.length);
      }
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      const city = options[active] ?? (typed && options[0]);
      if (city) choose(city);
      else close();
    } else if (event.key === "Escape") {
      close();
    }
  }

  function onBlur() {
    // An emptied box means any city. Half a name changes nothing.
    if (text !== null && typed === "") onChange("");
    const exact = cities.find(({ name }) => name.toLowerCase() === typed);
    if (exact) onChange(exact.name);
    close();
  }

  return (
    <div className="field city-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        ref={input}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
        type="text"
        value={text ?? value}
        placeholder="Any city"
        autoComplete="off"
        spellCheck="false"
        onFocus={(event) => event.target.select()}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setText(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
      />
      <span className="field-note">{selected?.code ?? (selected ? "" : "All airports")}</span>
      <ul id={`${id}-list`} className="suggestions" role="listbox" aria-label={label} hidden={!open}>
        {options.map((city, index) => (
          <li
            key={city.name}
            id={`${id}-${index}`}
            role="option"
            aria-selected={city.name === value}
            className={index === active ? "active" : undefined}
            // Before the blur, so the list is still there for the click.
            onMouseDown={(event) => {
              event.preventDefault();
              choose(city);
            }}
          >
            {city.name || "Any city"}
            {city.code && <span>{city.code}</span>}
          </li>
        ))}
        {options.length === 0 && (
          <li role="option" aria-disabled="true" aria-selected="false" className="none">
            No flights to or from this city
          </li>
        )}
      </ul>
    </div>
  );
}
