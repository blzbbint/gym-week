// Machine parts and small helpers. Units are metres. The athlete faces +x, and +z is the right side.
import * as THREE from 'three';
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), R = Math.PI / 180;
export const mix = (a, b, t) => a + (b - a) * t, on = (deg, len) => [Math.cos(deg * R) * len, Math.sin(deg * R) * len];
export const both = f => [1, -1].forEach(f), side = { palm: [0, 0, -1], fingers: [1, 0, 0] };
export const pt = (hip, a, u, f, z = 0) => { const c = Math.cos(a * R), s = Math.sin(a * R); return [hip[0] + c * u + s * f, hip[1] + s * u - c * f, z] }; // a point on the body: u up the spine, f out to the front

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

export class Kit { // builds machine parts into one group
  constructor() { this.group = new THREE.Group(); this.live = []; this.towers = []; this.newTower() }
  newTower() { this.tower = new THREE.Group(); this.towers.push(this.tower); this.group.add(this.tower); return this.tower }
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
    const w = .3, up = []; if (this.tower.children.length) this.newTower(); this.into = this.tower; this.tower.userData.at = V(x, 0, z);
    for (const s of [-1, 1]) { this.beam([x, .03, z + s * .24], [x, h, z + s * .24], .06, .05); this.tube([x, .08, z + s * .085], [x, h - .05, z + s * .085], .009, MAT.chrome) }
    this.beam([x, h, z - .26], [x, h, z + .26], .06, .05); this.beam([x, .04, z - .28], [x, .04, z + .28], .22, .05);
    for (let i = 0; i < 13; i++) { const o = this.add(rounded(.11, .038, w, .006, 2), MAT.iron, [x, .1 + i * .041, z]); if (i > 8) up.push(o) }
    up.push(this.add(rounded(.09, .06, .12, .012, 2), MAT.dark, [x, .1 + 13 * .041 + .01, z]));
    const pin = this.add(new THREE.CapsuleGeometry(.012, .06, 6, 16), MAT.touch, [x - .075, .1 + 9 * .041, z]); pin.rotation.z = Math.PI / 2; up.push(pin);
    const rod = this.tube([x, .64, z], [x, h - .06, z], .006, MAT.cable); up.forEach(o => { const y = o.position.y; this.move(o, (q, t) => { q.position.y = y + lift(t) }) }); this.into = null; return rod
  }
  bench(x0, x1, top, w = .3) { this.box([(x0 + x1) / 2, top - .04, 0], [Math.abs(x1 - x0), .08, w]); for (const x of [x0 + .14, x1 - .14]) { this.beam([x, .05, 0], [x, top - .08, 0]); this.beam([x, .03, -.24], [x, .03, .24], .07, .045) } this.beam([x0 + .14, .03, 0], [x1 - .14, .03, 0], .05, .045) }
  chair(hip, a, o = {}) { // seat and, unless back is false, a back pad that follows the torso angle
    const [x, y] = hip; this.box([x + .04, y - .13, 0], [.42, .09, .42]); this.beam([x + .02, .04, 0], [x + .02, y - .17, 0], .1, .1); this.beam([x - .36, .04, 0], [x + .56, .04, 0], .08, .1); this.beam([x + .54, .04, -.32], [x + .54, .04, .32]); this.beam([x - .34, .04, -.34], [x - .34, .04, .34]);
    if (o.back === false) return; const h = o.h || .76, c = pt(hip, a, o.u || .33, -.15), b = pt(hip, a, o.u ? o.u - h * .3 : .08, -.2), e = pt(hip, a, (o.u || .33) + h * .3, -.2);
    this.box(c, [.09, h, .36], o.blue ? MAT.touch : MAT.pad, a - 90); this.beam(b, e, .06, .06); this.beam([x - .3, .04, 0], pt(hip, a, .3, -.21), .07, .07); this.beam([x, y - .2, 0], b, .06, .06);
  }
  chestPad(hip, a, u = .3, h = .3) { this.box(pt(hip, a, u, .175), [.085, h, .28], MAT.touch, a - 90) }
  handle(f, half = .07, d = [0, 1, 0]) { const v = V(...d).multiplyScalar(half); return this.link(.017, MAT.touch, (t, j) => { const h = f(t, j); return [h.clone().sub(v), h.clone().add(v)] }) }
  bell(f, axis) { return this.move(this.dumbbell(), (o, t, j) => { o.position.copy(f(t, j)); o.quaternion.setFromUnitVectors(V(0, 1), typeof axis === 'function' ? axis(t, j).normalize() : V(...axis)) }) }
  dumbbell() { const g = new THREE.Group(), a = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o) }; a(new THREE.CylinderGeometry(.015, .015, .2, 16), MAT.chrome, 0); for (const s of [-1, 1]) { a(new THREE.CylinderGeometry(.056, .056, .07, 6), MAT.touch, s * .1); a(new THREE.CylinderGeometry(.045, .045, .012, 6), MAT.dark, s * .14) } this.group.add(g); return g }
}
