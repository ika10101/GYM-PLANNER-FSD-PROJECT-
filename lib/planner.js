// Builds a weekly training plan from a few answers. Pure function: no I/O.
import { EXERCISES, EQUIPMENT_ACCESS, LEVELS } from './exercises.js';

export const GOALS = {
  strength:    { label: 'Build strength',   sets: 5, reps: '5',     rest: 180 },
  muscle:      { label: 'Build muscle',     sets: 4, reps: '8-12',  rest: 90 },
  fat_loss:    { label: 'Lose fat',         sets: 3, reps: '12-15', rest: 45 },
  general:     { label: 'General fitness',  sets: 3, reps: '10',    rest: 60 },
};

// Which muscles each kind of session trains, in the order they are done.
const SESSIONS = {
  full:  { title: 'Full Body', muscles: ['quads', 'chest', 'back', 'hamstrings', 'shoulders', 'core'] },
  upper: { title: 'Upper Body', muscles: ['chest', 'back', 'shoulders', 'back', 'biceps', 'triceps'] },
  lower: { title: 'Lower Body', muscles: ['quads', 'hamstrings', 'glutes', 'quads', 'calves', 'core'] },
  push:  { title: 'Push', muscles: ['chest', 'shoulders', 'chest', 'shoulders', 'triceps', 'triceps'] },
  pull:  { title: 'Pull', muscles: ['back', 'back', 'shoulders', 'biceps', 'biceps', 'core'] },
  legs:  { title: 'Legs', muscles: ['quads', 'hamstrings', 'glutes', 'quads', 'calves', 'core'] },
};

// Training split and which weekday each session lands on (0 = Monday).
const SPLITS = {
  2: { name: 'Full Body A/B', days: [[0, 'full'], [3, 'full']] },
  3: { name: 'Full Body x3', days: [[0, 'full'], [2, 'full'], [4, 'full']] },
  4: { name: 'Upper / Lower', days: [[0, 'upper'], [1, 'lower'], [3, 'upper'], [4, 'lower']] },
  5: { name: 'Push / Pull / Legs + Upper / Lower', days: [[0, 'push'], [1, 'pull'], [2, 'legs'], [4, 'upper'], [5, 'lower']] },
  6: { name: 'Push / Pull / Legs x2', days: [[0, 'push'], [1, 'pull'], [2, 'legs'], [3, 'push'], [4, 'pull'], [5, 'legs']] },
};

export const WEEKDAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function validatePlanInput(body = {}) {
  const errors = [];
  const goal = body.goal ?? 'general';
  const days = Number(body.daysPerWeek ?? 3);
  const level = body.level ?? 'beginner';
  const equipment = body.equipment ?? 'gym';
  if (!GOALS[goal]) errors.push(`goal must be one of: ${Object.keys(GOALS).join(', ')}`);
  if (!SPLITS[days]) errors.push('daysPerWeek must be a whole number from 2 to 6');
  if (!LEVELS.includes(level)) errors.push(`level must be one of: ${LEVELS.join(', ')}`);
  if (!EQUIPMENT_ACCESS[equipment]) errors.push(`equipment must be one of: ${Object.keys(EQUIPMENT_ACCESS).join(', ')}`);
  return { errors, input: { goal, daysPerWeek: days, level, equipment } };
}

export function generatePlan({ goal, daysPerWeek, level, equipment }) {
  const scheme = GOALS[goal];
  const split = SPLITS[daysPerWeek];
  const allowedEquipment = EQUIPMENT_ACCESS[equipment];
  const maxLevel = LEVELS.indexOf(level);

  // Candidate exercises per muscle: ones that suit the level, then harder ones as a fallback.
  const pool = (muscle) => {
    const ok = EXERCISES.filter((e) => e.muscle === muscle && allowedEquipment.includes(e.equipment));
    const fit = ok.filter((e) => LEVELS.indexOf(e.level) <= maxLevel);
    return { fit, rest: ok.filter((e) => !fit.includes(e)) };
  };

  // Count how many times each session type has been used, so repeated
  // sessions (e.g. the second Push day) pick different exercises.
  const seen = {};
  const plan = Object.fromEntries(WEEKDAYS.map((d) => [d, { title: 'Rest', items: [] }]));

  for (const [dayIndex, kind] of split.days) {
    const session = SESSIONS[kind];
    const round = (seen[kind] = (seen[kind] ?? -1) + 1);
    const used = new Set();
    const perMuscleCount = {};
    const items = [];

    for (const muscle of session.muscles) {
      const { fit, rest } = pool(muscle);
      let candidates = fit.filter((e) => !used.has(e.id));
      if (!candidates.length) candidates = rest.filter((e) => !used.has(e.id));
      if (!candidates.length) continue;
      const n = (perMuscleCount[muscle] = (perMuscleCount[muscle] ?? -1) + 1);
      const pick = candidates[(round + n) % candidates.length];
      used.add(pick.id);
      const isCore = muscle === 'core';
      items.push({
        exerciseId: pick.id,
        name: pick.name,
        muscle: pick.muscle,
        sets: isCore ? 3 : scheme.sets,
        reps: isCore ? (pick.id === 'plank' ? '30-45 s' : '12-15') : scheme.reps,
        rest: isCore ? 45 : scheme.rest,
      });
    }

    if (goal === 'fat_loss' || goal === 'general') {
      const cardio = pool('cardio').fit;
      if (cardio.length) {
        const pick = cardio[round % cardio.length];
        items.push({
          exerciseId: pick.id, name: pick.name, muscle: 'cardio',
          sets: 1, reps: goal === 'fat_loss' ? '15-20 min' : '10 min', rest: 0,
        });
      }
    }

    const repeats = split.days.filter(([, k]) => k === kind).length > 1;
    const letter = repeats ? ` ${String.fromCharCode(65 + round)}` : '';
    plan[WEEKDAYS[dayIndex]] = { title: session.title + letter, items };
  }

  return {
    summary: {
      split: split.name,
      goal: scheme.label,
      daysPerWeek,
      level,
      equipment,
      tips: tipsFor(goal, level),
    },
    plan,
  };
}

function tipsFor(goal, level) {
  const tips = [
    'Warm up for 5–10 minutes before each session.',
    'When you hit the top of the rep range on every set, add a little weight next time.',
  ];
  if (goal === 'strength') tips.push('Rest fully between heavy sets; quality matters more than speed.');
  if (goal === 'muscle') tips.push('Finish most sets 1–2 reps short of failure.');
  if (goal === 'fat_loss') tips.push('Keep rests short and pair training with a modest calorie deficit.');
  if (level === 'beginner') tips.push('Learn each movement with light weight before going heavy.');
  return tips;
}
