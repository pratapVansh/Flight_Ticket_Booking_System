from collections.abc import Iterator


def seat_columns(total_seats: int) -> list[list[str]]:
    """Return the column letters, grouped by the aisles between them."""
    if total_seats <= 20:
        return [["A"], ["B"]]
    if total_seats <= 120:
        return [["A", "B"], ["C", "D"]]
    if total_seats <= 250:
        return [["A", "B", "C"], ["D", "E", "F"]]
    # Airlines skip the letter I, because it looks like a 1.
    return [["A", "B", "C"], ["D", "E", "F", "G"], ["H", "J", "K"]]


def seat_numbers(total_seats: int) -> Iterator[str]:
    """Yield every seat from the nose: 1A, 1B and so on. The last row can be short."""
    letters = [letter for block in seat_columns(total_seats) for letter in block]
    for seat in range(total_seats):
        row, column = divmod(seat, len(letters))
        yield f"{row + 1}{letters[column]}"
