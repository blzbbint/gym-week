// Machine parts and small helpers. Units are metres. The athlete faces +x, and +z is the right side.
import * as THREE from 'three';
import { surface } from './surface.js';
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), R = Math.PI / 180;
export const mix = (a, b, t) => a + (b - a) * t, on = (deg, len) => [Math.cos(deg * R) * len, Math.sin(deg * R) * len];
export const both = f => [1, -1].forEach(f), side = { palm: [0, 0, -1], fingers: [1, 0, 0] };
export const pt = (hip, a, u, f, z = 0) => { const c = Math.cos(a * R), s = Math.sin(a * R); return [hip[0] + c * u + s * f, hip[1] + s * u - c * f, z] }; // a point on the body: u up the spine, f out to the front

export const MAT = {
  frame: surface('powder', 0x8b9098, .62),
  dark: surface('plastic', 0x17181b),
  pad: surface('vinyl', 0x121316),
  touch: surface('vinyl', 0x0b57c9),
  grip: surface('grip', 0x0a4fc0),
  chrome: surface('chrome', 0xdfe2e6, 1),
  iron: surface('iron', 0x1b1c1f, .15),
  cable: surface('cable', 0x141518),
  mat: surface('foam', 0x0e56b8),
  tread: surface('steel', 0x55585e, .6),
  step: surface('steel', 0x0b4fb8, .25), // what the feet push on
};
const paint = (w, h, f, o = {}) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -1, ...o }) };
const FONT = 'Inter, "Helvetica Neue", Arial, sans-serif';
MAT.numbers = paint(96, 13 * 48, c => { c.fillStyle = '#e9ebee'; c.font = `700 34px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 13; i++) c.fillText((13 - i) * 5, 48, (12 - i) * 48 + 25) });
MAT.weight = paint(512, 512, c => { c.translate(256, 256); c.fillStyle = '#cfd2d7'; c.font = `800 62px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const t of ['20 KG', '20 KG']) { c.fillText(t, 0, -150); c.rotate(Math.PI) } });
MAT.screen = (() => { const m = paint(512, 290, c => {
  c.fillStyle = '#071322'; c.fillRect(0, 0, 512, 290); c.textBaseline = 'alphabetic'; const put = (x, y, big, small) => { c.fillStyle = '#eaf4ff'; c.font = `700 54px ${FONT}`; c.fillText(big, x, y); c.fillStyle = '#6fb1ff'; c.font = `600 22px ${FONT}`; c.fillText(small, x, y + 32) };
  put(34, 84, '12:40', 'MIN'); put(236, 84, '5.0', 'KM/H'); put(372, 84, '132', 'BPM'); for (let i = 0; i < 22; i++) { const h = 24 + 50 * Math.abs(Math.sin(i * .55)) + i * 1.6; c.fillStyle = i < 14 ? '#1f86ff' : '#21405f'; c.fillRect(34 + i * 20.5, 262 - h, 14, h) } }, { roughness: .12, transparent: false }); m.emissive.set(0xffffff); m.emissiveMap = m.map; m.emissiveIntensity = 1.5; return m })();
const disc = (geo, y) => geo.rotateX(-Math.PI / 2).translate(0, y, 0);

function rounded(w, h, d, r, s = 4) {
  const n = s * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nor = g.attributes.normal, q = V(0, 0, 0), b = V(w / 2 - r, h / 2 - r, d / 2 - r);
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i); const sg = V(Math.sign(q.x), Math.sign(q.y), Math.sign(q.z));
    q.normalize(); nor.setXYZ(i, q.x, q.y, q.z); p.setXYZ(i, b.x * sg.x + q.x * r, b.y * sg.y + q.y * r, b.z * sg.z + q.z * r);
  }
  if (Math.min(w, h, d) > .045 && Math.max(w, h, d) > .15) { const a = new Float32Array(p.count * 3); for (let i = 0; i < a.length; i++) a[i] = [w / 2, h / 2, d / 2][i % 3]; g.setAttribute('half3', new THREE.BufferAttribute(a, 3)) } // cushions get a seam
  return g;
}

export class Kit { // builds machine parts into one group
  constructor() { this.group = new THREE.Group(); this.live = []; this.towers = []; this.newTower() }
  newTower() { this.tower = new THREE.Group(); this.towers.push(this.tower); this.group.add(this.tower); return this.tower }
  add(g, m, p) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.set(...p); (this.into || this.group).add(o); return o }
  box(p, s, m = MAT.pad, rz = 0, r = Math.min(...s) * .42) { const flat = Math.min(...s) <= .042 && [...s].sort((a, b) => a - b)[1] >= .09; if (flat && m === MAT.touch) m = MAT.step; if (flat && m === MAT.dark && [...s].sort((a, b) => a - b)[1] >= .2) m = MAT.tread; const o = this.add(rounded(...s, r), m, p); o.rotation.z = rz * R; return o }
  span(o, a, b) { const d = b.clone().sub(a), l = d.length(); o.position.copy(a).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(V(0, 1), d.divideScalar(l || 1)); o.scale.y = l; return o }
  tube(a, b, r = .026, m = MAT.frame) { if (m === MAT.touch) m = MAT.grip; return this.span(this.add(new THREE.CylinderGeometry(r, r, 1, 20), m), V(...a), V(...b)) }
  beam(a, b, w = .07, d = .05, m = MAT.frame) { // square steel, kept upright
    const A = V(...a), B = V(...b), l = A.distanceTo(B), o = this.add(rounded(w, l + .02, d, .008, 2), m); o.position.copy(A).lerp(B, .5);
    const y = B.clone().sub(A).normalize(), h = Math.abs(y.z) > .9 ? V(0, 1) : V(0, 0, 1), x = y.clone().cross(h).normalize(); const z = x.clone().cross(y); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    if (m === MAT.frame && w >= .06) {
      if (a[1] < .07 && b[1] < .07) { if (Math.abs(y.z) > .9 || Math.abs(a[2]) > .05) for (const [E, k] of [[A, -1], [B, 1]]) { const c = this.add(rounded(w + .008, .05, d + .008, .01, 2), MAT.dark, E.clone().addScaledVector(y, k * -.008).toArray()); c.quaternion.copy(o.quaternion) } } // rubber feet
      else if (l > .25) for (const [E, k] of [[A, 1], [B, -1]]) for (const s of [1, -1]) { const c = this.add(new THREE.CylinderGeometry(.0085, .0085, .007, 6), MAT.chrome, E.clone().addScaledVector(y, k * .045).addScaledVector(z, s * (d / 2 + .003)).toArray()); c.quaternion.setFromUnitVectors(V(0, 1), z) } // bolts
    }
    return o
  }
  move(o, f) { o.userData.moves = true; this.live.push((t, j) => f(o, t, j)); return o }
  link(r, m, f) { if (m === MAT.touch) m = MAT.grip; return this.move(this.add(new THREE.CylinderGeometry(r, r, 1, 16), m), (o, t, j) => { const [a, b] = f(t, j); this.span(o, a, b) }) } // moving bar or cable between two points
  roller(p, w, r = .055, m = MAT.touch) { const o = this.add(new THREE.CapsuleGeometry(r, w - r, 8, 24), m, p); o.rotation.x = Math.PI / 2; return o }
  pulley(p, r = .055) { const o = this.add(new THREE.CylinderGeometry(r, r, .03, 32), MAT.dark, p); o.rotation.x = Math.PI / 2; const h = this.add(new THREE.CylinderGeometry(r * .35, r * .35, .036, 20), MAT.chrome, p); h.rotation.x = Math.PI / 2; return o }
  plate(p, r = .2, w = .045) { const L = [[.028, -w / 2], [.05, -w / 2], [.06, -w * .3], [r * .78, -w * .3], [r * .84, -w / 2], [r * .97, -w / 2], [r, -w * .32], [r, w * .32], [r * .97, w / 2], [r * .84, w / 2], [r * .78, w * .3], [.06, w * .3], [.05, w / 2], [.028, w / 2]].map(a => new THREE.Vector2(...a)); const o = this.add(new THREE.LatheGeometry(L, 48), MAT.iron, p); o.rotation.x = Math.PI / 2; for (const k of [1, -1]) { const t = new THREE.Mesh(disc(new THREE.CircleGeometry(r * .74, 40), w * .3 + .0008), MAT.weight); if (k < 0) t.rotation.x = Math.PI; o.add(t) } return o }
  stack(x, z, lift, h = 1.75) { // weight stack in its tower; the blue pin sits under the lifted plates
    const w = .3, up = []; if (this.tower.children.length) this.newTower(); this.into = this.tower; this.tower.userData.at = V(x, 0, z);
    for (const s of [-1, 1]) { this.beam([x, .03, z + s * .24], [x, h, z + s * .24], .06, .05); this.tube([x, .08, z + s * .085], [x, h - .05, z + s * .085], .009, MAT.chrome) }
    this.beam([x, h, z - .26], [x, h, z + .26], .06, .05); this.beam([x, .04, z - .28], [x, .04, z + .28], .22, .05);
    for (let i = 0; i < 13; i++) { const o = this.add(rounded(.11, .038, w, .006, 2), MAT.iron, [x, .1 + i * .041, z]); if (i > 8) up.push(o) }
    up.push(this.add(rounded(.09, .06, .12, .012, 2), MAT.dark, [x, .1 + 13 * .041 + .01, z]));
    const tag = (a, b) => { const n = b - a, P = [], U = [], I = [], N = []; for (let i = a; i < b; i++) for (const s of [1, -1]) { const k = P.length / 3, y = .1 + i * .041, c = -.085 * s; for (const [u, q] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(s * .0556, y - .015 + q * .03, c + (u - .5) * -s * .06); U.push(u, (i + q) / 13); N.push(s, 0, 0) } I.push(k, k + 1, k + 2, k, k + 2, k + 3) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const o = this.add(g, MAT.numbers, [x, 0, z]); o.castShadow = false; return o }; tag(0, 9); up.push(tag(9, 13));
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
  dumbbell() { const g = new THREE.Group(), a = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = o.receiveShadow = true; g.add(o); return o }; g.userData.moves = true; a(new THREE.CylinderGeometry(.0165, .0165, .13, 20), MAT.grip, 0);
    const L = [[.02, -.036], [.047, -.036], [.056, -.027], [.056, .027], [.047, .036], [.02, .036]].map(p => new THREE.Vector2(...p)); for (const s of [-1, 1]) { const h = a(new THREE.LatheGeometry(L, 6).toNonIndexed(), MAT.iron, s * .1); h.geometry.computeVertexNormals(); a(new THREE.CylinderGeometry(.034, .034, .004, 6), MAT.touch, s * .137); a(new THREE.CylinderGeometry(.022, .022, .01, 24), MAT.chrome, s * .062) } this.group.add(g); return g }
  settle() { // joins everything that never moves into one mesh per material, so a machine takes a handful of draws instead of hundreds
    this.group.updateMatrixWorld(true);
    for (const home of [this.group, ...this.towers]) {
      const sets = new Map(), inv = home.matrixWorld.clone().invert(), n = new THREE.Matrix3();
      const walk = o => { for (const c of [...o.children]) { if (c.userData.moves || (o === this.group && this.towers.includes(c))) continue; if (c.isMesh && c.material.baked) { if (!sets.has(c.material)) sets.set(c.material, []); sets.get(c.material).push(c) } walk(c) } }; walk(home);
      for (const [m, list] of sets) {
        const geos = list.map(o => o.geometry.index ? o.geometry.toNonIndexed() : o.geometry), count = geos.reduce((a, g) => a + g.attributes.position.count, 0), out = Object.fromEntries(['position', 'normal', 'objP', 'objN', 'half3'].map(k => [k, new Float32Array(count * 3)])), v = V(0, 0), turn = new Float32Array(count * 4), Q = new THREE.Quaternion(), S = V(0, 0); let at = 0;
        list.forEach((o, i) => { const g = geos[i], M = inv.clone().multiply(o.matrixWorld), p = g.attributes.position, q = g.attributes.normal, h = g.attributes.half3, sy = o.scale.y; n.getNormalMatrix(M); M.decompose(v, Q, S);
          for (let k = 0; k < p.count; k++, at += 3) { v.fromBufferAttribute(p, k); out.objP.set([v.x, v.y * sy, v.z], at); v.applyMatrix4(M).toArray(out.position, at); v.fromBufferAttribute(q, k).toArray(out.objN, at); v.applyMatrix3(n).normalize().toArray(out.normal, at); if (h) out.half3.set([h.getX(k), h.getY(k), h.getZ(k)], at); Q.toArray(turn, at / 3 * 4) } });
        const g = new THREE.BufferGeometry(); for (const k in out) g.setAttribute(k, new THREE.BufferAttribute(out[k], 3)); g.setAttribute('objQ', new THREE.BufferAttribute(turn, 4)); const o = new THREE.Mesh(g, m.baked); o.castShadow = o.receiveShadow = true;
        for (const c of list) { for (const kid of [...c.children]) home.attach(kid); c.removeFromParent(); c.geometry.dispose() } home.add(o);
      }
    }
  }
}
