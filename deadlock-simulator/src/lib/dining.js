// Dining Philosophers, written as plain functions so it can be tested
// without a browser. tick() takes the current table and returns the next one.
//
// Philosopher i sits between fork i (left) and fork i+1 (right).
// forks[f] is null when fork f is free, otherwise the philosopher holding it.

export const STRATEGIES = {
  naive: {
    label: 'Naive',
    note: 'Everyone picks up the left fork first. If all of them do it together, each holds one fork and waits forever.',
  },
  asymmetric: {
    label: 'Asymmetric',
    note: 'Odd-numbered philosophers pick up the right fork first. The circle of waiting can never close.',
  },
  waiter: {
    label: 'Waiter',
    note: 'A waiter lets at most n − 1 philosophers hold forks at once, so someone can always get a second fork.',
  },
};

function randomBetween(low, high) {
  return low + Math.floor(Math.random() * (high - low + 1));
}

export function createTable(count) {
  return {
    step: 0,
    deadlocked: false,
    forks: Array(count).fill(null),
    philosophers: Array.from({ length: count }, () => ({
      status: 'thinking', // thinking -> hungry -> eating -> thinking
      timer: randomBetween(5, 15), // everyone gets hungry at about the same time
      meals: 0,
    })),
    log: [],
  };
}

// Which fork does philosopher i reach for first, and which second?
export function forkOrder(i, count, strategy) {
  const left = i;
  const right = (i + 1) % count;
  return strategy === 'asymmetric' && i % 2 === 1 ? [right, left] : [left, right];
}

// Deadlock = every philosopher holds exactly one fork, so nobody can move.
export function isDeadlocked(forks) {
  return forks.every((holder) => holder !== null) && new Set(forks).size === forks.length;
}

export function tick(table, strategy) {
  if (table.deadlocked) return table;

  // Copy first: React needs a new object to notice the change.
  const next = {
    ...table,
    step: table.step + 1,
    forks: [...table.forks],
    philosophers: table.philosophers.map((person) => ({ ...person })),
    log: [...table.log],
  };
  const { forks, philosophers } = next;
  const count = philosophers.length;
  const say = (text) => next.log.unshift({ step: next.step, text });

  philosophers.forEach((person, i) => {
    person.timer -= 1;
    if (person.timer > 0) return;

    const [first, second] = forkOrder(i, count, strategy);

    if (person.status === 'thinking') {
      person.status = 'hungry';
      say(`P${i} is hungry`);
    } else if (person.status === 'eating') {
      forks[first] = null;
      forks[second] = null;
      person.status = 'thinking';
      person.timer = randomBetween(15, 40);
      say(`P${i} put both forks down`);
    } else if (forks[first] !== i) {
      // Hungry, holding nothing: try for the first fork.
      const holders = new Set(forks.filter((holder) => holder !== null)).size;
      const allowed = strategy !== 'waiter' || holders < count - 1;
      if (forks[first] === null && allowed) {
        forks[first] = i;
        person.timer = randomBetween(15, 25); // pause before reaching for the second
        say(`P${i} picked up fork ${first}`);
      }
    } else if (forks[second] === null) {
      // Hungry, holding one fork: take the second and eat.
      forks[second] = i;
      person.status = 'eating';
      person.timer = randomBetween(15, 30);
      person.meals += 1;
      say(`P${i} picked up fork ${second} and is eating`);
    }
  });

  if (isDeadlocked(forks)) {
    next.deadlocked = true;
    say('Deadlock: everyone holds one fork and waits for the next');
  }

  next.log = next.log.slice(0, 40);
  return next;
}
