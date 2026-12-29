import { MOVES } from './moves.js';
import { MOVES_MN, TAGS_MN } from './moves-mn.js';
import { GOALS, GROUPS, makePlan, scheme, minutes, startWeight, stepWeight } from './plan.js';
import { GYM } from './gym.js';
import { UI, PAGE_EN } from './lang.js';
import { createStage } from './stage.js';

const $ = id => document.getElementById(id);
const get = k => { try { return localStorage.getItem(k) || '' } catch { return '' } };
const put = (k, v) => { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)) } catch { } };
const json = (k, or) => { try { return JSON.parse(get(k)) ?? or } catch { return or } };
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const isDark = () => getComputedStyle(document.documentElement).colorScheme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme:dark)').matches);
const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-');
const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>';
const lying = ['thrust', 'bridge', 'splank', 'crunch', 'hipr', 'lcurl', 'dbench', 'pushup', 'plank'];

// ---- what is remembered in this browser ----
const valid = p => p && UI.en.setup.sexes[p.sex] && GOALS[p.goal] && p.days >= 2 && p.days <= 5 && p.kg >= 35 && p.kg <= 200 && Array.isArray(p.focus) && p.focus.every(f => GROUPS.includes(f));
let me = json('gym-profile', null); if (!valid(me)) me = null;
let full = get('gym-full') === '1', kgs = json('gym-kg', {}) || {}, done = json('gym-done', {}); done = done?.date === today ? done.sets : [];
let view = 'home', day = 0, one = 'lat', group = 'all', kit = 'all', plan = me ? makePlan(me) : [];

// ---- language: ?lang=en in the link, then the last choice, otherwise Mongolian ----
let lang = [new URLSearchParams(location.search).get('lang'), get('gym-lang')].find(l => UI[l]) || 'mn';
const ui = () => UI[lang], move = id => lang === 'mn' ? { ...MOVES[id], ...MOVES_MN[id] } : MOVES[id], tag = s => lang === 'mn' ? TAGS_MN[s] || s : s;
const page = [...document.querySelectorAll('[data-t]')].map(el => [el, el.innerHTML]);
const ids = Object.keys(MOVES), body = id => me?.sex || (ids.indexOf(id) % 2 ? 'male' : 'female'); // before a plan is made, show both
const pic = (id, sex = body(id)) => `assets/stills/${sex === 'male' ? 'm' : 'f'}/${id}.webp`;

// One rep: pause, work, pause, return. Lifting takes 1 second, lowering takes 2.
const ease = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
const rep = (s, m) => {
  const go = m.down ? 2 : 1, back = m.down ? 1 : 2, hold = m.hold ? 2.5 : .7;
  s %= .5 + go + hold + back;
  if ((s -= .5) < 0) return [0, 'start'];
  if (s < go) return [ease(s / go), 0];
  if ((s -= go) < hold) return [1, 1];
  return [1 - ease((s - hold) / back), 2];
};
const word = (w, m) => typeof w === 'number' ? ui().words[m.words || (m.hold ? 'hold' : m.down ? 'down' : 'up')][w] : ui().words[w];

// ---- 3D players ----
let stage = null, quality = Math.min(devicePixelRatio || 1, 2), slow = 0, last = 0;
const players = new Set();
const seen = new IntersectionObserver(es => es.forEach(e => { e.target.player.on = e.isIntersecting; e.target.player.dirty = true }), { rootMargin: '60px' });

class Player {
  constructor(box, id, ui, sex = body(id)) {
    Object.assign(this, { box, id, ui, sex, m: MOVES[id], loop: GYM[id].loop, canvas: box.querySelector('canvas'), s: 0, t: 0, run: !still, on: false, dirty: true, labels: !!ui, az: GYM[id].cam.az, el: GYM[id].cam.el });
    this.toAz = this.az; this.toEl = this.el; box.player = this; players.add(this); seen.observe(box); stage?.load(sex).catch(e => flat(e));
    if (!ui) return;
    ui.btn.onclick = () => this.play(!this.run);
    ui.range.oninput = () => { this.play(false); this.t = ui.range.value / 100; this.dirty = true; ui.word.textContent = word(this.loop ? 'loop' : this.t < .05 ? 'start' : this.t > .95 ? 'finish' : 'middle') };
    ui.views.onclick = e => { const b = e.target.closest('button'); if (b) this.view(b.dataset.view) };
    ui.tag.onclick = () => { this.labels = !this.labels; ui.tag.setAttribute('aria-pressed', this.labels); this.dirty = true };
    let p = null;
    box.onpointerdown = e => { if (e.target.closest('button') || !stage) return; p = [e.clientX, e.clientY]; box.setPointerCapture(e.pointerId) };
    box.onpointermove = e => { if (!p) return; this.az = this.toAz -= (e.clientX - p[0]) * .55; if (e.pointerType === 'mouse') this.el = this.toEl = Math.max(-2, Math.min(60, this.toEl + (e.clientY - p[1]) * .35)); p = [e.clientX, e.clientY]; this.dirty = true; this.press('') };
    box.onpointerup = box.onpointercancel = () => { p = null };
    this.play(this.run); ui.word.textContent = word(this.loop ? 'loop' : 'start');
  }
  play(run) { this.run = run; this.ui.btn.innerHTML = run ? PAUSE : PLAY; this.ui.btn.setAttribute('aria-label', run ? UI[lang].pause : UI[lang].play) }
  press(v) { for (const b of this.ui.views.children) b.setAttribute('aria-pressed', b.dataset.view === v) }
  view(v) {
    const c = GYM[this.id].cam; this.press(v); this.dirty = true; this.az = ((this.az + 180) % 360 + 360) % 360 - 180;
    [this.toAz, this.toEl] = { best: [c.az, c.el], front: [80, 12], side: [0, 6], back: [-80, 12] }[v]; if (still) { this.az = this.toAz; this.el = this.toEl }
  }
  frame(dt) {
    if (this.run) { this.s += dt; const [t, w] = this.loop ? [this.s / this.loop % 1, 'loop'] : rep(this.s, this.m); if (t !== this.t) { this.t = t; this.dirty = true } if (this.ui && w !== this.word) { this.word = w; this.ui.word.textContent = word(w, this.m) } if (this.ui) this.ui.range.value = Math.round(t * 100) }
    if (!this.ui && !still) { this.az = GYM[this.id].cam.az + Math.sin(this.s * .35) * 16; this.dirty = true }
    const k = 1 - Math.exp(-dt * 9); for (const a of ['az', 'el']) { const to = a === 'az' ? this.toAz : this.toEl; if (this.ui && Math.abs(to - this[a]) > .05) { this[a] += (to - this[a]) * k; this.dirty = true } }
    if (!this.dirty) return;
    const r = this.box.getBoundingClientRect(), w = Math.round(r.width * quality), h = Math.round(r.height * quality); if (!w) return;
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h }
    if (!stage.draw(this.canvas, this.id, this.t, { sex: this.sex, az: this.az, el: this.el, labels: this.labels, tag, dark: isDark(), zoom: !this.ui && r.width < r.height ? .78 : 1, k: quality * Math.min(1, r.width / 380) })) return;
    this.dirty = false; this.box.classList.add('live');
  }
}
const tick = ms => {
  const dt = Math.min(.1, (ms - last) / 1000); last = ms; let busy = false;
  for (const p of players) if (p.on) { busy ||= p.run; p.frame(dt) }
  if (busy) { slow = slow * .95 + dt * .05; if (slow > .034 && quality > 1) { quality = Math.max(1, quality * .8); slow = 0; players.forEach(p => { p.dirty = true }) } }
  requestAnimationFrame(tick);
};
const redraw = () => players.forEach(p => { p.dirty = true });
addEventListener('resize', redraw); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', redraw);
new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
const clearPlayers = () => { for (const p of players) if (!p.box.isConnected || p.ui || view !== 'home') { seen.unobserve(p.box); players.delete(p) } };

// ---- weights: a suggestion first, then whatever the person has saved ----
const recOf = id => { const r = kgs[id]; return r && r.date !== today && r.next !== undefined ? { kg: r.next } : r };
const weightOf = id => { if (!me) return null; const s = startWeight(me, id); if (!s) return null; const r = recOf(id); return { ...s, kg: r ? r.kg : s.kg, mine: !!r, feel: r?.date === today ? r.feel : '', next: r?.next } };
const kgText = (how, kg) => { const W = ui().weight; return how === 'plates' || how === 'bar' ? kg ? W.plus(kg) : W.how[how] : W.kg(kg) };
const kgNote = w => { const N = ui().weight.note; return w.how === 'db' ? w.count === 1 ? N.db1 : N.db : w.count === 2 ? N.cable2 : (w.how === 'plates' || w.how === 'bar') && !w.kg ? '' : N[w.how] };
const setsRow = ({ key, n, rest }, id) => key ? `<fieldset class="sets"><legend>${ui().done}</legend><div>${Array.from({ length: n }, (_, i) => { const k = `${key}-${id}-${i}`; return `<button data-set="${k}" data-rest="${rest}" aria-pressed="${done.includes(k)}" aria-label="${ui().set(i + 1)}">${i + 1}</button>` }).join('')}</div></fieldset>` : '';
const weightBox = (id, o) => { // o = { hi, key, n, rest }
  const T = ui(), W = T.weight, m = MOVES[id], hi = o.hi; if (m.group === 'cardio') return '';
  if (!m.load) return `<div class="load"><div><span>${W.start}</span><b class="s">${W.body}</b></div>${setsRow(o, id)}</div>`;
  const w = weightOf(id); if (!w) return `<div class="load"><a href="#setup">${W.none}</a></div>`;
  const t = kg => kgText(w.how, kg), msg = w.feel === 'low' ? W.lowest : w.feel === 'heavy' ? W.heavy(t(w.kg)) : w.feel === 'right' ? W.right(t(w.kg), hi) : w.feel === 'easy' ? W.easy(t(w.next)) : w.mine ? '' : w.how === 'help' ? W.tipHelp : W.tip;
  return `<div class="load"><div><span>${w.mine ? W.now : W.start}</span><b>${t(w.kg)}</b><small>${kgNote(w)}</small></div><div class="step">${[-1, 1].map(d => `<button data-step="${d}" aria-label="${(d > 0) === (w.how !== 'help') ? W.more : W.less}"${stepWeight(w.how, w.kg, w.how === 'help' ? -d : d) === w.kg ? ' disabled' : ''}>${d > 0 ? '+' : '−'}</button>`).join('')}</div>${setsRow(o, id)}
<div class="felt" role="group" aria-label="${W.asked}"><span>${W.asked}</span>${['heavy', 'right', 'easy'].map(f => `<button data-feel="${f}" aria-pressed="${w.feel === f || (f === 'heavy' && w.feel === 'low')}">${W.feel[f]}</button>`).join('')}</div><p aria-live="polite">${msg}</p></div>`;
};
const setWeight = (id, rec) => { kgs[id] = { ...rec, date: today }; put('gym-kg', kgs); for (const el of document.querySelectorAll(`[data-weight="${id}"]`)) el.innerHTML = weightBox(id, el.dataset) };

// ---- one exercise ----
const timeText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const range = (lo, hi) => lo === hi ? `${hi}` : `${lo}–${hi}`;
const unitOf = m => ui().units[m.group === 'cardio' ? 'min' : m.sec ? m.per ? 'secside' : 'sec' : m.per || 'reps'];
const card = (id, x, key) => { // x = { sets, lo, hi, rest, options, focus }, key = its place in the plan
  const m = move(id), T = ui(), n = key ? full ? x.sets : Math.min(2, x.sets) : x.sets, cardio = m.group === 'cardio', photos = 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(m.ko);
  const views = lying.includes(id) ? [['best', 'best'], ['side', 'side'], ['front', 'feet'], ['back', 'head']] : ['best', 'front', 'side', 'back'].map(v => [v, v]);
  const stat = (b, s) => `<div><b>${b}</b><span>${s}</span></div>`;
  return `<article class="move" id="${id}"><div class="fig"><div class="stage" id="f-${id}"><img src="${pic(id)}" alt="${T.aria.still(m.name)}"><canvas role="img" aria-label="${T.aria.scene(m.name)}"></canvas></div>
<div class="play"><button id="p-${id}"></button><output id="o-${id}" aria-live="off"></output><input type="range" id="r-${id}" min="0" max="100" value="0" aria-label="${T.aria.range}"></div>
<div class="tools"><div class="views" id="v-${id}" role="group" aria-label="${T.aria.view}">${views.map(([v, l]) => `<button data-view="${v}" aria-pressed="${v === 'best'}">${T.views[l]}</button>`).join('')}</div><div class="tag"><button id="t-${id}" aria-pressed="true">${T.labels}</button></div></div></div>
<div class="txt"><h3>${m.name}</h3><p class="ko">${lang === 'en' ? '' : `<span lang="en">${MOVES[id].name}</span> · `}<span lang="ko">${m.ko}</span></p><ul class="chips" aria-label="${T.aria.muscles}">${x.focus ? `<li class="f">${T.plan.focus}</li>` : ''}${Object.entries(GYM[id].hit).map(([k, v]) => `<li${v < .8 ? ' class="h"' : ''}><i></i>${v < .8 ? T.helps(T.muscles[k]) : T.muscles[k]}</li>`).join('')}</ul>
<div class="stats">${cardio ? stat(range(x.lo, x.hi), T.units.min) : stat(n, T.sets) + stat(range(x.lo, x.hi), unitOf(m)) + stat(timeText(x.rest), T.rest)}</div>
<div data-weight="${id}" data-hi="${x.hi}"${key ? ` data-key="${key}" data-n="${n}" data-rest="${x.rest}"` : ''}>${weightBox(id, { hi: x.hi, key, n, rest: x.rest })}</div>
${m.warn ? `<p class="warn">${m.warn}</p>` : ''}<ol>${m.steps.map(s => `<li>${s}</li>`).join('')}</ol>
<dl><dt>${T.feel}</dt><dd>${m.feel}</dd><dt>${T.avoid}</dt><dd>${m.avoid}</dd></dl>${m.note ? `<p class="note">${m.note}</p>` : ''}
<div class="links">${key && x.options.length > 1 ? `<button data-swap="${key}">${T.swap}</button>` : ''}${m.video ? `<a href="${m.video}">${T.video}</a>` : ''}<a href="${photos}">${T.photos}</a></div>
<div class="log"><label>${T.log}<input data-log="${id}" value="${esc(get('gym-' + id))}" placeholder="${T.logHint}" autocomplete="off"></label></div></div></article>`;
};
const start3D = id => new Player($('f-' + id), id, { btn: $('p-' + id), range: $('r-' + id), word: $('o-' + id), views: $('v-' + id), tag: $('t-' + id) });
const tile = id => `<a href="#ex-${id}"><img src="${pic(id)}" alt="" loading="lazy"><strong>${move(id).name}</strong><span>${Object.keys(GYM[id].hit).filter(k => GYM[id].hit[k] >= .8).map(k => ui().muscles[k]).join(', ')}</span></a>`;

// ---- setup ----
let ans = me ? { ...me } : { focus: [], days: 3 }, warn = '';
const drawSetup = () => {
  const T = ui(), S = T.setup, sex = ans.sex || 'female', h = ([a, b]) => `<legend><h2>${a} <span>${b}</span></h2></legend>`;
  const opt = (type, name, value, on, img, title, text = '', off = false) => `<label class="opt"><input type="${type}" name="${name}" value="${value}"${on ? ' checked' : ''}${off ? ' disabled' : ''}>${img ? `<img src="${img}" alt="">` : ''}<span><strong>${title}</strong>${text ? `<small>${text}</small>` : ''}</span></label>`;
  const goalPic = { lose: 'tread', muscle: 'dcurl', strong: 'legpress', fit: 'ellip' };
  $('form').innerHTML = `<fieldset class="two" id="q-sex">${h(S.sex)}<div>${['female', 'male'].map(s => opt('radio', 'sex', s, ans.sex === s, pic('body', s), S.sexes[s])).join('')}</div></fieldset>
<fieldset class="four" id="q-goal">${h(S.goal)}<div>${Object.keys(GOALS).map(g => opt('radio', 'goal', g, ans.goal === g, pic(goalPic[g], sex), ...S.goals[g])).join('')}</div></fieldset>
<fieldset class="seven">${h(S.focus)}<div>${GROUPS.map(g => opt('checkbox', 'focus', g, ans.focus.includes(g), pic('m-' + g, sex), T.groups[g], '', ans.focus.length > 1 && !ans.focus.includes(g))).join('')}</div></fieldset>
<fieldset class="nums">${h(S.days)}<div>${[2, 3, 4, 5].map(n => opt('radio', 'days', n, ans.days === n, '', n)).join('')}</div></fieldset>
<fieldset class="kg" id="q-kg">${h(S.kg)}<div><button type="button" data-kg="-1" aria-label="${S.less}">−</button><label><input name="kg" inputmode="decimal" maxlength="5" value="${ans.kg || ''}" placeholder="60" aria-label="${S.kg[0]}"><span>${S.unit}</span></label><button type="button" data-kg="1" aria-label="${S.more}">+</button></div></fieldset>
<div class="make"><p role="status">${warn ? S.missing[warn] : me ? S.change : [ans.sex && S.sexes[ans.sex], ans.goal && S.goals[ans.goal][0], S.day(ans.days), ans.kg && `${ans.kg} ${S.unit}`].filter(Boolean).join(' · ')}</p><button class="pill">${me ? S.save : S.make}</button></div>`;
};
const status = () => { const S = ui().setup; $('form').querySelector('.make p').textContent = [ans.sex && S.sexes[ans.sex], ans.goal && S.goals[ans.goal][0], S.day(ans.days), ans.kg && `${ans.kg} ${S.unit}`].filter(Boolean).join(' · ') };
$('form').onchange = e => {
  const { name, value, checked } = e.target; warn = '';
  if (name === 'focus') { ans.focus = checked ? [...ans.focus, value] : ans.focus.filter(f => f !== value); for (const i of $('form').querySelectorAll('[name=focus]')) i.disabled = ans.focus.length > 1 && !i.checked }
  else if (name === 'days') ans.days = +value;
  else if (name === 'goal') ans.goal = value;
  else if (name === 'sex') { ans.sex = value; for (const i of $('form').querySelectorAll('.four img, .seven img')) i.src = i.src.replace(/\/[fm]\//, value === 'male' ? '/m/' : '/f/') }
  status();
};
const readKg = v => { const n = parseFloat(String(v).replace(',', '.')); return n > 0 ? Math.round(n * 10) / 10 : 0 };
$('form').oninput = e => { if (e.target.name === 'kg') { ans.kg = readKg(e.target.value); warn = ''; status() } };
$('form').onclick = e => { const b = e.target.closest('[data-kg]'); if (!b) return; ans.kg = Math.max(35, Math.min(200, Math.round((ans.kg || (ans.sex === 'male' ? 75 : 60)) + +b.dataset.kg))); $('form').querySelector('[name=kg]').value = ans.kg; warn = ''; status() };
$('form').onsubmit = e => {
  e.preventDefault(); warn = !ans.sex ? 'sex' : !ans.goal ? 'goal' : !(ans.kg >= 35 && ans.kg <= 200) ? 'kg' : '';
  if (warn) { $('form').querySelector('.make p').textContent = ui().setup.missing[warn]; const q = $('q-' + warn); q.scrollIntoView({ block: 'center' }); q.querySelector('input').focus({ preventScroll: true }); return }
  const same = me && ['sex', 'goal', 'days'].every(k => me[k] === ans[k]) && me.focus.join() === ans.focus.join();
  me = { sex: ans.sex, goal: ans.goal, focus: ans.focus, days: ans.days, kg: ans.kg, swap: same ? me.swap || {} : {} }; put('gym-profile', me); plan = makePlan(me); day = 0;
  if (location.hash === '#plan') render(); else location.hash = '#plan';
};

// ---- plan ----
const setsOf = d => d.moves.flatMap(m => Array.from({ length: full ? m.sets : Math.min(2, m.sets) }, (_, i) => `${m.key}-${m.id}-${i}`));
const names = d => ({ ...d, focus: d.focus.map(f => ui().groups[f]) });
const progress = () => { const el = $('did'); if (!el) return; const all = setsOf(plan[day]), n = all.filter(k => done.includes(k)).length; el.firstElementChild.style.width = n / all.length * 100 + '%'; el.lastElementChild.textContent = n === all.length ? ui().plan.all : ui().plan.did(n, all.length) };
const drawPlan = () => {
  const T = ui(), P = T.plan, d = plan[day], S = T.setup;
  $('week').innerHTML = `<div class="head"><div><h1>${P.head(me.days)}</h1><p class="lead">${P.sum({ goal: S.goals[me.goal][0], focus: me.focus.map(f => T.groups[f]), kg: me.kg })}</p><a href="#setup">${P.edit}</a></div></div>
<div class="week" style="--n:${plan.length}">${plan.map((x, i) => `<a href="#day-${i + 1}"${i === day ? ' aria-current="true"' : ''}><p><span>${P.day(i + 1)} · ${P.weekdays[x.weekday]}</span><strong>${P.name(names(x))}</strong><span>${P.min(minutes(x, full))}</span></p><img src="${pic(x.moves[0].id)}" alt=""></a>`).join('')}</div><p class="tip">${P.days} ${P.rest}</p>`;
  document.querySelector('.day').id = `day-${day + 1}`;
  $('day').innerHTML = `<div class="head"><div><h2>${P.day(day + 1)}. ${P.name(names(d))}.</h2><p class="lead">${P.warm}</p></div><div class="seg" role="group" aria-label="${T.aria.which}">${P.weeks.map((w, i) => `<button data-full="${i}" aria-pressed="${full === !!i}">${w}</button>`).join('')}</div></div>
<div class="strip">${[...d.moves, ...(d.cardio ? [d.cardio] : [])].map(({ id }) => `<a href="#${id}" data-go="${id}"><span><img src="${pic(id)}" alt=""></span>${move(id).name}</a>`).join('')}</div><div class="did" id="did"><i></i><span></span></div>` + d.moves.map(m => card(m.id, m, m.key)).join('')
    + (d.cardio ? `<h2 class="sub">${P.cardio}</h2>` + card(d.cardio.id, { sets: 1, lo: d.cardio.min, hi: d.cardio.min, rest: 0, options: d.cardio.options }, d.cardio.key) : '') + `<p class="next"><a class="pill" href="#day-${day + 1 < plan.length ? day + 2 : 1}">${day + 1 < plan.length ? P.next(day + 2) : P.again}</a></p>`;
  for (const { id } of d.moves) start3D(id); if (d.cardio) start3D(d.cardio.id); progress();
};

// ---- library and one exercise ----
const drawLib = () => {
  const T = ui(), L = T.lib, list = ids.filter(id => (group === 'all' || MOVES[id].group === group) && (kit === 'all' || MOVES[id].kit === kit));
  const chips = (name, now, o, label) => `<div class="pick" role="group" aria-label="${label}">${[['all', L.all], ...Object.entries(o)].map(([k, v]) => `<button data-${name}="${k}" aria-pressed="${k === now}">${v}</button>`).join('')}</div>`;
  const { cardio, ...kits } = T.kits;
  $('lib').innerHTML = chips('group', group, T.groups, T.aria.group) + chips('kit', kit, kits, T.aria.kit) + `<p class="count" role="status">${list.length ? L.count(list.length) : L.none}</p><div class="grid">${list.map(tile).join('')}</div>`;
};
$('lib').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.group) { group = b.dataset.group; if (group === 'cardio') kit = 'all' } else { kit = b.dataset.kit; if (group === 'cardio') group = 'all' } const at = [...$('lib').querySelectorAll('.pick')].map(p => p.scrollLeft); drawLib(); $('lib').querySelectorAll('.pick').forEach((p, i) => { p.scrollLeft = at[i] }) };
const drawOne = () => {
  const T = ui(), m = MOVES[one], like = ids.filter(id => id !== one && MOVES[id].group === m.group).sort((a, b) => near(b) - near(a)).slice(0, 4);
  $('one').innerHTML = `<p class="up"><a href="#exercises">‹ ${T.lib.back}</a></p>` + card(one, plan.flatMap(d => d.moves).find(x => x.id === one) || scheme(me?.goal || 'fit', one)) + `<h2 class="sub">${T.lib.like}</h2><div class="grid">${like.map(tile).join('')}</div>`; start3D(one);
};
const near = id => Object.entries(GYM[one].hit).reduce((a, [k, v]) => a + v * (GYM[id].hit[k] || 0), 0);

// ---- rest timer ----
let clock = 0, ends = 0;
const rest = sec => {
  clearInterval(clock); const box = $('timer'), [name, time, stop] = box.children; if (!sec) { box.hidden = true; return }
  ends = Date.now() + sec * 1000; box.hidden = false; box.classList.remove('go');
  const go = () => { const s = Math.ceil((ends - Date.now()) / 1000); name.textContent = s > 0 ? ui().timer : ui().go; stop.setAttribute('aria-label', ui().stop); stop.textContent = '×'; time.textContent = s > 0 ? timeText(s) : ''; if (s <= 0 && !box.classList.contains('go')) { box.classList.add('go'); try { navigator.vibrate?.(200) } catch { } } if (s < -8) rest(0) };
  go(); clock = setInterval(go, 250);
};
$('timer').onclick = e => { if (e.target.closest('button')) rest(0) };

// ---- clicks inside the plan and the single exercise ----
const inCards = e => {
  const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); $(go.dataset.go).scrollIntoView(); return }
  const b = e.target.closest('button'); if (!b) return; const D = b.dataset, id = b.closest('[data-weight]')?.dataset.weight;
  if (D.full) { full = D.full === '1'; put('gym-full', D.full); const y = scrollY; clearPlayers(); drawPlan(); scrollTo({ top: y, behavior: 'instant' }) }
  if (D.set) { const on = !done.includes(D.set); done = on ? [...done, D.set] : done.filter(x => x !== D.set); b.setAttribute('aria-pressed', on); put('gym-done', { date: today, sets: done }); progress(); const all = setsOf(plan[day]); rest(on && all.some(k => !done.includes(k)) ? +D.rest : 0) }
  if (D.step) { const w = weightOf(id); setWeight(id, { kg: stepWeight(w.how, w.kg, w.how === 'help' ? -D.step : +D.step) }); $('main').querySelector(`[data-weight="${id}"] [data-step="${D.step}"]`)?.focus({ preventScroll: true }) }
  if (D.feel) {
    const w = weightOf(id), f = D.feel, lower = stepWeight(w.how, w.kg, -1), hi = stepWeight(w.how, w.kg, 1);
    setWeight(id, f === 'easy' ? { kg: w.kg, next: hi, feel: f } : f === 'right' ? { kg: w.kg, next: w.kg, feel: f } : lower === w.kg ? { kg: w.kg, next: w.kg, feel: 'low' } : { kg: lower, next: lower, feel: f }); $('main').querySelector(`[data-weight="${id}"] [data-feel="${f}"]`)?.focus({ preventScroll: true });
  }
  if (D.swap) {
    const old = b.closest('.move').id, spot = [...plan[day].moves, plan[day].cardio].find(m => m?.key === D.swap), o = spot.options, id2 = o[(o.indexOf(old) + 1) % o.length];
    const top = $(old).getBoundingClientRect().top; me.swap = { ...Object.fromEntries(plan.flatMap(d => [...d.moves, ...(d.cardio ? [d.cardio] : [])].map(m => [m.key, m.id]))), [D.swap]: id2 }; put('gym-profile', me); // keep every other exercise as it is
    plan = makePlan(me); clearPlayers(); drawPlan(); scrollTo({ top: scrollY + $(id2).getBoundingClientRect().top - top, behavior: 'instant' }); $(id2).querySelector('[data-swap]')?.focus({ preventScroll: true });
  }
};
$('day').onclick = $('one').onclick = inCards;
$('day').oninput = $('one').oninput = e => { if (e.target.dataset.log) put('gym-' + e.target.dataset.log, e.target.value) };

// ---- pages: # home or plan, #setup, #plan, #day-2, #exercises, #ex-lat, #basics ----
const route = () => {
  const h = location.hash.slice(1), d = h.match(/^day-([1-5])$/), x = h.match(/^ex-(\w+)$/); let v = me ? 'plan' : 'home';
  if (h === 'setup') v = me ? 'setup' : 'home'; else if (h === 'exercises') v = 'lib'; else if (h === 'basics') v = 'basics'; else if (x && MOVES[x[1]]) { v = 'move'; one = x[1] }
  if (d && me) day = Math.min(d[1] - 1, plan.length - 1); return { v, to: d && me ? 'day' : h === 'setup' && !me ? 'setup' : h === 'plan' && !me ? 'setup' : '' };
};
const render = () => {
  const T = ui(); $('main').dataset.view = view; for (const s of document.querySelectorAll('[data-in]')) s.hidden = !s.dataset.in.split(' ').includes(view);
  for (const a of $('tabs').children) { const on = a.dataset.tab === (view === 'move' ? 'lib' : view === 'setup' || view === 'home' ? 'plan' : view); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current') }
  clearPlayers(); if (view !== 'plan') $('day').innerHTML = $('week').innerHTML = ''; if (view !== 'move') $('one').innerHTML = '';
  if (view === 'home' || view === 'setup') drawSetup(); if (view === 'plan') drawPlan(); if (view === 'lib') drawLib(); if (view === 'move') drawOne();
  if (view === 'home') for (const [el, id, sex] of [['hero-f', 'lat', 'female'], ['hero-m', 'chest', 'male']]) if (!players.has($(el).player)) new Player($(el), id, null, sex);
};
const go = first => { const { v, to } = route(), same = v === view && !first; if (v === 'setup' || v === 'home') { if (!same) ans = me ? { ...me, focus: [...me.focus] } : ans; } view = v; if (!(same && v === 'home')) render(); if (to) (to === 'day' ? document.querySelector('.day') : $(to)).scrollIntoView(first ? { behavior: 'instant' } : undefined); else if (!first) scrollTo({ top: 0, behavior: 'instant' }) };
addEventListener('hashchange', () => go());

const speak = () => { // everything that is not drawn by a page
  const T = ui(); document.documentElement.lang = lang; document.title = T.title; document.querySelector('meta[name=description]').content = T.about; $('bar').setAttribute('aria-label', T.aria.menu);
  for (const [el, mn] of page) el.innerHTML = lang === 'mn' ? mn : PAGE_EN[el.dataset.t];
  for (const b of $('lang').children) b.setAttribute('aria-pressed', b.dataset.lang === lang);
};
$('lang').onclick = e => {
  const b = e.target.closest('button'); if (!b || b.dataset.lang === lang) return;
  const spots = () => [...document.querySelectorAll('main section:not([hidden]), main fieldset.two, main fieldset.four, main fieldset.seven, main fieldset.nums, .move, .bento article')].filter(s => s.offsetParent), i = spots().findLastIndex(s => s.getBoundingClientRect().top < 120), was = spots()[i]?.getBoundingClientRect().top; // keep the reader's place
  lang = b.dataset.lang; put('gym-lang', lang); speak(); render();
  if (i > 0) scrollTo({ top: scrollY + spots()[i].getBoundingClientRect().top - was, behavior: 'instant' });
};

speak(); go(true);
const flat = e => { console.warn('3D is not available here, showing pictures instead.', e); document.body.classList.add('no3d') }; // the still pictures stay
try { stage = await createStage('assets/'); requestAnimationFrame(t => { last = t; tick(t) }); await Promise.all([...players].map(p => stage.load(p.sex))) } catch (e) { flat(e) }
