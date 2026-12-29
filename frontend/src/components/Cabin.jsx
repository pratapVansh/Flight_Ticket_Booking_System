// An aircraft seen from above, nose to the left, with one mark per real seat.
// The API gives seat counts, not positions, so sold seats fill from the nose.

const PITCH = 26;
const SEAT_WIDTH = 21;
const ROW_HEIGHT = 24;
const AISLE = 14;
const WALL = 13;

// Seat blocks between the aisles. Bigger flights get wider cabins.
function seatBlocks(total) {
  if (total <= 20) return [1, 1];
  if (total <= 120) return [2, 2];
  if (total <= 250) return [3, 3];
  return [3, 4, 3];
}

function roundedRect(x, y, width, height, r) {
  return (
    `M${x + r} ${y}h${width - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${height - 2 * r}` +
    `a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - width}a${r} ${r} 0 0 1 ${-r} ${-r}` +
    `v${2 * r - height}a${r} ${r} 0 0 1 ${r} ${-r}z`
  );
}

// A cushion, with the backrest behind it.
function seatPath(x, y) {
  return roundedRect(x, y + 2, 13, 16, 4) + roundedRect(x + 15, y, SEAT_WIDTH - 15, 20, 2.5);
}

function layout(total) {
  const blocks = seatBlocks(total);
  const offsets = [];
  let y = WALL;
  for (const block of blocks) {
    for (let i = 0; i < block; i++, y += ROW_HEIGHT) offsets.push(y + 2);
    y += AISLE;
  }
  const height = y - AISLE + WALL;
  const wing = height * 0.62;
  const nose = height * 0.85;
  const tail = height * 1.5;
  const rows = Math.ceil(total / offsets.length);
  const tailStart = nose + rows * PITCH;
  return { offsets, height, wing, nose, tail, rows, tailStart, length: tailStart + tail };
}

function Aircraft({ height: h, wing, nose, tail, tailStart, length }) {
  const mid = h / 2;
  const chord = h * 0.62;
  const root = nose + (tailStart - nose) * 0.5 - chord * 0.7;
  const fin = tailStart + tail * 0.52;
  // The top half. It is mirrored for the bottom one.
  const surfaces =
    // Wing
    `M${root} 3L${root + chord * 1.05} ${-wing + 3}q2 -3 6 -3h${h * 0.13}q4 0 3 4` +
    `L${root + chord * 1.12} 3z` +
    // Engine
    roundedRect(root + chord * 0.1, -wing * 0.52, h * 0.3, h * 0.13, h * 0.05) +
    // Tailplane
    `M${fin} ${mid}L${fin + tail * 0.2} ${mid - h * 0.52}q2 -3 5 -3h${h * 0.07}q4 0 3 4` +
    `L${fin + tail * 0.23} ${mid}z`;
  return (
    <>
      <g className="cabin-body">
        <path d={surfaces} />
        <path d={surfaces} transform={`translate(0 ${h}) scale(1 -1)`} />
        <path
          d={
            `M${nose} 0H${tailStart}` +
            `C${tailStart + tail * 0.4} 0 ${length - tail * 0.25} ${h * 0.36} ${length - 4} ${mid - 4}` +
            `Q${length} ${mid} ${length - 4} ${mid + 4}` +
            `C${length - tail * 0.25} ${h * 0.64} ${tailStart + tail * 0.4} ${h} ${tailStart} ${h}` +
            `H${nose}C${nose * 0.42} ${h} 0 ${h * 0.72} 0 ${mid}` +
            `C0 ${h * 0.28} ${nose * 0.42} 0 ${nose} 0z`
          }
        />
      </g>
      <path
        className="cockpit"
        d={
          `M${nose * 0.3} ${h * 0.24}Q${nose * 0.06} ${mid} ${nose * 0.3} ${h * 0.76}` +
          `L${nose * 0.42} ${h * 0.69}Q${nose * 0.24} ${mid} ${nose * 0.42} ${h * 0.31}z`
        }
      />
    </>
  );
}

export default function Cabin({ total, sold = 0, loading = false }) {
  const plane = layout(total);
  const { offsets, height, wing, nose, rows, length } = plane;
  const across = offsets.length;

  let soldPath = "";
  const litRows = Array(rows).fill("");
  for (let seat = 0; seat < total; seat++) {
    const row = Math.floor(seat / across);
    const path = seatPath(nose + row * PITCH, offsets[seat % across]);
    if (seat < sold) soldPath += path;
    else litRows[row] += path;
  }

  const left = total - sold;
  const label = `${left} of ${total} ${total === 1 ? "seat" : "seats"} left`;

  return (
    <svg
      className={loading ? "cabin cabin-loading" : "cabin"}
      viewBox={`0 ${-wing} ${length} ${height + 2 * wing}`}
      style={{ "--length": length }}
      {...(loading ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
    >
      <Aircraft {...plane} />
      {soldPath && <path className="seat-sold" d={soldPath} />}
      {litRows.map(
        (path, row) =>
          path && (
            <path
              key={row}
              className="seat-left"
              style={{ "--place": row / rows }}
              d={path}
            />
          ),
      )}
    </svg>
  );
}
