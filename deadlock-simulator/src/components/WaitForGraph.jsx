const SIZE = 300;
const NODE = 22; // circle radius

// Draws the wait-for graph as SVG: processes in a circle, an arrow for each wait.
export default function WaitForGraph({ count, edges, deadlocked }) {
  const points = Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    return { x: SIZE / 2 + 105 * Math.cos(angle), y: SIZE / 2 + 105 * Math.sin(angle) };
  });
  const isStuck = (p) => deadlocked.includes(p);

  // Stop each line at the edge of the circles. Shift it slightly sideways so
  // that P1 -> P3 and P3 -> P1 do not sit on top of each other.
  function lineBetween({ from, to }) {
    const a = points[from];
    const b = points[to];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const ux = (b.x - a.x) / length;
    const uy = (b.y - a.y) / length;
    const side = 6;
    return {
      x1: a.x + ux * NODE - uy * side,
      y1: a.y + uy * NODE + ux * side,
      x2: b.x - ux * (NODE + 8) - uy * side,
      y2: b.y - uy * (NODE + 8) + ux * side,
    };
  }

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full" role="img" aria-label="Wait-for graph">
      <defs>
        {['stuck', 'ink'].map((tone) => (
          <marker key={tone} id={`arrow-${tone}`} viewBox="0 0 10 10" refX="2" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill={`var(--color-${tone})`} />
          </marker>
        ))}
      </defs>

      {edges.map((edge) => {
        const tone = isStuck(edge.from) && isStuck(edge.to) ? 'stuck' : 'ink';
        return (
          <line
            key={`${edge.from}-${edge.to}`}
            {...lineBetween(edge)}
            stroke={`var(--color-${tone})`}
            strokeWidth="2"
            markerEnd={`url(#arrow-${tone})`}
          />
        );
      })}

      {points.map(({ x, y }, p) => (
        <g key={p}>
          <circle cx={x} cy={y} r={NODE} strokeWidth="2" className={isStuck(p) ? 'fill-page stroke-stuck' : 'fill-page stroke-ink'} />
          <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-ink font-medium">
            P{p}
          </text>
        </g>
      ))}
    </svg>
  );
}
