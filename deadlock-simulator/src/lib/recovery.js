import { detectDeadlock } from './detection.js';

// Ways to break a deadlock once it has happened.
export const RECOVERY = {
  all: {
    label: 'End every deadlocked process',
    note: 'Certain to work, but all of their progress is lost.',
  },
  fewest: {
    label: 'End one at a time, fewest resources first',
    note: 'Checks again after each one, so it may save some processes.',
  },
  youngest: {
    label: 'End one at a time, newest first',
    note: 'The highest number counts as newest. It has probably done the least work.',
  },
  preempt: {
    label: 'Take resources back, one process at a time',
    note: 'Nobody is ended. The process rolls back and must ask for its resources again.',
  },
};

const total = (row) => row.reduce((sum, value) => sum + value, 0);
const add = (a, b) => a.map((value, r) => value + b[r]);

// Pick who loses out next.
function chooseVictim(system, deadlocked, strategy) {
  if (strategy === 'youngest') return deadlocked.at(-1);
  return deadlocked.reduce((best, p) =>
    total(system.alloc[p]) < total(system.alloc[best]) ? p : best
  );
}

// Take everything from process p. If it is only rolled back (not ended), what
// it lost is added to what it is waiting for.
function release(system, p, ended) {
  const nothing = system.names.map(() => 0);
  const replaceRow = (matrix, row) => matrix.map((old, i) => (i === p ? row : old));
  return {
    ...system,
    avail: add(system.avail, system.alloc[p]),
    alloc: replaceRow(system.alloc, nothing),
    request: replaceRow(system.request, ended ? nothing : add(system.request[p], system.alloc[p])),
  };
}

// Repeats "pick a victim, free its resources, check again" until no deadlock is left.
export function recover(system, strategy) {
  const steps = [];
  let { deadlocked } = detectDeadlock(system);

  while (deadlocked.length > 0) {
    const victims =
      strategy === 'all' ? deadlocked : [chooseVictim(system, deadlocked, strategy)];

    for (const p of victims) system = release(system, p, strategy !== 'preempt');

    deadlocked = detectDeadlock(system).deadlocked;
    steps.push({ victims, avail: system.avail, stillDeadlocked: deadlocked });
  }

  return steps;
}
