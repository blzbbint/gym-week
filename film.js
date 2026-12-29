// The camera: contact shade, lamp glow, haze and film colour, added after the scene is drawn.
import * as THREE from 'three';
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const scene = new THREE.Scene(); scene.add(quad); const cam = new THREE.Camera();
const pass = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ uniforms, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }', fragmentShader });
const NOISE = 'float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( .06711056, .00583715 ) ) ) ); }';

export function createFilm(renderer) {
  if (!['EXT_color_buffer_float', 'EXT_color_buffer_half_float'].some(e => renderer.extensions.has(e))) throw new Error('This graphics card cannot draw film-like light.'); // the page then shows its pictures
  const half = { type: THREE.HalfFloatType, depthBuffer: false }, main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const ao = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), g1 = new THREE.WebGLRenderTarget(4, 4, half), g2 = new THREE.WebGLRenderTarget(4, 4, half);
  const area = { value: new THREE.Vector2(1, 1) }, px = { value: new THREE.Vector2() }, lens = { value: new THREE.Vector4() }; // area = the used part of the targets, lens = tan x, tan y, near, far
  const depth = `uniform sampler2D tDepth; uniform vec2 area, px; uniform vec4 lens; varying vec2 vUv;
    float eye( vec2 u ) { float z = texture2D( tDepth, clamp( u, vec2( 0. ), vec2( 1. ) ) * area ).x; return lens.z * lens.w / ( lens.w - z * ( lens.w - lens.z ) ); }
    vec3 at( vec2 u ) { u = ( floor( u / px ) + .5 ) * px; float z = eye( u ); return vec3( ( u * 2. - 1. ) * lens.xy * z, - z ); }`;
  const shade = pass({ tDepth: { value: main.depthTexture }, area, px, lens }, `${depth} ${NOISE}
    void main() { vec2 me = ( floor( vUv / px - .25 ) + .5 ) * px; vec3 p = at( me ); if ( - p.z > 8.5 ) { gl_FragColor = vec4( 1. ); return; }
      vec3 r = at( me + vec2( px.x, 0. ) ) - p, l = p - at( me - vec2( px.x, 0. ) ), u = at( me + vec2( 0., px.y ) ) - p, b = p - at( me - vec2( 0., px.y ) ); vec3 n = normalize( cross( abs( r.z ) < abs( l.z ) ? r : l, abs( u.z ) < abs( b.z ) ? u : b ) );
      float a = ign( gl_FragCoord.xy ) * 6.2832, sum = 0.; const float R = .17; vec2 s = R / ( lens.xy * 2. * - p.z );
      for ( int i = 0; i < 12; i ++ ) { float k = ( float( i ) + .6 ) / 12., g = float( i ) * 2.39996 + a; vec3 d = at( me + vec2( cos( g ), sin( g ) ) * k * s ) - p; float m = dot( d, d ); sum += max( 0., dot( d, n ) - .006 + p.z * .0008 ) / ( m + .0012 ) * smoothstep( R * R * 1.6, 0., m ) * .05; }
      gl_FragColor = vec4( vec3( clamp( 1. - sum * 1.15 * smoothstep( 8.5, 7., - p.z ), 0., 1. ) ), 1. ); }`);
  const glow = pass({ t: { value: main.texture }, area, px }, `uniform sampler2D t; uniform vec2 area, px; varying vec2 vUv; void main() { vec3 c = vec3( 0. ); for ( int i = 0; i < 4; i ++ ) { vec3 s = min( texture2D( t, clamp( vUv + ( vec2( i & 1, i >> 1 ) - .5 ) * px * 4., px, 1. - px ) * area ).rgb, vec3( 8. ) ); c += s * smoothstep( .9, 2.2, max( s.r, max( s.g, s.b ) ) ); } gl_FragColor = vec4( c / 4., 1. ); }`);
  const blur = pass({ t: { value: null }, area, dir: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 area, dir; varying vec2 vUv; void main() { vec3 c = vec3( 0. ); float n = 0.; for ( int i = -7; i <= 7; i ++ ) { float w = exp( - float( i * i ) / 18. ); c += texture2D( t, clamp( vUv + dir * float( i ), vec2( .004 ), vec2( .996 ) ) * area ).rgb * w; n += w; } gl_FragColor = vec4( c / n, 1. ); }');
  const print = pass({ t: { value: main.texture }, tAo: { value: ao.texture }, tGlow: { value: g1.texture }, tDepth: shade.uniforms.tDepth, area, px, lens, time: { value: 0 }, fine: { value: 1 }, grain: { value: .022 } }, `uniform sampler2D t, tAo, tGlow; uniform float time, fine, grain; ${depth} ${NOISE}
    vec3 film( vec3 x ) { // the ACES curve, as fitted by Stephen Hill
      x = mat3( .59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777 ) * x; x = ( x * ( x + .0245786 ) - .000090537 ) / ( x * ( .983729 * x + .4329510 ) + .238081 ); return clamp( mat3( 1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602 ) * x, 0., 1. ); }
    void main() { vec3 c = texture2D( t, vUv * area ).rgb; float z = eye( vUv ), o = 1.;
      if ( fine > 0. && z < 9. ) { float s = 0., n = 0.; for ( int x = -1; x <= 2; x ++ ) for ( int y = -1; y <= 2; y ++ ) { vec2 u = vUv + ( vec2( x, y ) - .5 ) * px * 2.; float w = 1. / ( 1. + 60. * abs( eye( u ) - z ) ); s += texture2D( tAo, clamp( u, px, 1. - px ) * area ).r * w; n += w; } o = s / n; }
      c *= mix( vec3( 1. ), pow( vec3( o ), vec3( 1., 1.12, 1.2 ) ), .92 );
      c = mix( c, vec3( .50, .53, .58 ), ( 1. - exp( - max( min( z, 11. ) - 3.2, 0. ) * .035 ) ) * .5 ); // haze
      if ( fine > 0. ) c += texture2D( tGlow, vUv * area ).rgb * vec3( .30, .28, .26 );
      vec2 q = vUv - .5; c *= 1. - dot( q, q ) * .55;
      c = film( c * 1.34 ); float y = dot( c, vec3( .2126, .7152, .0722 ) );
      c = mix( vec3( y ), c, 1.06 ); c += ( vec3( -.010, .000, .014 ) * ( 1. - y ) + vec3( .014, .005, -.012 ) * y ) * 4. * y * ( 1. - y ); // cool shadows, warm lights
      c = mix( c * 12.92, 1.055 * pow( max( c, 0. ), vec3( 1. / 2.4 ) ) - .055, step( .0031308, c ) );
      vec2 g = floor( gl_FragCoord.xy ) + time; c += ( fract( sin( dot( g, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) - .5 ) * grain; gl_FragColor = vec4( c, 1. ); }`);
  let W = 0, H = 0;
  const run = (m, rt, w, h) => { quad.material = m; if (rt) { rt.viewport.set(0, 0, w, h); rt.scissor.set(0, 0, w, h); rt.scissorTest = true } renderer.setRenderTarget(rt); renderer.render(scene, cam) };
  return {
    prepare(world, view) { renderer.setRenderTarget(main); const done = renderer.compileAsync(world, view); renderer.setRenderTarget(null); return done }, // builds the shaders without holding up the page
    set grain(n) { print.uniforms.grain.value = n },
    // draws world as seen by view into the bottom left w × h of the renderer's own canvas
    shoot(world, view, w, h, fine = true) {
      if (W < w || H < h) { W = Math.max(W, w); H = Math.max(H, h); renderer.setSize(W, H, false); main.setSize(W, H); ao.setSize(W >> 1, H >> 1); for (const g of [g1, g2]) g.setSize(W >> 2, H >> 2) }
      area.value.set(w / W, h / H); px.value.set(1 / w, 1 / h); const t = Math.tan(view.fov * Math.PI / 360); lens.value.set(t * view.aspect, t, view.near, view.far); print.uniforms.fine.value = +fine; print.uniforms.time.value = (print.uniforms.time.value + 7.3) % 61;
      main.viewport.set(0, 0, w, h); main.scissor.set(0, 0, w, h); main.scissorTest = true; renderer.setRenderTarget(main); renderer.render(world, view);
      if (fine) { run(shade, ao, w >> 1, h >> 1); run(glow, g1, w >> 2, h >> 2); blur.uniforms.t.value = g1.texture; blur.uniforms.dir.value.set(4 / w, 0); run(blur, g2, w >> 2, h >> 2); blur.uniforms.t.value = g2.texture; blur.uniforms.dir.value.set(0, 4 / h); run(blur, g1, w >> 2, h >> 2) }
      renderer.setRenderTarget(null); renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true); quad.material = print; renderer.render(scene, cam); return H - h;
    }
  };
}
