// The Fit Journal front end: a small hash-routed single-page app.
import { api } from './api.js';
import { store } from './store.js';
import { lineChart, barChart } from './chart.js';
import {
  $, $$, esc, toast, WEEKDAYS, DAY_NAMES, toISODate, parseISODate, weekdayKey, startOfWeek,
  addDays, formatDate, formatNumber, capitalize, estimate1RM,
} from './utils.js';

const ROUTES = ['dashboard', 'planner', 'exercises', 'log', 'progress', 'nutrition'];
const views = {};

/* =========================================================
   Router
   ========================================================= */
function currentRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [name, query = ''] = raw.split('?');
  return { name: ROUTES.includes(name) ? name : 'dashboard', query: new URLSearchParams(query) };
}

function navigate() {
  const { name, query } = currentRoute();
  for (const section of $$('.view')) section.hidden = section.dataset.view !== name;
  for (const link of $$('.nav a')) {
    const on = link.dataset.route === name;
    link.classList.toggle('active', on);
    if (on) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  closeMenu();
  document.title = `${capitalize(name === 'log' ? 'Log workout' : name)} · The Fit Journal`;
  views[name]?.(query);
  window.scrollTo({ top: 0 });
}

function closeMenu() {
  $('#nav').classList.remove('open');
  $('.nav-toggle').setAttribute('aria-expanded', 'false');
}

/* =========================================================
   Shared calculations
   ========================================================= */
const setVolume = (s) => (Number(s.reps) || 0) * (Number(s.weight) || 0);
const logVolume = (log) => log.exercises.reduce((t, e) => t + e.sets.reduce((a, s) => a + setVolume(s), 0), 0);
const logSetCount = (log) => log.exercises.reduce((t, e) => t + e.sets.length, 0);

function logsBetween(from, to) {
  const a = toISODate(from);
  const b = toISODate(to);
  return store.get().logs.filter((l) => l.date >= a && l.date <= b);
}

function weekStreak() {
  const logs = store.get().logs;
  if (!logs.length) return 0;
  const weeks = new Set(logs.map((l) => toISODate(startOfWeek(parseISODate(l.date)))));
  let week = startOfWeek();
  // This week only counts once you've trained, so an empty current week does not break the streak.
  if (!weeks.has(toISODate(week))) week = addDays(week, -7);
  let n = 0;
  while (weeks.has(toISODate(week))) {
    n++;
    week = addDays(week, -7);
  }
  return n;
}

function schemeText(item) {
  return item.muscle === 'cardio' || /min|s$/.test(String(item.reps))
    ? `${item.sets > 1 ? `${item.sets} × ` : ''}${item.reps}`
    : `${item.sets} × ${item.reps}`;
}

/* =========================================================
   Dashboard
   ========================================================= */
views.dashboard = () => {
  const now = new Date();
  const state = store.get();
  const hour = now.getHours();
  $('#today-date').textContent = now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' });
  $('#greeting').textContent = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  // Stats
  const weekStart = startOfWeek(now);
  const thisWeek = logsBetween(weekStart, addDays(weekStart, 6));
  const planned = WEEKDAYS.filter((d) => state.plan[d].items.length).length;
  const volume = thisWeek.reduce((t, l) => t + logVolume(l), 0);
  const lastBw = state.bodyweight.at(-1);
  const streak = weekStreak();
  $('#stats').innerHTML = `
    <div class="stat stat-accent"><div class="stat-label">Workouts this week</div>
      <div class="stat-value">${thisWeek.length}<small>/ ${planned || '–'} planned</small></div></div>
    <div class="stat"><div class="stat-label">Week streak</div>
      <div class="stat-value">${streak}<small>${streak === 1 ? 'week' : 'weeks'}</small></div></div>
    <div class="stat"><div class="stat-label">Volume this week</div>
      <div class="stat-value">${formatNumber(volume)}<small>kg</small></div></div>
    <div class="stat"><div class="stat-label">Body weight</div>
      <div class="stat-value">${lastBw ? formatNumber(lastBw.kg, 1) : '–'}<small>kg</small></div></div>`;

  // Today's workout
  const today = state.plan[weekdayKey(now)];
  const loggedToday = state.logs.some((l) => l.date === toISODate(now));
  $('#today-workout').innerHTML = today.items.length
    ? `<h3>${esc(today.title)} ${loggedToday ? '<span class="badge">Done ✓</span>' : ''}</h3>
       <ul class="workout-list">${today.items.map((i) => `
         <li><span>${esc(i.name)}</span><span class="scheme">${esc(schemeText(i))}</span></li>`).join('')}
       </ul>
       <a class="btn btn-primary" href="#/log?today">${loggedToday ? 'Log another session' : 'Start this workout'}</a>`
    : `<div class="empty"><strong>Rest day</strong><span>Nothing planned for today. Recover well, or add something in the planner.</span>
       <a class="btn" href="#/planner">Open planner</a></div>`;

  // Recent sessions
  const recent = state.logs.slice(-4).reverse();
  $('#recent-sessions').innerHTML = recent.length
    ? recent.map((l) => `
        <div class="session">
          <div><strong>${esc(l.title || 'Workout')}</strong>
            <div class="session-meta">${formatDate(l.date)} · ${l.exercises.length} exercises · ${logSetCount(l)} sets</div></div>
          <span class="badge">${formatNumber(logVolume(l))} kg</span>
        </div>`).join('')
    : `<div class="empty"><span>No workouts logged yet.</span><a class="btn" href="#/log">Log your first workout</a></div>`;

  // Week strip
  const loggedDates = new Set(state.logs.map((l) => l.date));
  $('#week-strip').innerHTML = WEEKDAYS.map((d, i) => {
    const date = addDays(weekStart, i);
    const iso = toISODate(date);
    const cls = [iso === toISODate(now) ? 'today' : '', loggedDates.has(iso) ? 'done' : ''].join(' ');
    const label = loggedDates.has(iso) ? 'Done ✓' : state.plan[d].title;
    return `<div class="day-pill ${cls}" title="${esc(state.plan[d].title)}">
      <span class="d">${DAY_NAMES[d].slice(0, 3)} ${date.getDate()}</span><span class="t">${esc(label)}</span></div>`;
  }).join('');
};

/* =========================================================
   Planner
   ========================================================= */
views.planner = () => {
  const state = store.get();
  const today = weekdayKey();
  const summary = state.planSummary;
  $('#generator-summary').innerHTML = summary
    ? `<div class="plan-summary"><strong>Current plan: ${esc(summary.split)} · ${esc(summary.goal)} · ${esc(capitalize(summary.level))}</strong>
         <ul>${summary.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`
    : '';
  if (summary) $('#generator').open = false;

  $('#week-grid').innerHTML = WEEKDAYS.map((d) => {
    const day = state.plan[d];
    const items = day.items.map((it, i) => `
      <li class="plan-item" data-index="${i}">
        <span class="name">${esc(it.name)}</span>
        <span class="tag muscle">${esc(it.muscle || '')}</span>
        <div class="controls">
          <input type="number" min="1" max="20" value="${esc(it.sets)}" data-field="sets" aria-label="Sets for ${esc(it.name)}">
          <span class="x">×</span>
          <input type="text" maxlength="12" value="${esc(it.reps)}" data-field="reps" aria-label="Reps for ${esc(it.name)}">
          <span class="spacer"></span>
          <button class="btn btn-ghost btn-sm" data-action="up" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>↑</button>
          <button class="btn btn-ghost btn-sm" data-action="down" aria-label="Move down" ${i === day.items.length - 1 ? 'disabled' : ''}>↓</button>
          <button class="btn btn-ghost btn-sm btn-danger" data-action="remove" aria-label="Remove ${esc(it.name)}">✕</button>
        </div>
      </li>`).join('');
    return `
      <article class="day-card ${d === today ? 'today' : ''}" data-day="${d}">
        <header>
          <span class="day-name">${DAY_NAMES[d]}${d === today ? ' · Today' : ''}</span>
          ${day.items.length ? `<button class="btn btn-ghost btn-sm" data-action="clear">Clear</button>` : ''}
        </header>
        <input class="day-title" value="${esc(day.title)}" maxlength="40" aria-label="${DAY_NAMES[d]} session name">
        ${day.items.length ? `<ul class="plan-items">${items}</ul>` : '<p class="rest-day">Rest day. Add an exercise to train.</p>'}
        <button class="btn btn-sm" data-action="add">+ Add exercise</button>
      </article>`;
  }).join('');
};

function setupPlanner() {
  const grid = $('#week-grid');

  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const day = btn.closest('[data-day]').dataset.day;
    const index = Number(btn.closest('[data-index]')?.dataset.index);
    switch (btn.dataset.action) {
      case 'add': openAddDialog({ day }); return;
      case 'clear':
        if (!confirm(`Clear everything planned for ${DAY_NAMES[day]}?`)) return;
        store.clearDay(day);
        break;
      case 'remove': store.removePlanItem(day, index); break;
      case 'up': store.movePlanItem(day, index, -1); break;
      case 'down': store.movePlanItem(day, index, 1); break;
    }
    views.planner();
  });

  grid.addEventListener('change', (e) => {
    const card = e.target.closest('[data-day]');
    if (!card) return;
    const day = card.dataset.day;
    if (e.target.classList.contains('day-title')) {
      store.setDayTitle(day, e.target.value);
      e.target.value = store.get().plan[day].title;
      return;
    }
    const field = e.target.dataset.field;
    if (!field) return;
    const index = Number(e.target.closest('[data-index]').dataset.index);
    if (field === 'sets') {
      const sets = Math.min(20, Math.max(1, Math.round(Number(e.target.value)) || 1));
      e.target.value = sets;
      store.updatePlanItem(day, index, { sets });
    } else {
      store.updatePlanItem(day, index, { reps: e.target.value.trim() || '10' });
    }
  });

  $('#generator-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const answers = Object.fromEntries(new FormData(form));
    answers.daysPerWeek = Number(answers.daysPerWeek);
    const hasPlan = WEEKDAYS.some((d) => store.get().plan[d].items.length);
    if (hasPlan && !confirm('Replace your current weekly plan with a new one?')) return;
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = 'Generating…';
    try {
      const { plan, summary } = await api.generatePlan(answers);
      store.setPlan(plan, summary);
      views.planner();
      toast(`New ${summary.split} plan ready`);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      button.disabled = false;
      button.textContent = 'Generate plan';
    }
  });

  $('#export-btn').addEventListener('click', () => {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `fit-journal-backup-${toISODate()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Backup downloaded');
  });

  $('#import-input').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (!confirm('Importing replaces all data in this browser with the backup. Continue?')) return;
    try {
      store.importJSON(await file.text());
      views.planner();
      toast('Backup imported');
    } catch (err) {
      toast(err instanceof SyntaxError ? 'That file is not valid JSON.' : err.message, 'error');
    }
  });
}

/* =========================================================
   Add-exercise dialog (used by Planner and Exercises)
   ========================================================= */
let addSelection = null;
let addLibrary = [];

async function openAddDialog({ day, exerciseId } = {}) {
  const dialog = $('#add-dialog');
  const form = $('#add-form');
  try {
    addLibrary = (await api.exercises()).exercises;
  } catch (err) {
    toast(err.message, 'error');
    return;
  }
  addSelection = exerciseId ? addLibrary.find((x) => x.id === exerciseId) ?? null : null;
  form.reset();
  $('#add-day').value = day || weekdayKey();
  $('#add-search').value = addSelection ? addSelection.name : '';
  $('#add-error').textContent = '';
  applyDefaultsForSelection();
  renderAddList();
  dialog.showModal();
  (addSelection ? $('#add-confirm') : $('#add-search')).focus();
}

function applyDefaultsForSelection() {
  if (!addSelection) return;
  const form = $('#add-form');
  const cardio = addSelection.type === 'cardio';
  form.sets.value = cardio ? 1 : 3;
  form.reps.value = cardio ? '10 min' : addSelection.id === 'plank' ? '45 s' : '10';
  form.rest.value = cardio ? 0 : 90;
}

function renderAddList() {
  const q = $('#add-search').value.trim().toLowerCase();
  const matches = addLibrary.filter((x) => !q || x.name.toLowerCase().includes(q) || x.muscle.includes(q) || x.id === addSelection?.id);
  $('#add-list').innerHTML = matches.length
    ? matches.map((x) => `
        <li role="option" data-id="${x.id}" aria-selected="${x.id === addSelection?.id}" tabindex="-1">
          <span>${esc(x.name)}</span><span class="muted">${esc(x.muscle)} · ${esc(x.equipment)}</span></li>`).join('')
    : '<li class="muted">No matches</li>';
}

function setupAddDialog() {
  $('#add-search').addEventListener('input', () => {
    if (addSelection && $('#add-search').value !== addSelection.name) addSelection = null;
    renderAddList();
  });
  $('#add-list').addEventListener('click', (e) => {
    const li = e.target.closest('[data-id]');
    if (!li) return;
    addSelection = addLibrary.find((x) => x.id === li.dataset.id);
    applyDefaultsForSelection();
    renderAddList();
    $('#add-error').textContent = '';
  });
  $('#add-form').addEventListener('submit', (e) => {
    if (e.submitter?.value !== 'add') return; // Cancel closes the dialog normally.
    e.preventDefault();
    const form = e.currentTarget;
    if (!addSelection) {
      $('#add-error').textContent = 'Pick an exercise from the list.';
      return;
    }
    const day = form.day.value;
    store.addPlanItem(day, {
      exerciseId: addSelection.id,
      name: addSelection.name,
      muscle: addSelection.muscle,
      sets: Math.min(20, Math.max(1, Math.round(Number(form.sets.value)) || 3)),
      reps: form.reps.value.trim() || '10',
      rest: Math.max(0, Number(form.rest.value) || 0),
    });
    $('#add-dialog').close();
    toast(`${addSelection.name} added to ${DAY_NAMES[day]}`);
    if (currentRoute().name === 'planner') views.planner();
  });
}

/* =========================================================
   Exercise library
   ========================================================= */
let libraryReady = false;

views.exercises = async () => {
  const grid = $('#exercise-grid');
  if (!libraryReady) {
    grid.innerHTML = '<p class="loading">Loading exercises…</p>';
    try {
      const { filters } = await api.exercises();
      const form = $('#exercise-filters');
      const fill = (select, values) => select.insertAdjacentHTML('beforeend',
        values.map((v) => `<option value="${v}">${capitalize(v)}</option>`).join(''));
      fill(form.muscle, filters.muscles);
      fill(form.equipment, filters.equipment);
      fill(form.level, filters.levels);
      libraryReady = true;
    } catch (err) {
      grid.innerHTML = `<div class="empty"><span>${esc(err.message)}</span><button class="btn" type="button" id="retry-ex">Try again</button></div>`;
      $('#retry-ex').addEventListener('click', views.exercises);
      return;
    }
  }
  renderExerciseGrid();
};

async function renderExerciseGrid() {
  const { exercises } = await api.exercises();
  const f = Object.fromEntries(new FormData($('#exercise-filters')));
  const q = (f.q || '').trim().toLowerCase();
  const list = exercises.filter((x) =>
    (!f.muscle || x.muscle === f.muscle) &&
    (!f.equipment || x.equipment === f.equipment) &&
    (!f.level || x.level === f.level) &&
    (!q || x.name.toLowerCase().includes(q) || x.muscle.includes(q)));

  $('#exercise-count').textContent = `${list.length} of ${exercises.length} exercises`;
  $('#exercise-grid').innerHTML = list.length
    ? list.map((x) => `
        <article class="ex-card">
          ${demoHTML(x)}
          <h3>${esc(x.name)}</h3>
          <div class="tags">
            <span class="tag muscle">${esc(x.muscle)}</span>
            <span class="tag">${esc(x.equipment)}</span>
            <span class="tag lvl-${x.level}">${esc(x.level)}</span>
          </div>
          <p>${esc(x.instructions)}</p>
          <div class="ex-actions">
            <button class="btn btn-sm" data-add="${x.id}">+ Add to plan</button>
            <a class="btn btn-sm btn-video" href="${esc(x.videoUrl)}" target="_blank" rel="noopener">▶ Watch video</a>
          </div>
        </article>`).join('')
    : '<div class="empty">No exercises match those filters.</div>';
}

// Looping demo: the start and finish photos fade into each other, like a short clip.
// Exercises with a single photo show that key position with a slow zoom instead.
function demoHTML(x) {
  if (!x.images?.length) {
    return `<a class="demo demo-none" href="${esc(x.videoUrl)}" target="_blank" rel="noopener">
      <span>No photo demo for this one</span><strong>▶ Watch a video</strong></a>`;
  }
  const single = x.images.length === 1;
  const credit = x.credit
    ? `<p class="photo-credit" title="Photo: ${esc(x.credit.by)} · ${esc(x.credit.license)}">Photo: <a href="${esc(x.credit.url)}" target="_blank" rel="noopener">${esc(x.credit.by)}</a> · ${esc(x.credit.license)}</p>`
    : '';
  return `<div class="demo-wrap">
    <button type="button" class="demo${single ? ' demo-single' : ''}" data-demo aria-label="Demo of ${esc(x.name)}: ${single ? 'key position' : 'start and finish position'}. Click to pause.">
      <img src="${x.images[0]}" alt="" loading="lazy">
      ${single ? '' : `<img src="${x.images[1]}" alt="" loading="lazy" class="demo-end">`}
      <span class="demo-label">${single
        ? '<span>Key position</span>'
        : '<span class="l-start">Start</span><span class="l-end">Finish</span>'}</span>
      <span class="demo-paused">Paused · click to play</span>
    </button>${credit}</div>`;
}

function setupExercises() {
  const form = $('#exercise-filters');
  form.addEventListener('input', () => libraryReady && renderExerciseGrid());
  form.addEventListener('submit', (e) => e.preventDefault());
  $('#exercise-grid').addEventListener('click', (e) => {
    const demo = e.target.closest('[data-demo]');
    if (demo) {
      const paused = demo.classList.toggle('paused');
      demo.setAttribute('aria-label', demo.getAttribute('aria-label').replace(/Click to (pause|play)\./, `Click to ${paused ? 'play' : 'pause'}.`));
      return;
    }
    const btn = e.target.closest('[data-add]');
    if (btn) openAddDialog({ exerciseId: btn.dataset.add });
  });
}

/* =========================================================
   Workout log
   ========================================================= */
function setRowHTML(n, set = {}) {
  return `
    <div class="set-row">
      <span class="n">${n}</span>
      <input type="number" min="0" max="1000" inputmode="numeric" placeholder="reps" value="${esc(set.reps ?? '')}" data-k="reps" aria-label="Reps, set ${n}">
      <input type="number" min="0" max="1000" step="0.5" inputmode="decimal" placeholder="kg" value="${esc(set.weight ?? '')}" data-k="weight" aria-label="Weight in kg, set ${n}">
      <button type="button" class="btn btn-ghost btn-sm" data-action="remove-set" aria-label="Remove set ${n}">✕</button>
    </div>`;
}

function addLogExercise(name = '', sets = [{}]) {
  const wrap = document.createElement('div');
  wrap.className = 'log-ex';
  wrap.innerHTML = `
    <div class="log-ex-head">
      <input type="text" list="exercise-names" placeholder="Exercise name" value="${esc(name)}" maxlength="60" data-k="name" aria-label="Exercise name">
      <button type="button" class="btn btn-ghost btn-sm btn-danger" data-action="remove-ex" aria-label="Remove exercise">Remove</button>
    </div>
    <div class="sets">
      <div class="set-row set-head"><span class="n">Set</span><span>Reps</span><span>Weight (kg)</span><span></span></div>
      ${sets.map((s, i) => setRowHTML(i + 1, s)).join('')}
    </div>
    <button type="button" class="btn btn-sm" data-action="add-set">+ Add set</button>`;
  $('#log-exercises').append(wrap);
  return wrap;
}

function renumberSets(block) {
  $$('.set-row:not(.set-head)', block).forEach((row, i) => {
    row.querySelector('.n').textContent = i + 1;
  });
}

function loadTodayIntoLog() {
  const day = store.get().plan[weekdayKey()];
  if (!day.items.length) {
    toast('Nothing planned for today', 'error');
    return;
  }
  $('#log-exercises').innerHTML = '';
  const form = $('#log-form');
  form.title.value = day.title;
  form.date.value = toISODate();
  for (const item of day.items) {
    const reps = parseInt(item.reps, 10);
    const isTimed = item.muscle === 'cardio' || /min|s$/.test(String(item.reps));
    const sets = Array.from({ length: Math.max(1, Number(item.sets) || 1) }, () => ({ reps: isTimed || !reps ? '' : reps }));
    addLogExercise(item.name, sets);
  }
  toast(`Loaded ${day.title}`);
}

function resetLogForm() {
  const form = $('#log-form');
  form.reset();
  form.date.value = toISODate();
  $('#log-error').textContent = '';
  $('#log-exercises').innerHTML = '';
  addLogExercise();
}

views.log = (query) => {
  const form = $('#log-form');
  if (!form.date.value) form.date.value = toISODate();
  if (!$('#log-exercises').children.length) addLogExercise();
  if (query?.has('today')) {
    loadTodayIntoLog();
    history.replaceState(null, '', '#/log');
  }
  renderHistory();
  api.exercises().then(({ exercises }) => {
    const names = new Set([...exercises.map((x) => x.name), ...store.get().logs.flatMap((l) => l.exercises.map((e) => e.name))]);
    $('#exercise-names').innerHTML = [...names].sort().map((n) => `<option value="${esc(n)}">`).join('');
  }).catch(() => { /* autocomplete is optional */ });
};

function renderHistory() {
  const logs = [...store.get().logs].reverse();
  $('#log-history').innerHTML = logs.length
    ? `<div class="history">${logs.map((l) => `
        <details class="history-item">
          <summary>
            <div><strong>${esc(l.title || 'Workout')}</strong>
              <div class="session-meta">${formatDate(l.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              ${l.duration ? ` · ${esc(l.duration)} min` : ''} · ${logSetCount(l)} sets</div></div>
            <span class="badge">${formatNumber(logVolume(l))} kg</span>
          </summary>
          <div class="history-body">
            <table>
              <thead><tr><th>Exercise</th><th>Sets</th><th>Best set</th></tr></thead>
              <tbody>${l.exercises.map((e) => {
                const best = e.sets.reduce((b, s) => (estimate1RM(s.weight, s.reps) > estimate1RM(b.weight, b.reps) ? s : b), e.sets[0]);
                return `<tr><td>${esc(e.name)}</td>
                  <td>${e.sets.map((s) => `${esc(s.reps)}${s.weight ? `×${esc(s.weight)}kg` : ''}`).join(', ')}</td>
                  <td>${best?.weight ? `${esc(best.weight)} kg × ${esc(best.reps)}` : '–'}</td></tr>`;
              }).join('')}</tbody>
            </table>
            ${l.notes ? `<p class="muted">${esc(l.notes)}</p>` : ''}
            <div class="form-actions"><button class="btn btn-sm btn-danger" data-delete-log="${esc(l.id)}">Delete workout</button></div>
          </div>
        </details>`).join('')}</div>`
    : '<div class="empty">Your logged workouts will appear here.</div>';
}

function setupLog() {
  const form = $('#log-form');
  const list = $('#log-exercises');

  $('#add-log-exercise').addEventListener('click', () => addLogExercise().querySelector('input').focus());
  $('#load-today').addEventListener('click', loadTodayIntoLog);

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const block = btn.closest('.log-ex');
    if (btn.dataset.action === 'remove-ex') {
      block.remove();
      if (!list.children.length) addLogExercise();
    } else if (btn.dataset.action === 'add-set') {
      const rows = $$('.set-row:not(.set-head)', block);
      const last = rows.at(-1);
      const prev = last ? { reps: last.querySelector('[data-k="reps"]').value, weight: last.querySelector('[data-k="weight"]').value } : {};
      $('.sets', block).insertAdjacentHTML('beforeend', setRowHTML(rows.length + 1, prev));
    } else if (btn.dataset.action === 'remove-set') {
      const rows = $$('.set-row:not(.set-head)', block);
      if (rows.length > 1) btn.closest('.set-row').remove();
      renumberSets(block);
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const error = $('#log-error');
    const exercises = $$('.log-ex', list).map((block) => ({
      name: block.querySelector('[data-k="name"]').value.trim(),
      sets: $$('.set-row:not(.set-head)', block)
        .map((row) => ({
          reps: Number(row.querySelector('[data-k="reps"]').value) || 0,
          weight: Number(row.querySelector('[data-k="weight"]').value) || 0,
        }))
        .filter((s) => s.reps > 0),
    })).filter((x) => x.name && x.sets.length);

    if (!form.date.value) {
      error.textContent = 'Choose the date of the workout.';
      return;
    }
    if (form.date.value > toISODate()) {
      error.textContent = 'The date cannot be in the future.';
      return;
    }
    if (!exercises.length) {
      error.textContent = 'Add at least one exercise with a name and a set with reps.';
      return;
    }
    store.addLog({
      date: form.date.value,
      title: form.title.value.trim() || 'Workout',
      duration: Number(form.duration.value) || null,
      notes: form.notes.value.trim(),
      exercises,
    });
    toast('Workout saved');
    resetLogForm();
    renderHistory();
  });

  $('#log-history').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-log]');
    if (!btn || !confirm('Delete this workout? This cannot be undone.')) return;
    store.deleteLog(btn.dataset.deleteLog);
    renderHistory();
    toast('Workout deleted');
  });
}

/* =========================================================
   Progress
   ========================================================= */
function liftedExercises() {
  const counts = new Map();
  for (const l of store.get().logs) {
    for (const e of l.exercises) {
      if (e.sets.some((s) => s.weight > 0)) counts.set(e.name, (counts.get(e.name) || 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
}

function drawProgressCharts() {
  const state = store.get();
  const name = $('#progress-exercise').value;

  // Strength: best estimated 1RM per session for the chosen exercise.
  const points = [];
  for (const l of state.logs) {
    const e = l.exercises.find((x) => x.name === name);
    if (!e) continue;
    const best = Math.max(0, ...e.sets.map((s) => estimate1RM(s.weight, s.reps)));
    if (best > 0) points.push({ label: formatDate(l.date, { day: 'numeric', month: 'short' }), value: Math.round(best * 10) / 10 });
  }
  lineChart($('#strength-chart'), points, { unit: '', empty: 'Log weighted sets to see strength progress' });

  // Volume: last 8 weeks.
  const start = startOfWeek();
  const weeks = Array.from({ length: 8 }, (_, i) => addDays(start, -7 * (7 - i)));
  barChart($('#volume-chart'), weeks.map((w) => ({
    label: w.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
    value: logsBetween(w, addDays(w, 6)).reduce((t, l) => t + logVolume(l), 0),
  })), { empty: 'Log workouts to see weekly volume' });

  // Body weight.
  lineChart($('#bodyweight-chart'), state.bodyweight.slice(-30).map((b) => ({
    label: formatDate(b.date, { day: 'numeric', month: 'short' }), value: b.kg,
  })), { empty: 'Add your weight to start tracking' });
}

views.progress = () => {
  const state = store.get();
  const select = $('#progress-exercise');
  const names = liftedExercises();
  const previous = select.value;
  select.innerHTML = names.length
    ? names.map((n) => `<option>${esc(n)}</option>`).join('')
    : '<option value="">No lifts yet</option>';
  if (names.includes(previous)) select.value = previous;

  const bwForm = $('#bodyweight-form');
  if (!bwForm.date.value) bwForm.date.value = toISODate();
  $('#bodyweight-list').innerHTML = [...state.bodyweight].reverse().slice(0, 10).map((b) => `
    <li><span>${formatDate(b.date)}</span><span><strong>${formatNumber(b.kg, 1)} kg</strong>
      <button class="btn btn-ghost btn-sm" data-delete-bw="${esc(b.date)}" aria-label="Delete entry for ${esc(b.date)}">✕</button></span></li>`).join('');

  // Personal records.
  const prs = new Map();
  for (const l of state.logs) {
    for (const e of l.exercises) {
      for (const s of e.sets) {
        if (!(s.weight > 0)) continue;
        const e1rm = estimate1RM(s.weight, s.reps);
        const cur = prs.get(e.name) || { weight: 0, e1rm: 0, date: l.date };
        if (s.weight > cur.weight) Object.assign(cur, { weight: s.weight, reps: s.reps, date: l.date });
        cur.e1rm = Math.max(cur.e1rm, e1rm);
        prs.set(e.name, cur);
      }
    }
  }
  $('#pr-table').innerHTML = prs.size
    ? `<table class="pr-table"><thead><tr><th>Exercise</th><th class="num">Heaviest</th><th class="num">Est. 1RM</th><th class="num">Date</th></tr></thead>
       <tbody>${[...prs.entries()].sort((a, b) => b[1].e1rm - a[1].e1rm).map(([n, p]) => `
         <tr><td>${esc(n)}</td><td class="num">${formatNumber(p.weight, 1)} kg × ${p.reps}</td>
         <td class="num">${formatNumber(p.e1rm, 1)} kg</td><td class="num">${formatDate(p.date, { day: 'numeric', month: 'short' })}</td></tr>`).join('')}
       </tbody></table>`
    : '<div class="empty">Your personal records will show up after you log weighted sets.</div>';

  // Canvas needs its final size, so draw after layout.
  requestAnimationFrame(drawProgressCharts);
};

function setupProgress() {
  $('#progress-exercise').addEventListener('change', drawProgressCharts);
  $('#bodyweight-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const kg = Number(form.kg.value);
    if (!form.date.value || !(kg >= 25 && kg <= 350)) {
      toast('Enter a date and a weight between 25 and 350 kg', 'error');
      return;
    }
    store.addBodyweight(form.date.value, Math.round(kg * 10) / 10);
    form.kg.value = '';
    views.progress();
    toast('Weight saved');
  });
  $('#bodyweight-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-bw]');
    if (!btn) return;
    store.deleteBodyweight(btn.dataset.deleteBw);
    views.progress();
  });
  let t;
  window.addEventListener('resize', () => {
    clearTimeout(t);
    t = setTimeout(() => currentRoute().name === 'progress' && drawProgressCharts(), 150);
  });
}

/* =========================================================
   Nutrition
   ========================================================= */
let nutritionPrefilled = false;

views.nutrition = () => {
  if (nutritionPrefilled) return;
  nutritionPrefilled = true;
  const form = $('#nutrition-form');
  const { profile, bodyweight } = store.get();
  for (const [k, v] of Object.entries(profile)) if (form.elements[k]) form.elements[k].value = v;
  const lastBw = bodyweight.at(-1);
  if (lastBw && !profile.weightKg) form.weightKg.value = lastBw.kg;
  if (form.checkValidity() && profile.age) form.requestSubmit();
};

function renderNutrition(r) {
  const kcal = { p: r.macros.proteinG * 4, c: r.macros.carbsG * 4, f: r.macros.fatG * 9 };
  const total = kcal.p + kcal.c + kcal.f || 1;
  const pct = (v) => `${((v / total) * 100).toFixed(1)}%`;
  $('#nutrition-result').innerHTML = `
    <h2>Your targets</h2>
    <div class="result-grid">
      <div class="result big"><div class="stat-label">Daily calories · ${esc(r.goal)}</div>
        <div class="stat-value">${formatNumber(r.targetCalories)}<small>kcal</small></div></div>
      <div class="result"><div class="stat-label">Maintenance</div><div class="stat-value">${formatNumber(r.tdee)}<small>kcal</small></div></div>
      <div class="result"><div class="stat-label">BMR</div><div class="stat-value">${formatNumber(r.bmr)}<small>kcal</small></div></div>
      <div class="result"><div class="stat-label">BMI</div><div class="stat-value">${r.bmi}</div>
        <div class="muted small">${esc(r.bmiCategory)}<br>Healthy range for your height: ${r.healthyWeightRangeKg[0]}–${r.healthyWeightRangeKg[1]} kg</div></div>
      <div class="result"><div class="stat-label">Water</div><div class="stat-value">${r.waterLitres}<small>L / day</small></div></div>
    </div>
    <h3>Macros</h3>
    <div class="macro-bar" aria-hidden="true">
      <span style="width:${pct(kcal.p)};background:#af8eb1"></span>
      <span style="width:${pct(kcal.c)};background:#b7d0cc"></span>
      <span style="width:${pct(kcal.f)};background:#e3c98f"></span>
    </div>
    <div class="legend">
      <span><i style="background:#af8eb1"></i>Protein <strong>${r.macros.proteinG} g</strong></span>
      <span><i style="background:#b7d0cc"></i>Carbs <strong>${r.macros.carbsG} g</strong></span>
      <span><i style="background:#e3c98f"></i>Fat <strong>${r.macros.fatG} g</strong></span>
    </div>`;
}

function setupNutrition() {
  $('#nutrition-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const error = $('#nutrition-error');
    error.textContent = '';
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const details = Object.fromEntries(new FormData(form));
    for (const k of ['weightKg', 'heightCm', 'age']) details[k] = Number(details[k]);
    const button = form.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      const result = await api.nutrition(details);
      store.setProfile(details);
      renderNutrition(result);
    } catch (err) {
      error.textContent = err.message;
    } finally {
      button.disabled = false;
    }
  });
}

/* =========================================================
   Start
   ========================================================= */
function init() {
  $('.nav-toggle').addEventListener('click', (e) => {
    const open = $('#nav').classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  });
  setupPlanner();
  setupAddDialog();
  setupExercises();
  setupLog();
  setupProgress();
  setupNutrition();
  window.addEventListener('hashchange', navigate);
  if (!location.hash) history.replaceState(null, '', '#/dashboard');
  navigate();
}

init();
