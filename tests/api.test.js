// Run with: npm test   (uses Node's built-in test runner, no installs needed)
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import exercises from '../api/exercises.js';
import generatePlanHandler from '../api/generate-plan.js';
import nutrition from '../api/nutrition.js';
import { EXERCISES, MUSCLES } from '../lib/exercises.js';
import { generatePlan, WEEKDAYS } from '../lib/planner.js';

// Calls a handler the way Vercel would and returns { status, body }.
function call(handler, { method = 'GET', query = {}, body } = {}) {
  const headers = {};
  let status = 200;
  let out = '';
  const res = {
    set statusCode(v) { status = v; },
    get statusCode() { return status; },
    setHeader: (k, v) => { headers[k] = v; },
    end: (s) => { out = s; },
  };
  handler({ method, query, body }, res);
  return { status, headers, body: JSON.parse(out) };
}

test('exercise ids are unique and every muscle has exercises', () => {
  const ids = EXERCISES.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const m of MUSCLES) assert.ok(EXERCISES.some((e) => e.muscle === m), m);
});

test('GET /api/exercises filters', () => {
  const all = call(exercises);
  assert.equal(all.status, 200);
  assert.equal(all.body.count, EXERCISES.length);
  const chest = call(exercises, { query: { muscle: 'chest', equipment: 'bodyweight' } });
  assert.ok(chest.body.count > 0);
  assert.ok(chest.body.exercises.every((e) => e.muscle === 'chest' && e.equipment === 'bodyweight'));
  assert.equal(call(exercises, { query: { q: 'squat' } }).body.exercises.every((e) => /squat/i.test(e.name)), true);
  assert.equal(call(exercises, { query: { id: 'push-up' } }).body.name, 'Push-up');
  assert.equal(call(exercises, { query: { id: 'nope' } }).status, 404);
  assert.equal(call(exercises, { method: 'POST' }).status, 405);
});

test('every split, goal, level and equipment combination produces a full plan', () => {
  for (const goal of ['strength', 'muscle', 'fat_loss', 'general']) {
    for (const daysPerWeek of [2, 3, 4, 5, 6]) {
      for (const level of ['beginner', 'intermediate', 'advanced']) {
        for (const equipment of ['gym', 'home', 'bodyweight']) {
          const { plan } = generatePlan({ goal, daysPerWeek, level, equipment });
          const training = WEEKDAYS.filter((d) => plan[d].items.length);
          assert.equal(training.length, daysPerWeek, `${goal}/${daysPerWeek}/${level}/${equipment}`);
          for (const d of training) {
            assert.ok(plan[d].items.length >= 5, `${d} too short`);
            const ids = plan[d].items.map((i) => i.exerciseId);
            assert.equal(new Set(ids).size, ids.length, `duplicate exercise on ${d}`);
            for (const i of plan[d].items) {
              const ex = EXERCISES.find((e) => e.id === i.exerciseId);
              if (equipment === 'bodyweight') assert.equal(ex.equipment, 'bodyweight');
            }
          }
        }
      }
    }
  }
});

test('POST /api/generate-plan validates input', () => {
  const ok = call(generatePlanHandler, { method: 'POST', body: { goal: 'muscle', daysPerWeek: 4, level: 'beginner', equipment: 'gym' } });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.summary.split, 'Upper / Lower');
  assert.equal(ok.body.plan.mon.title, 'Upper Body A');
  assert.equal(ok.body.plan.thu.title, 'Upper Body B');
  assert.notDeepEqual(ok.body.plan.mon.items.map((i) => i.exerciseId), ok.body.plan.thu.items.map((i) => i.exerciseId));
  assert.equal(call(generatePlanHandler, { method: 'POST', body: { daysPerWeek: 9 } }).status, 400);
  assert.equal(call(generatePlanHandler, { method: 'POST', body: '{bad json' }).status, 400);
  assert.equal(call(generatePlanHandler, { method: 'GET' }).status, 405);
});

test('POST /api/nutrition calculates targets', () => {
  const r = call(nutrition, { method: 'POST', body: { weightKg: 80, heightCm: 180, age: 30, sex: 'male', activity: 'moderate', goal: 'maintain' } });
  assert.equal(r.status, 200);
  assert.equal(r.body.bmi, 24.7);
  assert.equal(r.body.bmr, 1780); // 800 + 1125 - 150 + 5
  assert.equal(r.body.tdee, 2759);
  assert.equal(r.body.macros.proteinG, 128);
  const bad = call(nutrition, { method: 'POST', body: { weightKg: 5, heightCm: 180, age: 30, sex: 'x' } });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.errors.length >= 2);
});

test('every demo photo exists in /media', () => {
  const withPhotos = EXERCISES.filter((e) => e.images.length);
  assert.ok(withPhotos.length >= 70);
  for (const e of withPhotos) {
    for (const src of e.images) assert.ok(existsSync(new URL(`..${src}`, import.meta.url)), src);
  }
  for (const e of EXERCISES) assert.match(e.videoUrl, /^https:\/\/www\.youtube\.com\/results\?search_query=/);
});
