// The movements, part 4: cardio machines. loop = the picture goes round and round.
import * as THREE from 'three';
import { V, R, mix, on, both, side, pt, MAT } from './kit.js';
const TAU = Math.PI * 2, cl = x => Math.max(0, Math.min(1, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x) }, fr = x => x - Math.floor(x);
const swing = (s, deg) => { const e = on(deg, .228), g = on(deg + 78, .255); return { grip: [s[0] + e[0] + g[0], s[1] + e[1] + g[1], .2], ...side, elbow: [-1, -.4, .25], clav: .04 } };

// treadmill
const SL = 5 * R, deck = x => .21 + x * Math.tan(SL);
const step = p => { p = fr(p); const st = .62; if (p < st) { const q = p / st; return [mix(.27, -.27, q), deck(mix(.27, -.27, q)) + .1 + sm((q - .62) / .38) * .065, mix(14, 5, cl(q * 6)) - sm((q - .6) / .4) * 34] } const q = (p - st) / (1 - st), x = mix(-.27, .27, sm(q)); return [x, deck(x) + .1 + mix(.065, 0, q) + Math.sin(q * Math.PI) * .075, mix(-29, 14, sm(q * 1.1))] };
const walk = t => { const a = step(t), b = step(t + .5), hip = [-.02, .985 + Math.cos(t * TAU * 2 + .4) * -.012], s = pt(hip, 85, .421, 0), g = q => ({ ankle: [q[0], q[1], .07], pole: [1, .1, 0], toe: q[2] }); const m = (o, z) => ({ ...o, ankle: [o.ankle[0], o.ankle[1], z * o.ankle[2]] }), w = Math.cos(t * TAU) * 22, A = swing(s, -98 - w), B = swing(s, -98 + w); return { hip, a: 85, hd: 90, legs: [m(g(a), 1), m(g(b), -1)], arms: [A, { ...B, grip: [B.grip[0], B.grip[1], -.2], palm: [0, 0, 1], elbow: [-1, -.4, -.25] }] } };
// bike
const CR = [.08, .43], pedal = p => [CR[0] + Math.cos(-p * TAU) * .165, CR[1] + Math.sin(-p * TAU) * .165];
const bike = t => { const f = p => { const q = pedal(p), d = -14 + Math.sin(p * TAU) * 6, a = on(d, .105), b = on(d + 90, .095); return { ankle: [q[0] - a[0] + b[0], q[1] - a[1] + b[1], .09], pole: [1, .6, 0], toe: d } }, a = f(t), b = f(t + .5); b.ankle[2] = -.09; return { hip: [-.24, 1.03], a: 66, hd: 80, legs: [a, b], arms: { grip: [.32, 1.23, .2], palm: [.25, -1, 0], fingers: [1, .2, 0], elbow: [-.2, -1, .5], clav: .15 } } };
// elliptical
const EP = p => [Math.cos(-p * TAU) * .2 - .02, .3 + Math.sin(-p * TAU) * .085], EH = p => V(.33 + Math.cos(-p * TAU) * -.13, 1.3, 0);
const ell = t => { const f = p => { const q = EP(p), d = Math.sin(p * TAU) * 12 - 6; return { ankle: [q[0] - .03, q[1] + .1, .11], pole: [1, .3, 0], toe: d } }, h = p => { const g = EH(p); return { grip: [g.x, g.y, .23], ...side, elbow: [-.6, -1, .4], clav: .12 } }, a = f(t), b = f(t + .5), A = h(t), B = h(t + .5); b.ankle[2] = -.11; B.grip[2] = -.23; B.palm = [0, 0, 1]; B.elbow = [-.6, -1, -.4]; return { hip: [-.06, 1.075], a: 86, hd: 90, legs: [a, b], arms: [A, B] } };
// stairs: every step moves down and back by one step in half a loop
const SX = .22, SY = .175, tread = n => [.22 + n * SX, .47 + n * SY];
const climb = p => { p = fr(p); const st = .58; if (p < st) { const q = tread(-p * 2), h = sm((p / st - .7) / .3); return [q[0] - .05, q[1] + .1 + h * .05, -h * 24] } const q = (p - st) / (1 - st), a = tread(-st * 2), b = tread(0); return [mix(a[0], b[0], sm(q)) - .05 - Math.sin(q * Math.PI) * .03, mix(a[1] + .05, b[1], sm(q * 1.25)) + .1 + Math.sin(q * Math.PI) * .06, mix(-24, 0, sm(q))] };
const stair = t => { const a = climb(t), b = climb(t + .5); return { hip: [-.02, 1.09 + Math.cos(t * TAU * 2) * .012], a: 80, hd: 86, legs: [{ ankle: [a[0], a[1], .09], pole: [1, .3, 0], toe: a[2] }, { ankle: [b[0], b[1], -.09], pole: [1, .3, 0], toe: b[2] }], arms: { grip: [.38, 1.24, .27], palm: [0, -1, 0], fingers: [1, .1, 0], elbow: [-.6, -1, .5], clav: .1 } } };
// rowing machine: legs, then body, then arms
const erg = t => { const l = sm(t / .62), b = sm((t - .3) / .5), r = sm((t - .5) / .5), hip = [mix(.02, -.335, l), .46], a = mix(66, 106, b), s = pt(hip, a, .421, 0), y = mix(s[1] - .06, .74, r), x = mix(s[0] + .465, s[0] + .135, r); return { hip, a, hd: mix(82, 96, b), legs: { ankle: [.4, .33, .1], pole: [.2, 1, .1], toe: 42 }, arms: { grip: [x, y, .2], palm: [0, -1, 0], fingers: [1, -.05, 0], elbow: [-1, mix(-1, -.45, r), .5], clav: mix(.28, -.04, r) } } };

const consoleAt = (k, x, y, rz = 24) => { k.box([x, y, 0], [.06, .26, .4], MAT.dark, rz, .02); const s = k.add(new THREE.PlaneGeometry(.33, .187).rotateY(-Math.PI / 2), MAT.screen, [x - .0315 * Math.cos(rz * R), y - .0315 * Math.sin(rz * R), 0]); s.rotation.z = rz * R; return s };
const axle = (k, p, r, w, m) => { const o = k.add(new THREE.CylinderGeometry(r, r, w, 48), m, p); o.rotation.x = Math.PI / 2; return o };

export const CARDIO = {
  tread: {
    loop: 1.15, hit: { glute: .7, ham: .5, calf: .8, quad: .5 }, cam: { az: -24, el: 8, d: 4.3, at: [.06, .98, 0] }, pose: walk,
    build: k => {
      const r = SL / R, at = (x, o) => [x, deck(x) + o, 0]; k.box(at(0, -.07), [1.62, .13, .5], MAT.dark, r, .03); k.box(at(0, -.012), [1.5, .02, .44], MAT.pad, r, .008); both(s => k.box([0, deck(0) - .01, s * .29], [1.6, .05, .09], MAT.frame, r, .015));
      for (let i = 0; i < 5; i++) k.move(k.box([0, 0, 0], [.02, .004, .4], MAT.iron, r, .0018), (o, t) => { const x = .72 - fr(i / 5 + t * .6) * 1.44; o.position.set(x, deck(x) + .001, 0) });
      both(s => { k.beam([.72, .06, s * .31], [.66, 1.2, s * .31], .08, .06); k.tube([.66, 1.17, s * .31], [.22, 1.12, s * .31], .02, MAT.touch); k.beam([-.75, .04, s * .29], [.8, .04, s * .29], .06, .06) }); k.beam([.66, 1.2, -.33], [.66, 1.2, .33], .07, .07); consoleAt(k, .66, 1.36)
    },
    tags: [['Speed and incline', () => V(.62, 1.4, .1), 20, -44], ['Rails, only for balance', () => V(.36, 1.14, .31), 40, 60]]
  },
  bike: {
    loop: .95, hit: { quad: 1, glute: .7, calf: .4 }, cam: { az: 16, el: 7, d: 4.0, at: [.04, .9, 0] }, pose: bike,
    build: k => {
      k.box([-.27, .925, 0], [.27, .08, .2], MAT.touch, 0, .035); k.beam([-.26, .9, 0], [-.18, .3, 0], .05, .05); k.beam([-.5, .04, 0], [.68, .04, 0], .08, .08); k.beam([-.48, .04, -.26], [-.48, .04, .26]); k.beam([.66, .04, -.26], [.66, .04, .26]); k.beam([-.2, .32, 0], [.1, .4, 0], .08, .06); k.beam([.12, .06, 0], [.08, .43, 0], .09, .08); k.beam([.1, .42, 0], [.42, 1.1, 0], .07, .06); k.beam([.46, .06, 0], [.42, .6, 0], .07, .06);
      axle(k, [.44, .36, 0], .24, .07, MAT.dark); axle(k, [.44, .36, 0], .19, .08, MAT.iron); axle(k, [.44, .36, 0], .04, .1, MAT.chrome); axle(k, [CR[0], CR[1], 0], .1, .05, MAT.dark);
      both(s => { const q = t => pedal(t + (s > 0 ? 0 : .5)); k.link(.014, MAT.chrome, t => [V(CR[0], CR[1], s * .05), V(...q(t), s * .06)]); k.move(k.box([0, 0, 0], [.1, .025, .1], MAT.touch, 0, .01), (o, t) => { o.position.set(...q(t), s * .1); o.rotation.z = (-14 + Math.sin((t + (s > 0 ? 0 : .5)) * TAU) * 6) * R }); k.tube([.42, 1.12, s * .2], [.28, 1.2, s * .2], .017, MAT.dark); k.tube([.28, 1.2, s * .2], [.4, 1.25, s * .2], .018, MAT.touch) }); k.tube([.42, 1.12, -.2], [.42, 1.12, .2], .017, MAT.dark); k.beam([.42, 1.08, 0], [.48, 1.26, 0], .05, .05); consoleAt(k, .5, 1.34)
    },
    tags: [['Seat at hip height', () => V(-.36, .94, .1), -40, 40], ['Pedal', (j, t) => V(...pedal(t), .15), 50, 40]]
  },
  ellip: {
    loop: 1.25, hit: { quad: .8, glute: .8, ham: .4, delt: .3 }, cam: { az: 24, el: 7, d: 4.5, at: [.1, .98, 0] }, pose: ell,
    build: k => {
      axle(k, [.78, .4, 0], .33, .2, MAT.dark); axle(k, [.78, .4, 0], .26, .215, MAT.iron); axle(k, [.78, .4, 0], .06, .24, MAT.chrome); k.beam([-.75, .04, 0], [1.1, .04, 0], .08, .1); k.beam([-.72, .04, -.3], [-.72, .04, .3]); k.beam([1.05, .04, -.3], [1.05, .04, .3]); k.beam([.72, .1, 0], [.58, 1.4, 0], .09, .08); consoleAt(k, .57, 1.5);
      both(s => { const o = s > 0 ? 0 : .5, q = t => V(...EP(t + o), s * .13), h = t => EH(t + o).setZ(s * .23), pv = V(.62, .82, s * .19); k.move(k.box([0, 0, 0], [.36, .04, .15], MAT.touch, 0, .015), (m, t) => { m.position.copy(q(t)); m.rotation.z = (Math.sin((t + o) * TAU) * 12 - 6) * R }); k.link(.022, MAT.frame, t => [q(t).add(V(-.5, -.1)).setY(.12), q(t).add(V(.0, -.03))]); const low = t => { const a = h(t).sub(pv).normalize(); return pv.clone().addScaledVector(a, -.42).setZ(s * .19) }; k.link(.02, MAT.frame, t => [q(t).add(V(0, -.03)), low(t)]); k.link(.02, MAT.frame, t => [low(t), pv]); k.link(.018, MAT.frame, t => [pv, h(t).add(V(.0, -.1))]); k.handle(h, .1); k.beam([.64, .82, 0], [.62, .82, s * .19], .04, .04) })
    },
    tags: [['Moving handles', (j, t) => EH(t).setZ(.23), 40, -56], ['Heels stay down', (j, t) => V(EP(t)[0] - .1, EP(t)[1], .2), -40, 46]]
  },
  stair: {
    loop: 1.9, hit: { glute: 1, quad: .8, calf: .5 }, cam: { az: -22, el: 8, d: 4.4, at: [.1, 1.02, 0] }, pose: stair,
    build: k => {
      for (let i = -2; i < 4; i++) { const o = k.box([0, 0, 0], [.25, .16, .5], MAT.dark, 0, .015), e = k.box([0, 0, 0], [.02, .02, .5], MAT.touch, 0, .006); k.move(o, (m, t) => { const n = i - fr(t * 2), q = tread(n); m.visible = q[1] > .1 && n < 2.6; m.position.set(q[0] + .02, q[1] - .085, 0) }); k.move(e, (m, t) => { const n = i - fr(t * 2), q = tread(n); m.visible = q[1] > .1 && n < 2.6; m.position.set(q[0] - .1, q[1] - .012, 0) }) }
      both(s => { const z = s * .3; for (const [a, b] of [[[-.32, .04], [.95, 1.02]]]) k.beam([a[0], a[1] + .06, z], [b[0], b[1], z], .16, .05, MAT.frame); k.beam([-.4, .04, z], [1.0, .04, z], .07, .07); k.beam([.92, .04, z], [.92, 1.05, z], .1, .06); k.beam([.92, 1.0, z], [.7, 1.5, z], .07, .05); k.tube([.74, 1.4, z], [.62, 1.24, z], .02, MAT.touch); k.tube([.62, 1.24, z], [.05, 1.16, z], .02, MAT.touch); k.beam([.1, .5, z], [.1, 1.16, z], .05, .04) }); k.beam([.7, 1.5, -.32], [.7, 1.5, .32], .07, .07); consoleAt(k, .7, 1.62); k.box([.93, .55, 0], [.1, .95, .56], MAT.dark, 0, .03)
    },
    tags: [['Rails, only for balance', () => V(.2, 1.18, .3), -50, 60], ['Speed', () => V(.66, 1.66, .1), 20, -30]]
  },
  erg: {
    hit: { quad: .8, midback: .8, lat: .7, glute: .5, ham: .4 }, cam: { az: 14, el: 9, d: 3.9, at: [.12, .56, 0] }, pose: erg,
    build: k => {
      k.beam([-.95, .28, 0], [.7, .33, 0], .07, .09, MAT.chrome); k.beam([-.92, .03, 0], [-.92, .28, 0], .06, .06); k.beam([-.92, .03, -.22], [-.92, .03, .22]); k.beam([.62, .03, -.28], [.62, .03, .28]); k.beam([.62, .03, 0], [.7, .4, 0], .07, .07); k.move(k.box([0, 0, 0], [.25, .05, .28], MAT.touch, 0, .022), (o, t) => { o.position.set(erg(t).hip[0], .355, 0) });
      axle(k, [.92, .42, 0], .27, .12, MAT.dark); axle(k, [.92, .42, 0], .2, .135, MAT.iron); axle(k, [.92, .42, 0], .04, .16, MAT.chrome); k.beam([.7, .36, 0], [.94, .42, 0], .07, .07); k.beam([.8, .6, 0], [.62, 1.06, 0], .04, .04); consoleAt(k, .6, 1.1, 14); both(s => { k.box([.47, .29, s * .11], [.03, .3, .13], MAT.dark, 42, .01); k.box([.45, .35, s * .11], [.02, .04, .14], MAT.touch, 42, .008) });
      const h = t => { const g = erg(t).arms.grip; return V(g[0], g[1]) }; k.move(k.tube([0, 0, -.27], [0, 0, .27], .016, MAT.touch), (o, t) => o.position.copy(h(t))); k.link(.006, MAT.cable, t => [h(t), V(.82, .6)])
    },
    tags: [['Handle', (j, t) => { const g = erg(t).arms.grip; return V(g[0], g[1], .26) }, 34, -56], ['Foot straps', () => V(.45, .36, .18), 50, 50]]
  }
};
