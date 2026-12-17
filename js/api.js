// Thin wrapper around the serverless API in /api.

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* non-JSON response */ }
  if (!res.ok) throw new Error(data?.error || `Request failed (${res.status})`);
  return data;
}

let exerciseCache = null;

export const api = {
  // The full library is small, so fetch it once and filter in the browser.
  async exercises() {
    if (!exerciseCache) {
      exerciseCache = request('/api/exercises').catch((err) => {
        exerciseCache = null;
        throw err;
      });
    }
    return exerciseCache;
  },
  generatePlan(answers) {
    return request('/api/generate-plan', { method: 'POST', body: JSON.stringify(answers) });
  },
  nutrition(details) {
    return request('/api/nutrition', { method: 'POST', body: JSON.stringify(details) });
  },
};
