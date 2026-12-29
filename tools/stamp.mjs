// Gives every script and style a version, so browsers never mix old and new files after an update.
// Run after changing any .js, .css or asset:   node tools/stamp.mjs      (--check only reports)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root));
const modules = ['athlete.js', 'film.js', 'gym.js', 'gym-cardio.js', 'gym-lower.js', 'gym-upper.js', 'kit.js', 'lang.js', 'moves-mn.js', 'moves.js', 'plan.js', 'stage.js', 'surface.js'], hash = createHash('sha256');
for (const f of ['app.js', ...modules, 'styles.css', 'assets/female.json', 'assets/male.json', ...readdirSync(new URL('assets/tex/', root)).sort().map(f => `assets/tex/${f}`)]) hash.update(f).update(read(f));
const v = hash.digest('hex').slice(0, 8), html = read('index.html').toString();
const map = { imports: { three: './vendor/three.module.min.js', ...Object.fromEntries(modules.map(f => [`./${f}`, `./${f}?v=${v}`])) } };
const out = html.replace(/<script type="importmap">.*?<\/script>/s, `<script type="importmap">${JSON.stringify(map)}</script>`)
  .replace(/(href="styles\.css)[^"]*"/, `$1?v=${v}"`).replace(/(src="app\.js)[^"]*"/, `$1?v=${v}"`);
if (out === html) console.log(`Version ${v} is up to date.`);
else if (process.argv.includes('--check')) { console.log('Version is out of date. Run: node tools/stamp.mjs'); process.exit(1) }
else { writeFileSync(new URL('index.html', root), out); console.log(`Version set to ${v}.`) }
