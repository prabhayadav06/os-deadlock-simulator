// Ready-made systems to load from the Setup page.
const zeros = (rows, cols) => Array.from({ length: rows }, () => Array(cols).fill(0));

export const SCENARIOS = [
  {
    key: 'safe',
    label: 'Safe state',
    description: 'The textbook example. A safe order exists.',
    system: {
      names: ['A', 'B', 'C'],
      alloc: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
      max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
      avail: [3, 3, 2],
      request: zeros(5, 3),
    },
  },
  {
    key: 'unsafe',
    label: 'Unsafe state',
    description: 'Nothing is free and nobody can finish if they ask for their maximum.',
    system: {
      names: ['A', 'B', 'C'],
      alloc: [[0, 1, 0], [3, 0, 2], [3, 0, 2], [2, 1, 1]],
      max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [4, 2, 2]],
      avail: [0, 0, 0],
      request: zeros(4, 3),
    },
  },
  {
    key: 'circular',
    label: 'Circular deadlock',
    description: 'Three processes each hold one resource and wait for the next one.',
    system: {
      names: ['X', 'Y', 'Z'],
      alloc: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
      max: [[1, 1, 0], [0, 1, 1], [1, 0, 1]],
      avail: [0, 0, 0],
      request: [[0, 1, 0], [0, 0, 1], [1, 0, 0]],
    },
  },
  {
    key: 'partial',
    label: 'Partial deadlock',
    description: 'P1 and P3 block each other, while P0 and P2 can still finish.',
    system: {
      names: ['R', 'S', 'T'],
      alloc: [[0, 0, 1], [1, 0, 0], [0, 0, 1], [0, 1, 0]],
      max: [[0, 0, 2], [1, 1, 0], [0, 0, 2], [1, 1, 0]],
      avail: [0, 0, 0],
      request: [[0, 0, 0], [0, 1, 0], [0, 0, 1], [1, 0, 0]],
    },
  },
  {
    key: 'waiting',
    label: 'Waiting, no deadlock',
    description: 'P0 and P1 are waiting, but what they want is free.',
    system: {
      names: ['A', 'B'],
      alloc: [[1, 0], [0, 1], [1, 1]],
      max: [[2, 1], [1, 2], [2, 2]],
      avail: [2, 2],
      request: [[0, 1], [1, 0], [0, 0]],
    },
  },
  {
    key: 'large',
    label: 'Larger system',
    description: 'Six processes and four resource types.',
    system: {
      names: ['A', 'B', 'C', 'D'],
      alloc: [[0, 0, 1, 2], [1, 0, 0, 0], [1, 3, 5, 4], [0, 6, 3, 2], [0, 0, 1, 4], [0, 0, 0, 1]],
      max: [[0, 0, 1, 2], [1, 7, 5, 0], [2, 3, 5, 6], [0, 6, 5, 2], [0, 6, 5, 6], [0, 0, 0, 2]],
      avail: [1, 5, 2, 0],
      request: zeros(6, 4),
    },
  },
];
