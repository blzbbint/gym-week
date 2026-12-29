// Checks that every text exists in both languages, and that every exercise is complete.  Run: node tools/check_lang.mjs
import { readFileSync, existsSync } from 'node:fs';
const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8'), load = f => import('data:text/javascript;base64,' + Buffer.from(read(f)).toString('base64'));
const { MOVES } = await load('moves.js'), { MOVES_MN, TAGS_MN } = await load('moves-mn.js'), { UI, PAGE_EN } = await load('lang.js');
const gym = ['gym.js', 'gym-upper.js', 'gym-lower.js', 'gym-cardio.js'].map(read).join('\n'), html = read('index.html'), planJs = read('plan.js');
const bad = [], cyr = s => /[А-Яа-яЁёӨөҮү]/.test(s);
for (const [id, m] of Object.entries(MOVES)) {
  const t = MOVES_MN[id]; if (!t) { bad.push(`move ${id}`); continue }
  for (const k of ['name', 'feel', 'avoid', 'warn', 'note']) if (m[k] ? !cyr(t[k] || '') : t[k]) bad.push(`${id}.${k}`);
  if (t.steps.length !== m.steps.length || !t.steps.every(cyr)) bad.push(`${id}.steps`);
  if (!new RegExp(`^  ${id}: \\{`, 'm').test(gym)) bad.push(`${id} has no 3D scene`);
  for (const l of ['en', 'mn']) { if (!UI[l].groups[m.group]) bad.push(`group ${m.group} (${l})`); if (!UI[l].kits[m.kit]) bad.push(`kit ${m.kit} (${l})`) }
  for (const s of ['f', 'm']) if (!existsSync(new URL(`assets/stills/${s}/${id}.webp`, root))) bad.push(`picture ${s}/${id}.webp`);
}
for (const id in MOVES_MN) if (!MOVES[id]) bad.push(`unused move ${id}`);
for (const line of gym.match(/tags: \[\[.*/g)) for (const [, s] of line.matchAll(/\['([^']+)', ?(?:\(|j =>)/g)) if (!TAGS_MN[s]) bad.push(`label "${s}"`);
const page = [...html.matchAll(/<(\w+)[^>]*data-t="(\w+)"[^>]*>([\s\S]*?)<\/\1>/g)].map(m => [m[2], m[3]]);
for (const [k, t] of page) { if (!cyr(t)) bad.push(`page ${k} (Mongolian, index.html)`); if (!PAGE_EN[k]) bad.push(`page ${k} (English, lang.js)`) }
for (const k of Object.keys(PAGE_EN)) if (!page.some(p => p[0] === k)) bad.push(`unused page ${k}`);
for (const [, s] of gym.matchAll(/hit: \{([^}]+)\}/g)) for (const [, k] of s.matchAll(/(\w+):/g)) for (const l of ['en', 'mn']) if (!UI[l].muscles[k]) bad.push(`muscle ${k} (${l})`);
for (const [, s] of planJs.match(/const SLOTS = \{[\s\S]*?\n\};/)[0].matchAll(/\[([^\]]+)\]/g)) for (const [, id] of s.matchAll(/'(\w+)'/g)) if (!MOVES[id]) bad.push(`plan uses unknown move ${id}`);
const walk = (a, b, p) => { for (const k in a) if (!(k in b)) bad.push(`ui ${p}${k}`); else if (a[k] && typeof a[k] === 'object') walk(a[k], b[k], p + k + '.') }; walk(UI.en, UI.mn, ''); walk(UI.mn, UI.en, '');
console.log(bad.length ? 'Missing:\n' + bad.join('\n') : `All text exists in both languages. ${Object.keys(MOVES).length} exercises are complete.`); process.exit(bad.length ? 1 : 0);
