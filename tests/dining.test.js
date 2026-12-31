import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTable, tick } from '../src/lib/dining.js';

function play(count, strategy, steps) {
  let table = createTable(count);
  for (let i = 0; i < steps && !table.deadlocked; i++) table = tick(table, strategy);
  return table;
}

for (const count of [3, 4, 5, 6, 7]) {
  test(`naive deadlocks with ${count} philosophers`, () => {
    for (let run = 0; run < 50; run++) assert.equal(play(count, 'naive', 5000).deadlocked, true);
  });

  for (const strategy of ['asymmetric', 'waiter']) {
    test(`${strategy} never deadlocks with ${count} philosophers, and everyone eats`, () => {
      for (let run = 0; run < 30; run++) {
        const table = play(count, strategy, 5000);
        assert.equal(table.deadlocked, false);
        assert.ok(table.philosophers.every((person) => person.meals > 0));
      }
    });
  }
}

test('tick does not change the table it was given', () => {
  const table = createTable(5);
  const copy = structuredClone(table);
  tick(table, 'naive');
  assert.deepEqual(table, copy);
});
