// Animated exercise figure: a pose is a few points, limbs are solved so bones keep their length.
const Fig = (() => {
  const C = { skin: '#e0a582', skin2: '#c98d6b', top: '#0a84ff', leg: '#4a57a6', leg2: '#36407f', shoe: '#ff9f0a', hair: '#7a4a35', pad: '#ff375f', steel: '#a1a1a8', steel2: '#c9c9cf', floor: '#b9b9c0' };
  const TH = 70, SH = 68, UA = 47, FA = 45, R = Math.PI / 180;
  const f = n => n.toFixed(1), mix = (a, b, t) => a + (b - a) * t;
  const mixAny = (a, b, t) => Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : typeof a === 'number' ? mix(a, b, t) : a;
  const at = (p, deg, len) => [p[0] + Math.cos(deg * R) * len, p[1] - Math.sin(deg * R) * len];
  const mid = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  const add = (p, x, y) => [p[0] + x, p[1] + y];

  // Shapes
  const dot = (p, r, c, o) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${r}" fill="${c}"${o ? ` opacity="${o}"` : ''}/>`;
  const line = (a, b, w, c = C.steel) => `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const box = (x, y, w, h, c = C.pad, r = 6, rot = 0) => `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${w}" height="${h}" rx="${r}" fill="${c}"${rot ? ` transform="rotate(${f(rot)} ${f(x)} ${f(y)})"` : ''}/>`;
  const limb = (a, b, r1, r2, c) => { // tapered capsule
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, th = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const ph = Math.acos(Math.max(-1, Math.min(1, (r1 - r2) / d)));
    const q = (p, r, g) => `${f(p[0] + Math.cos(g) * r)},${f(p[1] + Math.sin(g) * r)}`;
    return `<polygon points="${q(a, r1, th + ph)} ${q(b, r2, th + ph)} ${q(b, r2, th - ph)} ${q(a, r1, th - ph)}" fill="${c}"/>` + dot(a, r1, c) + dot(b, r2, c);
  };
  const bell = (p, vertical) => vertical ? line(add(p, 0, -4), add(p, 0, 26), 6) + box(p[0], p[1] - 2, 34, 12) + box(p[0], p[1] + 28, 34, 12) : dot(p, 13, C.pad) + dot(p, 4, '#fff');
  const label = (x, y, s, a = 'middle') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" class="lb">${s}</text>`;
  const floor = (y = 300) => line([24, y], [376, y], 3, C.floor);
  const mat = () => box(200, 303, 330, 9, C.pad, 4);
  const stack = (x, top, t) => { // weight stack: plates above the pin rise with the rep
    let s = line([x - 23, top - 34], [x - 23, top + 104], 4) + line([x + 23, top - 34], [x + 23, top + 104], 4);
    for (let i = 0; i < 8; i++) s += box(x, top + 6 + i * 13 - (i < 3 ? t * 24 : 0), 38, 11, C.steel2, 3);
    return s + box(x + 16, top + 32 - t * 24, 20, 6, C.pad, 3);
  };

  // Two-bone solver
  const ik = (a, b, l1, l2, dir) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.max(Math.abs(l1 - l2) + 1, Math.min(l1 + l2 - .5, Math.hypot(dx, dy)));
    const base = Math.atan2(dy, dx), g = base + dir * Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
    return [[a[0] + Math.cos(g) * l1, a[1] + Math.sin(g) * l1], [a[0] + Math.cos(base) * d, a[1] + Math.sin(base) * d]];
  };
  const leg = (hip, foot, p) => {
    if (foot) return ik(hip, foot, TH, SH, p.kd ?? -1);
    const k = at(hip, p.th, TH); return [k, at(k, p.sn, SH)];
  };
  const arm = (sh, hand, p, dir) => {
    if (hand) return ik(sh, hand, UA, FA, dir);
    const e = at(sh, p.ua, UA); return [e, at(e, p.fa, FA)];
  };
  const shoe = (k, a, p) => {
    const g = p.toe ?? -Math.atan2(a[1] - k[1], a[0] - k[0]) / R + 90 * (p.ts ?? 1);
    return limb(at(a, g + 180, 3), at(a, g, 17), 7.5, 5.5, C.shoe);
  };
  const headOf = (h, u, face, ff) => {
    const n = Math.hypot(...u) || 1, v = [u[0] / n, u[1] / n], w = [-v[1] * face, v[0] * face];
    const q = (a, b) => [h[0] + w[0] * a + v[0] * b, h[1] + w[1] * a + v[1] * b];
    if (ff) return dot(q(0, 19), 8.5, C.hair) + dot(q(0, 2), 18, C.hair) + dot(q(0, -3), 14.5, C.skin);
    return dot(q(-12, 14), 8.5, C.hair) + dot(q(-2, 2), 17.5, C.hair) + dot(q(3.5, -2), 14, C.skin);
  };

  function side(p) { // side-view body
    const { hip, sh } = p, j = { hip, sh }, o = p.off ?? [7, -2];
    const h2 = add(hip, ...o), s2 = add(sh, ...o);
    [j.k, j.a] = leg(hip, p.th === undefined ? p.foot : 0, p);
    const [k2, a2] = leg(h2, p.foot2 || (p.th === undefined ? add(p.foot, ...o) : 0), p);
    [j.e, j.h] = arm(sh, p.hand, p, p.ed ?? 1);
    const [e2, hh2] = arm(s2, p.hand2 || (p.hand && add(p.hand, ...o)), p, p.ed2 ?? p.ed ?? 1);
    const ang = p.hd ?? Math.atan2(hip[1] - sh[1], sh[0] - hip[0]) / R;
    j.head = at(sh, ang, 33); j.waist = mid(sh, hip, .58);
    j.far = limb(s2, e2, 8.5, 7, C.skin2) + limb(e2, hh2, 7, 5.5, C.skin2) + dot(hh2, 6.5, C.skin2) + limb(h2, k2, 16, 11, C.leg2) + limb(k2, a2, 11, 6.5, C.leg2) + shoe(k2, a2, p);
    j.body = limb(sh, j.head, 7, 7, C.skin) + limb(sh, j.waist, 17, 13.5, C.top) + limb(j.waist, hip, 13.5, 18, C.top) + dot(hip, 18.5, C.leg) + limb(hip, j.k, 17.5, 11.5, C.leg) + limb(j.k, j.a, 11.5, 6.5, C.leg) + shoe(j.k, j.a, p) + headOf(j.head, [j.head[0] - sh[0], j.head[1] - sh[1]], p.face ?? 1, p.ff);
    j.arm = limb(sh, j.e, 9, 7.5, C.skin) + limb(j.e, j.h, 7.5, 5.5, C.skin) + dot(j.h, 7, C.skin);
    return j;
  }
  function front(p) { // front-view body, mirrored around x = 200
    const m = q => [400 - q[0], q[1]], both = g => g(q => q) + g(m), j = { ...p }, s = p.sh, h = p.hip, c = [200, s[1] - 34], w = mix(s[1], h[1], .6);
    j.legs = both(z => limb(z(p.hip), z(p.k), 17, 12, C.leg) + limb(z(p.k), z(p.a), 12, 7, C.leg) + limb(z(p.a), z(add(p.a, -9, 6)), 8, 6.5, C.shoe));
    j.body = `<path d="M${f(s[0])} ${f(s[1] - 11)}H${f(400 - s[0])}Q${f(412 - s[0])} ${f(s[1])} ${f(406 - s[0])} ${f(s[1] + 18)}L220 ${f(w)}L${f(414 - h[0])} ${f(h[1] + 4)}H${f(h[0] - 14)}L180 ${f(w)}L${f(s[0] - 6)} ${f(s[1] + 18)}Q${f(s[0] - 12)} ${f(s[1])} ${f(s[0])} ${f(s[1] - 11)}Z" fill="${C.top}"/>` + limb([200, s[1] - 8], c, 8, 8, C.skin) + dot(add(c, 0, -20), 8.5, C.hair) + dot(add(c, 0, -2), 18, C.hair) + dot(add(c, 0, 3), 14.5, C.skin);
    j.arm = both(z => limb(z(s), z(p.e), 9, 7.5, C.skin) + limb(z(p.e), z(p.h), 7.5, 5.5, C.skin) + dot(z(p.h), 7, C.skin));
    return j;
  }

  // a = start pose, b = finish pose, k = fixed values, g = where the muscle works, d = machine + body drawing
  const lats = j => add(mid(j.sh, j.hip, .36), -7, 0);
  const S = {
    thrust: { a: { hip: [196, 226], sh: [120, 184], hand: [200, 204] }, b: { hip: [208, 184], sh: [120, 180], hand: [206, 162] }, k: { foot: [284, 252], toe: 0, hd: 128, ed: -1 },
      g: j => add(j.hip, -4, 14),
      d: j => floor() + line([62, 300], [96, 206], 9) + line([330, 300], [330, 268], 9) + line([76, 262], j.hip, 9) + dot(j.hip, 38, C.steel2) + dot(j.hip, 30, C.steel, .5) + box(100, 208, 20, 86, C.pad, 9, -26) + box(300, 266, 96, 11) + j.far + j.body + j.arm + box(j.hip[0] + 6, j.hip[1] - 19, 46, 16, C.pad, 8) + label(36, 196, 'Back pad') + label(j.hip[0] + 10, j.hip[1] - 62, 'Belt pad') + label(348, 246, 'Foot plate') },
    abd: { front: 1, a: { hip: [186, 200], k: [184, 212], a: [180, 274], sh: [174, 118], e: [158, 158], h: [164, 196] }, b: { hip: [186, 200], k: [138, 210], a: [126, 270], sh: [174, 118], e: [158, 158], h: [164, 196] },
      g: () => [172, 200], g2: () => [228, 200],
      d: (j, t) => floor() + box(200, 148, 78, 128, C.steel2, 16) + line([200, 220], [200, 298], 12) + line([160, 298], [240, 298], 8) + box(200, 218, 92, 16, C.steel, 8) + line([200, 238], add(j.k, -14, 26), 6) + line([200, 238], [414 - j.k[0], j.k[1] + 26], 6) + j.body + j.legs + j.arm + box(j.k[0] - 18, j.k[1] + 2, 13, 44) + box(418 - j.k[0], j.k[1] + 2, 13, 44) + stack(340, 176, t) + label(j.k[0] - 34, j.k[1] - 30, 'Knee pads', 'end') },
    scurl: { a: { sn: 4 }, b: { sn: -108 }, k: { hip: [136, 204], sh: [118, 118], th: 3, hand: [172, 206] },
      g: j => add(mid(j.hip, j.k, .55), 0, 9),
      d: (j, t) => { const g = mix(4, -108, t), r = at(at(j.k, g, 56), g - 90, 17); return floor() + line([136, 232], [136, 298], 11) + line([100, 298], [230, 298], 8) + box(96, 160, 18, 104, C.steel2, 9, -12) + box(150, 228, 96, 15, C.steel, 8) + j.far + line(j.k, r, 6) + j.body + box(186, 180, 40, 14, C.pad, 7) + line([186, 176], [206, 150], 5) + j.arm + dot(r, 11, C.pad) + stack(346, 176, t) + label(192, 140, 'Thigh pad') + label(r[0] - 16, r[1] + 18, 'Roller', 'end') } },
    bridge: { a: { hip: [190, 278], sh: [102, 276] }, b: { hip: [184, 238], sh: [103, 272] }, k: { foot: [254, 288], toe: 0, hd: 176, hand: [192, 291], hand2: [196, 289], ed: -1, off: [6, -1] },
      g: j => add(j.hip, 0, 8), d: j => mat() + j.far + j.body + j.arm + label(336, 288, 'Mat') },
    pull: { a: { hip: [178, 204], sh: [180, 117] }, b: { hip: [178, 146], sh: [182, 59] }, k: { th: -84, sn: 180, ts: -1, hand: [204, 30], ed: 1, off: [6, 0] },
      g: lats,
      d: (j, t) => floor(308) + line([276, 306], [276, 28], 10) + line([276, 28], [196, 28], 9) + line([276, 290], add(j.k, 20, 20), 8) + box(j.k[0] - 24, j.k[1] + 17, 106, 13) + j.far + j.body + j.arm + box(206, 28, 34, 11) + stack(338, 184, 1 - t) + label(240, 14, 'Handles', 'start') + label(j.k[0] - 86, j.k[1] + 22, 'Knee pad', 'end') },
    lat: { a: { sh: [146, 134], hand: [180, 54] }, b: { sh: [132, 137], hand: [172, 128] }, k: { hip: [150, 221], foot: [212, 290], toe: 0 },
      g: lats,
      d: (j, t) => floor() + line([272, 298], [272, 20], 10) + line([272, 20], [186, 20], 9) + line([196, 24], j.h, 3) + line([146, 244], [146, 298], 11) + box(148, 244, 74, 14, C.steel, 7) + line([272, 190], [206, 190], 7) + j.far + j.body + box(200, 190, 34, 18, C.pad, 9) + j.arm + line(add(j.h, -7, 3), add(j.h, 12, -5), 9, C.pad) + stack(336, 176, t) + label(214, 170, 'Thigh pad') + label(j.h[0] + 22, j.h[1] + 2, 'Bar', 'start') },
    row: { a: { sh: [128, 128], hand: [210, 160] }, b: { sh: [112, 128], hand: [146, 186] }, k: { hip: [116, 215], foot: [240, 224], toe: 72 },
      g: j => add(mid(j.sh, j.hip, .28), -8, 0),
      d: (j, t) => floor() + line([84, 298], [84, 244], 9) + line([196, 298], [196, 244], 9) + box(140, 239, 150, 14, C.steel, 7) + line([262, 298], [262, 262], 8) + box(260, 224, 11, 74, C.pad, 5, 18) + line([306, 298], [306, 186], 9) + line(j.h, [306, 186], 3) + dot([306, 186], 9, C.steel) + j.far + j.body + j.arm + line(add(j.h, 0, -10), add(j.h, 0, 10), 8, C.pad) + stack(350, 176, t) + label(229, 283, 'Feet here') + label(j.h[0] + 4, j.h[1] - 20, 'Handle', 'start') },
    push: { a: { ua: 14, fa: 10 }, b: { ua: -76, fa: -80 }, k: { hip: [132, 157], sh: [150, 72], foot: [136, 291], toe: 0 },
      g: lats,
      d: (j, t) => floor() + line([288, 298], [288, 18], 10) + line([288, 20], [262, 20], 8) + dot([262, 24], 8, C.steel) + line([260, 26], j.h, 3) + j.far + j.body + j.arm + line(add(j.h, -8, 5), add(j.h, 9, -6), 9, C.pad) + stack(346, 176, t) + label(j.h[0] + 16, j.h[1] + 24, 'Bar', 'start') },
    high: { a: { hand: [218, 84] }, b: { hand: [170, 150] }, k: { hip: [130, 222], sh: [136, 135], foot: [204, 290], toe: 0, hand2: [184, 204] },
      g: lats,
      d: (j, t) => { const w = [mix(330, 312, t), mix(134, 66, t)]; return floor() + line([126, 248], [126, 298], 11) + line([298, 298], [298, 100], 10) + line([176, 182], [298, 206], 7) + line([298, 108], w, 8) + dot(w, 27, C.steel2) + dot(w, 7, C.steel) + line([298, 108], j.h, 8) + box(128, 247, 78, 14, C.steel, 7) + j.far + box(172, 174, 14, 66, C.pad, 7) + j.body + j.arm + line(add(j.h, -4, -9), add(j.h, 4, 9), 9, C.pad) + label(j.h[0] + 4, j.h[1] - 30, 'Handle') + label(222, 222, 'Chest pad', 'start') } },
    dl: { a: { hip: [182, 156], sh: [187, 69], hand: [200, 159] }, b: { hip: [152, 176], sh: [230, 136], hand: [222, 226] }, k: { foot: [184, 291], toe: 0 },
      g: j => add(mid(j.hip, j.k, .45), -9, 0), d: j => floor() + j.far + bell(add(j.h, 9, 6)) + j.body + j.arm + bell(add(j.h, 0, 6)) + label(j.h[0] + 32, j.h[1] + 11, 'Dumbbells', 'start') },
    sumo: { front: 1, a: { hip: [186, 166], k: [164, 226], a: [146, 290], sh: [174, 80], e: [180, 128], h: [193, 168] }, b: { hip: [186, 214], k: [134, 226], a: [146, 290], sh: [174, 128], e: [180, 176], h: [193, 214] },
      g: j => [176, j.hip[1] + 6], g2: j => [224, j.hip[1] + 6], d: j => floor() + j.legs + j.body + bell([200, j.h[1] + 6], 1) + j.arm + label(282, j.h[1] - 20, 'Dumbbell', 'start') },
    lcurl: { a: { sn: -4 }, b: { sn: 112 }, k: { hip: [158, 188], sh: [71, 184], th: -2, hand: [70, 246], ed: -1, face: -1, ts: -1, hd: 168, off: [6, -3] },
      g: j => add(mid(j.hip, j.k, .5), 0, -8),
      d: (j, t) => { const g = mix(-4, 112, t), r = at(at(j.k, g, 56), g + 90, 17); return floor() + line([92, 218], [84, 298], 9) + line([204, 218], [212, 298], 9) + line([62, 298], [234, 298], 8) + line([88, 246], [66, 246], 7) + j.far + box(140, 212, 178, 15, C.steel, 7) + line(add(j.k, 4, 14), r, 6) + j.body + j.arm + dot(r, 11, C.pad) + stack(350, 190, t) + label(r[0] - 16, r[1] - 12, 'Roller', 'end') } },
    kick: { a: { th: -86, sn: -92 }, b: { th: -122, sn: -130 }, k: { hip: [178, 157], sh: [204, 74], foot2: [186, 291], hand: [272, 124], off: [6, 0] },
      g: j => add(j.hip, -8, 6),
      d: (j, t) => floor() + line([288, 298], [288, 40], 10) + line([288, 124], [268, 124], 9, C.pad) + line(j.a, [288, 286], 3) + dot([288, 286], 8, C.steel) + j.far + j.body + j.arm + line(add(j.a, -7, -4), add(j.a, 7, -2), 9, C.pad) + stack(346, 176, t) + label(j.a[0] - 18, j.a[1] - 16, 'Ankle strap', 'end') + label(300, 128, 'Hold', 'start') },
    splank: { a: { hip: [198, 276], sh: [112, 240], hand: [196, 258] }, b: { hip: [198, 256], sh: [114, 232], hand: [192, 240] }, k: { foot: [333, 288], toe: 60, hand2: [150, 290], ed: -1, ed2: 1, hd: 158, ff: 1, off: [0, 3] },
      g: j => add(mid(j.sh, j.hip, .62), 0, 6), d: j => mat() + j.far + j.body + j.arm + label(330, 256, 'Straight line') },
    crunch: { a: { sh: [104, 276], hd: 176 }, b: { sh: [114, 250], hd: 146 }, k: { hip: [190, 278], foot: [270, 206], toe: 70, ed: 1 }, hands: 1,
      g: j => add(mid(j.sh, j.hip, .6), 2, -8),
      d: j => mat() + line([250, 298], [250, 226], 8) + line([336, 298], [336, 226], 8) + box(292, 221, 118, 14, C.steel, 7) + j.far + j.body + j.arm + label(293, 252, 'Bench') },
    hipr: { a: { hip: [200, 278], th: 58, sn: -62 }, b: { hip: [186, 252], th: 112, sn: 8 }, k: { sh: [112, 276], hd: 176, hand: [202, 291], hand2: [206, 289], ed: -1, off: [6, -1] },
      g: j => add(mid(j.sh, j.hip, .68), 2, -8), d: j => mat() + j.far + j.body + j.arm + label(336, 288, 'Mat') }
  };

  function frame(id, t) {
    const x = S[id], p = { ...x.k };
    for (const k in x.a) p[k] = mixAny(x.a[k], x.b[k], t);
    if (x.hands) p.hand = add(at(p.sh, p.hd, 33), 0, -4);
    const j = x.front ? front(p) : side(p), o = (.25 + .7 * t).toFixed(2);
    const glow = q => `<circle cx="${f(q[0])}" cy="${f(q[1])}" r="24" fill="url(#glow)" opacity="${o}"/>`;
    return x.d(j, t) + glow(x.g(j, t)) + (x.g2 ? glow(x.g2(j, t)) : '');
  }
  return { frame, ids: Object.keys(S) };
})();
