// Free-Align concept viewer: realistic 3D model of each coupling concept, built from primitive parts.
// Units mm, y up, x anterior, z lateral. Pylon top at y=300.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const CFG = window.CONCEPT;
const D = Math.PI / 180;
const host = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 1.4;
const camera = new THREE.PerspectiveCamera(34, 1, 5, 5000);
camera.position.set(430, 500, 600);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 380, 0);
controls.enableDamping = true;
controls.minDistance = 250; controls.maxDistance = 1800;
const sun = new THREE.DirectionalLight(0xffffff, 1.6);
sun.position.set(300, 900, 400); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left: -400, right: 400, top: 400, bottom: -400, near: 100, far: 2000});
scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x8899aa, 0.5));
const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.ShadowMaterial({opacity: 0.22}));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const grid = new THREE.GridHelper(1200, 24, 0x8894a0, 0x8894a0);
grid.material.opacity = 0.18; grid.material.transparent = true; scene.add(grid);

/* ---------- materials ---------- */
const M = {
  ti: () => new THREE.MeshStandardMaterial({color: 0xc3cbd3, metalness: 1, roughness: 0.3}),
  steel: () => new THREE.MeshStandardMaterial({color: 0x9aa3ac, metalness: 1, roughness: 0.22}),
  dark: () => new THREE.MeshStandardMaterial({color: 0x3b4148, metalness: 0.85, roughness: 0.4}),
  anod: () => new THREE.MeshStandardMaterial({color: 0x2f6fd6, metalness: 0.75, roughness: 0.32}),
  carbon: () => new THREE.MeshPhysicalMaterial({color: 0x1c2025, metalness: 0.3, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide}),
  rubber: () => new THREE.MeshStandardMaterial({color: 0x2b2e33, roughness: 0.9}),
  red: () => new THREE.MeshStandardMaterial({color: 0xd8342b, metalness: 0.3, roughness: 0.45}),
  green: () => new THREE.MeshStandardMaterial({color: 0x23a05a, metalness: 0.3, roughness: 0.45}),
  brass: () => new THREE.MeshStandardMaterial({color: 0xc9a24a, metalness: 1, roughness: 0.35}),
  pcb: () => new THREE.MeshStandardMaterial({color: 0xc8202a, roughness: 0.6}),
  resin: () => new THREE.MeshPhysicalMaterial({color: 0xe0a030, roughness: 0.2, transmission: 0.5, transparent: true, opacity: 0.75, thickness: 20}),
  skin: () => new THREE.MeshStandardMaterial({color: 0xd9b59a, roughness: 0.8, transparent: true, opacity: 0.35}),
  membrane: () => new THREE.MeshPhysicalMaterial({color: 0x5a6570, roughness: 0.5, transparent: true, opacity: 0.45, side: THREE.DoubleSide}),
};

/* ---------- part registry ---------- */
const parts = new Map();
function part(name, obj) {
  obj.traverse(o => { if (o.isMesh) { o.userData.part = name; o.castShadow = true; o.receiveShadow = true; } });
  if (!parts.has(name)) parts.set(name, []);
  parts.get(name).push(obj);
  return obj;
}
const grp = (...c) => { const g = new THREE.Group(); c.forEach(x => g.add(x)); return g; };
function cyl(r1, r2, h, mat, seg = 48, y = 0) { const g = new THREE.CylinderGeometry(r2, r1, h, seg); g.translate(0, h / 2 + y, 0); return new THREE.Mesh(g, mat); }
function box(w, h, d, mat, x = 0, y = 0, z = 0) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return new THREE.Mesh(g, mat); }
function sph(r, mat, y = 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat); m.position.y = y; return m; }

/* ---------- common parts ---------- */
function foot() {
  const s = new THREE.Shape();
  s.moveTo(-85, 0); s.lineTo(165, 0); s.quadraticCurveTo(180, 2, 172, 14); s.quadraticCurveTo(110, 30, 40, 62);
  s.lineTo(-30, 70); s.quadraticCurveTo(-80, 70, -90, 40); s.quadraticCurveTo(-95, 8, -85, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: 70, bevelEnabled: true, bevelSize: 6, bevelThickness: 8, bevelSegments: 4, curveSegments: 16});
  g.translate(0, 0, -35);
  return part('Prosthetic foot', new THREE.Mesh(g, M.rubber()));
}
function pyramid(up, mat) {
  const g = new THREE.CylinderGeometry(up ? 7 : 15, up ? 15 : 7, 14, 4); g.rotateY(Math.PI / 4); g.translate(0, 7, 0);
  const p = new THREE.Mesh(g, mat);
  const base = cyl(22, 22, 6, mat);
  if (up) { p.position.y = 6; return grp(base, p); }
  base.position.y = 14; return grp(p, base);
}
function receiver(mat) {
  const g = grp(cyl(24, 24, 16, mat));
  for (let i = 0; i < 4; i++) { const s = cyl(3.5, 3.5, 14, M.steel(), 16); s.rotation.z = Math.PI / 2; s.position.y = 8; s.position.x = 0; const w = grp(s); s.position.x = 18; w.rotation.y = i * Math.PI / 2 + Math.PI / 4; g.add(w); }
  return g;
}
function base(scene) {
  scene.add(foot());
  scene.add(part('Foot pyramid + clamp', grp(pyramid(true, M.ti()).translateY(68), cyl(20, 20, 26, M.dark(), 48, 86))));
  scene.add(part('Pylon tube Ø30', cyl(15, 15, 210, M.ti(), 48, 90)));
  scene.add(part('Pylon top clamp', cyl(20, 20, 22, M.dark(), 48, 278)));
}
function socket(ys) {
  const pts = [[0, 0], [26, 0], [30, 14], [44, 90], [54, 160], [57, 172], [53, 172], [50, 162], [40, 92], [25, 16], [0, 14]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, 64); g.scale(1, 1, 0.86); g.translate(0, ys + 8, 0);
  const limb = new THREE.Mesh(new THREE.CylinderGeometry(50, 36, 150, 40), M.skin()); limb.geometry.scale(1, 1, 0.84); limb.position.y = ys + 120 + 75 - 20;
  return grp(part('Laminated socket', new THREE.Mesh(g, M.carbon())), part('Socket distal plate', cyl(30, 30, 8, M.dark(), 48, ys)), limb);
}

/* ---------- pose ---------- */
function poseMatrix(p, pivot, {rot = true, trans = true} = {}) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot ? p.ab * D : 0, rot ? p.rot * D : 0, rot ? -p.fx * D : 0, 'YXZ'));
  const R = new THREE.Matrix4().makeRotationFromQuaternion(q);
  const t = trans ? [p.ap, p.h || 0, p.ml] : [0, 0, 0];
  return new THREE.Matrix4().makeTranslation(pivot.x + t[0], pivot.y + t[1], pivot.z + t[2]).multiply(R).multiply(new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z));
}
const setM = (o, m) => { o.matrixAutoUpdate = false; o.matrix.copy(m); o.matrixWorldNeedsUpdate = true; };

/* ---------- struts for parallel mechanisms ---------- */
const unitCyl = (r, mat) => { const g = new THREE.CylinderGeometry(r, r, 1, 24); g.translate(0, 0.5, 0); return new THREE.Mesh(g, mat); };
function strut(style) {
  const g = new THREE.Group();
  const hyd = style === 'hyd';
  const lower = unitCyl(hyd ? 11 : 4.5, hyd ? M.dark() : M.steel());
  const upper = unitCyl(hyd ? 5 : 4.5, M.steel());
  const body = unitCyl(hyd ? 12 : 7.5, style === 'hyd' ? M.dark() : M.anod());
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(8, 24, 16), M.dark()), e2 = e1.clone();
  g.add(lower, upper, body, e1, e2);
  let motor = null;
  if (style === 'motor') { motor = box(20, 26, 20, M.red(), 0, 0, 14); g.add(motor); }
  g.userData = {lower, upper, body, e2, motor, hyd};
  return g;
}
const Y = new THREE.Vector3(0, 1, 0);
function placeStrut(s, a, b, bad) {
  const d = b.clone().sub(a), L = d.length();
  s.position.copy(a); s.quaternion.setFromUnitVectors(Y, d.normalize());
  const u = s.userData;
  if (u.hyd) { u.lower.scale.y = L * 0.55; u.upper.position.y = L * 0.5; u.upper.scale.y = L * 0.5; u.body.position.y = L * 0.5 - 14; u.body.scale.y = 18; }
  else { u.lower.scale.y = L * 0.5; u.upper.position.y = L * 0.5; u.upper.scale.y = L * 0.5; u.body.position.y = L * 0.5 - 16; u.body.scale.y = 32; }
  if (u.motor) u.motor.position.y = L * 0.3;
  u.e2.position.y = L;
  u.body.material.color.set(bad ? 0xd8342b : (u.hyd ? 0x3b4148 : 0x2f6fd6));
}
function hexJoints(r, y, angs) { return angs.map(a => new THREE.Vector3(r * Math.cos(a * D), y, r * Math.sin(a * D))); }

/* ---------- loft (printed adapter, resin block) ---------- */
function loftGeometry(p0, n0, r0, p1, n1, r1) {
  const RINGS = 18, SEG = 40, k = p0.distanceTo(p1) * 0.45, pos = [], idx = [];
  const c1 = p0.clone().addScaledVector(n0, k), c2 = p1.clone().addScaledVector(n1, -k);
  const bez = t => { const u = 1 - t; return p0.clone().multiplyScalar(u ** 3).addScaledVector(c1, 3 * u * u * t).addScaledVector(c2, 3 * u * t * t).addScaledVector(p1, t ** 3); };
  let prevX = new THREE.Vector3(1, 0, 0);
  for (let i = 0; i <= RINGS; i++) {
    const t = i / RINGS, c = bez(t), tan = bez(Math.min(1, t + 0.01)).sub(bez(Math.max(0, t - 0.01))).normalize();
    const x = prevX.clone().sub(tan.clone().multiplyScalar(prevX.dot(tan))).normalize(), z = new THREE.Vector3().crossVectors(x, tan).normalize(); prevX = x;
    const r = r0 + (r1 - r0) * (0.5 - 0.5 * Math.cos(Math.PI * t)) + Math.sin(Math.PI * t) * 6;
    for (let j = 0; j <= SEG; j++) { const a = j / SEG * Math.PI * 2; const v = c.clone().addScaledVector(x, Math.cos(a) * r).addScaledVector(z, Math.sin(a) * r * 0.9); pos.push(v.x, v.y, v.z); }
  }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

/* ---------- concept builders: each returns update(p, explode, locked) ---------- */
const B = {};
const exG = () => new THREE.Group();

B.A = root => {
  base(root);
  root.add(part('Tube clamp with pyramid', pyramid(true, M.ti()).translateY(300)));
  const ex1 = exG(), slide = new THREE.Group(), ex2 = exG(), pose = new THREE.Group();
  root.add(ex1); ex1.add(part('Pyramid receiver, 4 set screws', receiver(M.anod()).translateY(318)));
  ex1.add(part('Sliding adapter, fixed plate', box(74, 10, 62, M.dark(), 0, 334)));
  ex1.add(slide);
  slide.add(part('Sliding adapter, moving plate', box(66, 10, 56, M.anod(), 0, 344)));
  slide.add(part('Pyramid receiver, 4 set screws', receiver(M.anod()).translateY(354)));
  slide.add(ex2); ex2.add(pose);
  pose.add(part('Socket pyramid', pyramid(false, M.ti()).translateY(358)), socket(380));
  return (p, e) => { ex1.position.y = e * 40; slide.position.set(p.ap, 0, p.ml); ex2.position.y = e * 60; setM(pose, poseMatrix(p, new THREE.Vector3(0, 366, 0), {trans: false})); };
};

function xySlides(root, y0) {
  root.add(part('Slide base plate', box(84, 10, 74, M.dark(), 0, y0)));
  const X = new THREE.Group(), Yg = new THREE.Group();
  X.add(part('A–P slide carriage (scale)', box(76, 12, 62, M.anod(), 0, y0 + 10)));
  for (let i = -3; i <= 3; i++) X.add(box(1, 3, 2, M.steel(), i * 10, y0 + 22, 32));
  Yg.add(part('M–L slide carriage (scale)', box(64, 12, 70, M.anod(), 0, y0 + 22)));
  X.add(Yg); root.add(X);
  return {X, Yg, top: y0 + 34};
}
B.B = (root, opt = {}) => {
  base(root);
  const ex1 = exG(); root.add(ex1);
  const s = xySlides(ex1, 300);
  s.Yg.add(part('Clamping collar (cup)', cyl(28, 26, 20, M.ti(), 48, s.top)));
  const ring = part('Lock ring + lever', grp(new THREE.Mesh(new THREE.TorusGeometry(29, 3.5, 16, 48), M.red()), box(36, 6, 8, M.red(), 44, -3)));
  ring.rotation.x = Math.PI / 2; ring.position.y = s.top + 14; s.Yg.add(ring);
  const ex2 = exG(), pose = new THREE.Group(); s.Yg.add(ex2); ex2.add(pose);
  const yb = s.top + 26;
  pose.add(part('Ball Ø44', sph(22, M.steel(), yb)), part('Ball stem', cyl(11, 11, 30, M.ti(), 32, yb + 14)), socket(yb + 40));
  let enc = null;
  if (opt.sensors) {
    enc = part('Rotary encoder rings', grp(new THREE.Mesh(new THREE.TorusGeometry(26, 2.5, 12, 48), M.dark())));
    enc.children[0].rotation.x = Math.PI / 2; enc.position.y = s.top + 22; s.Yg.add(enc);
    const imu = part('IMU board (9-DoF)', grp(box(30, 4, 30, M.pcb()), box(10, 2, 10, M.dark(), 0, 4)));
    imu.rotation.z = Math.PI / 2; imu.position.set(-46, yb + 150, 0); pose.add(imu);
    const ant = part('Wireless module', box(14, 6, 22, M.dark(), -50, yb + 120, 0)); pose.add(ant);
  }
  return (p, e, locked) => {
    ex1.position.y = e * 30; s.X.position.x = p.ap; s.Yg.position.z = p.ml; ex2.position.y = e * 70;
    ring.children.forEach(m => m.material.color.set(locked ? 0x23a05a : 0xd8342b));
    setM(pose, poseMatrix(p, new THREE.Vector3(0, yb, 0), {trans: false}));
  };
};
B.E = root => B.B(root, {sensors: true});

B.F = root => {
  base(root);
  const ex1 = exG(); root.add(ex1);
  const s = xySlides(ex1, 300);
  const turn = new THREE.Group(); s.Yg.add(turn);
  turn.add(part('Turntable (rotation scale)', cyl(34, 34, 8, M.ti(), 64, s.top)));
  const Py = 600, R1 = Py - (s.top + 22), R2 = R1 - 16, P = new THREE.Vector3(0, Py, 0);
  const arc = (R, span, mat) => { const g = new THREE.TorusGeometry(R, 6, 12, 80, span * D); g.rotateZ(-Math.PI / 2 - span * D / 2); return new THREE.Mesh(g, mat); };
  const cor = arc(R1, 46, M.dark()); cor.rotation.y = Math.PI / 2; cor.position.copy(P);
  turn.add(part('Coronal arc rail', cor), part('Arc support', box(26, 14, 26, M.dark(), 0, s.top + 8)));
  const abG = new THREE.Group(); turn.add(abG);
  const sag = arc(R2, 46, M.ti()); sag.position.copy(P);
  abG.add(part('Carriage on coronal arc', box(24, 14, 30, M.anod(), 0, Py - R1 + 4)), part('Sagittal arc rail', sag));
  const fxG = new THREE.Group(); abG.add(fxG);
  const ex2 = exG(); fxG.add(ex2);
  ex2.add(part('Carriage on sagittal arc', box(30, 14, 24, M.anod(), 0, Py - R2 + 6)), part('Radial post', cyl(10, 10, R2 - 136, M.ti(), 32, Py - R2 + 18)), socket(Py - 130));
  const pv = part('Remote centre = MPT point', sph(7, M.red(), Py)); turn.add(pv);
  return (p, e) => {
    ex1.position.y = e * 30; s.X.position.x = p.ap; s.Yg.position.z = p.ml; turn.rotation.y = p.rot * D; ex2.position.y = e * 60;
    abG.matrixAutoUpdate = false; abG.matrix.copy(new THREE.Matrix4().makeTranslation(0, Py, 0).multiply(new THREE.Matrix4().makeRotationX(p.ab * D)).multiply(new THREE.Matrix4().makeTranslation(0, -Py, 0)));
    fxG.matrixAutoUpdate = false; fxG.matrix.copy(new THREE.Matrix4().makeTranslation(0, Py, 0).multiply(new THREE.Matrix4().makeRotationZ(-p.fx * D)).multiply(new THREE.Matrix4().makeTranslation(0, -Py, 0)));
  };
};

function hirthRing(y, up, n, mat) {
  const g = grp(cyl(30, 30, 10, mat, 64, up ? y : y + 6));
  for (let i = 0; i < n; i++) {
    const tg = new THREE.BoxGeometry(14, 3.6, 3.6); tg.rotateX(Math.PI / 4);
    const t = new THREE.Mesh(tg, mat); t.position.set(22, up ? y + 10 : y + 6, 0);
    const w = new THREE.Group(); w.add(t); w.rotation.y = (i + (up ? 0 : 0.5)) / n * Math.PI * 2; g.add(w);
  }
  return g;
}
B.G = root => {
  base(root);
  const ex1 = exG(); root.add(ex1);
  ex1.add(part('Lower Hirth ring (36 teeth shown)', hirthRing(300, true, 36, M.steel())));
  const rotG = new THREE.Group(); ex1.add(rotG);
  const ex2 = exG(); rotG.add(ex2);
  ex2.add(part('Upper Hirth ring', hirthRing(316, false, 36, M.ti())));
  ex2.add(part('Coronal serrated saddle', box(70, 12, 70, M.dark(), 0, 332)));
  const abG = new THREE.Group(); ex2.add(abG);
  abG.add(part('Coronal serrated rocker', box(60, 14, 66, M.anod(), 0, 344)));
  for (let i = -5; i <= 5; i++) abG.add(box(60, 2, 2, M.steel(), 0, 343, i * 6));
  const fxG = new THREE.Group(); abG.add(fxG);
  fxG.add(part('Sagittal serrated rocker', box(66, 14, 58, M.ti(), 0, 358)));
  for (let i = -5; i <= 5; i++) fxG.add(box(2, 2, 58, M.steel(), i * 6, 357, 0));
  const bolt = part('Central clamp bolt', cyl(5, 5, 90, M.steel(), 16, 300)); ex2.add(bolt);
  fxG.add(socket(374));
  return (p, e) => {
    const fx = Math.round(p.fx), ab = Math.round(p.ab), rot = Math.round(p.rot / 10) * 10;
    rotG.rotation.y = rot * D; ex1.position.y = e * 10; ex2.position.y = e * 30;
    abG.matrixAutoUpdate = false; abG.matrix.copy(new THREE.Matrix4().makeTranslation(0, 404, 0).multiply(new THREE.Matrix4().makeRotationX(ab * D)).multiply(new THREE.Matrix4().makeTranslation(0, -404, 0)));
    fxG.matrixAutoUpdate = false; fxG.matrix.copy(new THREE.Matrix4().makeTranslation(0, 418, 0).multiply(new THREE.Matrix4().makeRotationZ(-fx * D)).multiply(new THREE.Matrix4().makeTranslation(0, -418, 0)));
    setStatus(`Snapped to teeth: ${fx}° / ${ab}° / ${rot}°`);
  };
};

function hexapod(root, style, {tripod = false} = {}) {
  base(root);
  const ex1 = exG(); root.add(ex1);
  let y0 = 300, slides = null;
  if (tripod) { slides = xySlides(ex1, 300); y0 = slides.top; }
  const holder = tripod ? slides.Yg : ex1;
  holder.add(part('Base ring', cyl(58, 58, 8, M.dark(), 64, y0)));
  const yb = y0 + 12, yt = yb + 58, ys = yt + 14;
  const ang = tripod ? [0, 120, 240] : [15, 105, 135, 225, 255, 345];
  const angT = tripod ? [0, 120, 240] : [45, 75, 165, 195, 285, 315];
  const bj = hexJoints(50, yb, ang), tj = hexJoints(38, yt, angT);
  const ex2 = exG(); holder.add(ex2);
  const pose = new THREE.Group(); ex2.add(pose);
  pose.add(part('Top ring', cyl(46, 46, 8, M.dark(), 64, yt)));
  if (style === 'motor') pose.add(part('Load cell', cyl(32, 32, 10, M.steel(), 48, yt + 8)));
  pose.add(socket(ys + (style === 'motor' ? 10 : 0)));
  const label = tripod ? 'Strut (3-RPS)' : style === 'hyd' ? 'Hydraulic strut' : style === 'motor' ? 'Motorised strut' : 'Turnbuckle strut with scale';
  const S = bj.map(() => { const s = strut(style); holder.add(s); return part(label, s); });
  let valve = null;
  if (style === 'hyd') {
    const man = part('Manifold + lock valve', grp(box(40, 24, 30, M.brass(), 0, 0, 0)));
    valve = box(6, 30, 6, M.red(), 0, 24, 0); man.add(valve); man.position.set(-10, yb - 6, 95); holder.add(man);
    bj.forEach(b => { const c = new THREE.CatmullRomCurve3([b.clone(), b.clone().add(new THREE.Vector3(0, -14, 0)), new THREE.Vector3(-10, yb + 6, 80)]);
      holder.add(part('Hydraulic hoses', new THREE.Mesh(new THREE.TubeGeometry(c, 20, 2.2, 8), M.rubber()))); });
  }
  if (style === 'motor') {
    const ctrl = part('Controller', box(70, 46, 40, M.dark(), 0, 0, 0)); ctrl.position.set(0, 20, 170); root.add(ctrl);
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, yb, 50), new THREE.Vector3(0, 120, 110), new THREE.Vector3(0, 60, 160)]);
    root.add(part('Cable', new THREE.Mesh(new THREE.TubeGeometry(c, 30, 3, 8), M.rubber())));
  }
  const L0 = bj.map((b, i) => b.distanceTo(tj[i]));
  const out = document.getElementById('struts');
  return (p, e, locked) => {
    ex1.position.y = e * 20; ex2.position.y = e * 50;
    if (slides) { slides.X.position.x = p.ap; slides.Yg.position.z = p.ml; }
    const pv = CFG.pivot === 'mpt' ? new THREE.Vector3(0, ys + 130, 0) : new THREE.Vector3(0, (yb + yt) / 2, 0);
    const pp = tripod ? {...p, ap: 0, ml: 0, rot: 0} : p;
    const m = poseMatrix(pp, pv); setM(pose, m);
    let bad = 0, txt = [];
    tj.forEach((t, i) => { const w = t.clone().applyMatrix4(m); const dL = w.distanceTo(bj[i]) - L0[i]; const b = Math.abs(dL) > CFG.stroke; bad += b;
      txt.push(`<span class="${b ? 'bad' : ''}">S${i + 1} ${(dL > 0 ? '+' : '') + dL.toFixed(1)}</span>`);
      placeStrut(S[i], bj[i], w.clone().add(new THREE.Vector3(0, e * 50, 0)), b); });
    if (valve) valve.rotation.y = locked ? Math.PI / 2 : 0, valve.material.color.set(locked ? 0x23a05a : 0xd8342b);
    if (out) out.innerHTML = 'Strut change mm (stroke ±' + CFG.stroke + '): ' + txt.join(' ');
    setStatus(bad ? `${bad} strut(s) beyond stroke` : 'All struts within stroke');
  };
}
B.C = root => hexapod(root, 'turn');
B.H = root => hexapod(root, 'turn', {tripod: true});
B.I = root => hexapod(root, 'motor');
B.J = root => hexapod(root, 'hyd');

function ballSleeve(root, kind) {
  base(root);
  const ex1 = exG(); root.add(ex1);
  ex1.add(part('Pylon cup', cyl(34, 30, 10, M.dark(), 48, 300)));
  const yb = 340;
  let sleeve, grains = null;
  if (kind === 'K') { sleeve = part('Alloy sleeve (Field\'s metal, 62 °C)', cyl(34, 34, 36, M.brass(), 48, 308)); sleeve.material.transparent = true; ex1.add(sleeve);
    ex1.add(part('Heating coil', grp(...[0, 1, 2, 3].map(i => { const t = new THREE.Mesh(new THREE.TorusGeometry(36, 1.8, 8, 48), M.red()); t.rotation.x = Math.PI / 2; t.position.y = 314 + i * 8; return t; })))); }
  else { sleeve = part('Membrane bag', new THREE.Mesh(new THREE.SphereGeometry(40, 48, 32), M.membrane())); sleeve.scale.set(1, 0.75, 1); sleeve.position.y = yb; ex1.add(sleeve);
    const geo = new THREE.SphereGeometry(4.2, 10, 8), mat = M.dark(); grains = new THREE.InstancedMesh(geo, mat, 220); const mm = new THREE.Matrix4(); let n = 0;
    for (let i = 0; n < 220 && i < 5000; i++) { const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1).multiplyScalar(36); v.y *= 0.72; const r = v.length(); if (r > 25 && r < 36) { mm.makeTranslation(v.x, v.y + yb, v.z); grains.setMatrixAt(n++, mm); } }
    ex1.add(part('Granules', grains)); ex1.add(part('Vacuum line + pump', grp(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(30, yb - 10, 20), new THREE.Vector3(80, yb - 30, 60), new THREE.Vector3(110, 60, 90)]), 20, 3, 8), M.rubber()), box(50, 40, 40, M.red(), 110, 30, 90)))); }
  const ex2 = exG(), pose = new THREE.Group(); ex1.add(ex2); ex2.add(pose);
  pose.add(part('Ball Ø44', sph(22, M.steel(), yb)), part('Ball stem', cyl(11, 11, 40, M.ti(), 32, yb + 14)), socket(yb + 50));
  return (p, e, locked) => {
    ex1.position.y = e * 20; ex2.position.y = e * 80;
    setM(pose, poseMatrix({...p, ap: 0, ml: 0}, new THREE.Vector3(0, yb, 0), {trans: false}));
    if (kind === 'K') { sleeve.material.emissive.set(locked ? 0x000000 : 0xff5a1f); sleeve.material.emissiveIntensity = locked ? 0 : 0.55; sleeve.material.opacity = locked ? 1 : 0.7; setStatus(locked ? 'Cooled: alloy solid, joint locked' : 'Heated above 62 °C: alloy liquid, joint free'); }
    else { sleeve.scale.set(locked ? 0.9 : 1, locked ? 0.68 : 0.75, locked ? 0.9 : 1); sleeve.material.opacity = locked ? 0.75 : 0.45; grains.scale.setScalar(locked ? 0.92 : 1); grains.position.y = locked ? yb * 0.08 : 0; setStatus(locked ? 'Vacuum on: granules jammed, joint rigid' : 'Vacuum off: granules flow, joint free'); }
  };
}
B.K = root => ballSleeve(root, 'K');
B.L = root => ballSleeve(root, 'L');

function loftConcept(root, kind) {
  base(root);
  const ys = 400, pose = new THREE.Group(), ex2 = exG(); root.add(ex2); ex2.add(pose); pose.add(socket(ys));
  const mat = kind === 'D' ? M.resin() : M.ti();
  if (kind === 'M') mat.roughness = 0.55;
  const mesh = part(kind === 'D' ? 'Resin block (cures in place)' : 'Printed titanium adapter', new THREE.Mesh(new THREE.BufferGeometry(), mat)); root.add(mesh);
  const wire = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({color: 0x2f6fd6, transparent: true, opacity: 0.5})); if (kind === 'M') root.add(wire);
  if (kind === 'D') {
    const jig = part('Alignment jig', grp(box(16, 640, 16, M.dark(), 0, 0, -120), box(16, 640, 16, M.dark(), 0, 0, 120), box(16, 16, 256, M.dark(), 0, 624, 0), box(30, 20, 30, M.anod(), 0, 604, 0), box(260, 10, 300, M.dark(), 30, 0, 0)));
    jig.position.x = -110; root.add(jig);
  }
  return (p, e, locked) => {
    const m = poseMatrix(p, new THREE.Vector3(0, ys + 130, 0)); setM(pose, m); ex2.position.y = e * 80;
    const p1 = new THREE.Vector3(0, ys, 0).applyMatrix4(m).add(new THREE.Vector3(0, e * 80, 0)), n1 = new THREE.Vector3(0, 1, 0).applyMatrix4(new THREE.Matrix4().extractRotation(m));
    mesh.geometry.dispose(); mesh.geometry = loftGeometry(new THREE.Vector3(0, 289, 0), new THREE.Vector3(0, 1, 0), 21, p1, n1, 30);
    if (kind === 'M') { wire.geometry.dispose(); wire.geometry = new THREE.WireframeGeometry(mesh.geometry); setStatus('Part geometry follows the alignment; export as STL for printing'); }
    else { mat.opacity = locked ? 1 : 0.6; mat.transmission = locked ? 0 : 0.5; mat.color.set(locked ? 0x9c6a1c : 0xe0a030); setStatus(locked ? 'Cured: alignment fixed permanently' : 'Liquid resin: alignment still free'); }
  };
}
B.D = root => loftConcept(root, 'D');
B.M = root => loftConcept(root, 'M');

/* ---------- UI ---------- */
const root = new THREE.Group(); scene.add(root);
const update = B[CFG.id](root);
const P = {fx: 0, ab: 0, ap: 0, ml: 0, rot: 0, h: 0, ...(CFG.start || {})};
let explode = 0, locked = false, auto = false, t0 = 0;
function setStatus(s) { const el = document.getElementById('status'); if (el) el.textContent = s; }
const LBL = {fx: ['Socket flexion', '°'], ab: ['Abduction / adduction', '°'], ap: ['A–P shift', ' mm'], ml: ['M–L shift', ' mm'], rot: ['Rotation (toe-out)', '°'], h: ['Height', ' mm']};
const box2 = document.getElementById('ctl');
box2.innerHTML = CFG.sliders.map(([k, lo, hi]) => `<div class="sl"><label for="s_${k}">${LBL[k][0]} <output id="o_${k}"></output></label><input id="s_${k}" type="range" min="${lo}" max="${hi}" step="${k === 'ap' || k === 'ml' || k === 'h' ? 1 : 0.5}" value="${P[k]}"></div>`).join('')
  + `<div class="sl"><label for="s_ex">Exploded view <output id="o_ex"></output></label><input id="s_ex" type="range" min="0" max="1" step="0.01" value="0"></div>`;
function refresh() {
  CFG.sliders.forEach(([k]) => { document.getElementById('o_' + k).textContent = (P[k] > 0 ? '+' : '') + P[k] + LBL[k][1]; });
  document.getElementById('o_ex').textContent = Math.round(explode * 100) + '%';
  document.querySelectorAll('#ctl input').forEach(i => { if (i.id !== 's_ex') i.disabled = locked && CFG.lockFreezes; });
  setStatus(locked ? 'Locked: ' + CFG.lock[0].toLowerCase() + ' done' : 'Free to adjust');
  update(P, explode, locked);
}
CFG.sliders.forEach(([k]) => document.getElementById('s_' + k).addEventListener('input', e => { P[k] = +e.target.value; refresh(); }));
document.getElementById('s_ex').addEventListener('input', e => { explode = +e.target.value; refresh(); });
const lockB = document.getElementById('lock');
lockB.textContent = CFG.lock[0];
lockB.addEventListener('click', () => { locked = !locked; lockB.textContent = CFG.lock[locked ? 1 : 0]; lockB.classList.toggle('on', locked); refresh(); });
const autoB = document.getElementById('auto');
if (autoB) autoB.addEventListener('click', () => { auto = !auto; autoB.textContent = auto ? 'Stop' : 'Walk cycle'; });
const pivB = document.getElementById('pivot');
if (pivB) pivB.addEventListener('change', e => { CFG.pivot = e.target.value; refresh(); });
document.getElementById('reset').addEventListener('click', () => { Object.assign(P, {fx: 0, ab: 0, ap: 0, ml: 0, rot: 0, h: 0, ...(CFG.start || {})}); CFG.sliders.forEach(([k]) => document.getElementById('s_' + k).value = P[k]); refresh(); });

const legend = document.getElementById('parts');
legend.innerHTML = [...parts.keys()].map(n => `<li tabindex="0" data-p="${n}">${n}</li>`).join('');
function hi(name, on) { (parts.get(name) || []).forEach(o => o.traverse(m => { if (m.isMesh && m.material.emissive) { if (on) { m.userData.e = m.material.emissive.getHex(); m.material.emissive.set(0x3d7cff); m.material.emissiveIntensity = 0.8; } else { m.material.emissive.set(m.userData.e || 0); } } })); }
legend.querySelectorAll('li').forEach(li => { const n = li.dataset.p; ['mouseenter', 'focus'].forEach(ev => li.addEventListener(ev, () => hi(n, true))); ['mouseleave', 'blur'].forEach(ev => li.addEventListener(ev, () => { hi(n, false); refresh(); })); });

const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); });
ro.observe(host);
refresh();
renderer.setAnimationLoop(t => {
  if (auto) { const s = Math.sin(t / 700); P.fx = +(CFG.start?.fx || 0) + s * 6; P.ap = Math.round(s * 8); refresh(); }
  controls.update(); renderer.render(scene, camera);
});
