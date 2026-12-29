// The plan maker: from a few answers to days, exercises, sets, reps, rest and starting weights.
// p = { sex: 'female' | 'male', goal, focus: [up to two groups], days: 2–5, kg: body weight, swap: { 'day-slot': exercise } }
import { MOVES } from './moves.js';

// sets, lowest reps, highest reps, rest in seconds. main = big lifts that use several muscles. cardio in minutes, at the end of each day.
export const GOALS = {
  lose: { main: [3, 12, 15, 90], other: [2, 12, 15, 60], cardio: 20, load: .9 },
  muscle: { main: [3, 8, 12, 120], other: [3, 8, 12, 90], cardio: 0, load: 1 },
  strong: { main: [3, 6, 8, 150], other: [3, 8, 10, 90], cardio: 0, load: 1.15 },
  fit: { main: [3, 10, 12, 90], other: [2, 10, 12, 60], cardio: 12, load: 1 }
};
export const GROUPS = ['chest', 'back', 'shoulders', 'arms', 'glutes', 'legs', 'abs'];

// What can fill each place in a workout. The first ones are the easiest to learn. The rest are used later in the week, or when a machine is busy.
const SLOTS = {
  squat: ['legpress', 'goblet', 'hack', 'smith', 'split', 'stepup'], knee: ['legext', 'split', 'stepup', 'goblet'], ham: ['scurl', 'lcurl', 'dl', 'backext'], calf: ['calf', 'scalf'], inner: ['adduct', 'sumo'],
  glute: ['thrust', 'sumo', 'bridge', 'dl', 'stepup'], side: ['abd', 'kick'], kick: ['kick', 'bridge', 'abd'],
  press: ['chest', 'dbench', 'pushup', 'incline'], incline: ['incline', 'dbench', 'chest', 'pushup'], fly: ['pec', 'fly'],
  down: ['lat', 'pull', 'push'], row: ['row', 'csrow', 'onerow', 'high'], sweep: ['push', 'backext', 'high'],
  over: ['shoulder', 'dpress'], delt: ['lateral', 'mlat'], rear: ['rear', 'face'],
  curl: ['preacher', 'dcurl', 'ccurl'], tri: ['pushdown', 'sdip', 'ohtri', 'dip'],
  core: ['plank', 'abm', 'crunch', 'ccrunch', 'knee', 'hipr'], waist: ['pallof', 'splank']
};
const MAIN = ['squat', 'glute', 'press', 'incline', 'down', 'row', 'over'], CARDIO = ['tread', 'bike', 'ellip', 'erg', 'stair'];
const FOCUS = { chest: ['fly', 'incline', 'press'], back: ['row', 'down', 'sweep'], shoulders: ['delt', 'rear', 'over'], arms: ['curl', 'tri', 'curl'], glutes: ['glute', 'side', 'kick'], legs: ['squat', 'knee', 'calf'], abs: ['core', 'waist', 'core'] };
const FULL = [['squat', 'press', 'row', 'ham', 'delt', 'core'], ['glute', 'down', 'over', 'knee', 'curl', 'waist'], ['squat', 'incline', 'row', 'ham', 'tri', 'core']];
const TWO = [['squat', 'press', 'down', 'ham', 'delt', 'core'], ['glute', 'row', 'incline', 'knee', 'over', 'waist']];
const UPPER = [['press', 'down', 'over', 'row', 'curl', 'tri'], ['incline', 'row', 'delt', 'down', 'tri', 'curl']], LOWER = [['squat', 'ham', 'glute', 'calf', 'core'], ['glute', 'knee', 'ham', 'side', 'waist']];
const DROP = ['calf', 'inner', 'waist', 'curl', 'tri', 'rear', 'delt', 'core', 'knee', 'ham', 'over']; // what goes first when a day gets too long
const WEEKDAYS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5] };
const isUpper = g => ['chest', 'back', 'shoulders', 'arms'].includes(g), groupOf = s => MOVES[SLOTS[s][0]].group;

export function makePlan(p) {
  const n = p.days, focus = p.focus || [], g = GOALS[p.goal];
  const days = (n === 2 ? TWO : n === 3 ? FULL : [UPPER[0], LOWER[0], UPPER[1], LOWER[1]]).map((slots, i) => ({ type: n < 4 ? 'full' : i % 2 ? 'lower' : 'upper', slots: [...slots] }));
  for (const f of [...focus].reverse()) { // a focus muscle gets one more exercise on two days, near the start while you are fresh
    const on = n < 4 ? [days[0], days[n - 1]] : days.filter(d => d.type === (isUpper(f) ? 'upper' : 'lower'));
    for (const d of on) {
      const extra = FOCUS[f].find(s => !d.slots.includes(s)) || FOCUS[f][0], small = ['arms', 'abs'].includes(f), first = d.slots.findIndex(s => groupOf(s) === f);
      if (!small && first > 0) d.slots.unshift(...d.slots.splice(first, 1));
      d.slots.splice(small ? d.slots.length - 1 : 1, 0, extra);
    }
  }
  if (n === 5) days.push({ type: 'extra', slots: focus.length === 0 ? ['fly', 'rear', 'curl', 'tri', 'side', 'core'] : focus.length === 1 ? [...FOCUS[focus[0]], focus[0] === 'abs' ? 'side' : 'core'] : [...FOCUS[focus[0]].slice(0, 2), ...FOCUS[focus[1]].slice(0, 2), focus.includes('abs') ? FOCUS[focus.find(f => f !== 'abs')][2] : 'core'] });
  const max = n < 4 && g.cardio < 20 ? 7 : 6, used = new Set();
  return days.map((d, i) => {
    while (d.slots.length > max) { const s = DROP.find(s => d.slots.includes(s) && !focus.includes(groupOf(s))) || d.slots.findLast((s, i) => d.slots.some((o, j) => j !== i && groupOf(o) === groupOf(s))) || d.slots.at(-1); d.slots.splice(d.slots.lastIndexOf(s), 1) }
    const here = [], moves = d.slots.map((s, k) => {
      const all = SLOTS[s], own = p.swap?.[`${i}-${k}-${s}`], free = all.filter(id => !here.includes(id));
      const id = own && free.includes(own) ? own : free.find(id => !used.has(id)) || free[0] || all[0]; here.push(id); used.add(id);
      return { id, key: `${i}-${k}-${s}`, options: all, main: MAIN.includes(s), focus: focus.includes(MOVES[id].group) };
    }).map(m => ({ ...m, options: m.options.filter(id => id === m.id || !here.includes(id)), ...scheme(p.goal, m.id, m.main, m.focus) }));
    for (const m of [...moves].reverse()) if (!m.main && m.sets > 2 && minutes({ moves, cardio: g.cardio && { min: g.cardio } }, true) > 70) m.sets--; // keep it to about 70 minutes
    const min = g.cardio && (d.type === 'extra' ? g.cardio + 5 : g.cardio), cardio = min || d.type === 'extra' ? { id: p.swap?.[`${i}-cardio`] || CARDIO[i % CARDIO.length], min: min || 15, key: `${i}-cardio`, options: CARDIO } : null;
    return { type: d.type, n: i, letter: 'ABC'[i], weekday: WEEKDAYS[n][i], half: d.type === 'upper' || d.type === 'lower' ? (i >> 1) + 1 : 0, moves, cardio, focus };
  });
}

// Sets, reps and rest for one exercise
export function scheme(goal, id, main = false, focus = false) {
  const m = MOVES[id], [sets, lo, hi, rest] = GOALS[goal][main ? 'main' : 'other'];
  if (m.group === 'cardio') return { sets: 1, lo: GOALS[goal].cardio || 15, hi: GOALS[goal].cardio || 15, rest: 0 };
  if (m.sec) return { sets, lo: 20, hi: 40, rest: 60 };
  if (m.group === 'abs') return { sets, lo: 10, hi: 15, rest: 60 };
  return { sets: Math.min(4, sets + (focus ? 1 : 0)), lo, hi, rest };
}

export const minutes = (d, full) => Math.round((5 + d.moves.reduce((a, m) => a + 1.5 + (full ? m.sets : 2) * ((MOVES[m.id].sec ? m.lo : m.hi * 3.2) * (MOVES[m.id].per ? 2 : 1) + m.rest) / 60, 0) + (d.cardio ? d.cardio.min + 1 : 0)) / 5) * 5;

// A careful first weight: about 55% of what a new lifter can do once, scaled to body weight. Meant to feel light on day one.
const STEP = { stack: 5, cable: 2.5, disc: 2.5, plates: 5, bar: 5, help: 5 };
export function startWeight(p, id) {
  const { load } = MOVES[id]; if (!load) return null;
  const [how, man, woman, count] = load, male = p.sex === 'male', kg = Math.max(40, Math.min(130, p.kg)), base = male ? man : woman;
  if (how === 'plates' || how === 'bar') return { how, kg: 0, count };
  if (how === 'help') return { how, kg: Math.round(kg * base / 5) * 5, count };
  const raw = .55 * base * (kg / (male ? 75 : 60)) ** .67 * GOALS[p.goal].load;
  return { how, count, kg: how === 'db' ? Math.max(1, raw < 10 ? Math.floor(raw) : Math.floor(raw / 2) * 2) : Math.max(STEP[how], Math.round(raw / STEP[how]) * STEP[how]) };
}
// One step heavier (dir 1) or lighter (dir -1). On machines that help you, harder means less weight.
export function stepWeight(how, kg, dir) {
  if (how === 'help') return Math.max(0, kg - 5 * dir);
  const s = how === 'db' ? (dir > 0 ? kg >= 10 : kg > 10) ? 2 : 1 : STEP[how];
  return Math.max(how === 'plates' || how === 'bar' ? 0 : how === 'db' ? 1 : s, kg + s * dir);
}
