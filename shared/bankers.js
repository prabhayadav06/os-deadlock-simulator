// Banker's Algorithm. Used by the React app and by the Node.js server.
//
// A "system" is a plain object:
//   names:   ['A', 'B', 'C']   one name per resource type
//   alloc:   alloc[p][r]       units of resource r that process p holds now
//   max:     max[p][r]         most units of r that process p may ever hold
//   avail:   avail[r]          free units of r
//   request: request[p][r]     units of r that process p is waiting for now

// Need = Max - Allocation: what each process could still ask for.
export function computeNeed(system) {
  return system.max.map((row, p) => row.map((value, r) => value - system.alloc[p][r]));
}

// True when every number in `wanted` fits inside `free`.
export function fits(wanted, free) {
  return wanted.every((value, r) => value <= free[r]);
}

// Look for an order in which every process can finish.
export function checkSafety(system) {
  const need = computeNeed(system);
  const finished = system.alloc.map(() => false);
  const steps = [];
  let free = [...system.avail];

  while (true) {
    // Find the first unfinished process whose need fits in the free resources.
    const p = need.findIndex((row, i) => !finished[i] && fits(row, free));
    if (p === -1) break;

    // It can run to completion, and then it gives back everything it holds.
    const before = free;
    free = free.map((value, r) => value + system.alloc[p][r]);
    finished[p] = true;
    steps.push({ process: p, need: need[p], before, released: system.alloc[p], after: free });
  }

  return {
    safe: finished.every(Boolean),
    sequence: steps.map((step) => step.process),
    steps,
  };
}

// Resource-request algorithm: pretend to grant, then keep it only if still safe.
export function requestResources(system, p, wanted) {
  if (!fits(wanted, computeNeed(system)[p])) {
    return { granted: false, reason: `P${p} is asking for more than its declared maximum.` };
  }
  if (!fits(wanted, system.avail)) {
    return { granted: false, reason: `Not enough free resources right now, so P${p} must wait.` };
  }

  const next = {
    ...system,
    avail: system.avail.map((value, r) => value - wanted[r]),
    alloc: system.alloc.map((row, i) =>
      i === p ? row.map((value, r) => value + wanted[r]) : row
    ),
  };
  const result = checkSafety(next);

  if (!result.safe) {
    return { granted: false, reason: `Granting this would leave no safe order, so P${p} must wait.` };
  }
  return { granted: true, reason: 'The system stays safe.', sequence: result.sequence, system: next };
}
