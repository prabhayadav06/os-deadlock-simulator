import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { handleRuns } from '../server/runs.js';
import { SCENARIOS } from '../src/lib/scenarios.js';

const ALICE = '11111111-1111-4111-8111-111111111111';
const BOB = '22222222-2222-4222-8222-222222222222';
const { system } = SCENARIOS[0];

// A stand-in for Netlify's storage that just keeps things in memory.
let data;
const store = {
  get: async (key) => data.get(key) ?? null,
  setJSON: async (key, value) => data.set(key, structuredClone(value)),
};
beforeEach(() => (data = new Map()));

function call(visitor, method, path = '', body) {
  const headers = visitor ? { 'X-Visitor-Id': visitor } : {};
  return handleRuns(new Request(`http://test/api/runs${path}`, { method, headers, body }), store);
}
const save = (visitor, name = 'Run') => call(visitor, 'POST', '', JSON.stringify({ name, system, safe: false }));

test('save, list and delete a run', async () => {
  const saved = await save(ALICE, ' First run ');
  assert.equal(saved.status, 201);
  const run = await saved.json();
  assert.equal(run.name, 'First run');
  assert.equal(run.safe, true); // worked out by the server, not taken from the body

  assert.deepEqual(await (await call(ALICE, 'GET')).json(), [run]);
  assert.equal((await call(ALICE, 'DELETE', `/${run.id}`)).status, 204);
  assert.equal((await call(ALICE, 'DELETE', `/${run.id}`)).status, 404);
  assert.deepEqual(await (await call(ALICE, 'GET')).json(), []);
});

test("visitors cannot see or delete each other's runs", async () => {
  const run = await (await save(ALICE)).json();
  assert.deepEqual(await (await call(BOB, 'GET')).json(), []);
  assert.equal((await call(BOB, 'DELETE', `/${run.id}`)).status, 404);
  assert.equal((await (await call(ALICE, 'GET')).json()).length, 1);
});

test('bad input gets a 400 and is not saved', async () => {
  const badBodies = [
    'not json',
    'null',
    '{}',
    JSON.stringify({ name: '', system }),
    JSON.stringify({ name: 'x', system: { ...system, avail: [-1, 0, 0] } }),
    JSON.stringify({ name: 'x', system: { ...system, max: [[1]] } }),
    JSON.stringify({ name: 'x', system: { ...system, alloc: system.max, max: system.alloc } }),
    JSON.stringify({ name: 'x', system, extra: 'x'.repeat(30_000) }),
  ];
  for (const body of badBodies) assert.equal((await call(ALICE, 'POST', '', body)).status, 400, body.slice(0, 80));
  assert.equal(data.size, 0);
});

test('needs a visitor ID, a known method and room for more', async () => {
  assert.equal((await call(null, 'GET')).status, 400);
  assert.equal((await call('../someone', 'GET')).status, 400);
  assert.equal((await call(ALICE, 'PUT')).status, 405);
  for (let i = 0; i < 50; i++) assert.equal((await save(ALICE)).status, 201);
  assert.equal((await save(ALICE)).status, 409);
});
