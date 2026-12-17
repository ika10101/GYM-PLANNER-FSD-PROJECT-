// GET /api/exercises?muscle=chest&equipment=dumbbell&level=beginner&q=press
// GET /api/exercises?id=push-up
import { EXERCISES, MUSCLES, EQUIPMENT, LEVELS } from '../lib/exercises.js';
import { allow, send } from '../lib/http.js';

export default function handler(req, res) {
  if (!allow(req, res, ['GET'])) return;
  const { id, muscle, equipment, level, q } = req.query ?? {};

  if (id) {
    const found = EXERCISES.find((e) => e.id === id);
    return found ? send(res, 200, found) : send(res, 404, { error: `No exercise with id "${id}"` });
  }

  const text = String(q ?? '').trim().toLowerCase();
  const results = EXERCISES.filter((e) =>
    (!muscle || e.muscle === muscle) &&
    (!equipment || e.equipment === equipment) &&
    (!level || e.level === level) &&
    (!text || e.name.toLowerCase().includes(text) || e.muscle.includes(text)));

  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=86400');
  send(res, 200, { count: results.length, filters: { muscles: MUSCLES, equipment: EQUIPMENT, levels: LEVELS }, exercises: results });
}
