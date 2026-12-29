import { MOVES, DAYS } from './plan.js';
import { GYM, MUSCLES } from './gym.js';
import { createStage } from './stage.js';

const $ = id => document.getElementById(id);
const get = k => { try { return localStorage.getItem(k) || '' } catch { return '' } };
const put = (k, v) => { try { localStorage.setItem(k, v) } catch { } };
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const isDark = () => getComputedStyle(document.documentElement).colorScheme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches);
const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-');
const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>';
const lying = ['thrust', 'bridge', 'splank', 'crunch', 'hipr', 'lcurl'];

let day = 0, full = get('gym-full') === '1', done = [];
try { const d = JSON.parse(get('gym-done')); if (d.date === today) done = d.sets } catch { }

// One rep: pause, work, pause, return. Lifting takes 1 second, lowering takes 2.
const ease = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
const rep = (s, m) => {
  const go = m.down ? 2 : 1, back = m.down ? 1 : 2, hold = m.hold ? 2.5 : .7;
  s %= .5 + go + hold + back;
  if ((s -= .5) < 0) return [0, 'Start'];
  if (s < go) return [ease(s / go), m.down ? 'Lower' : 'Lift'];
  if ((s -= go) < hold) return [1, m.hold || m.down ? 'Hold' : 'Squeeze'];
  return [1 - ease((s - hold) / back), m.down ? 'Lift' : 'Lower'];
};

// ---- 3D players ----
let stage = null, quality = Math.min(devicePixelRatio || 1, 2), slow = 0, last = 0;
const players = new Set();
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.player.on = e.isIntersecting; e.target.player.dirty = true }), { rootMargin: '60px' });

class Player {
  constructor(box, id, ui) {
    Object.assign(this, { box, id, ui, m: MOVES[id], canvas: box.querySelector('canvas'), s: 0, t: 0, run: !still, on: false, dirty: true, labels: !!ui, az: GYM[id].cam.az, el: GYM[id].cam.el });
    this.toAz = this.az; this.toEl = this.el; box.player = this; players.add(this); seen.observe(box);
    if (!ui) return;
    ui.btn.onclick = () => this.play(!this.run);
    ui.range.oninput = () => { this.play(false); this.t = ui.range.value / 100; this.dirty = true; ui.word.textContent = this.t < .05 ? 'Start' : this.t > .95 ? 'Finish' : 'Moving' };
    ui.views.onclick = e => { const b = e.target.closest('button'); if (b) this.view(b.dataset.view) };
    ui.tag.onclick = () => { this.labels = !this.labels; ui.tag.setAttribute('aria-pressed', this.labels); this.dirty = true };
    let p = null;
    box.onpointerdown = e => { if (e.target.closest('button') || !stage) return; p = [e.clientX, e.clientY]; box.setPointerCapture(e.pointerId) };
    box.onpointermove = e => { if (!p) return; this.az = this.toAz -= (e.clientX - p[0]) * .55; if (e.pointerType === 'mouse') this.el = this.toEl = Math.max(-2, Math.min(60, this.toEl + (e.clientY - p[1]) * .35)); p = [e.clientX, e.clientY]; this.dirty = true; this.press('') };
    box.onpointerup = box.onpointercancel = () => { p = null };
    this.play(this.run); ui.word.textContent = 'Start';
  }
  play(run) { this.run = run; this.ui.btn.innerHTML = run ? PAUSE : PLAY; this.ui.btn.setAttribute('aria-label', run ? 'Pause' : 'Play') }
  press(v) { for (const b of this.ui.views.children) b.setAttribute('aria-pressed', b.dataset.view === v) }
  view(v) {
    const c = GYM[this.id].cam; this.press(v); this.dirty = true; this.az = ((this.az + 180) % 360 + 360) % 360 - 180;
    [this.toAz, this.toEl] = { best: [c.az, c.el], front: [80, 12], side: [0, 6], back: [-80, 12] }[v]; if (still) { this.az = this.toAz; this.el = this.toEl }
  }
  frame(dt) {
    if (this.run) { this.s += dt; const [t, w] = rep(this.s, this.m); if (t !== this.t) { this.t = t; this.dirty = true } if (this.ui && w !== this.word) this.ui.word.textContent = this.word = w; if (this.ui) this.ui.range.value = Math.round(t * 100) }
    if (!this.ui && !still) { this.az = GYM[this.id].cam.az + Math.sin(this.s * .35) * 16; this.dirty = true }
    const k = 1 - Math.exp(-dt * 9); for (const a of ['az', 'el']) { const to = a === 'az' ? this.toAz : this.toEl; if (this.ui && Math.abs(to - this[a]) > .05) { this[a] += (to - this[a]) * k; this.dirty = true } }
    if (!this.dirty) return;
    const r = this.box.getBoundingClientRect(), w = Math.round(r.width * quality), h = Math.round(r.height * quality); if (!w) return;
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h }
    stage.draw(this.canvas, this.id, this.t, { az: this.az, el: this.el, labels: this.labels, dark: isDark(), zoom: this.ui ? 1 : r.width > r.height * 1.4 ? 1.17 : 1, k: quality * Math.min(1, r.width / 380) });
    this.dirty = false; this.box.classList.add('live');
  }
}
const tick = ms => {
  const dt = Math.min(.1, (ms - last) / 1000); last = ms; let busy = false;
  for (const p of players) if (p.on) { busy ||= p.run; p.frame(dt) }
  if (busy) { slow = slow * .95 + dt * .05; if (slow > .034 && quality > 1) { quality = Math.max(1, quality * .8); slow = 0; players.forEach(p => { p.dirty = true }) } }
  requestAnimationFrame(tick);
};
addEventListener('resize', () => players.forEach(p => { p.dirty = true }));
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => players.forEach(p => { p.dirty = true }));
new MutationObserver(() => players.forEach(p => { p.dirty = true })).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

// ---- page ----
const card = id => {
  const m = MOVES[id], n = full ? m.sets : 2, photos = 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(m.ko);
  const views = lying.includes(id) ? [['best', 'Best'], ['side', 'Side'], ['front', 'Feet'], ['back', 'Head']] : [['best', 'Best'], ['front', 'Front'], ['side', 'Side'], ['back', 'Back']];
  return `<article class="move" id="${id}"><div class="fig"><div class="stage" id="f-${id}"><img src="assets/stills/${id}.webp" alt="${m.name}, finish position"><canvas role="img" aria-label="3D view of the ${m.name.toLowerCase()}, moving from start to finish"></canvas></div>
<div class="play"><button id="p-${id}"></button><output id="o-${id}" aria-live="off"></output><input type="range" id="r-${id}" min="0" max="100" value="0" aria-label="Move through the exercise"></div>
<div class="tools"><div class="views" id="v-${id}" role="group" aria-label="Camera view">${views.map(([v, l]) => `<button data-view="${v}" aria-pressed="${v === 'best'}">${l}</button>`).join('')}</div><div class="tag"><button id="t-${id}" aria-pressed="true">Labels</button></div></div></div>
<div class="txt"><h3>${m.name}</h3><p class="ko" lang="ko">${m.ko}</p><ul class="chips" aria-label="Muscles">${Object.entries(GYM[id].hit).map(([k, v]) => `<li${v < .8 ? ' class="h"' : ''}><i></i>${MUSCLES[k]}${v < .8 ? ' helps' : ''}</li>`).join('')}</ul>
<div class="stats"><div><b>${n}</b><span>sets</span></div><div><b>${m.reps}</b><span>${m.unit}</span></div><div><b>${m.rest}</b><span>rest</span></div></div>
${m.warn ? `<p class="warn">${m.warn}</p>` : ''}<ol>${m.steps.map(s => `<li>${s}</li>`).join('')}</ol>
<dl><dt>Feel it</dt><dd>${m.feel}</dd><dt>Avoid</dt><dd>${m.avoid}</dd></dl>${m.note ? `<p class="note">${m.note}</p>` : ''}
<div class="links">${m.video ? `<a href="${m.video}">Watch it in the video</a>` : ''}<a href="${photos}">See real photos</a></div>
<div class="log"><fieldset class="sets"><legend>Sets done today</legend><div>${Array.from({ length: n }, (_, i) => { const k = `${day}-${id}-${i}`; return `<button data-set="${k}" aria-pressed="${done.includes(k)}" aria-label="Set ${i + 1}">${i + 1}</button>` }).join('')}</div></fieldset>
<label>My weight and seat<input id="n-${id}" data-log="${id}" value="${esc(get('gym-' + id))}" placeholder="15 kg, seat 4" autocomplete="off"></label></div></div></article>`;
};

const draw = () => {
  const d = DAYS[day];
  document.querySelector('.day').id = `day-${day + 1}`;
  $('days').innerHTML = DAYS.map((x, i) => `<a href="#day-${i + 1}"${i === day ? ' aria-current="true"' : ''}><span>${i + 1}</span>${x.short}</a>`).join('');
  for (const p of players) if (p.ui) { seen.unobserve(p.box); players.delete(p) }
  $('day').innerHTML = `<div class="head"><div><h2>Day ${day + 1}. ${d.title}.</h2><p class="lead">${d.text}</p></div>${d.moves.length ? `<div class="seg" role="group" aria-label="Which week"><button data-full="0" aria-pressed="${!full}">Weeks 1–2</button><button data-full="1" aria-pressed="${full}">Week 3 on</button></div>` : ''}</div>${d.moves.length ? `<div class="strip">${d.moves.map(id => `<a href="#${id}" data-go="${id}"><span><img src="assets/stills/${id}.webp" alt=""></span>${MOVES[id].name}</a>`).join('')}</div>` : ''}` + d.moves.map(card).join('');
  for (const id of d.moves) new Player($('f-' + id), id, { btn: $('p-' + id), range: $('r-' + id), word: $('o-' + id), views: $('v-' + id), tag: $('t-' + id) });
};

$('week').innerHTML = DAYS.map((d, i) => `<a href="#day-${i + 1}"><p><span>Day ${i + 1}${d.time ? ' · ' + d.time : ''}</span><strong>${d.title}</strong>${d.moves.length ? '' : '<span>No gym. Sleep, eat and walk.</span>'}</p>${d.moves.length ? `<img src="assets/stills/${d.cover || d.moves[0]}.webp" alt="" loading="lazy">` : ''}</a>`).join('');
$('day').onclick = e => {
  const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); $(go.dataset.go).scrollIntoView(); return }
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.full) { full = b.dataset.full === '1'; put('gym-full', b.dataset.full); draw() }
  if (b.dataset.set) {
    const k = b.dataset.set, on = !done.includes(k);
    done = on ? [...done, k] : done.filter(x => x !== k);
    b.setAttribute('aria-pressed', on); put('gym-done', JSON.stringify({ date: today, sets: done }));
  }
};
$('day').oninput = e => { if (e.target.dataset.log) put('gym-' + e.target.dataset.log, e.target.value) };
const route = () => { const m = location.hash.match(/^#day-([1-7])$/); if (m && m[1] - 1 !== day) { day = m[1] - 1; draw(); document.querySelector('.day').scrollIntoView() } };
addEventListener('hashchange', route);

draw(); route(); new Player($('hero'), 'lat');
try { stage = await createStage('assets/'); requestAnimationFrame(t => { last = t; tick(t) }) } // without WebGL the still pictures stay
catch (e) { console.warn('3D is not available here, showing pictures instead.', e); document.querySelectorAll('.tools, .play').forEach(x => { x.hidden = true }) }
