// GET /api/health  - quick check that the backend is deployed and running.
import { send } from '../lib/http.js';

export default function handler(req, res) {
  send(res, 200, { status: 'ok', time: new Date().toISOString() });
}
