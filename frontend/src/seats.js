// Seat layout helpers. `columns` comes from the API, such as [["A","B"],["C","D"]].

export function parseSeat(seat) {
  return { row: Number.parseInt(seat, 10), letter: seat.at(-1) };
}

export function seatKind(letter, columns) {
  const letters = columns.flat();
  const window = letter === letters[0] || letter === letters.at(-1);
  const aisle = columns.some(
    (block, index) =>
      (index > 0 && block[0] === letter) ||
      (index < columns.length - 1 && block.at(-1) === letter),
  );
  if (window) return aisle ? "Window and aisle" : "Window";
  return aisle ? "Aisle" : "Middle";
}

// All free seats, from the nose. A full flight has none, whatever the map says.
export function freeSeats({ total_seats, available_seats, seat_columns, taken_seats }) {
  if (available_seats === 0) return [];
  const letters = seat_columns.flat();
  const taken = new Set(taken_seats);
  return Array.from(
    { length: total_seats },
    (_, index) => `${Math.floor(index / letters.length) + 1}${letters[index % letters.length]}`,
  ).filter((seat) => !taken.has(seat));
}
