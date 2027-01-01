// The 3D athlete: loads the body, dresses it in the shader, and solves poses from a few targets.
import * as THREE from 'three';
import { TEX, TRI, picture } from './surface.js';
const v3 = (...a) => new THREE.Vector3(...a), Q = THREE.Quaternion;
const SIDES = [['.R', 1], ['.L', -1]]; // facing +x, her right side is towards +z (the camera)

const basis = (dir, hint) => {
  const x = dir.clone().normalize(), z = x.clone().cross(hint).normalize(), y = z.clone().cross(x);
  return new THREE.Matrix4().makeBasis(x, y, z);
};
const turn = (d0, h0, d1, h1) => new Q().setFromRotationMatrix(basis(d1, h1).multiply(basis(d0, h0).transpose()));

export async function loadAthlete(base = 'assets/', sex = 'female') {
  const [meta, skin, bits] = await Promise.all([fetch(base + sex + '.json' + new URL(import.meta.url).search).then(r => r.json()), picture(`${base}tex/skin-${sex}.webp`, true), picture(`${base}tex/bits-${sex}.webp`, true)]);
  const bin = atob(meta.data), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return new Athlete(meta, buf.buffer, skin, bits);
}

// Colours and cut of the clothes. kind: 0 skin, 1 trousers, 2 shoes, 3 hair, 4 eyes, 5 top, 6 brows and lashes
const WEAR = { female: { top: [.30, .33, .36], low: [.022, .024, .030], hair: 1 }, male: { top: [.40, .41, .42], low: [.030, .032, .038], hair: 1 } };
function person(meta, skin, bits, light) {
  const L = meta.lines, male = meta.sex === 'male', f = n => Number(n).toFixed(4), v = a => `vec3(${a.map(f)})`, C = WEAR[meta.sex];
  const m = new THREE.MeshStandardMaterial({ roughness: .6, side: THREE.DoubleSide, alphaToCoverage: true }), map = { value: skin }, extra = { value: bits };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, light, { skinMap: map, bits: extra, fold: TEX.fold, weave: TEX.weave, grain: TEX.grain });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 maskA, maskB, maskC, maskD; attribute float kind; attribute vec2 uvp; uniform vec4 hiA, hiB, hiC, hiD; varying float vHi, vKind; varying vec2 vUvp; varying vec3 vRest, vRN, vX, vY, vZ;`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
#ifdef USE_SKINNING
  mat3 turnIt = normalMatrix * mat3( bindMatrixInverse ) * mat3( skinMatrix ) * mat3( bindMatrix ); vX = turnIt[0]; vY = turnIt[1]; vZ = turnIt[2];
#endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vRest = position; vRN = normal; vUvp = uvp; vKind = kind; vHi = min( 1., max( max( dot( maskA, hiA ), dot( maskB, hiB ) ), max( dot( maskC, hiC ), dot( maskD, hiD ) ) ) );`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D skinMap, bits, fold, weave, grain; varying float vHi, vKind; varying vec2 vUvp; varying vec3 vRest, vRN, vX, vY, vZ; float rough = .6, fuzz = 0., flesh = 0., red = 0.; ${TRI}
float cut( float d ) { return clamp( .5 + d / max( fwidth( d ), 1e-5 ), 0., 1. ); }
float topEdge( vec3 p ) { float x = abs( p.x ), fr = smoothstep( -.02, .03, p.z ); // the same lines as top_d in build_body.py
  float neck = ( length( vec2( x / .092, min( 0., p.y - ${f(L.shoulder + .075)} ) / ( .085 + .05 * fr ) ) ) - 1. ) * .09, hole = ( length( vec2( max( 0., ${f(L.shoulderX + .035)} - x ) / .062, min( 0., p.y - ${f(L.shoulder - .005)} ) / .118 ) ) - 1. ) * .06;
  return min( neck, p.y > ${f(L.shoulder - .16)} ? hole : 1. ); }
vec3 stitch( vec3 c, float d ) { float a = ( d - .013 ) / .0011, b = ( d - .0095 ) / .0011; return c * ( 1. - .35 * ( exp( - a * a ) + exp( - b * b ) ) ) * ( 1. - .25 * smoothstep( .0035, .0, d ) ); }
vec4 dress( out vec3 d ) { // colour and coverage. d = push of the surface, in the pose the body was modelled in
  vec3 p = vRest, w = triW( normalize( vRN ) ), c; float a = 1.; d = vec3( 0. );
  if ( vKind < .5 ) { c = texture2D( skinMap, vUvp ).rgb * vec3( 1., .955, .90 ); c *= mix( vec3( 1. ), vec3( .90, 1.05, 1.08 ), smoothstep( .75, .6, p.y ) ); vec4 g = triBump( grain, p, w, 22. ); d = g.xyz * .10; rough = .50 - .10 * g.w; flesh = 1.;
    float sock = ${f(L.sock - .004)} - p.y; float knit = cut( sock ); if ( knit > 0. ) { float rib = sin( atan( p.z - ${f(meta.joints['foot.L'][2])}, abs( p.x ) - ${f(meta.joints['foot.L'][0])} ) * 46. ); c = mix( c, vec3( .70, .71, .72 ) * ( .86 + .14 * rib ) * ( 1. - .2 * smoothstep( .006, .0, sock ) ), knit ); rough = .95; flesh = 1. - knit; fuzz = .4 * knit; } }
  else if ( vKind < 1.5 ) { float leg = p.y - ${f(L.legHem)}, up = ${f(L.waist)} - p.y; a = cut( min( leg, up ) ); c = ${v(C.low)}; vec4 F = triBump( fold, p + vec3( 0., .13, 0. ), w, ${male ? '2.6' : '3.6'} ), T = triBump( weave, p, w, 26. );
    float bend = ${male ? '.85' : `.16 + .5 * smoothstep( .10, .0, abs( p.y - ${f(L.knee)} ) ) + .45 * smoothstep( .10, .02, abs( p.y - ${f(L.hip)} ) ) + .5 * smoothstep( .10, .0, leg )`}; d = F.xyz * bend + T.xyz * .20; c *= .82 + .36 * T.w; c = stitch( c, leg );
    float side = abs( vRN.z ) / max( fwidth( vRN.z ), 1e-4 ); if ( abs( p.x ) > .07 ) c *= 1. - .30 * exp( - side * side * .35 ); ${male ? `c = mix( c, vec3( .55 ), .85 * smoothstep( .0078, .0062, abs( p.z + .006 ) ) * step( .1, abs( p.x ) ) * step( .5, abs( vRN.x ) ) );` : `if ( up < .052 ) { d *= .3; c *= 1.5; c *= 1. - .4 * smoothstep( .0016, .0, abs( up - .050 ) ); }`} rough = ${male ? '.62' : '.50'}; fuzz = ${male ? '.35' : '.5'}; }
  else if ( vKind < 2.5 ) { c = texture2D( bits, vUvp ).rgb; if ( p.y > .132 ) { a = cut( ${f(L.sock)} - p.y ); c *= 1. - .3 * smoothstep( .004, .0, abs( ${f(L.sock - .012)} - p.y ) ); } c = c * 1.25 + .012; rough = .62; if ( p.y < .032 ) c = mix( vec3( .78, .79, .80 ), vec3( .05 ), smoothstep( .010, .007, p.y ) ) * ( 1. - .25 * smoothstep( .0015, .0, abs( p.y - .021 ) ) ); vec4 g = triBump( weave, p, w, 16. ); d = g.xyz * .12; }
  else if ( vKind < 3.5 ) { vec4 h = texture2D( bits, vUvp ); c = h.rgb; a = smoothstep( .18, .62, h.a ); rough = .74 - .55 * h.r; fuzz = .1; }
  else if ( vKind < 4.5 ) { c = texture2D( bits, vUvp ).rgb * .86; rough = .12; }
  else if ( vKind < 5.5 ) { float hem = p.y - ${f(L.topHem)}, e = topEdge( p ), edge = min( hem, e ); a = cut( edge ); c = ${v(C.top)}; vec4 F = triBump( fold, p * vec3( 1., .8, 1. ), w, ${male ? '2.3' : '2.9'} ), T = triBump( weave, p, w, 24. );
    d = F.xyz * ${male ? '.80' : `( .30 + .55 * smoothstep( .16, .02, hem ) + .3 * smoothstep( .5, .9, abs( vRN.x ) ) )`} + T.xyz * .22; c *= .80 + .40 * T.w; float melange = triBump( rubberish, p, w, 9. ).w; c *= .94 + .13 * melange;
    float s = e / .0085; if ( s < 1. ) { c *= .80; d = d * .3; } c = stitch( c, hem + .001 ); rough = .86; fuzz = .5; }
  else { vec4 h = texture2D( bits, vUvp ); c = h.rgb * .5; a = h.a; rough = .8; }
  red = smoothstep( .04, .9, vHi ) * step( vKind, 5.6 ) * ( vKind > 1.5 && vKind < 4.8 ? 0. : 1. );
  float y = dot( c, vec3( .3, .6, .1 ) ), n = flesh > .5 ? y / .42 : y / ( vKind > 4. ? ${f(C.top[1])} : ${f(C.low[1])} ); c = mix( c, vec3( .70, .018, .024 ) * ( .15 + .85 * clamp( n, .35, 1.5 ) ), red * .88 );
  return vec4( c, a );
}`.replaceAll('rubberish', 'grain'))
      .replace('#include <color_fragment>', 'vec3 push; vec4 worn = dress( push ); diffuseColor = worn; if ( worn.a < .02 ) discard;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize( normal + mat3( vX, vY, vZ ) * push * faceDirection );')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vec3( .10, .002, .004 ) * red;')
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
void directSkin( const in IncidentLight light, const in vec3 pos, const in vec3 n, const in vec3 view, const in vec3 cc, const in PhysicalMaterial mat, inout ReflectedLight r ) {
  RE_Direct_Physical( light, pos, n, view, cc, mat, r ); float nl = dot( n, light.direction ); // light bleeds round the edge of the shadow, red furthest
  vec3 wide = vec3( .42, .16, .09 ), soft = clamp( ( nl + wide ) / ( 1. + wide ), 0., 1. ); r.directDiffuse += ( soft * soft - clamp( nl, 0., 1. ) * .9 ) * step( .0, .6 - nl ) * max( vec3( 0. ), light.color ) * BRDF_Lambert( mat.diffuseColor ) * flesh * .8;
  r.directDiffuse += fuzz * pow( 1. - clamp( dot( n, view ), 0., 1. ), 3. ) * clamp( nl * .5 + .5, 0., 1. ) * light.color * ( mat.diffuseColor * .5 + .02 ); // the soft rim on cloth
}
#undef RE_Direct
#define RE_Direct directSkin`);
  };
  m.customProgramCacheKey = () => meta.sex; return m;
}

class Athlete {
  constructor(meta, buf, skin, bits) {
    this.meta = meta;
    const T = { uint16: Uint16Array, int8: Int8Array, uint8: Uint8Array, uint32: Uint32Array }, get = k => { const b = meta.buffers[k]; return new T[b.type](buf, b.offset, b.count * b.size) };
    const q = get('position'), pos = new Float32Array(q.length), g = new THREE.BufferGeometry();
    for (let i = 0; i < q.length; i++) pos[i] = meta.min[i % 3] + q[i] / 65535 * (meta.max[i % 3] - meta.min[i % 3]);
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(get('normal'), 3, true)); g.setAttribute('uvp', new THREE.BufferAttribute(get('uv'), 2, true));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(get('skinIndex'), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(get('skinWeight'), 4, true));
    for (const k of ['maskA', 'maskB', 'maskC', 'maskD']) g.setAttribute(k, new THREE.BufferAttribute(get(k), 4, true));
    g.setAttribute('kind', new THREE.BufferAttribute(Float32Array.from(get('kind')), 1)); g.setIndex(new THREE.BufferAttribute(get('index'), 1));
    this.u = Object.fromEntries(['hiA', 'hiB', 'hiC', 'hiD'].map(k => [k, { value: new THREE.Vector4() }])); const mat = person(meta, skin, bits, this.u);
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
