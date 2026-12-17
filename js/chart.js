// Minimal canvas charts (line and bar) so the site needs no external libraries.

const COLORS = {
  grid: '#eee4d0',
  text: '#857486',
  accent: '#774d78',
  fill: 'rgba(175, 142, 177, 0.25)',
  bar: '#b7d0cc',
  barLast: '#af8eb1',
};

function setup(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.font = '12px Nunito, system-ui, sans-serif';
  return { ctx, width, height };
}

function niceMax(v) {
  if (v <= 0) return 10;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

function emptyMessage(ctx, width, height, message) {
  ctx.fillStyle = COLORS.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(message, width / 2, height / 2);
}

function frame(ctx, width, height, min, max, unit) {
  const pad = { top: 16, right: 12, bottom: 28, left: 48 };
  const w = width - pad.left - pad.right;
  const h = height - pad.top - pad.bottom;
  ctx.strokeStyle = COLORS.grid;
  ctx.fillStyle = COLORS.text;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = min + ((max - min) * i) / 4;
    const y = pad.top + h - (h * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.left, y + 0.5);
    ctx.lineTo(pad.left + w, y + 0.5);
    ctx.stroke();
    const label = v >= 10000 ? `${Math.round(v / 1000)}k` : Math.round(v * 10) / 10;
    ctx.fillText(`${label}${unit}`, pad.left - 6, y);
  }
  return { pad, w, h };
}

function xLabels(ctx, points, xAt, y) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  const step = Math.ceil(points.length / 6);
  const last = points.length - 1;
  points.forEach((p, i) => {
    // Skip a label that would collide with the always-shown last one.
    if (!(i === last || (i % step === 0 && last - i >= step / 2))) return;
    const w = ctx.measureText(p.label).width;
    const x = Math.min(Math.max(xAt(i), w / 2 + 2), ctx.canvas.getBoundingClientRect().width - w / 2 - 2);
    ctx.fillText(p.label, x, y);
  });
}

export function lineChart(canvas, points, { unit = '', empty = 'No data yet' } = {}) {
  const { ctx, width, height } = setup(canvas);
  if (!points.length) return emptyMessage(ctx, width, height, empty);

  const values = points.map((p) => p.value);
  let lo = Math.min(...values);
  let hi = Math.max(...values);
  const span = hi - lo || hi * 0.1 || 1;
  lo = Math.max(0, Math.floor(lo - span * 0.2));
  hi = Math.ceil(hi + span * 0.2);

  const { pad, w, h } = frame(ctx, width, height, lo, hi, unit);
  const xAt = (i) => pad.left + (points.length === 1 ? w / 2 : (w * i) / (points.length - 1));
  const yAt = (v) => pad.top + h - ((v - lo) / (hi - lo)) * h;

  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(xAt(i), yAt(p.value)) : ctx.moveTo(xAt(i), yAt(p.value))));
  ctx.lineTo(xAt(points.length - 1), pad.top + h);
  ctx.lineTo(xAt(0), pad.top + h);
  ctx.closePath();
  ctx.fillStyle = COLORS.fill;
  ctx.fill();

  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(xAt(i), yAt(p.value)) : ctx.moveTo(xAt(i), yAt(p.value))));
  ctx.strokeStyle = COLORS.accent;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.fillStyle = COLORS.accent;
  points.forEach((p, i) => {
    ctx.beginPath();
    ctx.arc(xAt(i), yAt(p.value), 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = COLORS.text;
  xLabels(ctx, points, xAt, pad.top + h + 8);
}

export function barChart(canvas, points, { unit = '', empty = 'No data yet' } = {}) {
  const { ctx, width, height } = setup(canvas);
  if (!points.some((p) => p.value > 0)) return emptyMessage(ctx, width, height, empty);

  const hi = niceMax(Math.max(...points.map((p) => p.value)));
  const { pad, w, h } = frame(ctx, width, height, 0, hi, unit);
  const slot = w / points.length;
  const bw = Math.min(36, slot * 0.6);
  const xAt = (i) => pad.left + slot * i + slot / 2;

  points.forEach((p, i) => {
    const bh = (p.value / hi) * h;
    const x = xAt(i) - bw / 2;
    const y = pad.top + h - bh;
    ctx.fillStyle = i === points.length - 1 ? COLORS.barLast : COLORS.bar;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, bw, bh, [4, 4, 0, 0]);
    else ctx.rect(x, y, bw, bh);
    ctx.fill();
  });

  ctx.fillStyle = COLORS.text;
  xLabels(ctx, points, xAt, pad.top + h + 8);
}
