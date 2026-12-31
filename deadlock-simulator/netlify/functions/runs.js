import { getStore } from '@netlify/blobs';
import { handleRuns } from '../../server/runs.js';

// Netlify runs this on Node.js whenever someone calls /api/runs.
// "strong" means a read always sees the latest save.
export default (request) => handleRuns(request, getStore({ name: 'runs', consistency: 'strong' }));

export const config = { path: ['/api/runs', '/api/runs/:id'] };
