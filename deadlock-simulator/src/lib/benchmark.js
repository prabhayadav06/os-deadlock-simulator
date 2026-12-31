import { checkSafety } from '../../shared/bankers.js';

export const SIZES = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200];

// The slowest kind of system for Banker's: only the LAST unfinished process can
// ever run, so every round has to scan past all the others first.
export function worstCase(count) {
  const rows = Array.from({ length: count }, (_, p) => p);
  return {
    names: ['A', 'B', 'C'],
    alloc: rows.map(() => [0, 0, 1]),
    max: rows.map((p) => [0, 0, count - p]), // so need = count - 1 - p
    avail: [0, 0, 0],
  };
}

// Average time of one check, in microseconds. One check is too short for the
// browser's clock, so we repeat it for a few milliseconds and divide.
function timeOnce(system) {
  const start = performance.now();
  let checks = 0;
  while (performance.now() - start < 8) {
    checkSafety(system);
    checks += 1;
  }
  return ((performance.now() - start) * 1000) / checks;
}

export function measure(count) {
  const system = worstCase(count);
  const times = Array.from({ length: 5 }, () => timeOnce(system));
  times.sort((a, b) => a - b);
  return { count, time: times[2] }; // the middle one, so a single hiccup is ignored
}
