// One hidden WebGL renderer draws every exercise; each card just receives a copy of the picture.
import * as THREE from 'three';
import { loadAthlete } from './athlete.js';
import { GYM, buildMachine } from './gym.js';
const R = Math.PI / 180;

function studio(renderer) { // soft boxes for reflections
  const s = new THREE.Scene(), room = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: 0x8d9098, side: THREE.BackSide })); s.add(room);
  const lamp = (x, y, z, w, h, d, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i) })); m.position.set(x, y, z); s.add(m) };
  lamp(0, 2.9, 0, 5, .1, 5, 5); lamp(4.9, 1, 1, .1, 3, 4, 3); lamp(-4.9, 1, 0, .1, 3, 5, 2.2); lamp(0, .8, 4.9, 6, 2.5, .1, 1.6);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

export async function createStage(base) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(); scene.environment = studio(renderer); scene.environmentIntensity = .55;
  const key = new THREE.DirectionalLight(0xffffff, 2.3); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -.0004; key.shadow.normalBias = .012; Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.3, bottom: -1.5, near: .5, far: 9 });
  const rim = new THREE.DirectionalLight(0xdfe8ff, 1.5), fill = new THREE.DirectionalLight(0xffffff, .5); scene.add(key, key.target, rim, fill);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4, 48), new THREE.ShadowMaterial({ opacity: .26 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const crew = {}, coming = {}; let athlete; // the woman and the man are loaded when first needed
  const load = sex => coming[sex] ||= loadAthlete(base, sex).then(a => { a.mesh.visible = false; scene.add(a.mesh); crew[sex] = a });
  const cam = new THREE.PerspectiveCamera(26, 1, .1, 30), machines = {}; let shown = null, W = 0, H = 0;

  const label = (c, text, p, q, dark, k) => { // dot on the part, line, pill
    c.font = `600 ${13 * k}px -apple-system, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif`; const w = c.measureText(text).width + 20 * k, h = 26 * k;
    const x = Math.max(w / 2 + 6 * k, Math.min(c.canvas.width - w / 2 - 6 * k, q[0])), y = Math.max(h / 2 + 6 * k, Math.min(c.canvas.height - h / 2 - 6 * k, q[1]));
    c.strokeStyle = dark ? 'rgba(255,255,255,.7)' : 'rgba(29,29,31,.55)'; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(...p); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(...p, 5 * k, 0, 7); c.fill(); c.fillStyle = '#0a6cf0'; c.beginPath(); c.arc(...p, 3.2 * k, 0, 7); c.fill();
    c.fillStyle = dark ? 'rgba(58,58,60,.94)' : 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(0,0,0,.16)'; c.shadowBlur = 8 * k; c.shadowOffsetY = 2 * k; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = dark ? '#f5f5f7' : '#1d1d1f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + .5 * k);
  };

  // o: { sex, az, el, zoom, labels, tag, dark }. Returns false until that body has loaded.
  function draw(canvas, id, t, o = {}) {
    const g = GYM[id], w = canvas.width, h = canvas.height; if (!w || !h || !crew[o.sex]) return false;
    if (athlete !== crew[o.sex]) { if (athlete) athlete.mesh.visible = false; athlete = crew[o.sex]; athlete.mesh.visible = true }
    if (shown !== id) { if (shown) machines[shown].group.visible = false; if (!machines[id]) { machines[id] = buildMachine(id); scene.add(machines[id].group) } machines[id].group.visible = true; shown = id }
    const j = athlete.pose(g.pose(t)); athlete.light(g.hit, g.loop ? 1 : .3 + .7 * t); machines[id].update(t, j);
    const az = (o.az ?? g.cam.az) * R, el = (o.el ?? g.cam.el) * R, a = new THREE.Vector3(...(o.at || g.cam.at)), dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    for (const tw of machines[id].towers) { const ta = tw.userData.at; tw.visible = !ta || ta.clone().sub(a).setY(0).normalize().dot(dir) < .72 } // step out of the way when the camera is behind it
    const asp = w / h, d = g.cam.d * (o.zoom || 1) * Math.max(1, 1.18 / asp) * 1.12; cam.aspect = asp; cam.updateProjectionMatrix(); cam.position.copy(a).addScaledVector(dir, d); cam.lookAt(a);
    const rt = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az)), put = (l, x, y, z) => l.position.copy(a).addScaledVector(rt, x).addScaledVector(dir, z).add(new THREE.Vector3(0, y, 0));
    put(key, -1.5, 3.4, 2.6); key.target.position.copy(a); put(rim, 2.4, 2.2, -2.6); rim.target.position.copy(a); rim.target.updateMatrixWorld(); put(fill, 2.6, .8, 2); floor.material.opacity = o.dark ? .55 : .24;
    if (W < w || H < h) { W = Math.max(W, w); H = Math.max(H, h); renderer.setSize(W, H, false) }
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true); renderer.render(scene, cam);
    const c = canvas.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(renderer.domElement, 0, H - h, w, h, 0, 0, w, h);
    if (o.labels !== false) { const k = o.k || 1; for (const [text, f, ox, dy] of g.tags) { const dx = typeof ox === "function" ? ox(t) : ox, p = f(j, t).project(cam), x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h; label(c, o.tag ? o.tag(text) : text, [x, y], [x + dx * k, y + dy * k], o.dark, k) } }
    return true;
  }
  return { draw, load, renderer };
}
