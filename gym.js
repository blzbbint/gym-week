// The gym: machine parts, and the 19 movements. Units are metres. She faces +x, +z is her right side.
import * as THREE from 'three';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), R = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t, on = (deg, len) => [Math.cos(deg * R) * len, Math.sin(deg * R) * len];

export const MAT = {
  frame: new THREE.MeshStandardMaterial({ color: 0xc3c7ce, metalness: .35, roughness: .42 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x3b3e45, metalness: .3, roughness: .5 }),
  pad: new THREE.MeshStandardMaterial({ color: 0x23252b, roughness: .62 }),
  touch: new THREE.MeshStandardMaterial({ color: 0x0a6cf0, roughness: .5 }),
  chrome: new THREE.MeshStandardMaterial({ color: 0xe6e8ec, metalness: 1, roughness: .16 }),
  iron: new THREE.MeshStandardMaterial({ color: 0x4a4d55, metalness: .55, roughness: .45 }),
  cable: new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: .6 }),
  mat: new THREE.MeshStandardMaterial({ color: 0x0a6cf0, roughness: .85 }),
};

function rounded(w, h, d, r, s = 4) {
  const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nor = g.attributes.normal, q = V(0, 0, 0), b = V(w / 2 - r, h / 2 - r, d / 2 - r);
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i); const sg = V(Math.sign(q.x), Math.sign(q.y), Math.sign(q.z));
    q.normalize(); nor.setXYZ(i, q.x, q.y, q.z); p.setXYZ(i, b.x * sg.x + q.x * r, b.y * sg.y + q.y * r, b.z * sg.z + q.z * r);
  }
  return g;
}

class Kit { // builds machine parts into one group
  constructor() { this.group = new THREE.Group(); this.live = []; this.tower = new THREE.Group(); this.group.add(this.tower) }
  add(g, m, p) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.set(...p); (this.into || this.group).add(o); return o }
  box(p, s, m = MAT.pad, rz = 0, r = Math.min(...s) * .42) { const o = this.add(rounded(...s, r), m, p); o.rotation.z = rz * R; return o }
  span(o, a, b) { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1), d.divideScalar(l || 1)); o.scale.y = l; return o }
  tube(a, b, r = .026, m = MAT.frame) { return this.span(this.add(new THREE.CylinderGeometry(r, r, 1, 20), m), V(...a), V(...b)) }
  beam(a, b, w = .07, d = .05, m = MAT.frame) { // square steel, kept upright
    const A = V(...a), B = V(...b), l = A.distanceTo(B), o = this.add(rounded(w, l + .02, d, .008, 2), m); o.position.copy(A).lerp(B, .5);
    const y = B.clone().sub(A).normalize(), h = Math.abs(y.z) > .9 ? V(0, 1) : V(0, 0, 1), x = y.clone().cross(h).normalize(); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); return o
  }
  move(o, f) { this.live.push((t, j) => f(o, t, j)); return o }
  link(r, m, f) { return this.move(this.add(new THREE.CylinderGeometry(r, r, 1, 16), m), (o, t, j) => { const [a, b] = f(t, j); this.span(o, a, b) }) } // moving bar or cable between two points
  roller(p, w, r = .055, m = MAT.touch) { const o = this.add(new THREE.CapsuleGeometry(r, w - r, 8, 24), m, p); o.rotation.x = Math.PI / 2; return o }
  pulley(p, r = .055) { const o = this.add(new THREE.CylinderGeometry(r, r, .03, 32), MAT.dark, p); o.rotation.x = Math.PI / 2; const h = this.add(new THREE.CylinderGeometry(r * .35, r * .35, .036, 20), MAT.chrome, p); h.rotation.x = Math.PI / 2; return o }
  plate(p, r = .2, w = .045) { const L = [[.028, -w / 2], [.05, -w / 2], [.06, -w * .3], [r * .78, -w * .3], [r * .84, -w / 2], [r * .97, -w / 2], [r, -w * .32], [r, w * .32], [r * .97, w / 2], [r * .84, w / 2], [r * .78, w * .3], [.06, w * .3], [.05, w / 2], [.028, w / 2]].map(a => new THREE.Vector2(...a)); const o = this.add(new THREE.LatheGeometry(L, 48), MAT.iron, p); o.rotation.x = Math.PI / 2; return o }
  stack(x, z, lift, h = 1.75) { // weight stack in its tower; the blue pin sits under the lifted plates
    const w = .3, up = []; this.into = this.tower; this.tower.userData.at = V(x, 0, z);
    for (const s of [-1, 1]) { this.beam([x, .03, z + s * .24], [x, h, z + s * .24], .06, .05); this.tube([x, .08, z + s * .085], [x, h - .05, z + s * .085], .009, MAT.chrome) }
    this.beam([x, h, z - .26], [x, h, z + .26], .06, .05); this.beam([x, .04, z - .28], [x, .04, z + .28], .22, .05);
    for (let i = 0; i < 13; i++) { const o = this.add(rounded(.11, .038, w, .006, 2), MAT.iron, [x, .1 + i * .041, z]); if (i > 8) up.push(o) }
    up.push(this.add(rounded(.09, .06, .12, .012, 2), MAT.dark, [x, .1 + 13 * .041 + .01, z]));
    const pin = this.add(new THREE.CapsuleGeometry(.012, .06, 6, 16), MAT.touch, [x - .075, .1 + 9 * .041, z]); pin.rotation.z = Math.PI / 2; up.push(pin);
    const rod = this.tube([x, .64, z], [x, h - .06, z], .006, MAT.cable); up.forEach(o => { const y = o.position.y; this.move(o, (q, t) => { q.position.y = y + lift(t) }) }); this.into = null; return rod
  }
  bench(x0, x1, top, w = .3) { this.box([(x0 + x1) / 2, top - .04, 0], [Math.abs(x1 - x0), .08, w]); for (const x of [x0 + .14, x1 - .14]) { this.beam([x, .05, 0], [x, top - .08, 0]); this.beam([x, .03, -.24], [x, .03, .24], .07, .045) } this.beam([x0 + .14, .03, 0], [x1 - .14, .03, 0], .05, .045) }
  dumbbell() { const g = new THREE.Group(), a = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o) }; a(new THREE.CylinderGeometry(.015, .015, .2, 16), MAT.chrome, 0); for (const s of [-1, 1]) { a(new THREE.CylinderGeometry(.056, .056, .07, 6), MAT.touch, s * .1); a(new THREE.CylinderGeometry(.045, .045, .012, 6), MAT.dark, s * .14) } this.group.add(g); return g }
}

const both = f => [1, -1].forEach(f), side = { palm: [0, 0, -1], fingers: [1, 0, 0] };
/* pose(t) -> athlete targets, t 0 = start, 1 = finish.  build(k) -> machine.  cam: az 0 = from her right, + = towards her front, - = towards her back.
   hit = muscles and how strongly they glow.  tags = labels pinned to a point. */
const LP = { hip: [-.34, .37] }; // leg press seat
export const GYM = {
  thrust: {
    hit: { glute: 1, ham: .35 }, cam: { az: 20, el: 6, d: 3.1, at: [-.14, .52, 0] },
    pose: t => { const h = [mix(.02, .06, t), mix(.33, .57, t)]; return { hip: h, a: mix(149, 176, t), hd: mix(118, 138, t), pel: mix(4, 4, t), legs: { ankle: [.42, .215, .15], pole: [.35, 1, .32], toe: 0, out: .18 }, arms: { grip: [h[0] + .0, h[1] + mix(.13, .13, t), .235], palm: [0, -1, -.35], fingers: [.95, -.15, -.25], elbow: [-.4, -.25, 1], open: 0 } } },
    build: k => {
      k.beam([-.95, .04, 0], [.72, .04, 0], .08, .1); k.beam([-.62, .04, -.34], [-.62, .04, .34]); k.beam([.5, .04, -.3], [.5, .04, .3]);
      k.beam([-.62, .05, 0], [-.45, .4, 0]); k.move(k.box([0, 0, 0], [.36, .1, .6], MAT.touch), (o, t) => { const p = GYM.thrust.pose(t), a = p.a * R, n = [-Math.sin(a), Math.cos(a)]; o.position.set(p.hip[0] + Math.cos(a) * .4 + n[0] * .158, p.hip[1] + Math.sin(a) * .4 + n[1] * .158, 0); o.rotation.z = a - Math.PI }); k.box([.5, .1, 0], [.4, .035, .56], MAT.dark, 0, .014);
      const belt = k.move(k.box([0, 0, 0], [.13, .06, .36], MAT.touch), (o, t, j) => { o.position.set(j.hip.x + .045, j.hip.y + mix(.115, .125, t), 0); o.rotation.z = mix(-24, 0, t) * R });
      both(s => { k.link(.007, MAT.cable, (t, j) => [V(j.hip.x + .045, j.hip.y + .11, s * .18), V(.05, .1, s * .27)]); k.pulley([.05, .1, s * .27], .045) }); k.beam([.05, .04, -.3], [.05, .04, .3]);
      k.stack(-1.05, 0, t => t * .24, 1.25)
    },
    tags: [['Belt pad', j => V(j.hip.x + .05, j.hip.y + .15), 0, -58], ['Back pad', () => V(-.46, .43, .3), -44, 52], ['Foot plate', () => V(.6, .12, .2), 34, 40]]
  },
  abd: {
    hit: { gmed: 1, glute: .55 }, cam: { az: 34, el: 15, d: 3.2, at: [-.08, .7, 0] },
    pose: t => ({ hip: [-.02, .56], a: 97, hd: 92, legs: { ankle: [mix(.36, .27, t), .19, mix(.11, .43, t)], pole: [.2, 1, mix(0, .25, t)], toe: 0, out: mix(.1, .75, t) }, arms: { grip: [.1, .56, .29], palm: [0, -1, 0], fingers: [1, -.1, 0], elbow: [-.7, -.2, .7] } }),
    build: k => {
      k.box([.05, .42, 0], [.42, .09, .4]); k.box([-.19, .86, 0], [.09, .66, .38], MAT.pad, 7); k.beam([0, .04, 0], [0, .38, 0], .1, .1); k.beam([-.3, .04, 0], [.42, .04, 0], .08, .09); k.beam([.4, .04, -.3], [.4, .04, .3]); k.beam([-.24, .3, 0], [-.27, 1.0, 0]); k.beam([-.24, .32, 0], [0, .32, 0]);
      both(s => {
        k.tube([.0, .4, s * .27], [.02, .53, s * .29], .016, MAT.dark); k.tube([.02, .53, s * .29], [.17, .53, s * .29], .017, MAT.touch); k.beam([0, .4, 0], [0, .4, s * .27], .04, .04);
        const o = (t, d) => { const j = [mix(.31, .235, t), .575, mix(.105, .36, t) + d]; return V(j[0], j[1], s * j[2]) };
        k.move(k.box([0, 0, 0], [.2, .17, .06], MAT.touch), (q, t) => { q.position.copy(o(t, .085)); q.rotation.y = -s * mix(4, 44, t) * R });
        k.link(.02, MAT.frame, t => [V(.08, .33, s * .07), o(t, .13).setY(.33)]); k.link(.02, MAT.frame, t => [o(t, .13).setY(.33), o(t, .13)])
      });
      k.stack(-.72, 0, t => t * .2, 1.45)
    },
    tags: [['Knee pads', (j, t) => V(mix(.31, .235, t), .62, mix(.22, .47, t)), 66, 10], ['Handles', () => V(.0, .53, .29), -66, -40]]
  },
  scurl: {
    hit: { ham: 1 }, cam: { az: 14, el: 8, d: 3.1, at: [.1, .68, 0] },
    pose: t => { const g = mix(-3, -104, t), k = [.29, .665], a = on(g, .394); return { hip: [-.06, .63], a: 100, hd: 92, legs: { ankle: [k[0] + a[0], k[1] + a[1], .1], pole: [.6, 1, 0] }, arms: { grip: [.14, .86, .2], palm: [0, -1, 0], fingers: [1, 0, -.1], elbow: [-.5, -1, .6] } } },
    build: k => {
      k.box([.0, .5, 0], [.46, .09, .44]); k.box([-.24, .92, 0], [.09, .68, .42], MAT.pad, 10); k.beam([-.02, .04, 0], [-.02, .46, 0], .1, .1); k.beam([-.34, .04, 0], [.62, .04, 0], .08, .09); k.beam([.6, .04, -.3], [.6, .04, .3]); k.beam([-.28, .4, 0], [-.33, 1.1, 0]); k.beam([-.28, .4, 0], [0, .4, 0]);
      const g = t => mix(-3, -104, t), P = (t, l, off, z) => { const a = on(g(t), l), b = on(g(t) - 90, off); return V(.29 + a[0] + b[0], .665 + a[1] + b[1], z) };
      k.move(k.roller([0, 0, 0], .4), (o, t) => o.position.copy(P(t, .345, .1, 0)));
      k.link(.02, MAT.frame, t => [V(.29, .665, -.27), P(t, .345, .1, -.27)]); k.link(.016, MAT.frame, t => [P(t, .345, .1, -.27), P(t, .345, .1, .1)]); k.pulley([.29, .665, -.27], .09); k.beam([.29, .04, -.32], [.29, .7, -.32]);
      k.roller([.16, .79, 0], .4, .05); k.beam([.16, .8, -.27], [.29, .68, -.31], .05, .04); k.tube([.14, .86, -.24], [.14, .86, .24], .016, MAT.dark); k.beam([.16, .79, -.25], [.14, .87, -.25], .04, .04);
      k.stack(-.82, 0, t => t * .24, 1.5)
    },
    tags: [['Thigh pad', () => V(.17, .83, .1), 26, -56], ['Roller', (j, t) => { const g = mix(-3, -104, t), a = on(g, .345), b = on(g - 90, .1); return V(.29 + a[0] + b[0], .665 + a[1] + b[1], .18) }, 46, 34]]
  },
  bridge: {
    hit: { glute: 1, ham: .3 }, cam: { az: 14, el: 12, d: 2.7, at: [-.12, .3, 0] },
    pose: t => ({ hip: [mix(0, -.015, t), mix(.12, .325, t)], a: mix(180, 208, t), ch: mix(0, -8, t), hd: 178, legs: { ankle: [.3, .095, .13], pole: [0, 1, .15], toe: 0, out: .1 }, arms: { grip: [-.02, .035, .27], palm: [0, -1, 0], fingers: [1, 0, .1], elbow: [0, 0, 1], open: 1, clav: 0 } }),
    build: k => k.box([-.15, .012, 0], [1.75, .024, .66], MAT.mat, 0, .01), tags: [['Shoulders stay down', () => V(-.46, .1, .16), -20, 52], ['Push through heels', () => V(.27, .05, .16), 48, 46]]
  },
  pull: {
    hit: { lat: 1, midback: .5 }, cam: { az: -40, el: 5, d: 4.5, at: [.1, 1.16, 0] },
    pose: t => { const h = mix(1.13, 1.5, t); return { hip: [mix(-.02, -.05, t), h], a: mix(90, 96, t), hd: mix(98, 102, t), legs: { ankle: [-.37, h - .37, .1], pole: [1, -.15, 0], toe: 192 }, arms: { grip: [.09, 2.02, .29], palm: [1, .1, 0], fingers: [0, 1, -.05], elbow: [-.05, -1, mix(.5, .75, t)], clav: .2 } } },
    build: k => {
      both(s => { k.beam([.5, .04, s * .36], [.5, 2.1, s * .36], .08, .06); k.beam([-.55, .04, s * .36], [.8, .04, s * .36], .06, .08); k.beam([.5, 2.02, s * .36], [.13, 2.02, s * .36], .06, .05); k.tube([.09, 2.02, s * .2], [.09, 2.02, s * .4], .018, MAT.touch) });
      k.beam([.5, 2.1, -.4], [.5, 2.1, .4]); k.tube([.09, 2.02, -.4], [.09, 2.02, .4], .015, MAT.dark); k.beam([.5, .55, -.36], [.5, .55, .36]);
      const y = t => mix(1.13, 1.5, t) - .45; k.move(k.box([-.14, 0, 0], [.52, .08, .42], MAT.touch), (o, t) => { o.position.y = y(t) }); both(s => { k.link(.022, MAT.frame, t => [V(.5, .55, s * .2), V(-.05, y(t) - .06, s * .14)]) });
      k.box([-.42, .22, 0], [.24, .03, .5], MAT.dark, 0, .012); both(s => k.beam([-.42, .06, s * .3], [-.42, .22, s * .24], .05, .04));
      k.stack(.86, 0, t => (1 - t) * .3, 2.0)
    },
    tags: [['Handles', () => V(.09, 2.04, .38), 54, -8], ['Knee pad', (j, t) => V(-.36, mix(1.13, 1.5, t) - .45, .16), -40, 48]]
  },
  lat: {
    hit: { lat: 1, midback: .45 }, cam: { az: -36, el: 7, d: 4.2, at: [.2, 1.06, 0] },
    pose: t => ({ hip: [-.03, .55], a: mix(91, 106, t), hd: mix(100, 100, t), legs: { ankle: [.34, .1, .15], pole: [1, 1, .1], toe: 0, out: .15 }, arms: { grip: [mix(.12, .13, t), mix(1.44, 1.03, t), .37], palm: [1, mix(.1, -.1, t), 0], fingers: [mix(0, .1, t), 1, mix(.12, .05, t)], elbow: [mix(-.1, -.35, t), -1, mix(.6, .35, t)], clav: mix(.2, .08, t) } }),
    build: k => {
      k.box([-.03, .42, 0], [.42, .085, .36]); k.beam([0, .04, 0], [0, .4, 0], .09, .09); k.beam([-.3, .04, 0], [.95, .04, 0], .08, .09); k.beam([-.28, .04, -.3], [-.28, .04, .3]); k.beam([.0, .28, 0], [.52, .28, 0]); k.beam([.5, .28, 0], [.5, .72, 0], .06, .05); k.beam([.5, .71, 0], [.24, .71, 0], .05, .045);
      both(s => k.roller([.2, .73, s * .14], .22, .06)); k.tube([.2, .73, -.24], [.2, .73, .24], .014, MAT.dark);
      k.stack(.95, 0, t => t * .36, 2.12); k.beam([.95, 2.12, 0], [.1, 2.12, 0], .07, .06); k.pulley([.13, 2.07, 0], .05);
      const b = t => V(mix(.12, .13, t), mix(1.44, 1.03, t)); k.move(k.tube([0, 0, -.5], [0, 0, .5], .015, MAT.touch), (o, t) => { o.position.copy(b(t)); o.scale.y = 1.02 }); both(s => k.link(.0149, MAT.touch, t => [b(t).setZ(s * .5), b(t).add(V(.03, -.09, s * .61))]));
      k.link(.006, MAT.cable, t => [b(t), V(.13, 2.05, 0)])
    },
    tags: [['Bar', (j, t) => V(.13, mix(1.42, 1.01, t), .54), 34, -34], ['Thigh pads', () => V(.22, .75, .2), 70, 44]]
  },
  row: {
    hit: { midback: 1, lat: .6 }, cam: { az: -32, el: 10, d: 3.5, at: [.18, .72, 0] },
    pose: t => ({ hip: [-.24, .5], a: mix(80, 96, t), hd: mix(88, 94, t), legs: { ankle: [.4, .41, .11], pole: [.1, 1, .15], toe: 68 }, arms: { grip: [mix(.3, -.07, t), mix(.76, .66, t), .045], ...side, elbow: [mix(-.2, -1, t), mix(-1, -.35, t), .28], clav: mix(.2, -.02, t) } }),
    build: k => {
      k.bench(-.6, .3, .4); k.beam([.1, .03, 0], [1.05, .03, 0], .06, .08); both(s => k.box([.505, .38, s * .15], [.035, .32, .2], MAT.touch, 20)); k.beam([.56, .04, 0], [.56, .3, 0]); k.beam([.56, .28, -.2], [.56, .28, .2], .05, .05);
      k.stack(1.12, 0, t => t * .32, 1.6); k.beam([.92, .04, 0], [.92, .56, 0], .06, .05); k.pulley([.9, .56, 0]); const h = t => V(mix(.34, -.03, t), mix(.76, .66, t));
      k.link(.006, MAT.cable, t => [h(t).add(V(.12, -.01)), V(.9, .6)]); both(s => { k.link(.008, MAT.chrome, t => [h(t).add(V(.12, -.01)), h(t).add(V(-.03, 0, s * .055))]); k.link(.016, MAT.touch, t => [h(t).add(V(-.035, -.07, s * .055)), h(t).add(V(-.035, .07, s * .055))]) })
    },
    tags: [['Handle', (j, t) => V(mix(.34, -.0, t), mix(.8, .72, t), .06), 44, -58], ['Foot plates', () => V(.52, .32, .24), 30, 60]]
  },
  push: {
    hit: { lat: 1 }, cam: { az: -34, el: 7, d: 4.4, at: [.3, 1.04, 0] },
    pose: t => { const a = mix(16, -71, t), s = [.115, 1.21], g = on(a, .475), w = a * R; return { hip: [-.02, .815], a: 72, hd: 84, legs: { ankle: [-.05, .1, .12], pole: [1, 0, .1], toe: 0, out: .15 }, arms: { grip: [s[0] + g[0], s[1] + g[1], .19], palm: [Math.sin(w), -Math.cos(w), 0], fingers: [Math.cos(w), Math.sin(w), -.06], elbow: [-.2, -.35, 1], clav: .1 } } },
    build: k => {
      k.stack(1.05, 0, t => t * .4, 2.15); k.beam([1.05, 2.12, 0], [.78, 2.12, 0], .07, .06); k.pulley([.8, 2.05, 0], .05); k.beam([.6, .04, -.3], [1.05, .04, -.28], .06, .06); k.beam([.6, .04, .3], [1.05, .04, .28], .06, .06);
      const b = t => { const g = on(mix(16, -71, t), .475), w = mix(16, -71, t) * R; return V(.115 + g[0], 1.21 + g[1]) }; k.move(k.tube([0, 0, -.3], [0, 0, .3], .015, MAT.touch), (o, t) => { o.position.copy(b(t)); o.scale.y = .62 }); k.link(.006, MAT.cable, t => [b(t), V(.8, 2.04)])
    },
    tags: [['Bar', (j, t) => { const g = on(mix(16, -71, t), .475); return V(.115 + g[0], 1.21 + g[1], .3) }, 40, 30], ['Weight pin', (j, t) => V(.98, .47 + t * .4, 0), 50, -40]]
  },
  high: {
    hit: { lat: 1, midback: .6 }, cam: { az: -30, el: 8, d: 3.9, at: [.25, .95, 0] },
    pose: t => ({ hip: [-.1, .57], a: 87, hd: 88, legs: { ankle: [.24, .1, .17], pole: [1, 1, .1], toe: 0, out: .15 }, arms: [{ grip: [mix(.37, .06, t), mix(1.31, 1.02, t), mix(.17, .24, t)], palm: [.2, -.35, -1], fingers: [mix(.75, 1, t), mix(.65, .35, t), 0], elbow: [mix(-.1, -.8, t), -1, .35], clav: mix(.3, 0, t) }, { grip: [.24, .84, -.2], palm: [0, 0, 1], fingers: [1, .2, 0], elbow: [-.3, -1, -.4] }] }),
    build: k => {
      k.box([-.1, .44, 0], [.38, .085, .36]); k.beam([-.08, .04, 0], [-.08, .4, 0], .09, .09); k.beam([-.4, .04, 0], [.95, .04, 0], .08, .09); k.beam([-.38, .04, -.32], [-.38, .04, .32]); k.beam([.93, .04, -.36], [.93, .04, .36]);
      k.box([.135, .9, 0], [.085, .3, .28], MAT.touch); k.beam([.17, .88, 0], [.62, .8, 0], .06, .05); k.into = k.tower; k.tower.userData.at = V(.8, 0, 0); k.beam([.62, .04, 0], [.8, 1.62, 0], .09, .08); k.into = null; k.tube([.22, .8, -.13], [.22, .8, -.3], .012, MAT.dark); k.tube([.24, .76, -.2], [.24, .92, -.2], .016, MAT.dark);
      both(s => {
        const T = t => s > 0 ? t : 0, h = t => V(mix(.37, .06, T(t)), mix(1.31, 1.02, T(t)), s * mix(.17, .24, T(t))), pv = V(.79, 1.58, s * .16), out = t => { const a = Math.atan2(h(t).y - pv.y, h(t).x - pv.x); return V(pv.x - Math.cos(a) * .3, pv.y - Math.sin(a) * .3, s * .3) };
        k.beam([.79, 1.58, 0], [.79, 1.58, s * .2], .06, .06); k.link(.02, MAT.frame, t => [pv.clone().setZ(s * .2), h(t).add(V(.05, .05, 0))]); k.link(.018, MAT.touch, t => [h(t).add(V(-.03, -.055)), h(t).add(V(.045, .06))]);
        k.link(.02, MAT.frame, t => [pv.clone().setZ(s * .2), out(t)]); k.move(k.plate([0, 0, 0], .17), (o, t) => o.position.copy(out(t)))
      })
    },
    tags: [['Handle', (j, t) => V(mix(.37, .06, t), mix(1.35, 1.07, t), .24), t => mix(-20, 40, t), -52], ['Chest pad', () => V(.18, .8, .14), 62, 50]]
  },
  dl: {
    hit: { ham: 1, glute: .7 }, cam: { az: -32, el: 6, d: 3.5, at: [.02, .8, 0] },
    pose: t => { const a = mix(90, 22, t), hip = [mix(0, -.19, t), mix(.835, .775, t)], s = on(a, .425); return { hip, a, hd: mix(90, 34, t), legs: { ankle: [0, .1, .1], pole: [1, 0, .08], toe: 0, out: .08 }, arms: { grip: [mix(.12, hip[0] + s[0] - .02, t), hip[1] + s[1] - mix(.49, .475, t), mix(.19, .17, t)], palm: [-1, 0, -.15], fingers: [0, -1, 0], elbow: [-.8, 0, .6], clav: .05 } } },
    build: k => both(s => k.move(k.dumbbell(), (o, t) => { const p = GYM.dl.pose(t).arms.grip; o.position.set(p[0], p[1], s * p[2]); o.rotation.x = Math.PI / 2 })),
    tags: [['Flat back', (j, t) => j['.R'].shoulder.clone().lerp(j['.R'].hip, .45).add(V(mix(-.1, -.02, t), mix(0, .1, t))), -52, -40], ['Dumbbells', (j, t) => V(...GYM.dl.pose(t).arms.grip).add(V(.05, 0, .1)), 56, 26]]
  },
  sumo: {
    hit: { glute: .9, adductor: 1 }, cam: { az: 62, el: 6, d: 3.5, at: [0, .78, 0] },
    pose: t => { const y = mix(.775, .5, t); return { hip: [mix(-.01, -.1, t), y], a: mix(90, 80, t), hd: mix(90, 88, t), legs: { ankle: [0, .1, .36], pole: [.75, .1, 1], toe: 0, out: .9 }, arms: { grip: [mix(.1, .09, t), y - mix(.065, .0, t), .045], palm: [0, 0, -1], fingers: [.15, -1, 0], elbow: [-.6, 0, 1], clav: .04 } } },
    build: k => k.move(k.dumbbell(), (o, t) => { const p = GYM.sumo.pose(t).arms.grip; o.position.set(p[0] + .02, p[1] - .1, 0); o.scale.setScalar(1.15) }),
    tags: [['Knees over toes', j => j['.R'].knee.clone(), -56, -46], ['Dumbbell', (j, t) => { const p = GYM.sumo.pose(t).arms.grip; return V(p[0] + .06, p[1] - .2, 0) }, 60, 40]]
  },
  lcurl: {
    hit: { ham: 1 }, cam: { az: -12, el: 15, d: 3.2, at: [0, .66, 0] },
    pose: t => { const g = mix(0, 108, t), k = [.345, .715], a = on(g, .394); return { hip: [-.005, .735], a: 179, face: -1, hd: 158, legs: { ankle: [k[0] + a[0], k[1] + a[1], .1], pole: [.2, -1, 0] }, arms: { grip: [-.5, .47, .2], palm: [0, 0, -1], fingers: [0, -1, 0], elbow: [.3, -.4, 1], clav: .1 } } },
    build: k => {
      k.box([-.17, .59, 0], [.94, .09, .42], MAT.pad); k.beam([-.45, .04, 0], [-.45, .55, 0], .08, .08); k.beam([.12, .04, 0], [.12, .55, 0], .08, .08); k.beam([-.55, .04, 0], [.75, .04, 0], .07, .08); k.beam([-.5, .04, -.32], [-.5, .04, .32]); k.beam([.3, .04, -.34], [.3, .04, .34]); both(s => { k.beam([-.5, .53, 0], [-.5, .53, s * .2], .04, .04); k.tube([-.5, .53, s * .2], [-.5, .39, s * .2], .016, MAT.dark) });
      const P = (t, z) => { const g = mix(0, 108, t), a = on(g, .33), b = on(g + 90, .095); return V(.345 + a[0] + b[0], .715 + a[1] + b[1], z) };
      k.move(k.roller([0, 0, 0], .4), (o, t) => o.position.copy(P(t, 0))); k.link(.02, MAT.frame, t => [V(.345, .7, -.28), P(t, -.28)]); k.link(.016, MAT.frame, t => [P(t, -.28), P(t, .1)]); k.pulley([.345, .7, -.28], .09); k.beam([.345, .04, -.33], [.345, .74, -.33]);
      k.stack(1.05, -.3, t => t * .26, 1.4); k.beam([.345, .04, -.33], [1.05, .04, -.33], .06, .06)
    },
    tags: [['Roller', (j, t) => { const g = mix(0, 108, t), a = on(g, .33), b = on(g + 90, .095); return V(.345 + a[0] + b[0], .715 + a[1] + b[1], .18) }, 34, -48], ['Knees just off the pad', () => V(.34, .67, .12), 24, 62]]
  },
  kick: {
    hit: { glute: 1, ham: .4 }, cam: { az: -34, el: 6, d: 4.3, at: [.18, 1.0, 0] },
    pose: t => { const g = mix(-90, -121, t), h = [.0, .835], a = on(g, .742); return { hip: h, a: mix(82, 73, t), pel: mix(0, 4, t), hd: 86, legs: [{ ankle: [h[0] + a[0], h[1] + a[1] + mix(.005, 0, t), .1], pole: [1, 0, .05] }, { ankle: [.04, .1, -.1], pole: [1, 0, 0], toe: 0 }], arms: { grip: [.52, 1.1, .17], palm: [.2, -1, 0], fingers: [1, .1, 0], elbow: [-.3, -1, .5] } } },
    build: k => {
      k.stack(.98, 0, t => t * .25, 2.1); k.beam([.72, .04, -.3], [.72, 2.0, -.3], .07, .06); k.beam([.72, .04, .3], [.72, 2.0, .3], .07, .06); k.beam([.72, 2.0, -.3], [.72, 2.0, .3], .07, .06); k.beam([.72, .04, -.34], [.72, .04, .34], .1, .06); k.beam([.72, 2.0, 0], [.98, 2.06, 0], .06, .05);
      k.tube([.52, 1.08, -.3], [.52, 1.08, .3], .018, MAT.touch); both(s => k.beam([.52, 1.08, s * .3], [.72, 1.08, s * .3], .04, .04)); k.pulley([.68, .13, .1], .045);
      const A = j => j['.R'].ankle.clone().lerp(j['.R'].knee, .12); k.move(k.add(new THREE.CylinderGeometry(.052, .047, .06, 28, 1), MAT.touch), (o, t, j) => { o.position.copy(A(j)); o.quaternion.setFromUnitVectors(V(0, 1), j['.R'].knee.clone().sub(j['.R'].ankle).normalize()) }); k.link(.006, MAT.cable, (t, j) => [A(j).add(V(.045, 0)), V(.68, .16, .1)])
    },
    tags: [['Ankle strap', j => j['.R'].ankle.clone().lerp(j['.R'].knee, .12), -46, 34], ['Hold here', () => V(.52, 1.1, .28), 36, -48]]
  },
  splank: {
    hit: { oblique: 1, abs: .35 }, cam: { az: 6, el: 10, d: 2.9, at: [.06, .34, 0] },
    pose: t => {
      const a = mix(146, 163.5, t), sh = [-.5, mix(.405, .42, t)], u = on(a, .425), hip = [sh[0] - u[0], sh[1] - u[1]], l = Math.min(.742, .742), f = [hip[0] + Math.sqrt(l * l - (hip[1] - .115) ** 2), .115];
      return { hip, a, front: [0, 0, 1], hd: mix(160, 164, t), legs: [{ ankle: [f[0], .06, .0], pole: [0, 0, 1] }, { ankle: [f[0], .15, .0], pole: [0, 0, 1] }], arms: [{ grip: [sh[0] - .03, .035, .27], palm: [0, -1, 0], fingers: [0, 0, 1], elbow: [0, -1, -.35], open: 1, clav: .1 }, { grip: [hip[0] - .09, hip[1] + mix(.15, .15, t), .05], palm: [0, -1, -.1], fingers: [.9, -.1, .5], elbow: [-.2, 1, .2], open: 1, clav: .05 }] }
    },
    build: k => k.box([.06, .012, .08], [1.85, .024, .66], MAT.mat, 0, .01), tags: [['One straight line', j => V(j.hip.x + .3, j.hip.y + .02, .08), 40, -62], ['Elbow under shoulder', () => V(-.49, .05, .08), -6, 48]]
  },
  crunch: {
    hit: { abs: 1 }, cam: { az: 10, el: 22, d: 3.0, at: [0, .32, 0] },
    pose: t => ({ hip: [.0, .125], a: 180, ch: mix(0, -40, t), hd: mix(176, 132, t), legs: { ankle: [.4, .5, .1], pole: [-.3, 1, 0], toe: 78 }, arms: { head: [.105, 1.49, .0], elbow: [mix(-.2, .1, t), .35, 1], open: 1, clav: .1 } }),
    build: k => { k.box([-.25, .012, 0], [1.45, .024, .66], MAT.mat, 0, .01); k.box([.55, .4, 0], [.62, .09, .34]); both(s => { k.beam([.36, .04, s * .12], [.36, .36, s * .12], .05, .05); k.beam([.76, .04, s * .12], [.76, .36, s * .12], .05, .05) }); k.beam([.36, .035, -.2], [.36, .035, .2], .05, .05); k.beam([.76, .035, -.2], [.76, .035, .2], .05, .05) },
    tags: [['Shoulders lift, not the neck', (j, t) => V(mix(-.42, -.36, t), mix(.17, .3, t), .15), -30, 84], ['Bench', () => V(.6, .4, .17), 28, 44]]
  },
  hipr: {
    hit: { abs: 1 }, cam: { az: 10, el: 22, d: 2.95, at: [-.08, .34, 0] },
    pose: t => { const h = [mix(.02, -.02, t), mix(.12, .22, t)], a = on(mix(52, 108, t), .353), b = on(mix(-60, 14, t), .394); return { hip: h, a: 180, pel: mix(0, 34, t), hd: 178, legs: { ankle: [h[0] + a[0] + b[0], h[1] + a[1] + b[1], .09], pole: [-.35, 1, 0], toe: mix(0, 62, t) }, arms: { grip: [-.02, .035, .27], palm: [0, -1, 0], fingers: [1, 0, .1], elbow: [0, 0, 1], open: 1, clav: 0 } } },
    build: k => k.box([-.15, .012, 0], [1.75, .024, .66], MAT.mat, 0, .01), tags: [['Hips curl off the floor', (j) => V(j.hip.x + .06, j.hip.y - .08, .12), 66, 50], ['Hands press down', () => V(-.05, .05, .3), -50, 48]]
  },
  legpress: {
    hit: { quad: 1, glute: .7 }, cam: { az: 22, el: 9, d: 3.7, at: [.02, .66, 0] },
    pose: t => { const d = mix(.47, .715, t), c = Math.SQRT1_2; return { hip: LP.hip, a: 146, hd: 134, legs: { ankle: [LP.hip[0] + c * d - .05, LP.hip[1] + c * d + .05, .12], pole: [-1, 1, .12], toe: 135, out: .1 }, arms: { grip: [LP.hip[0] + .13, LP.hip[1] + .02, .315], palm: [0, -1, 0], fingers: [1, .15, 0], elbow: [-.5, -.2, 1] } } },
    build: k => {
      const c = Math.SQRT1_2, P = (u, n, z = 0) => [LP.hip[0] + c * u - c * n, LP.hip[1] + c * u + c * n, z]; // u = along the rails, n = across them
      k.box([-.71, .49, 0], [.74, .1, .44], MAT.pad, -34); k.box([-.31, .215, 0], [.36, .1, .44], MAT.pad, 14); k.beam([-.62, .04, 0], [-.62, .36, 0], .08, .1); k.beam([-.98, .04, 0], [-.93, .55, 0], .08, .08); k.beam([-1.05, .04, 0], [1.0, .04, 0], .08, .1); k.beam([-.95, .04, -.36], [-.95, .04, .36]); k.beam([.95, .04, -.42], [.95, .04, .42]);
      both(s => { k.beam(P(.16, -.3, s * .3), P(1.5, -.3, s * .3), .06, .06); k.beam([.95, .04, s * .3], P(1.36, -.3, s * .3), .07, .06); k.beam(P(.16, -.3, s * .3), [-.2, .04, s * .3], .06, .06); k.beam([-.31, .16, 0], [-.31, .16, s * .3], .05, .05); k.tube([-.31, .16, s * .3], [-.27, .36, s * .315], .014, MAT.dark); k.tube([-.32, .36, s * .315], [-.12, .4, s * .315], .018, MAT.touch) });
      k.beam(P(1.5, -.3, -.32), P(1.5, -.3, .32), .06, .06);
      const at = (o, u, n, z, rz) => k.move(o, (q, t) => { const p = P(mix(.47, .715, t) + u, n, z); q.position.set(...p); if (rz !== undefined) q.rotation.z = rz * R });
      at(k.box([0, 0, 0], [.04, .56, .56], MAT.touch, 0, .016), .125, .05, 0, 45); at(k.box([0, 0, 0], [.34, .06, .5], MAT.frame, 0, .012), .3, -.24, 0, 45);
      both(s => { at(k.box([0, 0, 0], [.05, .5, .05], MAT.frame, 0, .012), .17, .0, s * .2, 45); at(k.roller([0, 0, 0], .06, .035, MAT.dark), .2, -.255, s * .3); at(k.roller([0, 0, 0], .06, .035, MAT.dark), .42, -.255, s * .3); at(k.roller([0, 0, 0], .34, .022, MAT.chrome), .47, -.12, s * .38); at(k.plate([0, 0, 0], .2), .47, -.12, s * .42); k.link(.02, MAT.frame, t => [V(...P(mix(.47, .715, t) + .3, -.22, s * .22)), V(...P(mix(.47, .715, t) + .47, -.12, s * .26))]) })
    },
    tags: [['Foot plate', (j, t) => V(LP.hip[0] + Math.SQRT1_2 * (mix(.47, .715, t) + .12) - .2, LP.hip[1] + Math.SQRT1_2 * (mix(.47, .715, t) + .12) + .2, .2), -58, -34], ['Safety handles', () => V(-.14, .4, .32), 26, 84]]
  },
  chest: {
    hit: { chest: 1, delt: .55, tricep: .45 }, cam: { az: 46, el: 9, d: 3.75, at: [-.1, .76, 0] },
    pose: t => ({ hip: [-.12, .57], a: 96, hd: 92, legs: { ankle: [.3, .1, .18], pole: [1, 1, .1], toe: 0, out: .2 }, arms: { grip: [mix(.06, .3, t), mix(.95, .97, t), mix(.31, .25, t)], palm: [.85, -.55, 0], fingers: [.55, .85, mix(-.05, -.12, t)], elbow: [-.5, mix(-.55, -.4, t), 1], clav: mix(-.08, .08, t) } }),
    build: k => {
      k.box([-.08, .44, 0], [.42, .09, .42]); k.box([-.31, .92, 0], [.09, .78, .36], MAT.touch, 6); k.beam([-.1, .04, 0], [-.1, .4, 0], .1, .1); k.beam([-.5, .04, 0], [.5, .04, 0], .08, .1); k.beam([.48, .04, -.34], [.48, .04, .34]); k.beam([-.46, .04, -.36], [-.46, .04, .36]); k.beam([-.44, .04, 0], [-.44, 1.3, 0], .09, .09); k.beam([-.44, .9, 0], [-.34, .9, 0], .06, .06); k.beam([-.02, .24, -.42], [-.02, .24, .42], .07, .07);
      both(s => {
        const h = t => V(mix(.06, .3, t), mix(.95, .97, t), s * mix(.31, .25, t)), el = t => h(t).setZ(s * .43), low = V(-.02, .24, s * .43);
        k.link(.024, MAT.frame, t => [low, el(t)]); k.link(.018, MAT.touch, t => [h(t).add(V(0, 0, -s * .07)), el(t)]); k.pulley([-.02, .24, s * .45], .06)
      });
      k.stack(-.95, 0, t => t * .24, 1.78)
    },
    tags: [['Handles', (j, t) => V(mix(.06, .3, t), .98, mix(.4, .35, t)), 30, 62], ['Back pad', () => V(-.32, 1.22, .15), -58, -34]]
  },
  pallof: {
    hit: { oblique: 1, abs: .7 }, cam: { az: 42, el: 9, d: 4.8, at: [.08, .94, -.46] },
    pose: t => ({ hip: [0, .81], a: 88, hd: 90, legs: { ankle: [-.01, .1, .18], pole: [1, 0, .15], toe: 0, out: .2 }, arms: { grip: [mix(.2, .47, t), mix(1.09, 1.12, t), .026], ...side, elbow: [mix(-.4, -.1, t), -1, mix(.7, .35, t)], clav: mix(.08, .16, t) } }),
    build: k => {
      const z = -1.3; k.stack(0, 0, t => t * .16 + .1, 2.05); k.tower.position.set(.12, 0, z - .1); k.tower.rotation.y = Math.PI / 2; k.tower.userData.at = V(.12, 0, z);
      k.beam([.12, .04, z + .06], [.12, 2.05, z + .06], .06, .06); k.box([.12, 1.12, z + .1], [.12, .16, .1], MAT.dark, 0, .02); const p = k.add(new THREE.CylinderGeometry(.05, .05, .03, 32), MAT.dark, [.12, 1.12, z + .19]); p.rotation.z = Math.PI / 2;
      const h = t => V(mix(.2, .47, t), mix(1.09, 1.12, t), 0); k.link(.017, MAT.touch, t => [h(t).add(V(0, -.075)), h(t).add(V(0, .075))]); both(s => k.link(.007, MAT.chrome, t => [h(t).add(V(0, s * .07)), h(t).add(V(-.02, 0, -.17))])); k.link(.006, MAT.cable, t => [h(t).add(V(-.02, 0, -.17)), V(.12, 1.12, z + .22)])
    },
    tags: [['Handle', (j, t) => V(mix(.2, .47, t), mix(1.16, 1.19, t), 0), 44, -50], ['Hips face forward', j => V(j.hip.x + .1, j.hip.y + .02, .06), 78, 46]]
  },
};

export function buildMachine(id) { const k = new Kit(); GYM[id].build(k); return { group: k.group, tower: k.tower, update: (t, j) => k.live.forEach(f => f(t, j)) } }
