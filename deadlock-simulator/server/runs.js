import { randomUUID } from 'node:crypto';
import { checkSafety } from '../shared/bankers.js';
import { validateSystem } from '../shared/validate.js';

const MAX_RUNS = 50; // per visitor
const MAX_BODY = 20_000; // characters
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const fail = (status, error) => Response.json({ error }, { status });

// The whole API in one function: a Request comes in, a Response goes out.
// The store is passed in, so the tests can use a simple stand-in.
//
//   GET    /api/runs       list this visitor's runs
//   POST   /api/runs       save a run
//   DELETE /api/runs/:id   delete a run
export async function handleRuns(request, store) {
  // Each browser makes up its own random ID, so visitors only see their own runs.
  const visitor = request.headers.get('X-Visitor-Id') ?? '';
  if (!UUID.test(visitor)) return fail(400, 'The visitor ID is missing.');

  const id = new URL(request.url).pathname.split('/')[3]; // the part after /api/runs/
  const runs = (await store.get(visitor, { type: 'json' })) ?? [];

  if (request.method === 'GET' && !id) {
    return Response.json(runs);
  }

  if (request.method === 'POST' && !id) {
    const { run, error } = await readRun(request);
    if (error) return fail(400, error);
    if (runs.length >= MAX_RUNS) {
      return fail(409, `You can keep ${MAX_RUNS} runs. Delete one first.`);
    }
    await store.setJSON(visitor, [run, ...runs]);
    return Response.json(run, { status: 201 });
  }

  if (request.method === 'DELETE' && id) {
    const kept = runs.filter((run) => run.id !== id);
    if (kept.length === runs.length) return fail(404, 'That run does not exist.');
    await store.setJSON(visitor, kept);
    return new Response(null, { status: 204 });
  }

  return fail(405, 'That is not something this API can do.');
}

// Reads and checks the request body. Returns either { run } or { error }.
async function readRun(request) {
  const text = await request.text();
  if (text.length > MAX_BODY) return { error: 'That run is too big to save.' };

  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return { error: 'The request could not be read.' };
  }

  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (name.length < 1 || name.length > 60) {
    return { error: 'Give the run a name of 1 to 60 characters.' };
  }
  const errors = validateSystem(body.system);
  if (errors.length > 0) return { error: errors[0] };

  // Work out the result here instead of trusting what the browser says.
  const { safe, sequence } = checkSafety(body.system);
  const { names, alloc, max, avail, request: waiting } = body.system;
  return {
    run: {
      id: randomUUID(),
      name,
      createdAt: new Date().toISOString(),
      safe,
      sequence,
      system: { names, alloc, max, avail, request: waiting },
    },
  };
}
