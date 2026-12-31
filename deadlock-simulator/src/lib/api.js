// Every call to the Node.js API goes through this file.

// A random ID kept in this browser. The server files our runs under it.
function getVisitorId() {
  let id = localStorage.getItem('visitor-id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('visitor-id', id);
  }
  return id;
}

async function call(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Visitor-Id': getVisitorId() },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection.');
  }
  if (response.status === 204) return null;

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    throw new Error(data?.error ?? 'The server did not answer properly. Try again.');
  }
  return data;
}

export const listRuns = () => call('GET', '/runs');
export const saveRun = (name, system) => call('POST', '/runs', { name, system });
export const deleteRun = (id) => call('DELETE', `/runs/${id}`);
