import { useState } from 'react';

const WIDTH = 640;
const HEIGHT = 300;
const PAD = { left: 56, right: 24, top: 16, bottom: 44 };

// Rounds up to 1, 2 or 5 times a power of ten, for a tidy top of the axis.
function niceCeiling(value) {
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((step) => step * power).find((candidate) => candidate >= value);
}

// `points` are the measured times. The dashed curve is what growth by n² looks
// like, drawn so that it meets the last measurement.
export default function SpeedChart({ points }) {
  const [hovered, setHovered] = useState(null); // index of a point
  const last = points.at(-1);
  const expected = points.map(({ count }) => last.time * (count / last.count) ** 2);
  const top = niceCeiling(Math.max(...points.map((point) => point.time), ...expected));

  const x = (count) => PAD.left + (count / last.count) * (WIDTH - PAD.left - PAD.right);
  const y = (time) => HEIGHT - PAD.bottom - (time / top) * (HEIGHT - PAD.top - PAD.bottom);
  const path = (times) => times.map((time, i) => `${i === 0 ? 'M' : 'L'}${x(points[i].count)} ${y(time)}`).join(' ');

  function handleMove(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const mouseX = ((event.clientX - box.left) / box.width) * WIDTH;
    const distances = points.map(({ count }) => Math.abs(x(count) - mouseX));
    setHovered(distances.indexOf(Math.min(...distances)));
  }

  return (
    <div>
      <p className="mb-2 flex gap-5 ">
        <span className="flex items-center gap-2">
          <svg width="20" height="4"><line x2="20" y1="2" y2="2" className="stroke-ink" strokeWidth="2" /></svg>
          Measured
        </span>
        <span className="flex items-center gap-2">
          <svg width="20" height="4"><line x2="20" y1="2" y2="2" className="stroke-soft" strokeWidth="2" strokeDasharray="4 4" /></svg>
          Growth by n²
        </span>
      </p>

      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Time per check against number of processes" onPointerMove={handleMove} onPointerLeave={() => setHovered(null)}>
        {[0, 0.25, 0.5, 0.75, 1].map((part) => (
          <g key={part}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(top * part)} y2={y(top * part)} className="stroke-line" />
            <text x={PAD.left - 8} y={y(top * part)} textAnchor="end" dominantBaseline="central" className="fill-soft text-[11px]">
              {Number((top * part).toPrecision(3))}
            </text>
          </g>
        ))}
        {points.map(({ count }) => (
          <text key={count} x={x(count)} y={HEIGHT - PAD.bottom + 16} textAnchor="middle" className="fill-soft text-[11px]">
            {count}
          </text>
        ))}
        <text x={(PAD.left + WIDTH - PAD.right) / 2} y={HEIGHT - 6} textAnchor="middle" className="fill-soft text-xs">
          Number of processes (n)
        </text>
        <text transform={`translate(12 ${HEIGHT / 2 - 14}) rotate(-90)`} textAnchor="middle" className="fill-soft text-xs">
          Microseconds per check
        </text>

        <path d={path(expected)} fill="none" className="stroke-soft" strokeWidth="2" strokeDasharray="4 4" />
        <path d={path(points.map((point) => point.time))} fill="none" className="stroke-ink" strokeWidth="2" />

        {hovered !== null && (
          <>
            <line x1={x(points[hovered].count)} x2={x(points[hovered].count)} y1={PAD.top} y2={HEIGHT - PAD.bottom} className="stroke-line" />
            <circle cx={x(points[hovered].count)} cy={y(points[hovered].time)} r="5" className="fill-mark stroke-ink" strokeWidth="2" />
          </>
        )}
      </svg>

      <p className="h-5">
        {hovered === null ? (
          'Point at the chart to read a value.'
        ) : (
          <>
            {points[hovered].count} processes: <strong>{points[hovered].time.toFixed(1)} µs</strong> measured,{' '}
            {expected[hovered].toFixed(1)} µs by n²
          </>
        )}
      </p>
    </div>
  );
}
