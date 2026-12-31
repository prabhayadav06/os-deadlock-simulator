// Checks a system before we use it. Returns a list of problems (empty = valid).
// The server uses this too, because it cannot trust what a client sends.

export const LIMITS = { processes: 10, resources: 6 };

const isCount = (value) => Number.isInteger(value) && value >= 0 && value <= 999;
const isRow = (row, length) => Array.isArray(row) && row.length === length && row.every(isCount);

export function validateSystem(system) {
  const names = system?.names;
  if (!Array.isArray(names) || names.length < 1 || names.length > LIMITS.resources) {
    return [`There must be 1 to ${LIMITS.resources} resource types.`];
  }
  if (!names.every((name) => typeof name === 'string' && name.length >= 1 && name.length <= 12)) {
    return ['Each resource needs a name of 1 to 12 characters.'];
  }

  const count = Array.isArray(system.alloc) ? system.alloc.length : 0;
  if (count < 1 || count > LIMITS.processes) {
    return [`There must be 1 to ${LIMITS.processes} processes.`];
  }

  for (const key of ['alloc', 'max', 'request']) {
    const matrix = system[key];
    const ok =
      Array.isArray(matrix) &&
      matrix.length === count &&
      matrix.every((row) => isRow(row, names.length));
    if (!ok) return [`"${key}" must be a ${count} by ${names.length} grid of whole numbers, 0 or more.`];
  }
  if (!isRow(system.avail, names.length)) {
    return ['"avail" must hold one whole number, 0 or more, per resource.'];
  }

  const errors = [];
  system.alloc.forEach((row, p) =>
    row.forEach((held, r) => {
      if (held > system.max[p][r]) {
        errors.push(`P${p} holds ${held} of ${names[r]} but its maximum is ${system.max[p][r]}.`);
      }
    })
  );
  return errors;
}
