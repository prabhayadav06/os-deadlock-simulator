const WIDTH = 600;
const HEIGHT = 440;
const NODE = 22; // half the size of a circle or square

// Spreads `count` items evenly down one side.
function column(count, x) {
  return Array.from({ length: count }, (_, i) => ({ x, y: (HEIGHT * (i + 0.5)) / count }));
}

function circle(count) {
  return Array.from({ length: count }, (_, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2;
    return { x: WIDTH / 2 + 180 * Math.cos(angle), y: HEIGHT / 2 + 180 * Math.sin(angle) };
  });
}

// Processes are circles. Resources are boxes with one dot per unit.
// Holding: solid arrow, resource -> process. Waiting: dashed, process -> resource.
export default function ResourceGraph({ system, deadlocked, layout }) {
  const processCount = system.alloc.length;
  const resourceCount = system.names.length;

  let processes = column(processCount, 90);
  let resources = column(resourceCount, WIDTH - 90);
  if (layout === 'circle') {
    const points = circle(processCount + resourceCount);
    processes = points.slice(0, processCount);
    resources = points.slice(processCount);
  }

  // How far along its arrow each number sits. It varies, so numbers rarely overlap.
  const labelAt = (r) => 0.2 + 0.1 * (r % 3);

  const edges = [];
  for (let p = 0; p < processCount; p++) {
    for (let r = 0; r < resourceCount; r++) {
      if (system.alloc[p][r] > 0) {
        edges.push({ id: `hold-${p}-${r}`, from: resources[r], to: processes[p], tone: deadlocked.includes(p) ? 'stuck' : 'ink', amount: system.alloc[p][r], labelAt: labelAt(r) });
      }
      if (system.request[p][r] > 0) {
        const tone = deadlocked.includes(p) ? 'stuck' : 'ink';
        edges.push({ id: `wait-${p}-${r}`, from: processes[p], to: resources[r], tone, dashed: true, amount: system.request[p][r], labelAt: labelAt(r) });
      }
    }
  }

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Resource allocation graph">
      <defs>
        {['ink', 'stuck'].map((tone) => (
          <marker key={tone} id={`rag-${tone}`} viewBox="0 0 10 10" refX="2" refY="5" markerWidth="5" markerHeight="5" orient="auto">
            <path d="M0 0 L10 5 L0 10 z" fill={`var(--color-${tone})`} />
          </marker>
        ))}
      </defs>

      {edges.map((edge) => (
        <Edge key={edge.id} {...edge} />
      ))}

      {processes.map(({ x, y }, p) => (
        <g key={p}>
          <circle cx={x} cy={y} r={NODE - 2} strokeWidth="2" className={`fill-page ${deadlocked.includes(p) ? 'stroke-stuck' : 'stroke-ink'}`} />
          <Label x={x} y={y}>{`P${p}`}</Label>
        </g>
      ))}

      {resources.map(({ x, y }, r) => (
        <g key={r}>
          <rect x={x - NODE} y={y - NODE + 2} width={NODE * 2} height={NODE * 2 - 4} strokeWidth="2" className="fill-page stroke-ink" />
          <Units x={x} y={y} count={system.avail[r] + system.alloc.reduce((sum, row) => sum + row[r], 0)} />
          <text x={x} y={y + NODE + 12} textAnchor="middle" paintOrder="stroke" strokeWidth="5" className="fill-ink stroke-page text-[14px] font-medium">
            {system.names[r]}
          </text>
        </g>
      ))}
    </svg>
  );
}

// Dots in rows of three. With more than nine units there is only room for a number.
function Units({ x, y, count }) {
  if (count > 9) return <Label x={x} y={y}>{count}</Label>;
  const rows = Math.ceil(count / 3);
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / 3);
    const inThisRow = Math.min(3, count - row * 3);
    return (
      <circle
        key={i}
        cx={x + ((i % 3) - (inThisRow - 1) / 2) * 11}
        cy={y + (row - (rows - 1) / 2) * 11}
        r="3"
        className="fill-ink"
      />
    );
  });
}

function Label({ x, y, children }) {
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-ink text-[15px] font-medium">
      {children}
    </text>
  );
}

function Edge({ from, to, tone, dashed, amount, labelAt }) {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const ux = (to.x - from.x) / length; // direction of the line
  const uy = (to.y - from.y) / length;
  const gap = NODE + 4; // stop before the shapes
  const side = 5; // shift sideways, so opposite arrows do not overlap
  const x1 = from.x + ux * gap - uy * side;
  const y1 = from.y + uy * gap + ux * side;
  const x2 = to.x - ux * (gap + 8) - uy * side;
  const y2 = to.y - uy * (gap + 8) + ux * side;

  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="2" strokeDasharray={dashed ? '6 5' : undefined} stroke={`var(--color-${tone})`} markerEnd={`url(#rag-${tone})`} />
      {/* The white outline keeps the number readable where lines cross. */}
      {amount > 1 && (
        <text
          x={x1 + (x2 - x1) * labelAt}
          y={y1 + (y2 - y1) * labelAt}
          textAnchor="middle"
          dominantBaseline="central"
          paintOrder="stroke"
          strokeWidth="6"
          className="fill-ink stroke-page text-[14px] font-medium"
        >
          {amount}
        </text>
      )}
    </g>
  );
}
