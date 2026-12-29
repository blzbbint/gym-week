// The 3D athlete: loads the body, dresses it in the shader, and solves poses from a few targets.
import * as THREE from 'three';
const v3 = (...a) => new THREE.Vector3(...a), Q = THREE.Quaternion;
const SIDES = [['.R', 1], ['.L', -1]]; // facing +x, her right side is towards +z (the camera)

const basis = (dir, hint) => {
  const x = dir.clone().normalize(), z = x.clone().cross(hint).normalize(), y = z.clone().cross(x);
  return new THREE.Matrix4().makeBasis(x, y, z);
};
const turn = (d0, h0, d1, h1) => new Q().setFromRotationMatrix(basis(d1, h1).multiply(basis(d0, h0).transpose()));

export async function loadAthlete(base = 'assets/', sex = 'female') {
  const meta = await fetch(base + sex + '.json' + new URL(import.meta.url).search).then(r => r.json()), bin = atob(meta.data), buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Athlete(meta, buf.buffer);
}

class Athlete {
  constructor(meta, buf) {
    this.meta = meta;
    const T = { uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array, uint32: Uint32Array }, get = k => { const b = meta.buffers[k]; return new T[b.type](buf, b.offset, b.count * b.size) };
    const q = get('position'), pos = new Float32Array(q.length), g = new THREE.BufferGeometry();
    for (let i = 0; i < q.length; i++) pos[i] = meta.min[i % 3] + q[i] / 65535 * (meta.max[i % 3] - meta.min[i % 3]);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(get('normal'), 3, true));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(get('skinIndex'), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(get('skinWeight'), 4, true));
    g.setAttribute('maskA', new THREE.BufferAttribute(get('maskA'), 4, true));
    g.setAttribute('maskB', new THREE.BufferAttribute(get('maskB'), 4, true));
    g.setAttribute('maskC', new THREE.BufferAttribute(get('maskC'), 4, true));
    g.setAttribute('maskD', new THREE.BufferAttribute(get('maskD'), 4, true));
    g.setAttribute('kind', new THREE.BufferAttribute(Float32Array.from(get('kind')), 1));
    g.setIndex(new THREE.BufferAttribute(get('index'), 1));

    this.u = { hiA: { value: new THREE.Vector4() }, hiB: { value: new THREE.Vector4() }, hiC: { value: new THREE.Vector4() }, hiD: { value: new THREE.Vector4() } };
    const mat = new THREE.MeshStandardMaterial({ roughness: .7 }), L = meta.lines;
    const male = meta.sex === 'male', f = n => n.toFixed(4), eye = meta.points['eye.L'];
    mat.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 maskA, maskB, maskC, maskD; attribute float kind; varying vec4 vMA, vMB, vMC, vMD; varying float vKind; varying vec3 vRest;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvRest = position; vMA = maskA; vMB = maskB; vMC = maskC; vMD = maskD; vKind = kind;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
#define EYEX ${f(eye[0])}
#define EYEY ${f(eye[1])}
#define EYEZ ${f(eye[2])}
#define LIPY ${f(eye[1] - .062)}
uniform vec4 hiA, hiB, hiC, hiD; varying vec4 vMA, vMB, vMC, vMD; varying float vKind; varying vec3 vRest; float hiAmt; float rough;
float soft(float d){ float w = max(fwidth(d), 1e-5); return clamp(.5 - d / w, 0., 1.); }
vec3 dress(){
  vec3 skin = vec3(.80,.52,.38), cloth = vec3(.075,.085,.115), band = vec3(.16,.18,.24), c = skin; rough = .58; hiAmt = 0.;
  float x = abs(vRest.x), y = vRest.y, z = vRest.z;
  if (vKind < .5) {
    float arm = step(.235, x) * step(.8, y);
    float waist = ${f(L.hip + .135)};
    float legs = soft(y - waist) * soft(${f(male ? L.knee + .055 : L.ankle + .075)} - y) * (1. - arm);
    float neck = soft(1. - length(vec2(x / .092, (y - ${f(L.shoulder + .075)}) / .135)));
    float hole = soft(1. - length(vec2((x - ${f(L.shoulderX + .035)}) / .062, (y - ${f(L.shoulder - .005)}) / .118)));
    float top = soft(waist - y) * neck * hole * soft(y - ${f(L.shoulder + .07)}) * soft(x - ${f(L.shoulderX + .01)}) * (1. - arm);
    c = mix(c, cloth, max(legs, top));
    c = mix(c, band, legs * soft(waist - .042 - y));
    vec2 b = vec2(x - EYEX, y - (EYEY + .0175)); float arch = b.y - .006 * (1. - pow(b.x / .022, 2.)) + .003;
    float brow = (1. - smoothstep(${male ? '.0016, .0040' : '.0010, .0030'}, abs(arch))) * (1. - smoothstep(.017, .023, abs(b.x))) * step(EYEZ, z); c = mix(c, vec3(.12,.06,.04), brow * .85);
    c = mix(c, vec3(.62,.24,.22), ${male ? '.25' : '.55'} * (1. - smoothstep(.55, 1.05, length(vec2(x / .025, (y - LIPY) / .0095)))) * step(EYEZ + .01, z));
    rough = mix(rough, .82, max(legs, top));
    hiAmt = min(1., max(max(dot(vMA, hiA), dot(vMB, hiB)), max(dot(vMC, hiC), dot(vMD, hiD))));
  } else if (vKind < 1.5) { c = skin; }
  else if (vKind < 2.5) { float s = soft(y - ${f(L.sole + .018)}); c = mix(vec3(.86,.87,.90), vec3(.95), s); c = mix(c, vec3(.10,.42,.98), soft(abs(y - ${f(L.sole + .02)}) - .0028)); rough = .55; }
  else if (vKind < 3.5) { c = ${male ? 'vec3(.045,.032,.028)' : 'vec3(.085,.045,.03)'}; rough = .5; }
  else {
    vec3 e = vRest - vec3(sign(vRest.x) * EYEX, EYEY, EYEZ); float r = length(e.xy); c = vec3(.86,.84,.82);
    if (e.z > 0.) { c = mix(c, vec3(.16,.09,.05), 1. - smoothstep(.0052, .0060, r)); c = mix(c, vec3(.01), 1. - smoothstep(.0022, .0027, r)); } rough = .25; }
  return c;
}`).replace('#include <color_fragment>', `diffuseColor.rgb = dress(); float hm = smoothstep(0., 1., hiAmt); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.95,.07,.09), hm);`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor = rough;`)
        .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += vec3(.55,.015,.03) * hm;`);
    };
    mat.customProgramCacheKey = () => meta.sex; // two bodies, two shaders
    this.bones = meta.bones.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b });
    this.mesh = new THREE.SkinnedMesh(g, mat);
    this.mesh.bind(new THREE.Skeleton(this.bones, this.bones.map(() => new THREE.Matrix4())), new THREE.Matrix4());
    this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.J = {}; for (const [k, p] of Object.entries({ ...meta.joints, ...meta.points })) this.J[k] = v3(...p);
    const J = this.J; this.hip0 = J['upperleg.L'].clone().add(J['upperleg.R']).multiplyScalar(.5);
    this.len = { thigh: J['upperleg.R'].distanceTo(J['lowerleg.R']), shin: J['lowerleg.R'].distanceTo(J['foot.R']), upper: J['upperarm.R'].distanceTo(J['lowerarm01.R']), fore: J['lowerarm01.R'].distanceTo(J['wrist.R']) };
    this.M = {}; this.rest();
  }
  light(names, amt) { // names: { glute: 1, ham: .4 }
    const w = this.meta.masks.map(m => (names[m] || 0) * amt); this.u.hiA.value.fromArray(w); this.u.hiB.value.fromArray(w, 4); this.u.hiC.value.fromArray(w, 8); this.u.hiD.value.fromArray(w, 12);
  }
  put(bone, q, head) { this.M[bone] = { q, t: head.clone().sub(this.J[bone].clone().applyQuaternion(q)) } }
  at(bone, p) { const m = this.M[bone]; return (p.isVector3 ? p : this.J[p]).clone().applyQuaternion(m.q).add(m.t) }
  flush() {
    const one = v3(1, 1, 1);
    this.meta.bones.forEach((b, i) => { const m = this.M[b]; this.bones[i].matrixWorld.compose(m.t, m.q, one) });
    this.mesh.skeleton.update();
  }
  rest() { for (const b of this.meta.bones) this.M[b] = { q: new Q(), t: v3() }; this.flush() }

  /* p.hip      middle of the hip joints            p.a      torso angle in degrees (90 = upright, 180 = lying, head left)
     p.pel, p.ch  extra pelvis / chest tilt          p.hd     head angle      p.front  chest direction, if not side-on
     p.legs, p.arms  one entry per side (right, left) or one shared entry mirrored in z */
  pose(p) {
    const J = this.J, R = Math.PI / 180, X = v3(1, 0, 0), up0 = v3(0, 1, 0), fr0 = v3(0, 0, 1), face = p.face ?? 1;
    const upAt = a => v3(Math.cos(a * R), Math.sin(a * R), 0), frAt = a => p.front ? v3(...p.front) : v3(Math.sin(a * R), -Math.cos(a * R), 0).multiplyScalar(face);
    const rot = a => turn(up0, fr0, upAt(a), frAt(a));
    const pa = p.a + (p.pel || 0), ca = p.a + (p.ch || 0), qp = rot(pa), qc = rot(ca), hip = v3(...p.hip);
    this.M.root = { q: qp, t: hip.clone().sub(this.hip0.clone().applyQuaternion(qp)) };
    let prev = 'root';
    [['spine05', .15], ['spine04', .4], ['spine03', .7], ['spine02', 1], ['spine01', 1]].forEach(([b, k]) => { this.put(b, qp.clone().slerp(qc, k), this.at(prev, b)); prev = b });
    const ha = p.hd ?? ca, qh = rot(ha);
    this.put('neck01', qc.clone().slerp(qh, .5), this.at('spine01', 'neck01')); this.put('head', qh, this.at('neck01', 'head'));
    const out = {}, zr = v3(-1, 0, 0).applyQuaternion(qc).z < -.3 ? -1 : 1;
    SIDES.forEach(([s, sg0], i) => {
      const sg = sg0 * zr;
      const mir = o => Array.isArray(o) ? o[i] : o, z = (q, m) => v3(q[0], q[1], (q[2] || 0) * (m ? sg : 1));
      const L = mir(p.legs), A = mir(p.arms), ml = !Array.isArray(p.legs), ma = !Array.isArray(p.arms);
      // leg
      const H = this.at('root', 'upperleg' + s), T = z(L.ankle, ml), pole = z(L.pole || [1, .2, .1], ml);
      const [K, F] = this.two(H, T, this.len.thigh, this.len.shin, pole);
      const flat = K.clone().sub(H).cross(F.clone().sub(K)).length() < 1e-4 ? pole : K.clone().sub(H.clone().add(F).multiplyScalar(.5)).lerp(pole.clone().normalize().multiplyScalar(.02), .1);
      const k0 = fr0;
      this.put('upperleg' + s, turn(J['lowerleg' + s].clone().sub(J['upperleg' + s]), k0, K.clone().sub(H), flat), H);
      this.put('lowerleg' + s, turn(J['foot' + s].clone().sub(J['lowerleg' + s]), k0, F.clone().sub(K), flat), K);
      const td = L.toe !== undefined ? v3(Math.cos(L.toe * R), Math.sin(L.toe * R), (L.out || 0) * sg) : fr0.clone().applyQuaternion(this.M['lowerleg' + s].q);
      const su = L.toe !== undefined ? v3(-Math.sin(L.toe * R), Math.cos(L.toe * R), 0).multiplyScalar(L.flip ? -1 : 1) : up0.clone().applyQuaternion(this.M['lowerleg' + s].q);
      this.put('foot' + s, turn(fr0, up0, td, su), F);
      // arm: hand frame first, so the palm (not the wrist) lands on the handle
      const fd0 = J['knuckle3' + s].clone().sub(J['wrist' + s]).normalize(), kn0 = J['knuckle2' + s].clone().sub(J['knuckle5' + s]).normalize();
      const pn0 = fd0.clone().cross(kn0).normalize().multiplyScalar(s === '.L' ? 1 : -1); // out of the palm
      const lr = s === '.R' ? -1 : 1, onHead = (q, y = 0) => v3(q[0] * lr, q[1] + y, q[2]);
      const G = A.head ? this.at('head', onHead(A.head, J.head.y - 1.454)) : z(A.grip, ma), fd = A.head ? onHead([-.25, .55, -.8]).normalize().applyQuaternion(qh) : z(A.fingers, ma).normalize();
      const pn = (A.head ? onHead([-1, 0, 0]).applyQuaternion(qh) : z(A.palm, ma)).normalize();
      const qh2 = turn(fd0, pn0, fd, pn), palm = J['knuckle3' + s].clone().lerp(J['wrist' + s], .22).sub(J['wrist' + s]).add(pn0.clone().multiplyScalar(A.open ? .012 : .03));
      const W = G.clone().sub(palm.applyQuaternion(qh2));
      const S0 = this.at('spine01', 'clavicle' + s), sh0 = this.at('spine01', 'upperarm' + s), lat = sh0.clone().sub(S0).normalize(), want = W.clone().sub(sh0).normalize();
      const cq = new Q().slerp(new Q().setFromUnitVectors(lat, want), A.clav ?? .13).multiply(this.M.spine01.q);
      this.put('clavicle' + s, cq, S0);
      const Sh = this.at('clavicle' + s, 'upperarm' + s), ep = z(A.elbow || [-.3, -1, .4], ma);
      const [E, Wr] = this.two(Sh, W, this.len.upper, this.len.fore, ep);
      const e0 = J['lowerarm01' + s].clone().sub(J['upperarm' + s].clone().add(J['wrist' + s]).multiplyScalar(.5)).normalize();
      const eb = E.clone().sub(Sh.clone().add(Wr).multiplyScalar(.5)), e1 = eb.length() > .012 ? eb.normalize() : ep.clone().normalize();
      this.put('upperarm' + s, turn(J['lowerarm01' + s].clone().sub(J['upperarm' + s]), e0, E.clone().sub(Sh), e1), Sh);
      const f0 = J['wrist' + s].clone().sub(J['lowerarm01' + s]), f1 = Wr.clone().sub(E), qa = turn(f0, e0, f1, e1), qb = turn(f0, kn0, f1, kn0.clone().applyQuaternion(qh2));
      this.put('lowerarm01' + s, qa.clone().slerp(qb, .3), E); this.put('lowerarm02' + s, qa.clone().slerp(qb, .75), this.at('lowerarm01' + s, 'lowerarm02' + s)); this.put('wrist' + s, qh2, Wr);
      // fingers curl round the handle
      const curl = A.open ? -6 : 56, ax = kn0.clone().applyQuaternion(qh2).multiplyScalar(s === '.L' ? -1 : 1);
      for (let n = 2; n <= 5; n++) { let q = qh2, par = 'wrist' + s; for (let k = 1; k <= 3; k++) { const b = `finger${n}-${k}${s}`; q = new Q().setFromAxisAngle(ax, curl * (k === 1 ? .95 : 1.05) * R).multiply(q); this.put(b, q, this.at(par, b)); par = b } }
      { let q = new Q().setFromAxisAngle(ax, (A.open ? 0 : 28) * R).multiply(qh2), par = 'wrist' + s; for (let k = 1; k <= 3; k++) { const b = `finger1-${k}${s}`; if (k > 1) q = new Q().setFromAxisAngle(ax, (A.open ? 4 : 26) * R).multiply(q); this.put(b, q, this.at(par, b)); par = b } }
      out[s] = { hip: H, knee: K, ankle: F, shoulder: Sh, elbow: E, wrist: Wr, grip: G };
    });
    this.flush(); out.hip = hip; return out;
  }
  two(a, b, l1, l2, pole) {
    const d = b.clone().sub(a), n = Math.min(l1 + l2 - 1e-3, Math.max(Math.abs(l1 - l2) + 1e-3, d.length())); d.normalize();
    const c = (l1 * l1 + n * n - l2 * l2) / (2 * l1 * n), pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    return [a.clone().addScaledVector(d, l1 * c).addScaledVector(pp, l1 * Math.sqrt(Math.max(0, 1 - c * c))), a.clone().addScaledVector(d, n)];
  }
}
