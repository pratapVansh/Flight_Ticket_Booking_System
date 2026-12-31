// Each airline code gets its own color. The numbers only spread the hues apart.
function hueOf(code) {
  return (code.charCodeAt(0) * 47 + (code.charCodeAt(1) || 0) * 101) % 360;
}

export default function CodeTile({ code }) {
  return (
    <span className="tile" style={{ "--hue": hueOf(code) }} aria-hidden="true">
      {code.slice(0, 2).toUpperCase()}
    </span>
  );
}
