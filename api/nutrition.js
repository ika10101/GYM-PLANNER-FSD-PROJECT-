// POST /api/nutrition  { weightKg, heightCm, age, sex, activity, goal }
import { calculateNutrition, validateNutritionInput } from '../lib/nutrition.js';
import { allow, readBody, send } from '../lib/http.js';

export default function handler(req, res) {
  if (!allow(req, res, ['POST'])) return;
  const body = readBody(req);
  if (body === null) return send(res, 400, { error: 'Request body must be valid JSON.' });

  const { errors, input } = validateNutritionInput(body);
  if (errors.length) return send(res, 400, { error: errors.join('; '), errors });
  send(res, 200, calculateNutrition(input));
}
