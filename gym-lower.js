// The movements, part 3: legs and core.
import * as THREE from 'three';
import { V, R, mix, on, both, side, pt, MAT } from './kit.js';

const down = z => ({ grip: [0, 0, z], palm: [0, 0, -1], fingers: [0, -1, 0], elbow: [-1, 0, .3], clav: .04 });
const hold = (x, y, z) => ({ grip: [x, y, z], palm: [0, -1, 0], fingers: [1, 0, -.05], elbow: [-.6, -.6, .7] });

const lext = t => { const g = mix(-99, -8, t), k = [.29, .665], a = on(g, .394); return { hip: [-.06, .63], a: 100, hd: 92, legs: { ankle: [k[0] + a[0], k[1] + a[1], .1], pole: [.6, 1, 0] }, arms: hold(.0, .56, .28) } };
const lextPad = (t, z = 0) => { const g = mix(-99, -8, t), a = on(g, .335), b = on(g + 90, .1); return V(.29 + a[0] + b[0], .665 + a[1] + b[1], z) };
const HT = 118, HA = [.30, .36], hack = t => { const hip = pt(HA, HT, mix(.705, .36, t), -.15); return { hip, a: HT, hd: 104, legs: { ankle: [...HA, .14], pole: [1, .4, .25], toe: HT - 90, out: .2 }, arms: { grip: pt(hip, HT, .37, .19, .27), palm: [pt([0, 0], HT, 0, 1)[0], pt([0, 0], HT, 0, 1)[1], 0], fingers: [...pt([0, 0], HT, 1, 0).slice(0, 2), 0], elbow: [-.2, -1, .5], clav: .05 } } };
const smith = t => { const a = mix(87, 66, t), y = mix(.815, .47, t); return { hip: [-.43 * Math.cos(a * R) + .1 * Math.sin(a * R) - .02, y], a, hd: mix(90, 82, t), legs: { ankle: [.13, .1, .17], pole: [1, .1, .3], toe: 0, out: .28 }, arms: { grip: [.0, y + .435 * Math.sin(a * R) + .1 * Math.cos(a * R), .4], palm: [1, .1, 0], fingers: [0, 1, 0], elbow: [-.6, -1, .1], clav: -.02 } } };
const goblet = t => { const a = mix(88, 74, t), hip = [mix(.0, -.2, t), mix(.815, .43, t)], g = pt(hip, a, .33, .19, .045); return { hip, a, hd: mix(90, 88, t), legs: { ankle: [.02, .1, .18], pole: [1, .1, .45], toe: 0, out: .35 }, arms: { grip: g, palm: [0, .1, -1], fingers: [.5, 1, 0], elbow: [-.1, -1, .25], clav: .06 } } };
const split = t => { const h = [mix(-.03, -.05, t), mix(.73, .47, t)], a = 86, s = pt(h, a, .421, 0); return { hip: h, a, hd: 90, legs: [{ ankle: [.27, .1, .09], pole: [1, .3, .05], toe: 0 }, { ankle: [mix(-.42, -.43, t), mix(.17, .2, t), -.09], pole: [1, -.3, 0], toe: mix(-34, -52, t) }], arms: { ...down(.23), grip: [s[0], s[1] - .47, .23] } } };
const stepup = t => { const h = [mix(-.02, .26, t), mix(.79, 1.115, t)], a = mix(72, 88, t), s = pt(h, a, .421, 0), q = Math.sin(t * Math.PI); return { hip: h, a, hd: mix(82, 90, t), legs: [{ ankle: [.27, .42, .1], pole: [1, .3, .05], toe: 0 }, { ankle: [mix(-.22, .25, t) - q * .1, mix(.1, .42, t) + q * .06, -.1], pole: [1, .1, -.05], toe: mix(0, 0, t) - q * 28 }], arms: { ...down(.23), grip: [s[0], s[1] - .47, .23] } } };
const adduct = t => ({ hip: [-.02, .56], a: 97, hd: 92, legs: { ankle: [mix(.27, .36, t), .19, mix(.43, .1, t)], pole: [.2, 1, mix(.25, 0, t)], toe: 0, out: mix(.75, .1, t) }, arms: { grip: [.1, .56, .29], palm: [0, -1, 0], fingers: [1, -.1, 0], elbow: [-.7, -.2, .7] } });
const foot = (B, deg) => { const c = Math.cos(deg * R), s = Math.sin(deg * R); return [B[0] - .115 * c - .075 * s, B[1] - .115 * s + .075 * c] }; // the ankle, turning over the ball of the foot
const calf = t => { const d = mix(13, -30, t), f = foot([.02, .155], d), hip = [f[0] + .01, f[1] + .738]; return { hip, a: 90, hd: 90, legs: { ankle: [...f, .09], pole: [1, 0, .05], toe: d, out: .05 }, arms: { grip: [hip[0] + .2, hip[1] + .44, .27], palm: [.9, -.4, 0], fingers: [.4, .9, 0], elbow: [-.1, -1, .4], clav: .02 } } };
const scalf = t => { const d = mix(16, -24, t), f = foot([.36, .19], d); return { hip: [-.1, .55], a: 90, hd: 88, legs: { ankle: [...f, .1], pole: [.4, 1, 0], toe: d }, arms: { grip: [.17, mix(.70, .75, t), .13], palm: [0, -1, 0], fingers: [1, 0, -.2], elbow: [-.3, -1, .6] } } };
const scalfKnee = t => { const f = foot([.36, .19], mix(16, -24, t)), h = [-.1, .55], d = [f[0] - h[0], f[1] - h[1]], n = Math.hypot(...d), c = (.353 * .353 + n * n - .396 * .396) / (.706 * n), q = [d[0] / n, d[1] / n], u = Math.sqrt(1 - c * c); return [h[0] + .353 * (c * q[0] - u * q[1]), h[1] + .353 * (c * q[1] + u * q[0])] };

const ab = t => { const hip = [-.06, .55], a = mix(97, 84, t), ch = mix(0, -38, t), m = pt(hip, a, .16, 0), s = pt(m, a + ch, .26, 0); return { hip, a, ch, hd: mix(96, 44, t), legs: { ankle: [.3, .12, .14], pole: [1, 1, .1], toe: 0, out: .15 }, arms: { grip: pt(s, a + ch, .06, .15, .19), palm: [...pt([0, 0], a + ch, 0, 1).slice(0, 2), 0], fingers: [...pt([0, 0], a + ch, 1, 0).slice(0, 2), 0], elbow: [.2, -1, .6], clav: .05 }, _s: s, _a: a + ch } };
const knee = t => { const h = [mix(0, .01, t), 1.02], a = on(mix(-86, 14, t), .353), b = on(mix(-93, -84, t), .396); return { hip: h, a: 90, pel: mix(0, 12, t), hd: 88, legs: { ankle: [h[0] + a[0] + b[0], h[1] + a[1] + b[1], .07], pole: [1, .5, 0], toe: mix(-35, -8, t) }, arms: { grip: [.25, 1.26, .23], palm: [0, 0, -1], fingers: [1, .1, 0], elbow: [-.4, -1, .25], clav: .1 } } };
const ccr = t => { const a = mix(84, 62, t), ch = mix(0, -48, t), hip = [-.15, .41]; return { hip, a, ch, hd: mix(84, 0, t), legs: { ankle: [-.42, .075, .1], pole: [1, -.8, 0], toe: 184 }, arms: { head: [.10, 1.50, .05], elbow: [1, -.6, .5], clav: .12 } } };
const plank = t => { const h = [mix(-.02, -.0, t), mix(.145, .232, t)], s = [-.42, .28], a = Math.atan2(s[1] - h[1], s[0] - h[0]) / R; return { hip: h, a, face: -1, hd: 172, legs: { ankle: [.735, .17, .08], pole: [0, -1, 0] }, arms: { grip: [-.68, .045, .1], palm: [0, 0, -1], fingers: [-1, 0, 0], elbow: [1, -.6, 0], clav: .05 } } };

export const LOWER = {
  legext: {
    hit: { quad: 1 }, cam: { az: 24, el: 8, d: 3.4, at: [.08, .66, 0] }, pose: lext,
    build: k => {
      k.box([.0, .5, 0], [.46, .09, .44]); k.box([-.24, .92, 0], [.09, .68, .42], MAT.pad, 10); k.beam([-.02, .04, 0], [-.02, .46, 0], .1, .1); k.beam([-.34, .04, 0], [.62, .04, 0], .08, .09); k.beam([.6, .04, -.3], [.6, .04, .3]); k.beam([-.28, .4, 0], [-.33, 1.1, 0]); k.beam([-.28, .4, 0], [0, .4, 0]); both(s => k.tube([-.1, .54, s * .28], [.1, .54, s * .28], .016, MAT.dark));
      k.move(k.roller([0, 0, 0], .4), (o, t) => o.position.copy(lextPad(t))); k.link(.02, MAT.frame, t => [V(.29, .665, -.27), lextPad(t, -.27)]); k.link(.016, MAT.frame, t => [lextPad(t, -.27), lextPad(t, .1)]); k.pulley([.29, .665, -.27], .09); k.beam([.29, .04, -.32], [.29, .7, -.32]); k.stack(-.82, 0, t => t * .26, 1.5)
    },
    tags: [['Roller', (j, t) => lextPad(t, .2), 30, -44], ['Knees in line with the joint', () => V(.29, .67, .16), -40, 88]]
  },
  hack: {
    hit: { quad: 1, glute: .6 }, cam: { az: 22, el: 8, d: 4.0, at: [-.08, .8, 0] }, pose: hack,
    build: k => {
      const q = (u, f, z = 0) => pt(HA, HT, u, f, z), rz = HT - 90, sl = (o, u, f, z = 0, turn = 1) => k.move(o, (m, t) => { m.position.set(...pt(hack(t).hip, HT, u, f, z)); if (turn) m.rotation.z = rz * R });
      k.box(q(-.115, .04), [.5, .04, .62], MAT.touch, rz, .015); sl(k.box([0, 0, 0], [.09, .74, .4]), .2, -.165); both(s => sl(k.box([0, 0, 0], [.2, .09, .1], MAT.touch), .475, .0, s * .14));
      both(s => { k.beam(q(-.2, -.36, s * .31), q(1.5, -.36, s * .31), .06, .06); sl(k.box([0, 0, 0], [.06, .74, .06], MAT.frame, 0, .012), .2, -.24, s * .16); sl(k.roller([0, 0, 0], .06, .035, MAT.dark), .5, -.215, s * .31, 0); sl(k.roller([0, 0, 0], .06, .035, MAT.dark), -.08, -.215, s * .31, 0); sl(k.roller([0, 0, 0], .2, .02, MAT.chrome), .1, -.25, s * .42, 0); sl(k.plate([0, 0, 0], .16), .1, -.25, s * .43, 0); k.link(.016, MAT.touch, t => [V(...pt(hack(t).hip, HT, .37, .19, s * .21)), V(...pt(hack(t).hip, HT, .37, .19, s * .33))]); k.link(.016, MAT.frame, t => [V(...pt(hack(t).hip, HT, .37, .19, s * .33)), V(...pt(hack(t).hip, HT, .4, -.2, s * .3))]); k.beam([...q(1.42, -.36, s * .31).slice(0, 2).map((v, i) => i ? .04 : v), s * .31], q(1.42, -.36, s * .31), .07, .06); k.beam([-.98, .04, s * .31], [.62, .04, s * .31], .07, .07); k.beam([.5, .04, s * .22], q(-.13, .2, s * .22), .05, .05) });
      sl(k.roller([0, 0, 0], .56, .03, MAT.frame), .5, -.23, 0, 0); k.beam(q(1.5, -.36, -.32), q(1.5, -.36, .32), .06, .06); k.beam([.6, .04, -.34], [.6, .04, .34])
    },
    tags: [['Shoulder pads', (j, t) => V(...pt(hack(t).hip, HT, .5, .06, .16)), 54, -30], ['Foot plate', () => V(...pt(HA, HT, -.1, .2, .25)), 30, 40]]
  },
  smith: {
    hit: { quad: 1, glute: .8 }, cam: { az: 36, el: 7, d: 4.6, at: [0, .92, 0] }, pose: smith,
    build: k => {
      const y = t => smith(t).arms.grip[1]; both(s => { k.beam([-.06, .04, s * .72], [-.06, 2.05, s * .72], .08, .07); k.tube([.0, .1, s * .64], [.0, 2.0, s * .64], .014, MAT.chrome); k.beam([-.5, .04, s * .72], [.55, .04, s * .72], .07, .07); for (let i = 0; i < 9; i++) k.box([.0, .5 + i * .14, s * .7], [.07, .02, .03], MAT.dark, 0, .008); k.move(k.box([0, 0, 0], [.07, .1, .07], MAT.dark, 0, .02), (o, t) => o.position.set(0, y(t), s * .64)) });
      k.beam([-.06, 2.05, -.75], [-.06, 2.05, .75], .08, .07); k.beam([-.48, .04, -.72], [-.48, .04, .72], .07, .06);
      k.move(k.tube([0, 0, -.62], [0, 0, .62], .015, MAT.touch), (o, t) => o.position.set(0, y(t), 0)); k.move(k.roller([0, 0, 0], .34, .035, MAT.pad), (o, t) => o.position.set(0, y(t), 0))
    },
    tags: [['Bar', (j, t) => V(0, smith(t).arms.grip[1], .5), 48, -34], ['Knees over toes', j => j['.R'].knee.clone(), 62, 30]]
  },
  goblet: {
    hit: { quad: 1, glute: .8, abs: .3 }, cam: { az: 40, el: 7, d: 3.7, at: [-.02, .76, 0] }, pose: goblet,
    build: k => k.bell(t => { const p = goblet(t); return V(...pt(p.hip, p.a, .28, .2)) }, t => V(...on(goblet(t).a, 1))),
    tags: [['Dumbbell', (j, t) => { const p = goblet(t); return V(...pt(p.hip, p.a, .24, .26)) }, 58, 10], ['Heels stay down', () => V(-.06, .05, .2), -40, 40]]
  },
  split: {
    hit: { glute: 1, quad: .85, ham: .3 }, cam: { az: 16, el: 7, d: 3.7, at: [-.04, .72, 0] }, pose: split,
    build: k => both(s => k.bell(t => { const g = split(t).arms.grip; return V(g[0], g[1], s * g[2]) }, [1, 0, 0])),
    tags: [['Front heel pushes', () => V(.2, .04, .12), 30, 46], ['Dumbbells', (j, t) => { const g = split(t).arms.grip; return V(g[0] - .1, g[1], g[2]) }, -56, 20]]
  },
  stepup: {
    hit: { glute: 1, quad: .85 }, cam: { az: 14, el: 8, d: 4.1, at: [.08, .86, 0] }, pose: stepup,
    build: k => { k.box([.32, .29, 0], [.5, .06, .7], MAT.touch, 0, .02); both(s => { k.beam([.12, .02, s * .3], [.12, .27, s * .3], .05, .05); k.beam([.52, .02, s * .3], [.52, .27, s * .3], .05, .05); k.beam([.12, .12, s * .3], [.52, .12, s * .3], .04, .04); k.bell(t => { const g = stepup(t).arms.grip; return V(g[0], g[1], s * g[2]) }, [1, 0, 0]) }) },
    tags: [['Whole foot on the box', () => V(.34, .33, .16), 50, 36], ['Dumbbells', (j, t) => { const g = stepup(t).arms.grip; return V(g[0] - .1, g[1], g[2]) }, -60, 10]]
  },
  adduct: {
    hit: { adductor: 1 }, cam: { az: 38, el: 15, d: 3.2, at: [-.08, .7, 0] }, pose: adduct,
    build: k => {
      k.box([.05, .42, 0], [.42, .09, .4]); k.box([-.19, .86, 0], [.09, .66, .38], MAT.pad, 7); k.beam([0, .04, 0], [0, .38, 0], .1, .1); k.beam([-.3, .04, 0], [.42, .04, 0], .08, .09); k.beam([.4, .04, -.3], [.4, .04, .3]); k.beam([-.24, .3, 0], [-.27, 1.0, 0]); k.beam([-.24, .32, 0], [0, .32, 0]);
      both(s => {
        k.tube([.0, .4, s * .27], [.02, .53, s * .29], .016, MAT.dark); k.tube([.02, .53, s * .29], [.17, .53, s * .29], .017, MAT.touch); k.beam([0, .4, 0], [0, .4, s * .27], .04, .04);
        const o = (t, d) => V(mix(.235, .31, t), .6, s * (mix(.36, .118, t) + d)); k.move(k.box([0, 0, 0], [.19, .17, .05], MAT.touch), (q, t) => { q.position.copy(o(t, -.083)); q.rotation.y = -s * mix(44, 4, t) * R }); k.link(.02, MAT.frame, t => [V(.08, .3, s * .05), o(t, -.095).setY(.36)]); k.link(.02, MAT.frame, t => [o(t, -.095).setY(.36), o(t, -.095)])
      }); k.stack(-.72, 0, t => t * .2, 1.45)
    },
    tags: [['Knee pads', (j, t) => V(mix(.24, .33, t), .66, mix(.28, .05, t)), 60, -40], ['Handles', () => V(.0, .53, .29), -66, -40]]
  },
  calf: {
    hit: { calf: 1 }, cam: { az: -28, el: 7, d: 4.2, at: [.1, .86, 0] }, pose: calf,
    build: k => {
      k.box([.1, .085, 0], [.24, .1, .5], MAT.touch, 0, .025); k.beam([-.3, .03, 0], [.7, .03, 0], .08, .1); k.beam([.05, .03, -.32], [.05, .03, .32]);
      const s0 = t => V(calf(t).hip[0], calf(t).hip[1] + .49); both(s => { k.move(k.box([0, 0, 0], [.26, .08, .11], MAT.touch), (o, t) => o.position.copy(s0(t)).add(V(.01, 0, s * .15))); k.link(.022, MAT.frame, t => [s0(t).add(V(.08, .035, s * .15)), V(.6, 1.42, s * .15)]); k.link(.016, MAT.touch, t => { const g = calf(t).arms.grip; return [V(g[0], g[1], s * .2), V(g[0], g[1], s * .34)] }); k.link(.014, MAT.frame, t => { const g = calf(t).arms.grip; return [V(g[0], g[1], s * .2), s0(t).add(V(.2, .02, s * .15))] }) });
      k.beam([.62, .04, -.2], [.62, 1.45, -.2], .08, .06); k.beam([.62, .04, .2], [.62, 1.45, .2], .08, .06); k.beam([.62, 1.42, -.22], [.62, 1.42, .22], .08, .06); k.stack(.9, 0, t => t * .2, 1.6)
    },
    tags: [['Shoulder pads', (j, t) => V(calf(t).hip[0] - .08, calf(t).hip[1] + .5, .15), -46, -34], ['Heels move, knees don’t', (j, t) => j['.R'].ankle.clone().add(V(-.05, -.04, .04)), -50, 30]]
  },
  scalf: {
    hit: { calf: 1 }, cam: { az: 22, el: 9, d: 3.3, at: [.08, .62, 0] }, pose: scalf,
    build: k => {
      k.chair([-.1, .55], 90, { back: false }); k.box([.42, .13, 0], [.16, .08, .46], MAT.touch, 0, .025); k.beam([.42, .04, 0], [.42, .1, 0], .1, .1);
      const p = t => { const n = scalfKnee(t); return V(n[0] - .03, n[1] + .105) }; k.move(k.box([0, 0, 0], [.16, .09, .44], MAT.touch), (o, t) => o.position.copy(p(t))); k.link(.022, MAT.frame, t => [p(t).add(V(.05, .045)), V(.78, .62)]); k.beam([.78, .04, 0], [.78, .64, 0], .07, .07); k.beam([.4, .04, 0], [.82, .04, 0], .08, .1); k.beam([.8, .04, -.26], [.8, .04, .26]);
      const e = t => { const a = p(t).add(V(.05, .045)), b = V(.78, .62); return b.clone().add(b.clone().sub(a).normalize().multiplyScalar(.2)) }; k.link(.022, MAT.frame, t => [V(.78, .62), e(t)]); k.link(.018, MAT.chrome, t => [e(t).setZ(-.16), e(t).setZ(.16)]); both(s => k.move(k.plate([0, 0, 0], .13), (o, t) => o.position.copy(e(t)).setZ(s * .1)))
    },
    tags: [['Knee pad', (j, t) => { const n = scalfKnee(t); return V(n[0], n[1] + .13, .18) }, 34, -46], ['Heels drop, then rise', (j, t) => j['.R'].ankle.clone().add(V(-.05, -.04, .04)), -44, 46]]
  },
  abm: {
    hit: { abs: 1 }, cam: { az: 28, el: 9, d: 3.7, at: [-.06, .76, 0] }, pose: ab,
    build: k => {
      k.chair([-.06, .55], 97, { h: .36, u: .12 }); k.beam([-.36, .04, 0], [-.36, .74, 0], .08, .08); const P = V(-.32, .72);
      const top = (t, z) => { const p = ab(t); return V(...pt(p._s, p._a, .1, -.13, z)) }; both(s => { const g = t => { const q = ab(t).arms.grip; return V(q[0], q[1], s * q[2]) }; k.beam([-.36, .72, 0], [-.36, .72, s * .27], .05, .05); k.pulley([-.32, .72, s * .29], .06); k.link(.022, MAT.frame, t => [P.clone().setZ(s * .27), top(t, s * .27)]); k.link(.02, MAT.frame, t => [top(t, s * .27), g(t).setZ(s * .27)]); k.link(.018, MAT.touch, t => [g(t).add(V(0, 0, -s * .06)), g(t).setZ(s * .28)]) }); k.link(.02, MAT.frame, t => [top(t, -.27), top(t, .27)]); k.stack(-.85, 0, t => t * .24, 1.55); k.beam([.24, .04, 0], [.24, .3, 0], .05, .05); both(s => k.roller([.22, .3, s * .12], .18, .045, MAT.pad))
    },
    tags: [['Handles', (j, t) => { const q = ab(t).arms.grip; return V(...q) }, 56, -20], ['Ribs to hips', (j, t) => V(j.hip.x + .1, j.hip.y + .14, .08), 78, 20]]
  },
  knee: {
    hit: { abs: 1 }, cam: { az: 28, el: 6, d: 4.5, at: [.06, .98, 0] }, pose: knee,
    build: k => { k.box([-.17, 1.34, 0], [.09, .7, .34]); k.beam([-.26, .04, 0], [-.26, 1.72, 0], .09, .09); both(s => { k.box([.1, 1.145, s * .235], [.38, .07, .13], MAT.touch); k.beam([-.26, 1.08, s * .235], [.27, 1.08, s * .235], .05, .05); k.beam([-.26, 1.08, 0], [-.26, 1.08, s * .25], .05, .05); k.tube([.25, 1.1, s * .235], [.25, 1.36, s * .235], .017, MAT.touch); k.beam([-.36, .04, s * .34], [.42, .04, s * .34], .07, .07); k.beam([-.1, .04, s * .34], [-.24, 1.0, s * .05], .06, .05); k.box([.1, .3, s * .34], [.16, .03, .16], MAT.dark, 0, .01); k.beam([.1, .05, s * .34], [.1, .29, s * .34], .05, .05) }); k.beam([-.26, .04, -.36], [-.26, .04, .36], .08, .07) },
    tags: [['Arm pads', () => V(.06, 1.17, .28), -60, 50], ['Back stays on the pad', () => V(-.13, 1.5, .14), -40, -54]]
  },
  ccrunch: {
    hit: { abs: 1 }, cam: { az: 14, el: 8, d: 4.3, at: [.12, .9, 0] }, pose: ccr,
    build: k => { k.stack(.95, 0, t => t * .3, 2.15); k.beam([.95, 2.12, 0], [.36, 2.12, 0], .07, .06); k.pulley([.38, 2.05, 0], .05); both(s => k.beam([.6, .04, s * .3], [.95, .04, s * .28], .06, .06)); k.box([-.2, .015, 0], [.8, .03, .6], MAT.mat, 0, .012); const c = j => j['.R'].grip.clone().lerp(j['.L'].grip, .5), n = j => { const a = c(j); return a.clone().add(V(.38, 2.03).sub(a).normalize().multiplyScalar(.14)) }; k.link(.006, MAT.cable, (t, j) => [n(j), V(.38, 2.03)]); both(s => k.link(.014, MAT.touch, (t, j) => { const g = j[s > 0 ? '.R' : '.L'].grip; return [n(j), g.clone().add(g.clone().sub(n(j)).normalize().multiplyScalar(.05))] })) },
    tags: [['Rope by your ears', j => j['.R'].grip.clone(), 62, -20], ['Hips stay still', j => V(j.hip.x - .06, j.hip.y, .12), -56, -30]]
  },
  plank: {
    hit: { abs: 1, oblique: .5 }, cam: { az: 16, el: 12, d: 3.1, at: [.05, .24, 0] }, pose: plank,
    build: k => k.box([.02, .012, 0], [1.95, .024, .66], MAT.mat, 0, .01), tags: [['One straight line', j => V(j.hip.x + .1, j.hip.y + .08, .08), 30, -56], ['Elbows under shoulders', () => V(-.42, .05, .16), 10, 50]]
  }
};
