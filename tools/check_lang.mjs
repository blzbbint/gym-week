// Checks that every English text has a Mongolian one.  Run: node tools/check_lang.mjs
import { readFileSync } from 'node:fs';
const load = async f => import('data:text/javascript;base64,' + readFileSync(new URL('../' + f, import.meta.url)).toString('base64'));
const { MOVES, DAYS } = await load('plan.js'), L = await load('lang.js'), gym = readFileSync(new URL('../gym.js', import.meta.url), 'utf8'), html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const bad = [], cyr = s => /[А-Яа-яЁёӨөҮү]/.test(s);
for (const [id, m] of Object.entries(MOVES)) {
  const t = L.MOVES_MN[id]; if (!t) { bad.push(`move ${id}`); continue }
  for (const k of ['name', 'unit', 'rest', 'feel', 'avoid', 'warn', 'note']) if (m[k] && !cyr(t[k] || '')) bad.push(`${id}.${k}`);
  if (/[a-z]/i.test(m.reps) && !cyr(t.reps || '')) bad.push(`${id}.reps`);
  if (t.steps.length !== m.steps.length || !t.steps.every(cyr)) bad.push(`${id}.steps`);
}
DAYS.forEach((d, i) => { for (const k of ['title', 'short', 'text']) if (!cyr(L.DAYS_MN[i]?.[k] || '')) bad.push(`day ${i + 1}.${k}`) });
for (const line of gym.match(/tags: \[.*/g)) for (const [, s] of line.matchAll(/\['([^']+)', (?:\(|j =>)/g)) if (!L.TAGS_MN[s]) bad.push(`label "${s}"`);
const keys = [...html.matchAll(/data-t="([^"]+)"/g)].map(x => x[1]); for (const k of keys) if (!cyr(L.PAGE_MN[k] || '')) bad.push(`page ${k}`); for (const k of Object.keys(L.PAGE_MN)) if (!keys.includes(k)) bad.push(`unused page ${k}`);
for (const [, s] of gym.matchAll(/hit: \{([^}]+)\}/g)) for (const [, k] of s.matchAll(/(\w+):/g)) for (const l of ['en', 'mn']) if (!L.UI[l].muscles[k]) bad.push(`muscle ${k} (${l})`);
for (const id of DAYS.flatMap(d => d.moves)) if (!MOVES[id]) bad.push(`day uses unknown move ${id}`);
const walk = (a, b, p) => { for (const k in a) if (!(k in b)) bad.push(`ui ${p}${k}`); else if (a[k] && typeof a[k] === 'object') walk(a[k], b[k], p + k + '.') }; walk(L.UI.en, L.UI.mn, '');
console.log(bad.length ? 'Missing:\n' + bad.join('\n') : 'All text is translated.'); process.exit(bad.length ? 1 : 0);
