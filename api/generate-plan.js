// POST /api/generate-plan  { goal, daysPerWeek, level, equipment }
import { generatePlan, validatePlanInput } from '../lib/planner.js';
import { allow, readBody, send } from '../lib/http.js';

export default function handler(req, res) {
  if (!allow(req, res, ['POST'])) return;
  const body = readBody(req);
  if (body === null) return send(res, 400, { error: 'Request body must be valid JSON.' });

  const { errors, input } = validatePlanInput(body);
  if (errors.length) return send(res, 400, { error: errors.join('; '), errors });
  send(res, 200, generatePlan(input));
}
