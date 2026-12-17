// Small helpers shared by the serverless functions in /api.

export function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export function allow(req, res, methods) {
  if (methods.includes(req.method)) return true;
  res.setHeader('Allow', methods.join(', '));
  send(res, 405, { error: `Method ${req.method} not allowed. Use ${methods.join(' or ')}.` });
  return false;
}

// Vercel parses JSON bodies for us, but reading req.body throws on malformed JSON.
export function readBody(req) {
  try {
    const body = req.body;
    if (typeof body === 'string') return body ? JSON.parse(body) : {};
    return body ?? {};
  } catch {
    return null;
  }
}
