// Loose threads come in from the left and leave as cloth on the right

const COLORS = ["cream", "light", "gold", "deep", "light", "cream", "deep", "gold"];
const ROWS = Array.from({ length: 16 }, (_, index) => ({
  color: `var(--loom-${COLORS[index % COLORS.length]})`,
  from: ((index * 7) % 16) * 62 - 20,
  to: index * 58 + 14,
}));
const WARPS = Array.from({ length: 9 }, (_, index) => 1000 + index * 58);

export function LoomArt() {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 -z-10 size-full"
      strokeWidth="13"
      fill="none"
      aria-hidden
    >
      {WARPS.map((x) => (
        <path key={x} d={`M${x} 0V900`} stroke="var(--loom-warp)" />
      ))}
      {ROWS.map(({ color, from, to }) => (
        <path
          key={to}
          d={`M-20 ${from}C520 ${from} 480 ${to} 960 ${to}H1460`}
          stroke={color}
          pathLength={1}
          className="draw-thread"
        />
      ))}
      {ROWS.flatMap(({ to }, row) =>
        WARPS.filter((_, column) => (row + column) % 2 === 0).map((x) => (
          <path key={`${x}-${to}`} d={`M${x} ${to - 12}v24`} stroke="var(--loom-warp)" />
        ))
      )}
    </svg>
  );
}
