import { motion } from 'motion/react';

const SIZE = 380;

// Turns an angle and a distance from the centre into x and y.
function place(angle, distance) {
  return { x: SIZE / 2 + distance * Math.cos(angle), y: SIZE / 2 + distance * Math.sin(angle) };
}

export default function DiningTable({ table }) {
  const count = table.philosophers.length;
  const seatAngle = (i) => (2 * Math.PI * i) / count - Math.PI / 2;

  // A free fork lies between two seats. A held fork moves in front of its holder:
  // fork i to the left of philosopher i, fork i + 1 to the right.
  function forkAngle(fork) {
    const holder = table.forks[fork];
    if (holder === null) return seatAngle(fork) - Math.PI / count;
    return seatAngle(holder) + (holder === fork ? -0.17 : 0.17);
  }

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-full" role="img" aria-label="Dining table">
      <circle cx={SIZE / 2} cy={SIZE / 2} r="118" className="fill-none stroke-ink" strokeWidth="1.5" />
      {table.deadlocked && (
        <text x={SIZE / 2} y={SIZE / 2} textAnchor="middle" dominantBaseline="central" className="fill-stuck text-xl font-bold">
          Deadlock
        </text>
      )}

      {table.philosophers.map((person, i) => {
        const { x, y } = place(seatAngle(i), 150);
        const meals = place(seatAngle(i), 184);
        const eating = person.status === 'eating';
        return (
          <g key={i}>
            <motion.circle
              cx={x}
              cy={y}
              r="22"
              strokeWidth="2"
              strokeDasharray={person.status === 'hungry' ? '4 3' : undefined}
              className={`${eating ? 'fill-mark' : 'fill-page'} ${table.deadlocked ? 'stroke-stuck' : 'stroke-ink'}`}
              initial={false}
              animate={{ scale: eating ? 1.12 : 1 }}
            />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" className="fill-ink font-medium">
              P{i}
            </text>
            <text x={meals.x} y={meals.y} textAnchor="middle" dominantBaseline="central" className="fill-soft text-xs">
              {person.meals}
            </text>
          </g>
        );
      })}

      {/* Motion slides each fork to its new place whenever its holder changes. */}
      {table.forks.map((holder, fork) => {
        const angle = forkAngle(fork);
        return (
          <motion.g
            key={fork}
            initial={false}
            animate={place(angle, 96)}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          >
            {/* Turned so that every fork points at the middle of the table. */}
            <path
              d="M0 17 V-3 M-5 -16 V-8 Q-5 -3 0 -3 Q5 -3 5 -8 V-16 M0 -16 V-3"
              transform={`rotate(${(angle * 180) / Math.PI - 90})`}
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              className={holder === null ? 'stroke-line' : 'stroke-ink'}
            />
            <text x={-30 * Math.cos(angle)} y={-30 * Math.sin(angle)} textAnchor="middle" dominantBaseline="central" className="fill-soft text-xs">
              {fork}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
