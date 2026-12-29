// The movements, part 2: chest, shoulders, back and arms.
import * as THREE from 'three';
import { V, R, mix, on, both, side, pt, MAT } from './kit.js';

const sit = (hip, dx = .42, z = .18) => ({ ankle: [hip[0] + dx, .1, z], pole: [1, 1, .1], toe: 0, out: .2 });
const stand = (x = 0, z = .13) => ({ ankle: [x, .1, z], pole: [1, 0, .1], toe: 0, out: .15 });
const arc = (p, r, deg) => { const a = on(deg, r); return [p[0] + a[0], p[1] + a[1]] };
// arms sweeping round the body at shoulder height; 0 = straight ahead, 90 = out to the side
const sweep = (sh, y, deg, r = .455) => { const c = Math.cos(deg * R), s = Math.sin(deg * R); return { grip: [sh + c * r, y, .165 + s * r], palm: [s, 0, -c], fingers: [c, 0, s], elbow: [-s, -.45, c], clav: mix(.12, .02, Math.max(0, s)) } };
// forearm turning round a fixed elbow
const fore = (e, deg, z, up = 1, r = .265) => { const c = Math.cos(deg * R), s = Math.sin(deg * R); return { grip: [e[0] + c * r, e[1] + s * r, z], palm: [-s * up, c * up, 0], fingers: [c, s, 0], clav: .03 } };
const highTower = (k, x, px, lift) => { k.stack(x, 0, lift, 2.15); k.beam([x, 2.12, 0], [px - .02, 2.12, 0], .07, .06); k.pulley([px, 2.05, 0], .05); both(s => k.beam([x - .45, .04, s * .3], [x, .04, s * .28], .06, .06)) };
const flyArms = (k, pose, x, y) => both(s => { // overhead pivots with hanging handles
  const h = t => { const g = pose(t).arms.grip; return V(g[0], g[1], s * g[2]) }, top = t => h(t).setY(y);
  k.link(.024, MAT.frame, t => [V(x, y, s * .13), top(t)]); k.link(.02, MAT.frame, t => [top(t), h(t).add(V(0, .1))]); k.handle(h, .1); k.pulley([x, y + .03, s * .13], .05).rotation.x = 0;
});
const PRESS = { palm: [1, -.1, 0], fingers: [.1, 1, 0] };

const pec = t => ({ hip: [-.12, .57], a: 94, hd: 92, legs: sit([-.12, .57]), arms: sweep(-.15, .98, mix(80, -13, t)) });
const inc = t => { const g = arc([-.78, 1.52], .812, mix(-38, -20.5, t)); return { hip: [-.1, .5], a: 118, hd: 108, legs: sit([-.1, .5], .4), arms: { grip: [g[0], g[1], mix(.32, .24, t)], palm: [1, .12, 0], fingers: [-.12, 1, 0], elbow: [.1, -1, 1], clav: mix(-.05, .1, t) } } };
const fly = t => { const w = sweep(.06, mix(1.2, 1.0, t), mix(78, -14, t), .45); return { hip: [0, .815], a: 82, hd: 86, legs: [{ ankle: [-.22, .1, .11], pole: [1, 0, .1], toe: 0, out: .1 }, { ankle: [.17, .1, -.11], pole: [1, 0, -.1], toe: 0, out: -.1 }], arms: { ...w, elbow: [-w.palm[0], .1, w.fingers[0] + .5] } } };
const dbench = t => ({ hip: [0, .525], a: 180, hd: 178, legs: { ankle: [.4, .1, .2], pole: [.4, 1, .2], toe: 0, out: .25 }, arms: { grip: [mix(-.33, -.4, t), mix(.63, 1.0, t), mix(.37, .19, t)], palm: [.95, .25, 0], fingers: [-.25, .95, mix(-.05, -.05, t)], elbow: [.35, -1, .7], clav: mix(-.05, .1, t) } });
const pushup = t => { const p = mix(16.5, 2.5, t), F = [.72, .17], h = on(180 - p, .742), hip = [F[0] + h[0], F[1] + h[1]]; return { hip, a: 180 - p, face: -1, hd: mix(158, 172, t), legs: { ankle: [...F, .08], pole: [0, -1, 0] }, arms: { grip: [-.40, .035, .25], palm: [0, -1, 0], fingers: [-1, 0, -.12], elbow: [.8, .3, .8], open: 1, clav: .1 } } };

const ohp = t => { const g = arc([-.78, 1.127], .82, mix(-9, 16.5, t)); return { hip: [-.1, .5], a: 93, hd: 91, legs: sit([-.1, .5], .4), arms: { grip: [g[0], g[1], mix(.32, .27, t)], ...PRESS, elbow: [.25, -1, .7], clav: mix(.05, .35, t) } } };
const lateral = t => { const a = mix(10, 84, t) * R, c = Math.cos(a), s = Math.sin(a); return { hip: [0, .83], a: 88, hd: 90, legs: stand(0), arms: { grip: [.07, 1.25 - c * .455, .165 + s * .455], palm: [0, -s, -c], fingers: [.05, -c, s], elbow: [-1, .15, .2], clav: mix(0, .16, t) } } };
const mlatA = t => mix(6, 78, t);
const mlat = t => { const a = mlatA(t) * R, c = Math.cos(a), s = Math.sin(a); return { hip: [-.1, .55], a: 88, hd: 90, legs: sit([-.1, .55]), arms: { grip: [.155, .97 - .228 * c, .165 + .228 * s], palm: [0, -s, -c], fingers: [1, 0, 0], elbow: [-1, -c, s], clav: mix(0, .12, t) } } };
const rear = t => ({ hip: [-.1, .57], a: 86, hd: 88, legs: sit([-.1, .57], .34, .22), arms: sweep(-.07, .98, mix(-8, 78, t)) });
const face = t => ({ hip: [-.25, .825], a: mix(92, 95, t), hd: 92, legs: [{ ankle: [-.42, .1, .1], pole: [1, 0, .1], toe: 0, out: .1 }, { ankle: [-.1, .1, -.1], pole: [1, 0, -.1], toe: 0, out: -.1 }], arms: { grip: [mix(.2, -.13, t), mix(1.38, 1.44, t), mix(.05, .2, t)], palm: [mix(0, -.25, t), 0, -1], fingers: [mix(1, .55, t), mix(.05, .85, t), 0], elbow: [-.4, mix(-.5, .1, t), 1], clav: mix(.25, .05, t) } });
const dpress = t => ({ hip: [-.08, .53], a: 96, hd: 92, legs: sit([-.08, .53], .4), arms: { grip: [-.07, mix(1.06, 1.42, t), mix(.35, .2, t)], ...PRESS, elbow: [.25, -1, .7], clav: mix(.05, .35, t) } });

const csrow = t => { const g = arc([.387, .205], .725, mix(90, 119, t)); return { hip: [-.1, .55], a: 86, hd: 88, legs: sit([-.1, .55], .34, .22), arms: { grip: [g[0], g[1], .21], ...side, elbow: [-1, mix(-1, -.2, t), .3], clav: mix(.25, -.04, t) } } };
const onerow = t => ({ hip: [-.2, .8], a: 11, hd: 24, legs: [{ ankle: [-.17, .1, .17], pole: [1, 0, .1], toe: 0, out: .1 }, { ankle: [-.53, .47, -.1], pole: [1, -.6, 0], toe: 184 }], arms: [{ grip: [mix(.2, -.0, t), mix(.4, .7, t), .2], palm: [0, 0, -1], fingers: [mix(0, .25, t), -1, 0], elbow: [mix(-.6, -.4, t), 1, .2], clav: mix(.2, -.05, t) }, { grip: [.25, .44, -.17], palm: [0, -1, 0], fingers: [1, 0, 0], elbow: [-1, 0, -.4], open: 1 }] });
const bext = t => { const hip = [.09, .85], a = mix(-32, 45, t), q = (u, f, z) => pt(hip, a, u, f, z), n = pt([0, 0], a, 0, -1), u = pt([0, 0], a, .75, .1); const arm = s => ({ grip: q(.33, .135 + (s > 0 ? .03 : 0), -s * .07), palm: n, fingers: [u[0], u[1], -s], elbow: [-n[0] - .5 * u[0], -n[1] - .5 * u[1], s * .9], open: 1, clav: .1 }); return { hip, a, hd: a + 4, legs: { ankle: [-.43, .33, .1], pole: [1, -1, 0] }, arms: [arm(1), arm(-1)] } };

const PE = [.02, .785], preacher = t => ({ hip: [-.22, .52], a: 80, hd: 84, legs: sit([-.22, .52], .4), arms: { ...fore(PE, mix(-30, 98, t), .14), elbow: [.5, -1, 0] } });
const ccurl = t => ({ hip: [-.25, .83], a: 90, hd: 90, legs: stand(-.25), arms: { ...fore([-.225, 1.025], mix(-74, 52, t), .2), elbow: [-.1, -1, .1] } });
const dcurl = t => ({ hip: [0, .83], a: 90, hd: 90, legs: stand(0), arms: { ...fore([.025, 1.025], mix(-76, 54, t), .22), elbow: [-.1, -1, .1] } });
const down = t => ({ hip: [-.22, .82], a: 82, hd: 88, legs: stand(-.25), arms: { ...fore([-.15, 1.01], mix(58, -76, t), .16, -1), elbow: [-1, -.4, .1] } });
const ohtri = t => ({ hip: [0, .8], a: 72, hd: 74, legs: [{ ankle: [-.3, .13, .1], pole: [1, 0, .1], toe: -12, out: .1 }, { ankle: [.2, .1, -.1], pole: [1, 0, -.1], toe: 0, out: -.1 }], arms: { ...fore([.235, 1.41], mix(158, 42, t), .06), palm: [0, 0, -1], elbow: [.5, 1, .35], clav: .35 } });
const dip = t => { const h = mix(1.16, .92, t); return { hip: [mix(.0, -.06, t), h], a: mix(88, 74, t), hd: mix(90, 84, t), legs: { ankle: [-.35, h - .37, .1], pole: [1, -.15, 0], toe: 192 }, arms: { grip: [.06, 1.12, .27], palm: [0, -1, 0], fingers: [1, 0, 0], elbow: [-1, .25, .35], clav: mix(-.12, .05, t) } } };
const sdip = t => { const g = arc([-.8, .72], mix(.915, .87, t), mix(9, -12.5, t)); return { hip: [-.1, .55], a: 88, hd: 88, legs: sit([-.1, .55]), arms: { grip: [g[0], g[1], .27], palm: [0, -1, 0], fingers: [1, 0, 0], elbow: [-1, .1, .3], clav: mix(.05, -.12, t) } } };

export const UPPER = {
  pec: {
    hit: { chest: 1, delt: .3 }, cam: { az: 50, el: 10, d: 4.0, at: [-.08, .86, 0] }, pose: pec,
    build: k => { k.chair([-.12, .57], 94, { h: .8 }); k.beam([-.46, .04, 0], [-.46, 1.6, 0], .09, .09); k.beam([-.46, 1.58, 0], [-.12, 1.58, 0], .08, .07); k.beam([-.16, 1.58, -.18], [-.16, 1.58, .18], .07, .06); flyArms(k, pec, -.16, 1.52); k.stack(-.95, 0, t => t * .28, 1.75); k.beam([-.95, 1.72, 0], [-.46, 1.58, 0], .06, .05) },
    tags: [['Handles', (j, t) => { const g = pec(t).arms.grip; return V(g[0], g[1] + .07, g[2]) }, 34, -56], ['Seat', () => V(.1, .44, .2), 60, 46]]
  },
  incline: {
    hit: { chest: 1, delt: .6, tricep: .4 }, cam: { az: 40, el: 9, d: 3.9, at: [-.14, .78, 0] }, pose: inc,
    build: k => {
      k.chair([-.1, .5], 118, { h: .8, blue: 1 }); k.beam([-.95, .04, 0], [-.4, .04, 0], .08, .1); k.beam([-.92, .04, -.44], [-.92, .04, .44]); k.beam([-.5, .04, 0], [-.45, .72, 0], .07, .07);
      both(s => { const h = t => { const g = inc(t).arms.grip; return V(g[0], g[1], s * g[2]) }, p = V(-.78, 1.52, s * .44), out = t => { const a = arc([-.78, 1.52], .28, mix(-38, -20.5, t)); return V(a[0], a[1], s * .5) }; k.beam([-.92, .04, s * .42], [-.78, 1.55, s * .42], .08, .07); k.link(.024, MAT.frame, t => [p, h(t).setZ(s * .42)]); k.link(.018, MAT.touch, t => [h(t).add(V(0, 0, -s * .07)), h(t).setZ(s * .43)]); k.pulley([-.78, 1.52, s * .47], .05); k.link(.02, MAT.chrome, t => [out(t).setZ(s * .42), out(t).setZ(s * .58)]); k.move(k.plate([0, 0, 0], .13), (o, t) => o.position.copy(out(t).setZ(s * .53))) });
      k.beam([-.8, 1.4, -.42], [-.8, 1.4, .42], .06, .06)
    },
    tags: [['Handles', (j, t) => { const g = inc(t).arms.grip; return V(g[0], g[1], g[2]) }, 66, -30], ['Back pad', () => V(-.46, .95, .15), -40, 60]]
  },
  fly: {
    hit: { chest: 1, delt: .3 }, cam: { az: 66, el: 6, d: 6.2, at: [0, 1.0, 0] }, pose: fly,
    build: k => both(s => {
      k.stack(0, 0, t => t * .4 + .05, 2.1); k.tower.position.set(-.1, 0, s * 1.28); k.tower.rotation.y = Math.PI / 2; k.tower.userData.at = V(-.1, 0, s * 1.28); const h = t => { const g = fly(t).arms.grip; return V(g[0], g[1], s * g[2]) };
      k.pulley([-.1, 1.78, s * 1.08], .05); k.box([-.1, 1.78, s * 1.15], [.1, .16, .12], MAT.dark, 0, .02); k.link(.006, MAT.cable, t => [h(t).add(V(-.02, .02, s * .1)), V(-.1, 1.76, s * 1.05)]); k.handle(h, .065); k.link(.006, MAT.chrome, t => [h(t).add(V(0, .065)), h(t).add(V(-.02, .02, s * .1))]); k.link(.006, MAT.chrome, t => [h(t).add(V(0, -.065)), h(t).add(V(-.02, .02, s * .1))]);
      if (s > 0) k.beam([-.1, 2.12, -1.3], [-.1, 2.12, 1.3], .07, .07)
    }),
    tags: [['Handles', (j, t) => { const g = fly(t).arms.grip; return V(g[0], g[1], g[2]) }, 40, 60], ['Elbows stay soft', j => j['.R'].elbow.clone(), -30, -76]]
  },
  dbench: {
    hit: { chest: 1, delt: .5, tricep: .5 }, cam: { az: 32, el: 14, d: 3.5, at: [-.1, .56, 0] }, pose: dbench,
    build: k => { k.bench(-.82, .12, .41); both(s => k.bell(t => { const g = dbench(t).arms.grip; return V(g[0], g[1], s * g[2]) }, [0, 0, 1])) },
    tags: [['Dumbbells', (j, t) => { const g = dbench(t).arms.grip; return V(g[0], g[1], g[2] + .1) }, 40, -50], ['Feet flat', () => V(.42, .05, .22), 44, -40]]
  },
  pushup: {
    hit: { chest: 1, tricep: .6, abs: .3 }, cam: { az: 18, el: 12, d: 3.1, at: [.08, .3, 0] }, pose: pushup,
    build: k => k.box([.08, .012, 0], [1.9, .024, .74], MAT.mat, 0, .01), tags: [['One straight line', j => V(j.hip.x + .05, j.hip.y + .06, .1), 30, -60], ['Hands under shoulders', () => V(-.42, .05, .27), 20, 48]]
  },
  shoulder: {
    hit: { delt: 1, tricep: .45 }, cam: { az: 42, el: 8, d: 4.0, at: [-.12, .82, 0] }, pose: ohp,
    build: k => {
      k.chair([-.1, .5], 93, { h: .74 }); k.beam([-.8, .04, -.42], [-.8, .04, .42]); k.beam([-.8, .04, 0], [-.4, .04, 0], .08, .1);
      both(s => { const h = t => { const g = ohp(t).arms.grip; return V(g[0], g[1], s * g[2]) }, z = s * .43; k.beam([-.8, .04, s * .4], [-.8, 1.2, s * .4], .08, .07); k.link(.024, MAT.frame, t => [V(-.78, 1.127, z), h(t).setZ(z)]); k.link(.018, MAT.touch, t => [h(t).add(V(0, 0, -s * .07)), h(t).setZ(z)]); k.pulley([-.78, 1.127, s * .47], .05) });
      k.beam([-.8, 1.16, -.4], [-.8, 1.16, .4], .06, .06); k.stack(-1.05, 0, t => t * .26, 1.6)
    },
    tags: [['Handles', (j, t) => { const g = ohp(t).arms.grip; return V(g[0], g[1], g[2]) }, 62, -22], ['Back pad', () => V(-.26, .96, .17), -58, -30]]
  },
  dpress: {
    hit: { delt: 1, tricep: .45 }, cam: { az: 40, el: 8, d: 3.9, at: [-.06, .82, 0] }, pose: dpress,
    build: k => { k.chair([-.08, .53], 96, { h: .72, blue: 1 }); both(s => k.bell(t => { const g = dpress(t).arms.grip; return V(g[0], g[1], s * g[2]) }, [0, 0, 1])) },
    tags: [['Dumbbells', (j, t) => { const g = dpress(t).arms.grip; return V(g[0], g[1], g[2] + .1) }, 40, -44], ['Back pad', () => V(-.25, .95, .17), -60, 20]]
  },
  lateral: {
    hit: { delt: 1 }, cam: { az: 62, el: 6, d: 4.1, at: [0, .88, 0] }, pose: lateral,
    build: k => both(s => k.bell(t => { const g = lateral(t).arms.grip; return V(g[0], g[1], s * g[2]) }, [1, 0, 0])),
    tags: [['Dumbbells', (j, t) => { const g = lateral(t).arms.grip; return V(g[0] + .08, g[1], g[2]) }, -20, 54], ['Stop at shoulder height', j => j['.R'].shoulder.clone().add(V(.06, .06, .05)), 60, -64]]
  },
  mlat: {
    hit: { delt: 1 }, cam: { az: 58, el: 9, d: 3.9, at: [-.08, .76, 0] }, pose: mlat,
    build: k => {
      k.chair([-.1, .55], 88, { h: .74 }); k.beam([-.42, .04, 0], [-.42, 1.05, 0], .08, .08); k.beam([-.42, 1.0, -.2], [-.42, 1.0, .2], .07, .07);
      both(s => { const el = (t, r, dx = 0) => { const a = mlatA(t) * R; return V(-.09 + dx, .97 - Math.cos(a) * r + Math.sin(a) * .0, s * (.165 + Math.sin(a) * r)) }, off = (t, d) => { const a = mlatA(t) * R; return V(0, Math.sin(a) * -d, s * Math.cos(a) * d) }; k.move(k.box([0, 0, 0], [.2, .17, .05], MAT.touch), (o, t) => { o.position.copy(el(t, .19, .02)).add(off(t, .085)); o.rotation.x = -s * mlatA(t) * R }); k.link(.02, MAT.frame, t => [V(-.38, .97, s * .17), el(t, .19, -.29).add(off(t, .1))]); k.link(.02, MAT.frame, t => [el(t, .19, -.29).add(off(t, .1)), el(t, .19, .02).add(off(t, .11))]); k.handle(t => { const g = mlat(t).arms.grip; return V(g[0], g[1], s * g[2]) }, .05, [0, .3, 1]); k.link(.012, MAT.dark, t => { const g = mlat(t).arms.grip; return [V(g[0], g[1], s * g[2]).add(off(t, .06)), el(t, .19, .08).add(off(t, .11))] }) });
      k.stack(-.95, 0, t => t * .22, 1.5)
    },
    tags: [['Arm pads', (j, t) => { const a = mlatA(t) * R; return V(.02, .97 - Math.cos(a) * .2, .165 + Math.sin(a) * .2 + .08) }, 40, 62], ['Handles', (j, t) => { const g = mlat(t).arms.grip; return V(g[0], g[1], g[2]) }, -66, 50]]
  },
  rear: {
    hit: { reardelt: 1, midback: .55 }, cam: { az: -44, el: 12, d: 4.2, at: [.06, .86, 0] }, pose: rear,
    build: k => { k.chair([-.1, .57], 86, { back: false }); k.chestPad([-.1, .57], 86, .3, .42); k.beam([.3, .04, 0], [.3, 1.6, 0], .09, .09); k.beam([.12, .87, 0], [.3, .87, 0], .06, .06); k.beam([.3, 1.58, 0], [-.1, 1.58, 0], .08, .07); k.beam([-.07, 1.58, -.18], [-.07, 1.58, .18], .07, .06); flyArms(k, rear, -.07, 1.52); k.stack(.88, 0, t => t * .26, 1.75); k.beam([.88, 1.72, 0], [.3, 1.58, 0], .06, .05) },
    tags: [['Handles', (j, t) => { const g = rear(t).arms.grip; return V(g[0], g[1] + .07, g[2]) }, 40, -56], ['Chest pad', () => V(.08, .76, .14), 56, 50]]
  },
  face: {
    hit: { reardelt: 1, midback: .6 }, cam: { az: -34, el: 8, d: 4.4, at: [.18, 1.04, 0] }, pose: face,
    build: k => { k.stack(.98, 0, t => t * .32, 2.15); k.beam([.84, .04, -.3], [.84, .04, .3], .08, .06); k.box([.86, 1.44, 0], [.12, .16, .1], MAT.dark, 0, .02); k.pulley([.78, 1.44, 0], .05); const c = t => V(mix(.32, .06, t), mix(1.39, 1.44, t)); k.link(.006, MAT.cable, t => [c(t), V(.78, 1.46)]); both(s => k.link(.014, MAT.touch, t => { const g = face(t).arms.grip, h = V(g[0], g[1], s * g[2]); return [c(t), h.clone().add(h.clone().sub(c(t)).normalize().multiplyScalar(.07))] })) },
    tags: [['Rope', (j, t) => V(mix(.28, .02, t), mix(1.39, 1.44, t), .03), 44, -50], ['Elbows high', j => j['.R'].elbow.clone(), -50, 50]]
  },
  csrow: {
    hit: { midback: 1, lat: .7, bicep: .3 }, cam: { az: -34, el: 9, d: 3.9, at: [.14, .78, 0] }, pose: csrow,
    build: k => {
      k.chair([-.1, .55], 86, { back: false }); k.chestPad([-.1, .55], 86, .27, .34); k.beam([.3, .04, 0], [.3, .82, 0], .08, .08); k.beam([.12, .82, 0], [.3, .82, 0], .06, .06); k.beam([.387, .2, -.3], [.387, .2, .3], .06, .06); k.beam([.387, .04, 0], [.387, .2, 0], .07, .07);
      both(s => { const h = t => { const g = csrow(t).arms.grip; return V(g[0], g[1], s * g[2]) }; k.link(.022, MAT.frame, t => [V(.387, .205, s * .3), h(t).add(V(.02, -.1)).setZ(s * .3)]); k.link(.016, MAT.frame, t => [h(t).add(V(.02, -.1)).setZ(s * .3), h(t).add(V(.0, -.1))]); k.handle(h, .1); k.pulley([.387, .205, s * .33], .06) });
      k.stack(.95, 0, t => t * .28, 1.6)
    },
    tags: [['Handles', (j, t) => { const g = csrow(t).arms.grip; return V(g[0], g[1] + .07, g[2]) }, 50, -48], ['Chest pad', () => V(.08, .7, .14), 66, 60]]
  },
  onerow: {
    hit: { lat: 1, midback: .6, bicep: .3 }, cam: { az: -14, el: 13, d: 3.5, at: [-.02, .56, 0] }, pose: onerow,
    build: k => { const g = new THREE.Group(); k.group.add(g); k.into = g; k.bench(-.72, .48, .4, .28); g.position.z = -.13; k.into = null; k.bell(t => V(...onerow(t).arms[0].grip), [1, 0, 0]) },
    tags: [['Dumbbell', (j, t) => { const g = onerow(t).arms[0].grip; return V(g[0] + .1, g[1], g[2]) }, 50, 20], ['Flat back', j => j['.R'].shoulder.clone().lerp(j['.R'].hip, .5).add(V(0, .1, -.1)), -30, -56]]
  },
  backext: {
    hit: { lowback: 1, glute: .8, ham: .5 }, cam: { az: -16, el: 8, d: 3.7, at: [.02, .66, 0] }, pose: bext,
    build: k => {
      const q = (u, f, z = 0) => pt([-.43, .33], 45, u, f, z); k.box(q(.66, .16), [.12, .3, .4], MAT.touch, -45); k.beam(q(-.05, .22), q(.72, .24), .07, .07); k.box(q(-.115, .03), [.32, .04, .46], MAT.dark, -45, .015); k.roller(q(.05, -.1, 0), .36, .05, MAT.pad); both(s => k.beam(q(-.1, .2, s * .21), q(.05, -.1, s * .21), .04, .04));
      k.beam([-.68, .04, 0], [.66, .04, 0], .08, .09); k.beam([-.62, .04, -.3], [-.62, .04, .3]); k.beam([.62, .04, -.3], [.62, .04, .3]); k.beam([.24, .04, 0], q(.62, .24), .08, .08); k.beam([-.5, .04, 0], q(-.12, .16), .07, .07); both(s => { k.beam(q(.5, .24, 0), q(.5, .24, s * .27), .04, .04); k.tube(q(.5, .24, s * .27), q(.62, .32, s * .27), .016, MAT.dark) })
    },
    tags: [['Hip pad', () => V(...pt([-.43, .33], 45, .6, .2, .2)), 60, 34], ['Stop when straight', j => V(j['.R'].shoulder.x, j['.R'].shoulder.y + .05, .1), 34, -56]]
  },
  preacher: {
    hit: { bicep: 1 }, cam: { az: 24, el: 11, d: 3.6, at: [.02, .72, 0] }, pose: preacher,
    build: k => {
      k.chair([-.22, .52], 80, { back: false }); k.box([-.035, .715, 0], [.34, .09, .5], MAT.touch, -42); k.beam([.12, .04, 0], [.02, .64, 0], .08, .08); k.pulley([.02, .785, -.31], .08); k.beam([.02, .5, 0], [.02, .5, -.34], .05, .05); k.beam([.02, .5, -.34], [.02, .8, -.34], .05, .05);
      const h = t => { const g = preacher(t).arms.grip; return V(g[0], g[1]) }; k.link(.02, MAT.frame, t => [V(PE[0], PE[1], -.29), h(t).setZ(-.29)]); k.move(k.tube([0, 0, -.29], [0, 0, .26], .016, MAT.touch), (o, t) => { const p = h(t); o.position.set(p.x, p.y, -.015) }); k.stack(.82, 0, t => t * .24, 1.5)
    },
    tags: [['Handle', (j, t) => { const g = preacher(t).arms.grip; return V(g[0], g[1], .24) }, 48, -36], ['Arm pad', () => V(-.02, .69, .25), -40, 66]]
  },
  ccurl: {
    hit: { bicep: 1 }, cam: { az: 24, el: 7, d: 4.3, at: [.1, .98, 0] }, pose: ccurl,
    build: k => { k.stack(.9, 0, t => t * .34, 2.1); k.box([.74, .16, 0], [.14, .12, .1], MAT.dark, 0, .02); k.pulley([.64, .16, 0], .05); k.beam([.72, .04, -.3], [.72, .04, .3], .08, .06); const h = t => { const g = ccurl(t).arms.grip; return V(g[0], g[1]) }; k.move(k.tube([0, 0, -.3], [0, 0, .3], .015, MAT.touch), (o, t) => o.position.copy(h(t))); k.link(.006, MAT.cable, t => [h(t), V(.64, .2)]) },
    tags: [['Bar', (j, t) => { const g = ccurl(t).arms.grip; return V(g[0], g[1], .28) }, 50, 30], ['Elbows stay here', j => j['.R'].elbow.clone(), -56, -34]]
  },
  dcurl: {
    hit: { bicep: 1 }, cam: { az: 40, el: 7, d: 4.0, at: [.04, .9, 0] }, pose: dcurl,
    build: k => both(s => k.bell(t => { const g = dcurl(t).arms.grip; return V(g[0], g[1], s * g[2]) }, [0, 0, 1])),
    tags: [['Dumbbells', (j, t) => { const g = dcurl(t).arms.grip; return V(g[0], g[1], g[2] + .1) }, 40, 40], ['Elbows stay here', j => j['.R'].elbow.clone(), -60, -34]]
  },
  pushdown: {
    hit: { tricep: 1 }, cam: { az: -20, el: 7, d: 4.4, at: [.08, 1.04, 0] }, pose: down,
    build: k => { highTower(k, .85, .16, t => t * .4); const h = t => { const g = down(t).arms.grip; return V(g[0], g[1]) }; k.move(k.tube([0, 0, -.24], [0, 0, .24], .015, MAT.touch), (o, t) => o.position.copy(h(t))); k.link(.006, MAT.cable, t => [h(t), V(.16, 2.03)]) },
    tags: [['Bar', (j, t) => { const g = down(t).arms.grip; return V(g[0], g[1], .23) }, 56, 20], ['Elbows stay here', j => j['.R'].elbow.clone(), -60, -30]]
  },
  ohtri: {
    hit: { tricep: 1 }, cam: { az: 14, el: 7, d: 4.6, at: [-.12, 1.06, 0] }, pose: ohtri,
    build: k => { k.stack(-1.02, 0, t => t * .4, 2.15); k.beam([-1.02, 2.12, 0], [-.74, 2.12, 0], .07, .06); k.pulley([-.74, 2.05, 0], .05); both(s => k.beam([-1.02, .04, s * .28], [-.62, .04, s * .3], .06, .06)); const h = t => { const g = ohtri(t).arms.grip; return V(g[0], g[1]) }, c = t => { const p = h(t); return p.clone().add(V(-.74, 2.03).sub(p).normalize().multiplyScalar(.1)) }; k.link(.006, MAT.cable, t => [c(t), V(-.74, 2.03)]); both(s => k.link(.014, MAT.touch, t => { const g = ohtri(t).arms.grip, p = V(g[0], g[1], s * g[2]); return [c(t), p.add(p.clone().sub(c(t)).normalize().multiplyScalar(.05))] })) },
    tags: [['Rope', (j, t) => { const g = ohtri(t).arms.grip; return V(g[0], g[1], .06) }, 40, -40], ['Upper arms stay still', j => j['.R'].elbow.clone(), 66, 60]]
  },
  dip: {
    hit: { tricep: 1, chest: .8, delt: .4 }, cam: { az: 26, el: 6, d: 4.4, at: [.08, 1.04, 0] }, pose: dip,
    build: k => {
      both(s => { k.beam([.5, .04, s * .38], [.5, 2.1, s * .38], .08, .06); k.beam([-.55, .04, s * .38], [.8, .04, s * .38], .06, .08); k.beam([.5, 1.1, s * .38], [.22, 1.1, s * .27], .05, .05); k.tube([.24, 1.1, s * .27], [-.08, 1.1, s * .27], .02, MAT.touch) }); k.beam([.5, 2.1, -.42], [.5, 2.1, .42]); k.beam([.5, .45, -.38], [.5, .45, .38]);
      const y = t => dip(t).hip[1] - .45; k.move(k.box([-.12, 0, 0], [.52, .08, .42], MAT.touch), (o, t) => { o.position.y = y(t) }); both(s => k.link(.022, MAT.frame, t => [V(.5, .45, s * .2), V(-.03, y(t) - .06, s * .14)])); k.box([-.44, .22, 0], [.24, .03, .5], MAT.dark, 0, .012); both(s => k.beam([-.44, .06, s * .32], [-.44, .22, s * .24], .05, .04)); k.stack(.88, 0, t => t * .26, 2.0)
    },
    tags: [['Handles', () => V(-.02, 1.12, .28), -60, -10], ['Knee pad', (j, t) => V(-.34, dip(t).hip[1] - .45, .16), -40, 50]]
  },
  sdip: {
    hit: { tricep: 1, chest: .5 }, cam: { az: 34, el: 9, d: 3.8, at: [-.12, .72, 0] }, pose: sdip,
    build: k => { k.chair([-.1, .55], 88, { h: .74 }); both(s => { const h = t => { const g = sdip(t).arms.grip; return V(g[0], g[1], s * g[2]) }, z = s * .38; k.beam([-.8, .04, s * .36], [-.8, .8, s * .36], .08, .07); k.link(.024, MAT.frame, t => [V(-.8, .72, z), h(t).setZ(z).add(V(.08, 0))]); k.link(.02, MAT.frame, t => [h(t).setZ(z).add(V(.08, 0)), h(t).add(V(.08, 0))]); k.handle(h, .09, [1, 0, 0]); k.pulley([-.8, .72, s * .42], .05) }); k.beam([-.8, .04, -.4], [-.8, .04, .4]); k.beam([-.8, .04, 0], [-.4, .04, 0], .08, .1); k.stack(-1.08, 0, t => t * .24, 1.5) },
    tags: [['Handles', (j, t) => { const g = sdip(t).arms.grip; return V(g[0] + .04, g[1], g[2]) }, 60, 30], ['Back pad', () => V(-.25, 1.0, .17), -58, -30]]
  }
};
