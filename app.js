{
  const $ = id => document.getElementById(id);
  const get = k => { try { return localStorage.getItem(k) || '' } catch { return '' } };
  const put = (k, v) => { try { localStorage.setItem(k, v) } catch { } };
  const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const now = new Date(), today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-');
  const PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1.5v13l11-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z"/></svg>';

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

  let players = [];
  const seen = new IntersectionObserver(es => es.forEach(e => { const p = players.find(p => p.svg === e.target); if (p) p.on = e.isIntersecting }));
  const player = (svg, id, ui) => {
    const p = { svg, id, ui, m: MOVES[id], s: 0, on: false, run: !still };
    p.show = (t, word) => {
      svg.innerHTML = Fig.frame(id, t);
      if (ui) { ui.range.value = Math.round(t * 100); ui.word.textContent = word }
    };
    p.set = run => { p.run = run; if (ui) { ui.btn.innerHTML = run ? PAUSE : PLAY; ui.btn.setAttribute('aria-label', run ? 'Pause' : 'Play') } };
    if (ui) {
      ui.btn.onclick = () => p.set(!p.run);
      ui.range.oninput = () => { const t = ui.range.value / 100; p.set(false); p.show(t, t < .05 ? 'Start' : t > .95 ? 'Finish' : 'Moving') };
    }
    p.set(p.run); p.show(still && !ui ? 1 : 0, 'Start'); seen.observe(svg); players.push(p);
  };
  let last = 0;
  const tick = ms => {
    const dt = Math.min(.1, (ms - last) / 1000); last = ms;
    for (const p of players) if (p.on && p.run) { p.s += dt; p.show(...rep(p.s, p.m)) }
    requestAnimationFrame(tick);
  };

  const card = id => {
    const m = MOVES[id], n = full ? m.sets : 2;
    const photos = 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(m.ko);
    return `<article class="move"><div class="fig"><svg viewBox="0 0 400 316" id="f-${id}" role="img" aria-label="${m.name}: the movement from start to finish"></svg>
<div class="play"><button id="p-${id}"></button><output id="o-${id}" aria-live="off"></output><input type="range" id="r-${id}" min="0" max="100" aria-label="Move through the exercise"></div></div>
<div class="txt"><h3>${m.name}</h3><p class="ko" lang="ko">${m.ko}</p>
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
    $('day').innerHTML = `<div class="head"><div><h2>Day ${day + 1}. ${d.title}.</h2><p class="lead">${d.text}</p></div>${d.moves.length ? `<div class="seg" role="group" aria-label="Which week"><button data-full="0" aria-pressed="${!full}">Weeks 1–2</button><button data-full="1" aria-pressed="${full}">Week 3 on</button></div>` : ''}</div>` + d.moves.map(card).join('');
    players = players.filter(p => p.id === 'thrust' && !p.ui);
    for (const id of d.moves) player($('f-' + id), id, { btn: $('p-' + id), range: $('r-' + id), word: $('o-' + id) });
  };

  $('week').innerHTML = DAYS.map((d, i) => `<a href="#day-${i + 1}"><span>Day ${i + 1}${d.time ? ' · ' + d.time : ''}</span><strong>${d.title}</strong>${d.moves.length ? `<svg viewBox="0 0 400 316" aria-hidden="true">${Fig.frame(d.cover || d.moves[0], 1)}</svg>` : '<span>No gym. Sleep, eat and walk.</span>'}</a>`).join('');
  $('day').onclick = e => {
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

  player($('hero'), 'thrust');
  draw(); route(); requestAnimationFrame(tick);
}
