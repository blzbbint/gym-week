// One hidden WebGL renderer draws every exercise; each card just receives a copy of the picture.
import * as THREE from 'three';
import { loadAthlete } from './athlete.js';
import { GYM, buildMachine } from './gym.js';
import { loadSurfaces, unpackRoom, gymHall, floorMaterial } from './surface.js';
import { createFilm } from './film.js';
const R = Math.PI / 180;

export async function createStage(base) {
  const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; await loadSurfaces(base);
  const scene = new THREE.Scene(), room = unpackRoom(renderer), film = createFilm(renderer), pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromEquirectangular(room.sharp).texture; pm.dispose(); scene.environmentIntensity = .9; scene.add(gymHall(room.soft));
  const key = new THREE.DirectionalLight(0xfff1e0, 3.1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0006; key.shadow.normalBias = .035; Object.assign(key.shadow.camera, { left: -1.8, right: 1.8, top: 2.3, bottom: -1.5, near: .5, far: 9 });
  const rim = new THREE.DirectionalLight(0xcfe0ff, 1.7), fill = new THREE.DirectionalLight(0xffffff, .35); scene.add(key, key.target, rim, fill);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(5.6, 64), floorMaterial()); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const crew = {}, coming = {}; let athlete; // the woman and the man are loaded when first needed
  const load = sex => coming[sex] ||= loadAthlete(base, sex).then(a => { a.mesh.visible = false; scene.add(a.mesh); crew[sex] = a });
  const cam = new THREE.PerspectiveCamera(26, 1, .5, 40), machines = {}; let shown = null;

  const label = (c, text, p, q, k) => { // dot on the part, line, pill
    c.font = `600 ${13 * k}px -apple-system, "SF Pro Text", Inter, "Helvetica Neue", Arial, sans-serif`; const w = c.measureText(text).width + 20 * k, h = 26 * k;
    const x = Math.max(w / 2 + 6 * k, Math.min(c.canvas.width - w / 2 - 6 * k, q[0])), y = Math.max(h / 2 + 6 * k, Math.min(c.canvas.height - h / 2 - 6 * k, q[1]));
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.5 * k; c.beginPath(); c.moveTo(...p); c.lineTo(x, y); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(...p, 5 * k, 0, 7); c.fill(); c.fillStyle = '#0a6cf0'; c.beginPath(); c.arc(...p, 3.2 * k, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.95)'; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8 * k; c.shadowOffsetY = 2 * k; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = '#1d1d1f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y + .5 * k);
  };

  const ready = id => { if (!machines[id]) { const m = machines[id] = buildMachine(id), go = () => { m.ok = true }; m.group.visible = false; scene.add(m.group); m.wait = film.prepare(scene, cam).then(go, go) } return machines[id].ok };

  // o: { sex, az, el, zoom, labels, tag, fine }. fine: false leaves out the contact shade and lamp glow, for slower phones. Returns false until that body and machine are ready.
  function draw(canvas, id, t, o = {}) {
    const g = GYM[id], w = canvas.width, h = canvas.height; if (!w || !h || !crew[o.sex]) return false;
    if (athlete !== crew[o.sex]) { if (athlete) athlete.mesh.visible = false; athlete = crew[o.sex]; athlete.mesh.visible = true }
    if (!ready(id)) return false;
    if (shown !== id) { if (shown) machines[shown].group.visible = false; machines[id].group.visible = true; shown = id }
    const j = athlete.pose(g.pose(t)); athlete.light(g.hit, g.loop ? 1 : .3 + .7 * t); machines[id].update(t, j);
    const az = (o.az ?? g.cam.az) * R, el = (o.el ?? g.cam.el) * R, a = new THREE.Vector3(...(o.at || g.cam.at)), dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    for (const tw of machines[id].towers) { const ta = tw.userData.at; tw.visible = !ta || ta.clone().sub(a).setY(0).normalize().dot(dir) < .72 } // step out of the way when the camera is behind it
    const asp = w / h, d = g.cam.d * (o.zoom || 1) * Math.max(1, 1.18 / asp) * 1.12; cam.aspect = asp; cam.updateProjectionMatrix(); cam.position.copy(a).addScaledVector(dir, d); cam.lookAt(a);
    const rt = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az)), put = (l, x, y, z) => l.position.copy(a).addScaledVector(rt, x).addScaledVector(dir, z).add(new THREE.Vector3(0, y, 0));
    put(key, -1.5, 3.4, 2.6); key.target.position.copy(a); put(rim, 2.4, 2.2, -2.6); rim.target.position.copy(a); rim.target.updateMatrixWorld(); put(fill, 2.6, .8, 2);
    const y0 = film.shoot(scene, cam, w, h, o.fine);
    const c = canvas.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(renderer.domElement, 0, y0, w, h, 0, 0, w, h);
    if (o.labels !== false) { const k = o.k || 1; for (const [text, f, ox, dy] of g.tags) { const dx = typeof ox === "function" ? ox(t) : ox, p = f(j, t).project(cam), x = (p.x + 1) / 2 * w, y = (1 - p.y) / 2 * h; label(c, o.tag ? o.tag(text) : text, [x, y], [x + dx * k, y + dy * k], k) } }
    return true;
  }
  return { draw, load, film, wait: id => { ready(id); return machines[id].wait } };
}
