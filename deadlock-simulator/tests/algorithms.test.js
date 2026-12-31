import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkSafety, requestResources } from '../shared/bankers.js';
import { validateSystem } from '../shared/validate.js';
import { detectDeadlock, waitForEdges } from '../src/lib/detection.js';
import { measure, worstCase } from '../src/lib/benchmark.js';
import { recover } from '../src/lib/recovery.js';
import { SCENARIOS } from '../src/lib/scenarios.js';

const load = (key) => SCENARIOS.find((scenario) => scenario.key === key).system;

test('every built-in scenario is valid', () => {
  for (const { system } of SCENARIOS) assert.deepEqual(validateSystem(system), []);
});

test("Banker's finds a safe order for the textbook example", () => {
  const result = checkSafety(load('safe'));
  assert.equal(result.safe, true);
  assert.deepEqual(result.sequence, [1, 3, 0, 2, 4]);
  assert.deepEqual(result.steps.at(-1).after, [10, 5, 7]); // everything returned
});

test("Banker's reports the unsafe example as unsafe", () => {
  assert.equal(checkSafety(load('unsafe')).safe, false);
});

test('a request is granted only when the system stays safe', () => {
  const system = load('safe');
  const granted = requestResources(system, 1, [1, 0, 2]);
  assert.equal(granted.granted, true);
  assert.deepEqual(granted.system.avail, [2, 3, 0]);
  assert.deepEqual(system.avail, [3, 3, 2]); // the original is not changed

  // Textbook follow-ups, asked after P1's request was granted.
  assert.match(requestResources(granted.system, 4, [3, 3, 0]).reason, /Not enough free/);
  assert.match(requestResources(granted.system, 0, [0, 2, 0]).reason, /no safe order/);
  assert.match(requestResources(system, 1, [2, 0, 0]).reason, /declared maximum/);
});

test('detection finds full, partial and no deadlock', () => {
  assert.deepEqual(detectDeadlock(load('circular')).deadlocked, [0, 1, 2]);
  assert.deepEqual(detectDeadlock(load('partial')).deadlocked, [1, 3]);
  assert.deepEqual(detectDeadlock(load('safe')).deadlocked, []);
  assert.deepEqual(detectDeadlock(load('waiting')).deadlocked, []);
});

test('the wait-for graph shows who waits for whom', () => {
  assert.deepEqual(waitForEdges(load('circular')), [
    { from: 0, to: 1 },
    { from: 1, to: 2 },
    { from: 2, to: 0 },
  ]);
});

test('recovery ends only as many processes as it needs to', () => {
  const victims = (key, strategy) => recover(load(key), strategy).map((step) => step.victims);
  assert.deepEqual(victims('circular', 'all'), [[0, 1, 2]]);
  assert.deepEqual(victims('circular', 'fewest'), [[0]]);
  assert.deepEqual(victims('circular', 'youngest'), [[2]]);
  assert.deepEqual(victims('partial', 'preempt'), [[1]]);
  assert.deepEqual(victims('safe', 'all'), []); // nothing to recover from
});

test('every recovery strategy always finishes with no deadlock', () => {
  const random = (max) => Math.floor(Math.random() * (max + 1));
  const grid = (max) => Array.from({ length: 6 }, () => [random(max), random(max), random(max)]);
  let deadlocks = 0;
  for (let i = 0; i < 300; i++) {
    const system = { names: ['A', 'B', 'C'], alloc: grid(2), request: grid(3), avail: [0, 0, 0] };
    const before = structuredClone(system);
    for (const strategy of ['all', 'fewest', 'youngest', 'preempt']) {
      const steps = recover(system, strategy);
      if (steps.length > 0) deadlocks++;
      assert.deepEqual(steps.at(-1)?.stillDeadlocked ?? [], []);
    }
    assert.deepEqual(system, before);
  }
  assert.ok(deadlocks > 0);
});

test('the benchmark system is safe, and finishes in reverse order', () => {
  assert.deepEqual(checkSafety(worstCase(4)).sequence, [3, 2, 1, 0]);
  assert.ok(measure(20).time > 0);
});
