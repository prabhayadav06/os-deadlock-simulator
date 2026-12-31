import { fits } from '../../shared/bankers.js';

// Deadlock detection. Same loop as Banker's, with two differences:
// it looks at what processes are asking for NOW (request), not what they might
// ask for later (need), and whoever cannot finish is deadlocked.
export function detectDeadlock(system) {
  // A process that holds nothing cannot be part of a deadlock.
  const finished = system.alloc.map((row) => row.every((value) => value === 0));
  let free = [...system.avail];

  while (true) {
    const p = system.request.findIndex((row, i) => !finished[i] && fits(row, free));
    if (p === -1) break;
    free = free.map((value, r) => value + system.alloc[p][r]);
    finished[p] = true;
  }

  const all = system.alloc.map((_, p) => p);
  return {
    deadlocked: all.filter((p) => !finished[p]),
    canFinish: all.filter((p) => finished[p]),
  };
}

// Wait-for graph: an edge P -> Q means P wants a resource that has run short
// and Q is holding some of it.
export function waitForEdges(system) {
  const edges = [];
  system.request.forEach((row, p) => {
    system.alloc.forEach((held, q) => {
      if (p === q) return;
      const waitsOnQ = row.some((wanted, r) => wanted > system.avail[r] && held[r] > 0);
      if (waitsOnQ) edges.push({ from: p, to: q });
    });
  });
  return edges;
}
