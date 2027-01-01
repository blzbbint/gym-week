// Real surfaces. Photo textures are laid over every machine part from three sides at once, so nothing needs its own picture map.
import * as THREE from 'three';

// Soft shadows: sharp where things touch, softer further away. Replaces three.js's own filter, so it must run before the first material is built.
{
  const c = THREE.ShaderChunk, a = c.shadowmap_pars_fragment, from = a.indexOf('#if defined( SHADOWMAP_TYPE_PCF )'), to = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )');
  c.shadowmap_pars_fragment = a.slice(0, from) + `#if defined( SHADOWMAP_TYPE_PCF )
    float turn = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.2832, near = 0., hits = 0.;
    vec3 sx = dFdx( shadowCoord.xyz ), sy = dFdy( shadowCoord.xyz ); float det = sx.x * sy.y - sx.y * sy.x; vec2 tilt = abs( det ) < 1e-12 ? vec2( 0. ) : vec2( sy.y * sx.z - sx.y * sy.z, sx.x * sy.z - sy.x * sx.z ) / det; tilt *= min( 1., 8. / max( length( tilt ), 1e-4 ) ); // how the surface leans away from the lamp, so it does not shade itself
    for ( int i = 0; i < 10; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 10. ), g = float( i ) * 2.39996 + turn; vec2 o = vec2( cos( g ), sin( g ) ) * r * .022; float z = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + o ) ); if ( z < shadowCoord.z + min( 0., dot( o, tilt ) ) ) { near += z; hits += 1.; } }
    if ( hits > 0. ) { float wide = clamp( ( shadowCoord.z - near / hits ) * .20, .0012, .026 ); shadow = 0.;
      for ( int i = 0; i < 18; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 18. ), g = float( i ) * 2.39996 + turn; vec2 o = vec2( cos( g ), sin( g ) ) * r * wide; shadow += texture2DCompare( shadowMap, shadowCoord.xy + o, shadowCoord.z + min( 0., dot( o, tilt ) ) ); } shadow /= 18.; }
  ` + a.slice(to);
}

export const TEX = Object.fromEntries(['fold', 'weave', 'grain', 'rubber', 'tread', 'floor', 'room'].map(k => [k, { value: null }]));
const loader = new THREE.TextureLoader(), v = new URL(import.meta.url).search;
export const picture = async (url, colour) => { const t = await loader.loadAsync(url + v); if (colour) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t };
export async function loadSurfaces(base) {
  await Promise.all(Object.keys(TEX).map(async k => { const t = await picture(`${base}tex/${k}.webp`, k === 'floor'); if (k !== 'room') t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX[k].value = t }));
}

// GLSL shared with the people: bumps and shade from a texture, seen from three sides
export const TRI = `
vec3 triW( vec3 n ) { vec3 w = pow( abs( n ), vec3( 5. ) ); return w / ( w.x + w.y + w.z ); }
vec4 triBump( sampler2D t, vec3 p, vec3 w, float s ) { // xyz = push along the object's axes, w = the blue channel
  vec3 a = texture2D( t, p.zy * s ).xyz, b = texture2D( t, p.xz * s ).xyz, c = texture2D( t, p.xy * s ).xyz; vec3 k = ( 2. * vec3( .5 ) );
  return vec4( w.x * vec3( 0., a.y * 2. - k.x, a.x * 2. - k.x ) + w.y * vec3( b.x * 2. - k.x, 0., b.y * 2. - k.x ) + w.z * vec3( c.x * 2. - k.x, c.y * 2. - k.x, 0. ), dot( w, vec3( a.z, b.z, c.z ) ) );
}`;

const LOOK = { // what each material does with the textures: d = push of the surface, rough, tint
  vinyl: `vec4 g = triBump( grain, vP, w, 7. ); d = g.xyz * .22; rough = .46 + .22 * g.w; tint *= .86 + .28 * g.w;
    if ( vH.y > 0. ) { vec3 e = vH - abs( vP ); float thin = min( vH.x, min( vH.y, vH.z ) ), far; vec3 dir; float along; // a sewn seam round the face of every cushion
      if ( vH.x == thin ) { bool k = e.y < e.z; far = k ? e.y : e.z; dir = k ? vec3( 0., sign( vP.y ), 0. ) : vec3( 0., 0., sign( vP.z ) ); along = k ? vP.z : vP.y; }
      else if ( vH.y == thin ) { bool k = e.x < e.z; far = k ? e.x : e.z; dir = k ? vec3( sign( vP.x ), 0., 0. ) : vec3( 0., 0., sign( vP.z ) ); along = k ? vP.z : vP.x; }
      else { bool k = e.x < e.y; far = k ? e.x : e.y; dir = k ? vec3( sign( vP.x ), 0., 0. ) : vec3( 0., sign( vP.y ), 0. ); along = k ? vP.y : vP.x; }
      float s = ( far - .026 ) / .0045, line = exp( - s * s ), th = ( far - .0325 ) / .0014, fade = clamp( 1.6 - fwidth( far ) * 420., 0., 1. ); d += dir * s * line * .9; tint *= 1. - .55 * line;
      tint = mix( tint, tint * .4 + vec3( .16 ), exp( - th * th ) * smoothstep( .35, .5, abs( fract( along * 110. ) - .5 ) + .1 ) * fade * .8 ); }`,
  grip: `vec4 g = triBump( rubber, vP, w, 16. ); d = g.xyz * .35; rough = .62; tint *= .85 + .3 * g.w;`,
  powder: `vec4 g = triBump( rubber, vP, w, 9. ); d = g.xyz * .055; rough = .36 + .16 * triBump( rubber, vP, w, 1.7 ).w; tint *= .94 + .1 * g.w;`,
  plastic: `vec4 g = triBump( rubber, vP, w, 12. ); d = g.xyz * .10; rough = .5 + .12 * g.w;`,
  chrome: `vec4 g = triBump( rubber, vP, w, 2.3 ); rough = .07 + .13 * g.w * g.w;`,
  iron: `vec4 g = triBump( rubber, vP, w, 11. ); d = g.xyz * .22; rough = .52 + .2 * g.w; tint *= .8 + .4 * g.w;`,
  cable: `d = vec3( 0., sin( vP.y * 900. + vP.x * 260. ) * .4, 0. ); rough = .45;`,
  foam: `vec4 g = triBump( tread, vP, w, 9. ); d = g.xyz * .20 * w.y; rough = .82; tint *= .92 + .12 * triBump( rubber, vP, w, 5. ).w;`,
  steel: `vec4 g = triBump( tread, vP, w, 7. ); d = g.xyz * .75; rough = .42 + .2 * triBump( rubber, vP, w, 3. ).w; tint *= .8 + .4 * g.w;`,
};
export function surface(look, color, metalness = 0, baked = false) { // baked = joined meshes, which carry their own un-turned position and normal
  const m = new THREE.MeshStandardMaterial({ color, metalness, roughness: .5 }); if (!baked) m.baked = surface(look, color, metalness, true);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { grain: TEX.grain, rubber: TEX.rubber, tread: TEX.tread });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 half3${baked ? ', objP, objN; attribute vec4 objQ; varying vec4 vQ' : ''}; varying vec3 vP, vO, vH;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${baked ? 'vP = objP; vO = objN; vQ = objQ;' : 'vP = position * vec3( length( modelMatrix[0].xyz ), length( modelMatrix[1].xyz ), length( modelMatrix[2].xyz ) ); vO = normal;'} vH = half3;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform sampler2D grain, rubber, tread; uniform mat3 normalMatrix; ${baked ? 'varying vec4 vQ; ' : ''}varying vec3 vP, vO, vH;${TRI}`)
      .replace('#include <color_fragment>', `vec3 w = triW( normalize( vO ) ), d = vec3( 0. ), tint = diffuseColor.rgb; float rough = .5; { ${LOOK[look]} } diffuseColor.rgb = tint;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', `${baked ? 'd += 2. * cross( vQ.xyz, cross( vQ.xyz, d ) + vQ.w * d ); ' : ''}normal = normalize( normal + normalMatrix * d );`);
  };
  m.customProgramCacheKey = () => look + baked; return m;
}

// The gym floor: speckled rubber tiles that fade into the room
export function floorMaterial(fade = true) {
  const m = new THREE.MeshStandardMaterial({ roughness: .8, transparent: fade });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { floorMap: TEX.floor, rubber: TEX.rubber });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF = ( modelMatrix * vec4( position, 1. ) ).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D floorMap, rubber; varying vec2 vF;')
      .replace('#include <color_fragment>', `vec2 q = vF * .92 + .31, e = .5 - abs( fract( q ) - .5 ); float seam = 1. - smoothstep( .0, .004 + fwidth( q.x ) + fwidth( q.y ), min( e.x, e.y ) ); vec3 rb = texture2D( rubber, vF * 5. ).xyz;
        diffuseColor.rgb = texture2D( floorMap, vF * 1.05 ).rgb * ( .8 + .4 * texture2D( rubber, vF * .23 ).z ) * ( 1. - .55 * seam ); ${fade ? 'diffuseColor.a = 1. - smoothstep( 2.2, 5.2, length( vF ) );' : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = .62 + .25 * texture2D( rubber, vF * .4 ).z;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize( normal + ( viewMatrix * vec4( rb.x * 2. - 1., 0., rb.y * 2. - 1., 0. ) ).xyz * .3 * clamp( 1.4 - length( vViewPosition ) * .16, .15, 1. ) );');
  };
  return m;
}

// The gym round the athlete: the picture of it, thrown back on to a floor and a round wall where its machines stood, so near and far move as they should.
export function gymHall(photo) {
  const uniforms = { photo: { value: photo } }, make = side => new THREE.ShaderMaterial({ uniforms, side, depthWrite: false, toneMapped: false,
    vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4( position, 1. ); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform sampler2D photo; varying vec3 vP; void main(){ vec3 d = normalize( vP - vec3( 0., 1.05, 0. ) ); vec2 u = vec2( atan( d.z, d.x ) * .15915494 + .5, asin( clamp( d.y, -1., 1. ) ) * .31830989 + .5 ); gl_FragColor = vec4( textureLod( photo, u, 0. ).rgb * .92, 1. ); }' });
  const mat = make(THREE.FrontSide), inside = make(THREE.BackSide);
  const g = new THREE.Group(), add = (geo, y, turn = 0) => { const m = new THREE.Mesh(geo, turn ? mat : inside); m.position.y = y; m.rotation.x = turn; m.renderOrder = turn ? -11 : -10; m.frustumCulled = false; g.add(m) };
  add(new THREE.CylinderGeometry(6.6, 6.6, 9, 72, 1, true), 4.5); add(new THREE.CircleGeometry(7.2, 72), -.002, -Math.PI / 2); add(new THREE.CircleGeometry(6.6, 72), 9, Math.PI / 2); return g;
}

// The room photo is stored in an ordinary picture with the brightness squeezed; this unpacks it, and blurs a second copy the way a camera would.
export function unpackRoom(renderer) {
  const make = (w, h, blur) => {
    const rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); rt.texture.mapping = THREE.EquirectangularReflectionMapping; rt.texture.wrapS = THREE.RepeatWrapping;
    const mat = new THREE.ShaderMaterial({ uniforms: { room: TEX.room }, depthTest: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader: `uniform sampler2D room; varying vec2 vUv;
      vec3 open( vec2 u ) { vec3 x = texture2D( room, vec2( fract( u.x ), clamp( u.y, .002, .998 ) ) ).rgb; return pow( x, vec3( 2.2 ) ) / ( 1.02 - x ); }
      void main() { vec3 c = vec3( 0. ); ${blur ? `float n = 0., k = 1. / max( sin( vUv.y * 3.14159 ), .25 ); for ( int i = 0; i < 90; i ++ ) { float r = sqrt( ( float( i ) + .5 ) / 90. ), a = float( i ) * 2.39996; float g = .75 + .5 * r; c += min( open( vUv + vec2( cos( a ) * k * .5, sin( a ) ) * r * ${blur} ), vec3( 14. ) ) * g; n += g; } c /= n;` : 'c = open( vUv );'} gl_FragColor = vec4( c, 1. ); }` });
    const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; const s = new THREE.Scene(); s.add(q); renderer.setRenderTarget(rt); renderer.render(s, new THREE.Camera()); renderer.setRenderTarget(null); mat.dispose(); return rt.texture;
  };
  return { sharp: make(1024, 512, 0), soft: make(2048, 1024, '.0034') };
}
