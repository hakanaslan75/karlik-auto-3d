import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const CARS = window.CARS, SHOP = window.SHOP;
const $ = (id) => document.getElementById(id);
const TEAL = 0x19c3c8;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth <= 640 ? 1.25 : 1.75));   // phones: bloom + mirror are heavy
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('scene').appendChild(renderer.domElement);

const labelRenderer = new CSS2DRenderer({ element: $('labels') });
labelRenderer.setSize(innerWidth, innerHeight);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a1018);
scene.fog = new THREE.Fog(0x0a1018, 60, 160);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 400);
camera.position.set(-22, 5, 34);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.target.set(0, 4, 0);
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 3;
controls.maxDistance = 70;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.35;

// ---------- canvas textures ----------
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

const brickTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9c8f80'; g.fillRect(0, 0, w, h);
  const bw = 128, bh = 42;
  for (let y = 0; y < h; y += bh) for (let x = -bw; x < w; x += bw) {
    const off = (y / bh) % 2 ? bw / 2 : 0, l = rnd(150, 200);
    g.fillStyle = `rgb(${l},${l * 0.93},${l * 0.84})`;
    g.fillRect(x + off + 3, y + 3, bw - 6, bh - 6);
    for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(0,0,0,${rnd(0, .08)})`; g.fillRect(x + off + rnd(3, bw - 6), y + rnd(3, bh - 6), rnd(2, 10), rnd(1, 4)); }
  }
});
brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping;

const marbleTex = canvasTex(2048, 2048, (g, w, h) => {
  g.fillStyle = '#08090a'; g.fillRect(0, 0, w, h);
  const tile = 512;
  for (let ty = 0; ty < h; ty += tile) for (let tx = 0; tx < w; tx += tile) {
    g.fillStyle = `rgba(255,255,255,${rnd(0.0, 0.025)})`; g.fillRect(tx, ty, tile, tile);
    for (let i = 0; i < 9; i++) {
      g.strokeStyle = `rgba(230,230,230,${rnd(0.08, 0.35)})`; g.lineWidth = rnd(0.6, 2.2);
      g.beginPath(); let x = tx + rnd(0, tile), y = ty + rnd(0, tile); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += rnd(-110, 110); y += rnd(-110, 110); g.lineTo(Math.max(tx, Math.min(tx + tile, x)), Math.max(ty, Math.min(ty + tile, y))); }
      g.stroke();
    }
    g.strokeStyle = 'rgba(0,0,0,.9)'; g.lineWidth = 3; g.strokeRect(tx, ty, tile, tile);
  }
});
marbleTex.wrapS = marbleTex.wrapT = THREE.RepeatWrapping;

function drawLogo(g, w, h, glow = true) {
  g.clearRect(0, 0, w, h);
  const cx = w / 2, s = h / 260;
  g.save(); g.translate(cx, 0); g.scale(s, s);
  if (glow) { g.shadowColor = '#19c3c8'; g.shadowBlur = 18; }
  // wings
  g.strokeStyle = '#19c3c8'; g.lineCap = 'round';
  for (const dir of [-1, 1]) for (let i = 0; i < 5; i++) {
    g.lineWidth = 9 - i; g.beginPath();
    g.moveTo(dir * 40, 70 + i * 9);
    g.quadraticCurveTo(dir * (95 + i * 6), 40 + i * 12, dir * (150 - i * 14), 20 + i * 16);
    g.stroke();
  }
  // hexagon + K
  g.lineWidth = 7; g.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(Math.cos(a) * 38, 72 + Math.sin(a) * 38); }
  g.closePath(); g.stroke();
  g.fillStyle = '#19c3c8'; g.font = 'bold 46px Segoe UI, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('K', 0, 74);
  g.font = '800 74px Segoe UI, Arial'; g.fillText('KARLIK', 0, 170);
  g.shadowBlur = 0; g.fillStyle = '#c9d2d6'; g.font = '300 34px Segoe UI, Arial';
  g.fillText('A   U   T   O', 0, 228);
  g.restore();
}
const logoTex = canvasTex(1024, 512, (g, w, h) => drawLogo(g, w, h));

const windowsTex = canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = '#1b1f24'; g.fillRect(0, 0, w, h);
  const cols = 8, rows = 16, cw = w / cols, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const lit = Math.random() < 0.38;
    g.fillStyle = lit ? `hsl(${rnd(30, 45)},${rnd(50, 80)}%,${rnd(55, 72)}%)` : '#0c0f13';
    g.fillRect(c * cw + 9, r * rh + 12, cw - 18, rh - 22);
    g.fillStyle = '#2a3036'; g.fillRect(c * cw + 4, r * rh + rh - 9, cw - 8, 5); // balcony line
  }
});
const windowsEmit = windowsTex.clone(); windowsEmit.needsUpdate = true;

// ---------- layout ----------
const PER_ROW = 4, ROW_GAP = 6.2, COL_GAP = 6.6;
const rows = Math.ceil(CARS.length / PER_ROW);
const W = 30, H = 4.6, D = Math.max(20, rows * ROW_GAP + 6.5);   // showroom inner size
// outdoor forecourt where the cars are displayed
// portrait phones get 2 cars per row (more rows) so the tall screen is used and the cars come out bigger
const LOT_PER = innerWidth <= 640 && innerHeight > innerWidth ? 2 : PER_ROW, LOT_ROWS = Math.ceil(CARS.length / LOT_PER);
const LOT_GAP = 6.8, LOT_ROW0 = 5.2, LOT_ROWGAP = 7.2, LOT_Z = LOT_ROW0 + (LOT_ROWS - 1) * LOT_ROWGAP + 5, LOT_W = LOT_PER * LOT_GAP + 4;
const X0 = -W / 2, X1 = W / 2, ZB = -D, ZF = 0;

// ---------- materials ----------
const M = {
  brick: new THREE.MeshStandardMaterial({ map: brickTex, bumpMap: brickTex, bumpScale: 2.5, roughness: 0.9 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x15191c, roughness: 0.55, metalness: 0.3 }),
  teal: new THREE.MeshStandardMaterial({ color: 0x0d5e63, roughness: 0.35, metalness: 0.4 }),
  ceiling: new THREE.MeshStandardMaterial({ color: 0x0b0d0f, roughness: 0.8 }),
  led: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2.4 }),
  ledTeal: new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 2.2 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x1d2226, roughness: 0.3, metalness: 0.9 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x9fc4c8, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false }),
  concrete: new THREE.MeshStandardMaterial({ color: 0x8a8e91, roughness: 0.95 }),
  asphalt: new THREE.MeshStandardMaterial({ color: 0x1c1f22, roughness: 0.85 }),
  facade: new THREE.MeshStandardMaterial({ map: windowsTex, emissiveMap: windowsEmit, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.8 }),
  plaster: new THREE.MeshStandardMaterial({ color: 0xd9d5cf, roughness: 0.9 }),
};

const box = (w, h, d, mat, x, y, z, parent = scene) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
};

// ---------- floor: mirror + marble ----------
const mirror = new Reflector(new THREE.PlaneGeometry(W, D), {
  textureWidth: innerWidth * 0.5, textureHeight: innerHeight * 0.5, color: 0x8a8a8a,
});
mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, 0, ZB / 2); scene.add(mirror);
marbleTex.repeat.set(W / 4, D / 4);
const marble = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({
  map: marbleTex, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.78,
}));
marble.rotation.x = -Math.PI / 2; marble.position.set(0, 0.004, ZB / 2); marble.receiveShadow = true; scene.add(marble);

// ---------- showroom shell ----------
brickTex.repeat.set(W / 4, H / 4 * 1.2);
const backWall = box(W, H, 0.3, M.brick, 0, H / 2, ZB - 0.15);
const sideMat = M.brick.clone(); sideMat.map = brickTex.clone(); sideMat.map.repeat.set(D / 4, H / 4 * 1.2); sideMat.map.needsUpdate = true;
box(0.3, H, D, sideMat, X0 - 0.15, H / 2, ZB / 2);
box(0.3, H, D, sideMat, X1 + 0.15, H / 2, ZB / 2);
box(W + 0.6, 0.3, D, M.ceiling, 0, H + 0.15, ZB / 2);

// teal vertical panels on side walls (like the real shop)
for (const sx of [X0 + 0.2, X1 - 0.2]) for (let z = ZB + 2; z < ZF - 1; z += 2.4) {
  box(0.12, H - 0.4, 1.6, M.teal, sx, H / 2, z);
  box(0.06, H - 0.6, 0.05, M.ledTeal, sx + Math.sign(-sx) * 0.08, H / 2, z + 0.85);
}

// logo on back wall
const logoMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), new THREE.MeshStandardMaterial({
  map: logoTex, emissiveMap: logoTex, emissive: 0xffffff, emissiveIntensity: 1.1, transparent: true,
}));
logoMesh.position.set(0, 2.9, ZB + 0.02); scene.add(logoMesh);
box(7.4, 1.4, 0.15, M.dark, 0, 0.7, ZB + 0.08);           // dark wainscot under logo
const backLight = new THREE.PointLight(TEAL, 6, 8, 2); backLight.position.set(0, 3, ZB + 1.2); scene.add(backLight);

// hexagonal LED ceiling
function hexRing(r, tube, mat) {
  const pts = []; for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3; pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const path = new THREE.CurvePath(); for (let i = 0; i < 6; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  return new THREE.Mesh(new THREE.TubeGeometry(path, 60, tube, 6, true), mat);
}
const hexR = 1.25, hexDX = hexR * 3, hexDZ = hexR * Math.sqrt(3);
for (let iz = 0; ZB + 1.6 + iz * hexDZ < ZF - 1; iz++) for (let ix = -6; ix <= 6; ix++) {
  const x = ix * hexDX + (iz % 2 ? hexDX / 2 : 0), z = ZB + 1.6 + iz * hexDZ;
  if (x < X0 + 1.4 || x > X1 - 1.4) continue;
  const ring = hexRing(hexR * 0.86, 0.035, M.led); ring.position.set(x, H - 0.02, z); scene.add(ring);
}
// actual light sources for the cars (hex LEDs are visual)
scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x101010, 0.35));
for (const x of [-9, 9]) {   // the cars are outside now; the empty room just needs a soft glow
  const l = new THREE.SpotLight(0xffffff, 18, 16, Math.PI / 2.6, 0.8, 1.6);
  l.position.set(x, H - 0.1, ZB / 2); l.target.position.set(x, 0, ZB / 2); scene.add(l, l.target);
}
// forecourt floodlights: one per car, high on masts, plus one shadow caster over the whole lot
for (let i = 0; i < CARS.length; i++) {
  const p = slotPos(i);
  const l = new THREE.SpotLight(0xfff4e8, 110, 22, Math.PI / 4.6, 0.55, 1.3);
  l.position.set(p.x, 9, p.z + 2.5); l.target.position.set(p.x, 0, p.z); scene.add(l, l.target);
}
{
  const sh = new THREE.DirectionalLight(0xdfe8ff, 0.9); sh.position.set(-8, 24, LOT_Z + 10); sh.target.position.set(0, 0, LOT_Z / 2);
  sh.castShadow = true; sh.shadow.mapSize.set(2048, 2048); sh.shadow.bias = -0.0004;
  Object.assign(sh.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 60 }); scene.add(sh, sh.target);
}
// light masts on the forecourt edges (visual)
for (const x of [-LOT_W / 2 - 0.6, LOT_W / 2 + 0.6]) for (const z of [2.5, LOT_Z - 3]) {
  box(0.18, 9, 0.18, M.frame, x, 4.5, z);
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4e8, emissiveIntensity: 5 }));
  head.position.set(x - Math.sign(x) * 0.5, 9, z); scene.add(head);
}

// ---------- glass front + sliding doors ----------
const front = new THREE.Group(); scene.add(front);
const doorW = 2.4;
for (let x = X0; x < X1 - 0.01; x += 3) {
  const w = 3;
  if (Math.abs(x + w / 2) < doorW) continue;              // door gap
  const g = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, H - 0.2), M.glass); g.position.set(x + w / 2, H / 2, ZF); front.add(g);
  box(0.12, H, 0.14, M.frame, x, H / 2, ZF, front);
}
box(0.12, H, 0.14, M.frame, X1, H / 2, ZF, front);
box(W, 0.14, 0.16, M.frame, 0, H - 0.07, ZF, front);
box(W, 0.1, 0.16, M.frame, 0, 0.05, ZF, front);
const doors = [-1, 1].map((s) => {
  const d = new THREE.Group();
  const g = new THREE.Mesh(new THREE.PlaneGeometry(doorW - 0.08, H - 0.5), M.glass); g.position.y = (H - 0.5) / 2; d.add(g);
  box(0.06, H - 0.5, 0.06, M.frame, s * (doorW / 2 - 0.03), (H - 0.5) / 2, 0, d);
  box(0.04, 1.0, 0.04, M.frame, -s * (doorW / 2 - 0.25), 1.1, 0.05, d);
  d.position.set(s * doorW / 2, 0.1, ZF + 0.05); d.userData.s = s; scene.add(d); return d;
});
let doorOpen = 0, doorTarget = 0;

// ---------- residential block above (Kayaşehir C6 Blok) ----------
const towerH = 34, towerW = W + 6, towerD = D + 4;
const facadeMats = [];
for (const [w, d, x, z, ry] of [[towerW, towerD, 0, ZB / 2, 0]]) {
  const geo = new THREE.BoxGeometry(w, towerH, d);
  const tex = (rep) => { const t = windowsTex.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, 2); t.needsUpdate = true; return t; };
  const fm = (rep) => { const m = M.facade.clone(); m.map = tex(rep); m.emissiveMap = tex(rep); return m; };
  const mats = [fm(d / 9), fm(d / 9), M.concrete, M.concrete, fm(w / 9), fm(w / 9)];
  const t = new THREE.Mesh(geo, mats); t.position.set(x, H + 0.3 + towerH / 2, z); t.castShadow = true; scene.add(t);
}
box(towerW + 0.6, 0.6, towerD + 0.6, M.plaster, 0, H + 0.3, ZB / 2);   // slab above shop
box(towerW + 0.6, 0.8, towerD + 0.6, M.plaster, 0, H + 0.6 + towerH, ZB / 2);
// shop fascia + illuminated sign
const slabFront = ZB / 2 + (towerD + 0.6) / 2;
box(towerW + 0.8, 1.6, 0.4, M.dark, 0, H + 0.35, slabFront + 0.2);
const signTex = canvasTex(2048, 256, (g, w, h) => {
  g.fillStyle = '#0b0e10'; g.fillRect(0, 0, w, h);
  const lg = document.createElement('canvas'); lg.width = 512; lg.height = 256; drawLogo(lg.getContext('2d'), 512, 256);
  g.drawImage(lg, w / 2 - 256, 0);
  g.fillStyle = '#19c3c8'; g.fillRect(0, h - 6, w, 6);
});
const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.5), new THREE.MeshStandardMaterial({ map: signTex, emissiveMap: signTex, emissive: 0xffffff, emissiveIntensity: 2.2 }));
sign.position.set(0, H + 0.35, slabFront + 0.41); scene.add(sign);
// canopy downlights under the overhang
for (let x = -12; x <= 12; x += 6) {
  const l = new THREE.SpotLight(0xffffff, 25, 9, Math.PI / 4, 0.8, 1.6); l.position.set(x, H - 0.05, 1.2); l.target.position.set(x, 0, 1.6); scene.add(l, l.target);
}
// side pylon sign
const pylon = new THREE.Group(); pylon.position.set(X1 + 3.5, 0, 4); scene.add(pylon);
box(0.5, 6.5, 0.5, M.frame, 0, 3.25, 0, pylon);
const pSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshStandardMaterial({ map: logoTex, emissiveMap: logoTex, emissive: 0xffffff, emissiveIntensity: 2, transparent: true, side: THREE.DoubleSide }));
const pBack = box(3.4, 1.8, 0.2, M.dark, 0, 6.4, 0, pylon);
pSign.position.set(0, 6.4, 0.11); pylon.add(pSign);
const pSign2 = pSign.clone(); pSign2.position.z = -0.11; pSign2.rotation.y = Math.PI; pylon.add(pSign2);

// ---------- street ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), M.asphalt); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; scene.add(ground);
// open-air forecourt in front of the glass: the cars stand out here (z 0 … LOT_Z)
const walk = new THREE.Mesh(new THREE.PlaneGeometry(120, LOT_Z), new THREE.MeshStandardMaterial({ color: 0x3c4044, roughness: 0.55, metalness: 0.1 }));   // dark, slightly glossy paving: no glare under the floodlights walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.06, LOT_Z / 2); walk.receiveShadow = true; scene.add(walk);
box(120, 0.18, 0.3, M.concrete, 0, 0.09, LOT_Z);
const lineMat = new THREE.MeshBasicMaterial({ color: 0xd8d8c8 });
for (let x = -60; x < 60; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.15), lineMat); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.0, LOT_Z + 6); scene.add(l); }
// teal forecourt border + centre walkway to the door
const edgeMat = new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0.55 });
for (const [w, d, x, z] of [[LOT_W, 0.08, 0, LOT_Z - 0.6], [0.08, LOT_Z - 1.2, -LOT_W / 2, LOT_Z / 2], [0.08, LOT_Z - 1.2, LOT_W / 2, LOT_Z / 2], [0.06, LOT_Z - 1.2, -1.3, LOT_Z / 2], [0.06, LOT_Z - 1.2, 1.3, LOT_Z / 2]]) {
  const e = new THREE.Mesh(new THREE.PlaneGeometry(w, d), edgeMat); e.rotation.x = -Math.PI / 2; e.position.set(x, 0.075, z); scene.add(e);
}
// street lamps (along the kerb, clear of the cars)
for (const x of [-36, -22, 22, 36]) {
  const g = new THREE.Group(); g.position.set(x, 0, LOT_Z - 0.6); scene.add(g);
  box(0.16, 7, 0.16, M.frame, 0, 3.5, 0, g); box(1.6, 0.12, 0.2, M.frame, 0, 7, 0.6, g);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.06, 0.3), new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffc070, emissiveIntensity: 6 }));
  bulb.position.set(0.5, 6.93, 0.6); g.add(bulb);
  const pl = new THREE.SpotLight(0xffc98a, 120, 22, Math.PI / 3, 0.6, 1.5); pl.position.set(0.5, 6.9, 0.6); pl.target.position.set(0.5, 0, 1.5); g.add(pl, pl.target);
}
// trees
const leaf = new THREE.MeshStandardMaterial({ color: 0x1f3a26, roughness: 1 });
for (const [x, z] of [[-30, 5], [-20, 3], [24, 9], [32, 4]]) {
  const t = new THREE.Group(); t.position.set(x, 0, z); scene.add(t);
  box(0.25, 2.2, 0.25, new THREE.MeshStandardMaterial({ color: 0x3b2b1e }), 0, 1.1, 0, t);
  const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), leaf); c.position.y = 3.2; c.castShadow = true; t.add(c);
}
// moon light
const moon = new THREE.DirectionalLight(0x8fa8d0, 0.5); moon.position.set(-30, 50, 40); scene.add(moon);

// ---------- environment from inside the showroom (real LED reflections on paint) ----------
function bakeEnv() {
  const rt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const cc = new THREE.CubeCamera(0.1, 100, rt); cc.position.set(0, 2.2, ZB / 2); scene.add(cc);
  const vis = []; carRoot.visible = false; mirror.visible = false;
  cc.update(renderer, scene);
  carRoot.visible = true; mirror.visible = true;
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromCubemap(rt.texture).texture;
  scene.environmentIntensity = 0.55;
  rt.dispose(); pm.dispose(); scene.remove(cc);
}

// ---------- cars ----------
const carRoot = new THREE.Group(); scene.add(carRoot);
const slots = [];   // { car, group, turntable, ring, label, base }
function slotPos(i) {
  const r = Math.floor(i / LOT_PER), c = i % LOT_PER, n = Math.min(LOT_PER, CARS.length - r * LOT_PER);
  // outside on the forecourt: two rows, a walkway to the door in the middle, every car nosed toward the street
  const off = (c - (n - 1) / 2) * LOT_GAP;
  const x = off + Math.sign(off) * 1.0, z = LOT_ROW0 + r * LOT_ROWGAP;
  const yaw = Math.atan2(0 - x, 40 - z) * 0.6;
  return { x, z, yaw };
}

function makePaint(hex) {
  const c = new THREE.Color(hex);
  const hsl = {}; c.getHSL(hsl);
  return new THREE.MeshPhysicalMaterial({
    color: c, metalness: hsl.l > 0.85 ? 0.15 : 0.6, roughness: 0.32,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.3,
  });
}

function prepareModel(gltf, length = 4.5, opts = {}) {
  const m = gltf.scene;
  // normalize: length along Z, ~4.5 m, wheels on floor
  let b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3());
  if (s.x > s.z) m.rotation.y = Math.PI / 2;
  m.updateMatrixWorld(true);
  b = new THREE.Box3().setFromObject(m); s = b.getSize(new THREE.Vector3());
  if (opts.flip) m.rotation.y += Math.PI;
  m.updateMatrixWorld(true);
  b = new THREE.Box3().setFromObject(m); s = b.getSize(new THREE.Vector3());
  const k = length / Math.max(s.x, s.z); m.scale.multiplyScalar(k);
  m.updateMatrixWorld(true);
  b = new THREE.Box3().setFromObject(m); const ctr = b.getCenter(new THREE.Vector3());
  m.position.x -= ctr.x; m.position.z -= ctr.z; m.position.y -= b.min.y;
  const wrap = new THREE.Group(); wrap.add(m);
  m.traverse((o) => {
    if (o.isLine || o.isLineSegments || o.isPoints) { o.visible = false; return; }   // SketchUp edge lines
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    const n = (o.material && o.material.name) || '';
    if (/Khronos|Emblem|License|COLIDER|collider/i.test(o.name) || /^License$|COLIDER/i.test(n)) o.visible = false;   // hide sample logos/plate
    const fx = opts.fix && opts.fix[n];   // per-model material corrections (tyres, glass…)
    if (fx) {
      o.material = o.material.clone();
      if (fx.color) o.material.color.set(fx.color);
      if (fx.map === false) o.material.map = null;
      if (fx.roughness != null) o.material.roughness = fx.roughness;
      if (fx.metalness != null) o.material.metalness = fx.metalness;
      if (fx.opacity != null) { o.material.transparent = true; o.material.opacity = fx.opacity; o.material.depthWrite = false; }
    }
    if (opts.paint && opts.paint.length) { if (opts.paint.includes(n)) o.userData.paint = 1; }
    else if (opts.exact) { if (/paint|body|carpaint|exterior|lack/i.test(n) && !/glass|chrome|black|interior/i.test(n)) o.userData.paint = 1; }
    else if (/^Paint 1/.test(n)) o.userData.paint = 1;
    else if (/^Paint 2/.test(n)) o.userData.paint = 2;
  });
  return wrap;
}

function buildCars(template) {
  CARS.forEach((car, i) => {
    const p = slotPos(i);
    const g = new THREE.Group(); g.position.set(p.x, 0, p.z); carRoot.add(g);
    // turntable platform with teal edge
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.1, 0.12, 64), new THREE.MeshStandardMaterial({ color: 0x0c0f11, roughness: 0.3, metalness: 0.6 }));
    base.position.y = 0.06; base.receiveShadow = true; g.add(base);
    const ringMat = new THREE.MeshStandardMaterial({ color: TEAL, emissive: TEAL, emissiveIntensity: 1.2 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.025, 8, 96), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = 0.12; g.add(ring);
    const turntable = new THREE.Group(); turntable.position.y = 0.12; turntable.rotation.y = p.yaw; g.add(turntable);
    const p1 = makePaint(car.color), p2 = makePaint(car.color); p2.color.multiplyScalar(0.55);
    let model;
    if (car.type === 'moto') model = makePhotoStand(car);
    else { model = template.clone(true); model.traverse((o) => { if (o.isMesh && o.userData.paint) o.material = o.userData.paint === 1 ? p1 : p2; }); }
    turntable.add(model);
    // label
    label_y = car.type === 'moto' ? STAND_Y + STAND_H / 2 + 0.35 : 2.15;
    const el = document.createElement('div'); el.className = 'tag';
    el.innerHTML = `${car.title}<b>${fmtPrice(car.price)}</b>`;
    el.onclick = () => select(i);
  el.style.visibility = 'hidden'; el.style.pointerEvents = 'none';   // (CSS2DRenderer rewrites display every frame) no name/price tags floating over the cars (details are in the cards and the panel)
    const label = new CSS2DObject(el); label.position.set(0, car.type === 'moto' ? label_y : 0.3, car.type === 'moto' ? 0 : 3.6); g.add(label);   // cars: on the platform's street-side edge, so the top-down view sees the car
    g.userData.idx = i;
    slots.push({ car, group: g, turntable, ring, ringMat, paints: [p1, p2], label, yaw: p.yaw, stand: model.userData.stand, model,
      len: 4.5, h: model.userData.stand ? 0 : new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()).y, front: car.glb ? 1 : TEMPLATE_FRONT });
  });
}

let label_y = 2.15;
const TEMPLATE_FRONT = 1;   // which local Z end is the nose of the generic model (+1 / -1)
// lit display stand showing the real listing photo (used for motorcycles)
const STAND_W = 2.6, STAND_H = 1.95, STAND_Y = 1.45;
function makePhotoStand(car) {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0d1012, roughness: 0.3, metalness: 0.7 });
  const b = (w, h, d, m, x, y, z) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  b(STAND_W + 0.16, STAND_H + 0.16, 0.08, frameMat, 0, STAND_Y, 0);
  b(0.08, STAND_Y - STAND_H / 2, 0.08, frameMat, 0, (STAND_Y - STAND_H / 2) / 2, -0.02);
  b(0.9, 0.04, 0.5, frameMat, 0, 0.02, 0);
  const edge = new THREE.Mesh(new THREE.PlaneGeometry(STAND_W + 0.3, STAND_H + 0.3), new THREE.MeshBasicMaterial({ color: TEAL, transparent: true, opacity: 0.35 }));
  edge.position.set(0, STAND_Y, -0.05); edge.rotation.y = Math.PI; g.add(edge);
  const img = document.createElement('img');
  img.src = car.photos[0]; img.referrerPolicy = 'no-referrer'; img.className = 'stand-img';
  img.onclick = () => select(CARS.indexOf(car));
  const obj = new CSS2DObject(img); obj.position.set(0, STAND_Y, 0.05); g.add(obj);
  g.userData.stand = { obj, img };
  return g;
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function updateStands() {
  slots.forEach((s) => {
    const st = s.stand; if (!st) return;
    s.turntable.rotation.y = Math.atan2(camera.position.x - s.group.position.x, camera.position.z - s.group.position.z);
    st.obj.getWorldPosition(_a); _b.copy(_a); _a.y += STAND_H / 2; _b.y -= STAND_H / 2;
    _a.project(camera); _b.project(camera);
    const hpx = Math.abs(_a.y - _b.y) * innerHeight / 2;
    const visible = _a.z < 1 && hpx > 8;
    st.img.style.display = visible ? '' : 'none';
    st.img.style.height = hpx + 'px'; st.img.style.width = hpx * STAND_W / STAND_H + 'px';
  });
}
const fmtPrice = (p) => (p ? p.toLocaleString('tr-TR') + ' TL' : 'Fiyat için arayın');
const fmtKm = (k) => (k ? k.toLocaleString('tr-TR') + ' km' : '—');

// ---------- camera tweens ----------
let tween = null;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function flyTo(pos, target, dur = 2.2, via = null) {
  tween = { t: 0, dur, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...pos), t1: new THREE.Vector3(...target), via: via && new THREE.Vector3(...via) };
  controls.enabled = false; controls.autoRotate = false;
}
function stepTween(dt) {
  if (!tween) return;
  tween.t = Math.min(1, tween.t + dt / tween.dur); const e = ease(tween.t);
  if (tween.via) {   // quadratic bezier through door
    const a = tween.p0.clone().lerp(tween.via, e), b = tween.via.clone().lerp(tween.p1, e);
    camera.position.copy(a.lerp(b, e));
  } else camera.position.lerpVectors(tween.p0, tween.p1, e);
  controls.target.lerpVectors(tween.t0, tween.t1, e);
  if (tween.t >= 1) { tween = null; controls.enabled = true; }
}

// ---------- state / UI ----------
let mode = 'outside', current = -1, viewShift = 0, viewShiftTarget = 0;
function setInsideLimits(on) {
  controls.maxDistance = on ? 75 : 70;
  controls.minDistance = on ? 2.5 : 3;
  controls.maxPolarAngle = on ? Math.PI * 0.47 : Math.PI * 0.49;
}
// high, wide shot over the forecourt: far enough back that every car fits, also on a narrow portrait phone
function overview() {
  const tgt = new THREE.Vector3(0, 0, LOT_Z / 2 + (innerWidth <= 640 ? 3.5 : 2.5));   // aim a bit in front of the lot centre: the card strip covers the bottom of the screen
  const hHalf = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
  const halfW = LOT_W / 2 + 1, halfD = LOT_Z / 2 + 3, pitch = LOT_PER < PER_ROW ? 64 : 52;
  const d = Math.max(halfW / Math.tan(hHalf), halfD * Math.sin(THREE.MathUtils.degToRad(pitch)) * 1.05 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.05;
  const dir = new THREE.Vector3(0, Math.sin(THREE.MathUtils.degToRad(pitch)), Math.cos(THREE.MathUtils.degToRad(pitch)));   // looking down
  return [tgt.clone().addScaledVector(dir, d).toArray(), tgt.toArray()];
}
function enter() {
  $('intro').style.opacity = 0; setTimeout(() => ($('intro').style.display = 'none'), 800);
  doorTarget = 1; mode = 'inside';
  const [op, ot] = overview();
  flyTo(op, ot, 3.0);   // rise above the forecourt: every car in frame
  setTimeout(() => { $('labels').classList.remove('hide-tags'); $('strip').classList.remove('off'); $('hint').style.opacity = 1; setTimeout(() => ($('hint').style.opacity = 0), 6000); }, 3000);
  setTimeout(() => (doorTarget = 0), 4200);
  setInsideLimits(true);
}
function goOutside() {
  closeDetail(); mode = 'outside'; doorTarget = 1; setTimeout(() => (doorTarget = 0), 3000);
  $('labels').classList.add('hide-tags'); $('strip').classList.add('off');
  setInsideLimits(false);
  flyTo([-20, 5, 32], [0, 4, 0], 3, [0, 2.2, 8]);
  setTimeout(() => (controls.autoRotate = true), 3100);
}
function goShowroom() {
  closeDetail();
  if (mode === 'outside') return enter();
  leaveInspect(); current = -1; viewShiftTarget = 0;
  const [op, ot] = overview(); flyTo(op, ot, 1.6);
}

function select(i) {
  leaveInspect();
  if (mode === 'outside') { mode = 'inside'; doorTarget = 1; setTimeout(() => (doorTarget = 0), 4000); $('intro').style.display = 'none'; $('labels').classList.remove('hide-tags'); $('strip').classList.remove('off'); setInsideLimits(true); }
  current = (i + CARS.length) % CARS.length;
  const s = slots[current], gp = s.group.position;
  const side = gp.x >= 0 ? -1 : 1;
  const near = innerWidth <= 640 ? 0.72 : 1;   // phones: come closer, the portrait lens is wider
  const cam = new THREE.Vector3(gp.x + side * 4.8 * near, 2.6 * (near < 1 ? 0.9 : 1), gp.z + 6.8 * near);
  cam.z = Math.max(cam.z, ZF + 1.2);   // stay in front of the glass
  const dir = new THREE.Vector3(gp.x, 0.8, gp.z).sub(cam).setY(0).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0));
  const shift = 0;
  const tgt = new THREE.Vector3(gp.x, 0.8, gp.z).addScaledVector(right, shift);
  cam.addScaledVector(right, shift);
  flyTo(cam.toArray(), tgt.toArray(), 1.8);
  // the chosen car alone, straight into 3D: hide the others, orbit limits close around it
  slots.forEach((o, k) => (o.group.visible = k === current));
  controls.minDistance = 2.2; controls.maxDistance = 16; controls.maxPolarAngle = Math.PI * 0.47;
  slots.forEach((o, k) => { o.ringMat.emissiveIntensity = k === current ? 4 : 1.2; o.label.element.style.opacity = k === current ? 0 : ''; });
  document.querySelectorAll('.card').forEach((c, k) => c.classList.toggle('on', k === current));
  fillDetail(s.car);
  $('detail').classList.add('open');
  // keep the car left of the panel (desktop) or above the bottom sheet (phone)
  viewShiftTarget = innerWidth > 640 ? $('detail').offsetWidth / 2 + 10 : $('detail').offsetHeight / 2;
}
// ---------- inspect: free orbit + preset views (front / back / sides / top / interior) ----------
let viewMode = '';
const cabinLight = new THREE.PointLight(0xfff1e0, 2.2, 2.6, 1.6);   // soft dome light, only on in interior view
cabinLight.intensity = 0; scene.add(cabinLight);   // toggled by intensity (visibility changes would recompile every shader)
function setNear(n) { if (camera.near !== n) { camera.near = n; camera.updateProjectionMatrix(); } }
function viewCar(kind) {
  if (current < 0) return; const s = slots[current]; if (s.stand) return;
  s.turntable.updateMatrixWorld(true);
  const L = s.len, CH = s.h || 1.45, W = L * 0.42, f = s.front;
  const P = {
    front:  [[0, CH * 0.55, f * (L / 2 + 3.4)], [0, CH * 0.45, 0]],
    back:   [[0, CH * 0.6, -f * (L / 2 + 3.4)], [0, CH * 0.45, 0]],
    left:   [[f * (W / 2 + 4.2), CH * 0.55, 0], [0, CH * 0.45, 0]],
    right:  [[-f * (W / 2 + 4.2), CH * 0.55, 0], [0, CH * 0.45, 0]],
    top:    [[f * 2.6, CH + 4.2, f * 3.2], [0, CH * 0.3, 0]],
    // driver's eye (left-hand drive), looking ahead over the wheel; a listing can override with eye: [x, y, z] in metres
    inside: s.car.eye
      ? [[f * s.car.eye[0], s.car.eye[1], f * s.car.eye[2]], [f * s.car.eye[0], s.car.eye[1] - 0.1, f * (s.car.eye[2] + 0.75)]]
      : [[f * W * 0.19, CH * 0.79, -f * L * 0.03], [f * W * 0.19, CH * 0.71, f * L * 0.13]],
  }[kind];
  if (!P) return;
  const pos = s.turntable.localToWorld(new THREE.Vector3(...P[0])), tgt = s.turntable.localToWorld(new THREE.Vector3(...P[1]));
  viewMode = kind;
  const inside = kind === 'inside';
  if (!inside) {   // narrow portrait screens see less side-to-side: step back so the whole car fits
    const k = THREE.MathUtils.clamp(0.74 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect), 1, 1.75);
    pos.sub(tgt).multiplyScalar(k).add(tgt);
    pos.z = Math.max(pos.z, ZF + 0.7);   // never through the shop front
  }
  setNear(inside ? 0.02 : 0.1);
  slots.forEach((o, k) => (o.group.visible = k === current));   // focus: neighbours would block side views
  $('labels').classList.toggle('in-car', inside);   // floating tags would show through the cabin
  cabinLight.intensity = inside ? 2.2 : 0; if (inside) cabinLight.position.copy(pos).add(new THREE.Vector3(0, 0.12, 0));
  controls.minDistance = inside ? 0.05 : 2.2; controls.maxDistance = inside ? 0.8 : 16;
  controls.maxPolarAngle = inside ? Math.PI * 0.85 : Math.PI * 0.47;
  flyTo(pos.toArray(), tgt.toArray(), 1.3, inside ? s.turntable.localToWorld(new THREE.Vector3(f * W * 1.2, CH + 0.8, 0)).toArray() : null);
  document.querySelectorAll('#dViews button').forEach((b) => b.classList.toggle('on', b.dataset.v === kind));
}
function leaveInspect(keepFocus) {
  if (!keepFocus) slots.forEach((o) => (o.group.visible = true));
  if (!viewMode) return; viewMode = ''; setNear(0.1); setInsideLimits(true); $('labels').classList.remove('in-car'); cabinLight.intensity = 0;
  document.querySelectorAll('#dViews button').forEach((b) => b.classList.remove('on'));
}
document.querySelectorAll('#dViews button').forEach((b) => (b.onclick = () => viewCar(b.dataset.v)));
controls.addEventListener('start', () => { if (current >= 0 && !viewMode && !slots[current].stand) viewMode = 'free'; });   // dragging stops the turntable

function closeDetail() {
  leaveInspect();
  $('detail').classList.remove('open');
  viewShiftTarget = 0;
  if (current >= 0) { const s = slots[current]; s.label.element.style.opacity = ''; s.ringMat.emissiveIntensity = 1.2; }
  current = -1; document.querySelectorAll('.card').forEach((c) => c.classList.remove('on'));
}
function fillDetail(c) {
  $('dIdx').textContent = `İlan ${current + 1} / ${CARS.length}` + (/^\d+$/.test(c.id) ? `  ·  #${c.id}` : '');
  $('dTitle').textContent = c.title;
  $('dPrice').textContent = fmtPrice(c.price);
  const rowsHtml = [['Yıl', c.year || '—'], ['Kilometre', fmtKm(c.km)], ['Yakıt', c.fuel || '—'], ['Vites', c.gear || '—'], ['Kasa', c.body || '—'],
    ['Motor', [c.engine, c.power].filter(Boolean).join(' · ') || '—'], ['Çekiş', c.drive || '—'], ['Renk', c.colorName || '—']]
    .map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
  $('dTable').innerHTML = rowsHtml;
  $('dNote').textContent = c.note || '';
  $('dLink').href = c.url;
  $('b3d').style.display = c.model3d ? '' : 'none';
  $('dViews').style.display = c.type === 'moto' ? 'none' : '';
  $('b3d').onclick = () => open3d(c);
  $('dPhotos').innerHTML = (c.photos || []).map((u, k) => `<img src="${u}" data-k="${k}" loading="lazy" referrerpolicy="no-referrer" alt="${c.title} fotoğraf ${k + 1}">`).join('');
  $('dPhotos').querySelectorAll('img').forEach((im) => (im.onclick = () => openLightbox(c.photos, +im.dataset.k)));
  const sw = [c.color, '#f2f2f0', '#15171a', '#8d9297', '#b0101a', '#1f5fa8', '#7d8d2a'];
  $('dColors').innerHTML = sw.map((h) => `<i style="background:${h}" data-h="${h}"></i>`).join('');
  $('dColors').style.display = $('dColors').previousElementSibling.style.display = c.type === 'moto' ? 'none' : '';
  $('dColors').querySelectorAll('i').forEach((el) => (el.onclick = () => {
    const [p1, p2] = slots[current].paints; p1.color.set(el.dataset.h); p2.color.set(el.dataset.h).multiplyScalar(0.55);
  }));
}

$('strip').innerHTML = CARS.map((c, i) => `<div class="card" data-i="${i}">${c.photos && c.photos[0] ? `<img class="th" src="${c.photos[0]}" referrerpolicy="no-referrer" alt="">` : ''}<div class="t"><span class="sw" style="background:${c.color}"></span>${c.title}</div><div class="p">${fmtPrice(c.price)}${c.year ? ' · ' + c.year : ''}${c.km ? ' · ' + fmtKm(c.km) : ''}</div></div>`).join('');
// exact 3D model viewer (Sketchfab embed)
function open3d(c) {
  const m = c.model3d; if (!m) return;
  $('m3dTitle').textContent = c.title;
  $('m3dCredit').textContent = `3D model: "${m.name}" – ${m.author} (${m.license})`;
  $('m3dFrame').src = `https://sketchfab.com/models/${m.uid}/embed?autostart=1&autospin=0.3&ui_theme=dark&ui_infos=0&ui_hint=2&dnt=1`;
  $('m3d').classList.add('open');
}
const close3d = () => { $('m3d').classList.remove('open'); $('m3dFrame').src = 'about:blank'; };
$('m3dX').onclick = close3d;
$('m3d').onclick = (e) => { if (e.target.id === 'm3d') close3d(); };
// lightbox
let lbList = [], lbI = 0;
function openLightbox(list, i) { lbList = list; lbI = i; showLb(); $('lb').classList.add('open'); }
function showLb() { $('lbImg').src = lbList[lbI].replace('/x5_', '/x16_'); $('lbImg').onerror = function () { this.onerror = null; this.src = lbList[lbI]; }; $('lbN').textContent = `${lbI + 1} / ${lbList.length}`; }
$('lbPrev').onclick = (e) => { e.stopPropagation(); lbI = (lbI - 1 + lbList.length) % lbList.length; showLb(); };
$('lbNext').onclick = (e) => { e.stopPropagation(); lbI = (lbI + 1) % lbList.length; showLb(); };
$('lb').onclick = (e) => { if (e.target.id === 'lb' || e.target.id === 'lbX') $('lb').classList.remove('open'); };
$('strip').querySelectorAll('.card').forEach((el) => (el.onclick = () => select(+el.dataset.i)));
$('bEnter').onclick = enter;
$('bIn').onclick = goShowroom;
$('bOut').onclick = goOutside;
$('bClose').onclick = () => { closeDetail(); goShowroom(); };
$('bPrev').onclick = () => select(current - 1);
$('bNext').onclick = () => select(current + 1);
addEventListener('keydown', (e) => {
  if (current < 0) return;
  if (e.key === 'ArrowRight') select(current + 1);
  if (e.key === 'ArrowLeft') select(current - 1);
  if (e.key === 'Escape') { closeDetail(); goShowroom(); }
});
// map
$('mAddr').textContent = SHOP.address; $('mHours').textContent = `${SHOP.hours} · Tel: ${SHOP.phone}${SHOP.mobile ? ' · Cep: ' + SHOP.mobile : ''}`;
$('mDir').href = `https://www.google.com/maps/dir/?api=1&destination=${SHOP.lat},${SHOP.lng}`;
$('bMap').onclick = () => { $('mapFrame').src = `https://www.google.com/maps?q=${SHOP.lat},${SHOP.lng}&z=17&output=embed`; $('map').classList.add('open'); };
$('mClose').onclick = () => $('map').classList.remove('open');
$('map').onclick = (e) => { if (e.target.id === 'map') $('map').classList.remove('open'); };

// click on cars
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY]));
renderer.domElement.addEventListener('pointerup', (e) => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  for (const hit of ray.intersectObject(carRoot, true)) {   // hidden cars still get ray hits: skip them
    let o = hit.object; while (o && o.userData.idx === undefined) o = o.parent;
    if (o && o.visible) { if (o.userData.idx !== current) select(o.userData.idx); return; }
  }
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (mode !== 'inside') return;
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  renderer.domElement.style.cursor = ray.intersectObject(carRoot, true).length ? 'pointer' : '';
});

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.32, 0.35, 1.1);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// portrait phones: widen the vertical FOV so the side-to-side view isn't cramped
function fitFov() {
  const a = innerWidth / innerHeight;
  camera.fov = a >= 1 ? 45 : Math.min(70, 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(26)) / a)));
}
fitFov(); camera.updateProjectionMatrix();
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; fitFov(); camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight); labelRenderer.setSize(innerWidth, innerHeight);
  mirror.getRenderTarget().setSize(innerWidth * 0.5, innerHeight * 0.5);
});

// ---------- load ----------
const loader = new GLTFLoader();
loader.setDRACOLoader(new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/'));
loader.setMeshoptDecoder(MeshoptDecoder);
// swap in the exact model of a listing (car.glb) when its file exists
function loadExact(slot) {
  const c = slot.car;
  loader.load(c.glb, (gltf) => {
    const m = prepareModel(gltf, c.len || 4.6, { exact: true, flip: c.flip, paint: c.paintMats, fix: c.matFix });
    const [p1] = slot.paints;
    m.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.paint && c.keepPaint !== true) o.material = p1;
      if (o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = Math.max(o.material.envMapIntensity || 1, 1);
    });
    slot.turntable.remove(slot.model); slot.model = m; slot.turntable.add(m);
    slot.len = c.len || 4.6; slot.h = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()).y; slot.front = c.front || 1;
  }, undefined, (e) => console.warn('Birebir model yüklenemedi:', c.title, e.message));
}
loader.load('assets/car.glb', (gltf) => {
  buildCars(prepareModel(gltf));
  bakeEnv();
  slots.forEach((s) => s.car.glb && loadExact(s));
  const want = CARS.findIndex((c) => '#' + c.id === location.hash);
  if (want >= 0) setTimeout(() => { $('intro').style.display = 'none'; select(want); }, 300);
  else setTimeout(enter, 900);   // open straight into the showroom: short fly-in through the doors
  $('loader').style.opacity = 0; setTimeout(() => $('loader').remove(), 800);
}, (p) => { if (p.total) $('bar').style.width = (p.loaded / p.total * 100).toFixed(0) + '%'; },
(err) => { console.error(err); $('ltxt').textContent = '3D model yüklenemedi: ' + err.message; });

// ---------- loop ----------
const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05), t = clock.elapsedTime;
  stepTween(Math.min(raw, 0.3));   // camera moves follow real time, so slow phones still arrive
  doorOpen += (doorTarget - doorOpen) * Math.min(1, dt * 3);
  doors.forEach((d) => (d.position.x = d.userData.s * (doorW / 2 + doorOpen * (doorW - 0.2))));
  slots.forEach((s, k) => {
    if (s.stand) {}
    else if (k === current) { if (!viewMode) s.turntable.rotation.y += dt * 0.45; }   // spin until the visitor takes control
    else s.turntable.rotation.y += (s.yaw - s.turntable.rotation.y) * Math.min(1, dt * 1.5);
    s.ring.material.emissiveIntensity = (k === current ? 4 : 1.2) + Math.sin(t * 2 + k) * 0.25;
  });
  viewShift += (viewShiftTarget - viewShift) * Math.min(1, dt * 4);
  const mob = innerWidth <= 640;
  if (Math.abs(viewShift) > 0.5) camera.setViewOffset(innerWidth, innerHeight, mob ? 0 : viewShift, mob ? viewShift : 0, innerWidth, innerHeight); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
  controls.update();
  updateStands();
  composer.render();
  labelRenderer.render(scene, camera);
});
