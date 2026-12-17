// All of the user's own data lives in localStorage, so it survives reloads and
// works on Vercel without a database. Export/Import moves it between devices.
import { WEEKDAYS, uid } from './utils.js';

const KEY = 'fitjournal:v1';
const OLD_KEY = 'ironplan:v1'; // name used before the rename; read once so no data is lost

function emptyPlan() {
  return Object.fromEntries(WEEKDAYS.map((d) => [d, { title: 'Rest', items: [] }]));
}

function blank() {
  return { version: 1, plan: emptyPlan(), planSummary: null, logs: [], bodyweight: [], profile: {} };
}

function normalize(raw) {
  const s = { ...blank(), ...(raw && typeof raw === 'object' ? raw : {}) };
  const plan = emptyPlan();
  for (const d of WEEKDAYS) {
    const day = s.plan?.[d];
    if (day && Array.isArray(day.items)) plan[d] = { title: String(day.title || 'Rest'), items: day.items };
  }
  s.plan = plan;
  s.logs = Array.isArray(s.logs) ? s.logs : [];
  s.bodyweight = Array.isArray(s.bodyweight) ? s.bodyweight : [];
  s.profile = s.profile && typeof s.profile === 'object' ? s.profile : {};
  return s;
}

let state = load();

function load() {
  try {
    return normalize(JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY)));
  } catch {
    return blank();
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Could not save data', err);
  }
}

export const store = {
  get: () => state,

  // ----- Plan -----
  setPlan(plan, summary = null) {
    state.plan = normalize({ plan }).plan;
    state.planSummary = summary;
    save();
  },
  setDayTitle(day, title) {
    state.plan[day].title = title.trim() || 'Rest';
    save();
  },
  addPlanItem(day, item) {
    const d = state.plan[day];
    if (d.title === 'Rest') d.title = 'Workout';
    d.items.push(item);
    save();
  },
  updatePlanItem(day, index, patch) {
    Object.assign(state.plan[day].items[index], patch);
    save();
  },
  movePlanItem(day, index, dir) {
    const items = state.plan[day].items;
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    [items[index], items[j]] = [items[j], items[index]];
    save();
  },
  removePlanItem(day, index) {
    state.plan[day].items.splice(index, 1);
    save();
  },
  clearDay(day) {
    state.plan[day] = { title: 'Rest', items: [] };
    save();
  },

  // ----- Workout log -----
  addLog(log) {
    state.logs.push({ id: uid(), ...log });
    state.logs.sort((a, b) => a.date.localeCompare(b.date));
    save();
  },
  deleteLog(id) {
    state.logs = state.logs.filter((l) => l.id !== id);
    save();
  },

  // ----- Body weight -----
  addBodyweight(date, kg) {
    state.bodyweight = state.bodyweight.filter((b) => b.date !== date);
    state.bodyweight.push({ date, kg });
    state.bodyweight.sort((a, b) => a.date.localeCompare(b.date));
    save();
  },
  deleteBodyweight(date) {
    state.bodyweight = state.bodyweight.filter((b) => b.date !== date);
    save();
  },

  // ----- Profile (remembers the nutrition form) -----
  setProfile(profile) {
    state.profile = { ...state.profile, ...profile };
    save();
  },

  // ----- Backup -----
  exportJSON() {
    return JSON.stringify({ app: 'fit-journal', exportedAt: new Date().toISOString(), ...state }, null, 2);
  },
  importJSON(text) {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || !data.plan) throw new Error('This file is not a Fit Journal backup.');
    state = normalize(data);
    save();
  },
};
