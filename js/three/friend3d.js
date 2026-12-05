// 수 친구 3D. 머리 위 잎 수 = 자기 수(이건 어떤 모양이든 꼭 지킨다).
// 1) 모델 친구: assets/models/n1~n9.glb(작은 몬스터), c1~c5.glb(합체 친구, 큰 몬스터) — Quaternius CC0.
//    걷기·점프·끄덕·춤 움직임이 들어 있다. 잎·왕관·별은 머리 뼈를 따라다닌다.
// 2) 절차 친구: 모델을 못 불러오면 쓰는 대체(몽몽 카드섬 monstudy 조립 방식을 고친 것).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const OUT = 0x4a3b32; // 초콜릿 외곽선(토큰 --ink 와 같은 색)
export const PAIR = [
  { body: '#FFB3C1', leaf: '#FF7A8A', light: '#FFE3E8' }, // 1·9
  { body: '#FFE08A', leaf: '#F2B705', light: '#FFF4CF' }, // 2·8
  { body: '#9EDCA2', leaf: '#5FB36A', light: '#DFF5D2' }, // 3·7
  { body: '#A9D3FF', leaf: '#4D9BE8', light: '#E0F0FF' }, // 4·6
  { body: '#D2B5FF', leaf: '#9B6BE8', light: '#EFE5FF' }  // 5·5
];
export const pairIndex = (n) => (n === 5 ? 4 : n < 5 ? n - 1 : 9 - n);

let gradTex = null;
export function toonGrad() {
  if (gradTex) return gradTex;
  const d = new Uint8Array([110, 110, 110, 255, 190, 190, 190, 255, 255, 255, 255, 255]);
  gradTex = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  gradTex.magFilter = gradTex.minFilter = THREE.NearestFilter;
  gradTex.needsUpdate = true;
  return gradTex;
}
const matCache = new Map();
export function toon(color) {
  const k = String(color);
  if (!matCache.has(k)) matCache.set(k, new THREE.MeshToonMaterial({ color, gradientMap: toonGrad() }));
  return matCache.get(k);
}
const c3 = new THREE.Color(OUT);
export const OUTLINE = new THREE.ShaderMaterial({
  uniforms: { thick: { value: 0.03 } },
  vertexShader: 'uniform float thick; void main(){ vec3 p = position + normal * thick; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }',
  fragmentShader: `void main(){ gl_FragColor = vec4(${c3.r.toFixed(3)}, ${c3.g.toFixed(3)}, ${c3.b.toFixed(3)}, 1.0); }`,
  side: THREE.BackSide
});

export function part(geo, color, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], outline = true, shadow = true, mat = null } = {}) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat || toon(color));
  m.castShadow = shadow;
  g.add(m);
  if (outline) g.add(new THREE.Mesh(geo, OUTLINE));
  g.position.set(...pos); g.rotation.set(...rot); g.scale.set(...scale);
  return g;
}

export const GEO = {
  SPH: new THREE.SphereGeometry(1, 28, 20),
  CONE: new THREE.ConeGeometry(1, 1, 20),
  CYL: new THREE.CylinderGeometry(1, 1, 1, 16),
  BOX: new RoundedBoxGeometry(1, 1, 1, 3, 0.18)
};
function starGeo(r1 = 1, r2 = 0.45, depth = 0.35) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? r2 : r1, a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
  g.center(); g.computeVertexNormals();
  return g;
}
GEO.STAR = starGeo();
const SHARED = new Set(Object.values(GEO));

// 글자 판(캔버스 텍스처)
export function textSprite(text, { color = '#4A3B32', bg = 'rgba(255,255,255,.92)', size = 64, w = 256, h = 96 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  if (bg) { g.fillStyle = bg; const r = h / 2; g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.fill(); }
  g.fillStyle = color; g.font = `800 ${size}px NanumSquareRound, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, w / 2, h / 2 + 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  sp.scale.set(w / h * 0.5, 0.5, 1);
  return sp;
}

const S = [1, 0.92, 0.95];
const surfZ = (x, y) => S[2] * Math.sqrt(Math.max(0.02, 1 - (x / S[0]) ** 2 - (y / S[1]) ** 2));

function face(body) {
  const ey = 0.16, ex = 0.33;
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(sx * ex, ey, surfZ(ex, ey) - 0.02);
    eye.add(part(GEO.SPH, OUT, { scale: [0.13, 0.17, 0.09], outline: false }));
    eye.add(part(GEO.SPH, '#fff', { pos: [0.04, 0.06, 0.06], scale: [0.05, 0.05, 0.035], outline: false, mat: new THREE.MeshBasicMaterial({ color: 0xffffff }) }));
    eye.userData = { eye: true, baseY: 1 };
    body.add(eye);
    body.add(part(GEO.SPH, '#FF9EAD', { pos: [sx * (ex + 0.16), ey - 0.2, surfZ(ex + 0.16, ey - 0.2) - 0.03], scale: [0.12, 0.07, 0.05], outline: false }));
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 8, 16, Math.PI), new THREE.MeshBasicMaterial({ color: OUT }));
  mouth.rotation.z = Math.PI; mouth.position.set(0, ey - 0.15, surfZ(0, ey - 0.15) + 0.01);
  body.add(mouth);
}

// 머리 위 잎 n장. ring=true 면 왕관처럼 빙 둘러(합체 친구 10장)
function leaves(body, n, color, { ring = false } = {}) {
  const top = S[1];
  const grp = new THREE.Group();
  grp.position.y = top - 0.06;
  for (let i = 0; i < n; i++) {
    const g = new THREE.Group();
    let a, tilt;
    if (ring) { a = (i / n) * Math.PI * 2; tilt = 0.75; g.rotation.set(0, a, 0); }
    else {
      const span = n === 1 ? 0 : Math.min(2.6, 0.55 + n * 0.25);
      a = n === 1 ? 0 : -span / 2 + (span * i) / (n - 1);
      tilt = a;
      g.rotation.set(0, 0, -a);
    }
    const len = 0.42;
    const stem = part(GEO.CYL, '#6b8f3a', { pos: [0, len / 2, 0], scale: [0.025, len, 0.025], outline: false });
    const leaf = part(GEO.SPH, color, { pos: [0, len + 0.08, 0], rot: [ring ? tilt : 0, 0, 0], scale: [0.11, 0.17, 0.06] });
    if (ring) { stem.rotation.x = tilt; stem.position.set(0, Math.cos(tilt) * len / 2, Math.sin(tilt) * len / 2); leaf.position.set(0, Math.cos(tilt) * (len + 0.08), Math.sin(tilt) * (len + 0.08)); }
    g.add(stem, leaf);
    g.userData.sway = i * 0.7;
    grp.add(g);
  }
  body.add(grp);
  body.userData.leaves = grp;
}

export function parseFriend(id) {
  if (!id) return null;
  if (id[0] === 'c') return { combo: true, idx: Number(id.slice(1)) - 1 };
  return { num: Number(id[1]), variant: id[2] || 'a' };
}

export function buildProcFriend(id) {
  const p = parseFriend(id) || { num: 1, variant: 'a' };
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  body.position.y = S[1] + 0.12;

  const combo = !!p.combo;
  const col = PAIR[combo ? Math.min(4, p.idx) : pairIndex(p.num)];
  const bodyColor = p.variant === 'c' ? '#F2F8FF' : col.body;
  body.add(part(GEO.SPH, bodyColor, { scale: S }));
  body.add(part(GEO.SPH, col.light, { pos: [0, -0.26, 0.5], scale: [0.6, 0.55, 0.52], outline: false }));
  for (const sx of [-1, 1]) body.add(part(GEO.SPH, col.leaf, { pos: [sx * 0.42, -0.86, 0.28], scale: [0.26, 0.15, 0.3] }));
  for (const sx of [-1, 1]) body.add(part(GEO.SPH, bodyColor, { pos: [sx * 0.95, -0.15, 0.1], rot: [0, 0, sx * 0.5], scale: [0.14, 0.22, 0.13] }));
  face(body);

  if (combo) {
    leaves(body, 10, col.leaf, { ring: true });
    // 왕관
    const crown = new THREE.Group(); crown.position.y = S[1] + 0.05;
    crown.add(part(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), '#FFC21A', { scale: [0.34, 0.18, 0.34], mat: new THREE.MeshToonMaterial({ color: '#FFC21A', gradientMap: toonGrad(), side: THREE.DoubleSide }) }));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; crown.add(part(GEO.CONE, '#FFC21A', { pos: [Math.sin(a) * 0.31, 0.17, Math.cos(a) * 0.31], scale: [0.07, 0.18, 0.07] })); }
    body.add(crown);
    // 배에 10
    const ten = textSprite('10', { size: 80, w: 160, h: 110, bg: 'rgba(255,212,92,.95)' });
    ten.position.set(0, -0.2, 1.02); ten.scale.set(0.5, 0.34, 1);
    body.add(ten);
    // 날개 + 후광
    const wings = [];
    for (const sx of [-1, 1]) {
      const w = new THREE.Group(); w.position.set(sx * 0.72, 0.25, -0.45);
      w.add(part(GEO.SPH, '#FFFFFF', { pos: [sx * 0.38, 0.25, 0], rot: [0, sx * 0.3, sx * -0.7], scale: [0.16, 0.45, 0.36] }));
      w.userData.side = sx; body.add(w); wings.push(w);
    }
    body.userData.wings = wings;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.05, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    halo.position.set(0, S[1] + 0.95, -0.05); halo.rotation.x = Math.PI / 2.3; body.add(halo);
    body.userData.halo = halo;
    root.scale.setScalar(1.15);
  } else {
    leaves(body, p.num, col.leaf);
    if (p.variant === 'b') {
      const orbit = new THREE.Group();
      for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; orbit.add(part(GEO.STAR, '#FFD45C', { pos: [Math.cos(a) * 1.25, 0.5 + (i % 2) * 0.3, Math.sin(a) * 1.25], scale: [0.14, 0.14, 0.14] })); }
      body.add(orbit); body.userData.orbit = orbit;
    }
    if (p.variant === 'c') {
      body.add(part(new THREE.TorusGeometry(1, 0.1, 10, 32), '#7CC4FF', { pos: [0, -0.42, 0], rot: [Math.PI / 2, 0, 0], scale: [0.9, 0.88, 1] }));
      body.add(part(GEO.SPH, '#7CC4FF', { pos: [0.42, -0.6, 0.62], rot: [0, 0, 0.4], scale: [0.1, 0.22, 0.07] }));
      for (let i = 0; i < 3; i++) body.add(part(GEO.BOX, '#FFFFFF', { pos: [-0.5, 0.45, 0.62], rot: [0, 0, (i * Math.PI) / 3], scale: [0.05, 0.3, 0.04], outline: false }));
    }
  }
  root.userData = { id, body, t: Math.random() * 10, height: (S[1] * 2 + 0.7) * (combo ? 1.35 : 1), hopT: -1, spinT: -1 };
  return root;
}

// ---------- 모델 친구 ----------
const loader = new GLTFLoader();
const gltfCache = new Map(); // key → Promise<gltf | null>
export const modelKey = (id) => (id && id[0] === 'c' ? id : `n${id ? id[1] : 1}`);
export function loadModel(key) {
  if (!gltfCache.has(key)) {
    gltfCache.set(key, loader.loadAsync(`assets/models/${key}.glb`).then((g) => {
      // 한 번만: 기본 자세 크기·머리 위치를 재 둔다
      const sc = g.scene;
      sc.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(sc);
      g.userData = { box };
      return g;
    }).catch((e) => { console.warn('[model]', key, e); return null; }));
  }
  return gltfCache.get(key);
}
export function preloadModels(keys) { return Promise.all(keys.map(loadModel)); }

const ICE = new THREE.Color('#CFE9FF');
// 모델은 무늬 색이 진해서, 그림자 단계를 밝게 잡은 툰 그라데이션을 따로 쓴다
let gradLight = null;
function toonGradLight() {
  if (gradLight) return gradLight;
  const d = new Uint8Array([165, 165, 165, 255, 220, 220, 220, 255, 255, 255, 255, 255]);
  gradLight = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  gradLight.magFilter = gradLight.minFilter = THREE.NearestFilter;
  gradLight.needsUpdate = true;
  return gradLight;
}
function toonize(obj, { ice = false } = {}) {
  obj.traverse((o) => {
    if (!o.isMesh) return;
    const old = o.material;
    const m = new THREE.MeshToonMaterial({ color: old.color ? old.color.clone().multiplyScalar(1.12) : new THREE.Color('#fff'), map: old.map || null, gradientMap: toonGradLight() });
    if (ice) m.color.lerp(ICE, 0.55);
    o.material = m;
    o.castShadow = true;
    o.frustumCulled = false; // 뼈로 움직이는 메시가 화면 끝에서 사라지지 않게
  });
}

function buildModelFriend(id, gltf) {
  const p = parseFriend(id) || { num: 1, variant: 'a' };
  const combo = !!p.combo;
  const col = PAIR[combo ? Math.min(4, p.idx) : pairIndex(p.num)];
  const root = new THREE.Group();
  const model = SkeletonUtils.clone(gltf.scene);
  toonize(model, { ice: p.variant === 'c' });
  model.traverse((o) => { o.userData.shared = true; }); // 모양(geometry)·무늬는 여러 친구가 같이 쓴다: 지우지 않음
  const box = gltf.userData.box, size = box.getSize(new THREE.Vector3());
  const target = combo ? 2.7 : 1.9; // 몸 높이
  const k = target / size.y;
  model.scale.setScalar(k);
  model.position.set(-((box.min.x + box.max.x) / 2) * k, -box.min.y * k, -((box.min.z + box.max.z) / 2) * k);
  root.add(model);
  root.updateMatrixWorld(true);
  const head = model.getObjectByName('Head') || model;
  const headRest = head.getWorldPosition(new THREE.Vector3()).sub(root.position);
  const topY = target;

  // 머리 위 장식(잎·왕관·후광): 머리 뼈를 따라 움직인다
  const crown = new THREE.Group();
  crown.position.set(0, topY - 0.08, 0);
  root.add(crown);
  const fakeBody = new THREE.Group(); // 잎 함수가 body 기준으로 만든다
  fakeBody.position.y = -(S[1] - 0.06);
  crown.add(fakeBody);
  leaves(fakeBody, combo ? 10 : p.num, col.leaf, { ring: combo });
  const extras = {};
  if (combo) {
    const c = new THREE.Group(); c.position.y = 0.05;
    c.add(part(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), '#FFC21A', { scale: [0.34, 0.18, 0.34], mat: new THREE.MeshToonMaterial({ color: '#FFC21A', gradientMap: toonGrad(), side: THREE.DoubleSide }) }));
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; c.add(part(GEO.CONE, '#FFC21A', { pos: [Math.sin(a) * 0.31, 0.17, Math.cos(a) * 0.31], scale: [0.07, 0.18, 0.07] })); }
    crown.add(c);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 10, 32), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    halo.position.set(0, 0.95, -0.05); halo.rotation.x = Math.PI / 2.3; crown.add(halo);
    extras.halo = halo;
    const ten = textSprite('10', { size: 80, w: 160, h: 110, bg: 'rgba(255,212,92,.95)' });
    ten.position.set(0, topY * 0.45, 0.95); ten.scale.set(0.5, 0.34, 1);
    root.add(ten);
  }
  if (p.variant === 'b' || p.variant === 'c') {
    const orbit = new THREE.Group(); orbit.position.y = topY * 0.55;
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const geo = p.variant === 'b' ? GEO.STAR : GEO.BOX;
      orbit.add(part(geo, p.variant === 'b' ? '#FFD45C' : '#FFFFFF', { pos: [Math.cos(a) * 1.3, (i % 2) * 0.35, Math.sin(a) * 1.3], scale: p.variant === 'b' ? [0.15, 0.15, 0.15] : [0.12, 0.12, 0.12], rot: [0.6, 0.6, 0] }));
    }
    root.add(orbit); extras.orbit = orbit;
  }
  // 그림자 받침(발밑 동그란 그림자: 그림자 지도가 없는 썸네일에서도 땅에 붙어 보이게)
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), new THREE.MeshBasicMaterial({ color: 0x4a3b32, transparent: true, opacity: 0.16, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.01; root.add(blob);

  const mixer = new THREE.AnimationMixer(model);
  const actions = {};
  gltf.animations.forEach((clip) => { actions[clip.name] = mixer.clipAction(clip); });
  const once = new Set(['Jump', 'Yes', 'Wave', 'Dance']);
  Object.entries(actions).forEach(([n, a]) => { if (once.has(n)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = false; } });
  let cur = null;
  function play(name, fade = 0.2) {
    const a = actions[name] || actions.Idle;
    if (!a || a === cur) return;
    a.reset().fadeIn(fade).play();
    if (cur) cur.fadeOut(fade);
    cur = a;
  }
  mixer.addEventListener('finished', (e) => { if (e.action === cur) play(root.userData.base || 'Idle'); });
  play('Idle', 0);
  mixer.update(Math.random() * 2);

  root.userData = { id, model: true, mixer, actions, play, head, headRest, crown, crownBase: crown.position.clone(), extras, t: Math.random() * 10, height: topY + (combo ? 1.3 : 0.7), base: 'Idle', leafGroup: fakeBody.userData.leaves };
  return root;
}

// 모델이 있으면 모델 친구, 없으면 절차 친구
export async function buildFriendAsync(id) {
  const g = await loadModel(modelKey(id));
  if (g) { try { return buildModelFriend(id, g); } catch (e) { console.warn('[model build]', e); } }
  return buildProcFriend(id);
}
// 이미 불러온 모델이 있으면 바로, 아니면 절차 친구(동기)
export function buildFriend(id) { return buildProcFriend(id); }

// 움직임 바꾸기: 'Walk' | 'Idle' (계속) / 'Jump' | 'Yes' | 'Dance' | 'Wave' (한 번)
export function friendAct(g, name) {
  const u = g.userData; if (!u) return;
  if (u.model) {
    if (name === 'Walk' || name === 'Idle') { u.base = name; u.play(name); return; }
    const alt = { Dance: 'Wave', Wave: 'Dance' };
    u.play(u.actions[name] ? name : (u.actions[alt[name]] ? alt[name] : 'Jump'));
    return;
  }
  // 절차 친구: 깡충/빙글
  if (name === 'Jump' || name === 'Yes') u.hopT = 0;
  if (name === 'Dance' || name === 'Wave') u.spinT = 0;
}

// 숨쉬기 + 깜빡임 + 잎 살랑
const _v = new THREE.Vector3();
export function animateFriend(g, dt) {
  const u = g.userData; if (!u) return;
  if (u.model) {
    u.t += dt;
    u.mixer.update(dt);
    // 머리 뼈가 움직인 만큼 머리 장식도 따라간다
    u.head.getWorldPosition(_v); g.worldToLocal(_v);
    u.crown.position.set(u.crownBase.x + (_v.x - u.headRest.x), u.crownBase.y + (_v.y - u.headRest.y), u.crownBase.z + (_v.z - u.headRest.z));
    if (u.leafGroup) u.leafGroup.children.forEach((l) => { l.rotation.x = Math.sin(u.t * 2.2 + l.userData.sway) * 0.12; });
    if (u.extras.halo) u.extras.halo.rotation.z += dt * 1.5;
    if (u.extras.orbit) u.extras.orbit.rotation.y += dt * 1.2;
    return;
  }
  if (!u.body) return;
  u.t += dt;
  if (u.hopT >= 0) { u.hopT += dt; const k = u.hopT / 0.6; u.body.position.y = S[1] + 0.12 + Math.sin(Math.min(1, k) * Math.PI) * 0.7; if (k >= 1) u.hopT = -1; }
  if (u.spinT >= 0) { u.spinT += dt; const k = u.spinT / 0.8; u.body.rotation.y = Math.min(1, k) * Math.PI * 2; if (k >= 1) { u.spinT = -1; u.body.rotation.y = 0; } }
  const s = 1 + Math.sin(u.t * 3) * 0.025;
  u.body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s));
  const blink = (u.t % 4) < 0.12 ? 0.15 : 1;
  for (const c of u.body.children) if (c.userData.eye) c.scale.y = blink;
  const lv = u.body.userData.leaves;
  if (lv) lv.children.forEach((l) => { l.rotation.x = Math.sin(u.t * 2.2 + l.userData.sway) * 0.12; });
  if (u.body.userData.wings) for (const w of u.body.userData.wings) w.rotation.z = Math.sin(u.t * 6) * 0.25 * w.userData.side;
  if (u.body.userData.halo) u.body.userData.halo.rotation.z += dt * 1.5;
  if (u.body.userData.orbit) u.body.userData.orbit.rotation.y += dt * 1.2;
}

export function disposeGroup(g) {
  g.traverse((o) => {
    if (o.userData.shared) { if (o.material && o.material.dispose) o.material.dispose(); return; }
    if (o.geometry && !SHARED.has(o.geometry)) o.geometry.dispose();
    if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); }
  });
}

// ---------- 도감 썸네일(따로 쓰는 작은 렌더러) ----------
let tR = null, tScene, tCam;
const thumbCache = new Map();
export async function friendThumb(id, { ghost = false } = {}) {
  const key = id + (ghost ? ':g' : '');
  if (thumbCache.has(key)) return thumbCache.get(key);
  const g = await buildFriendAsync(id);
  try {
    if (!tR) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256;
      tR = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, preserveDrawingBuffer: true });
      tR.setPixelRatio(1); tR.setSize(256, 256, false);
      tR.outputColorSpace = THREE.SRGBColorSpace;
      tScene = new THREE.Scene();
      tScene.add(new THREE.HemisphereLight(0xffffff, 0xb8a48f, 2.1));
      const d = new THREE.DirectionalLight(0xffffff, 1.5); d.position.set(2, 4, 5); tScene.add(d);
      tCam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    }
    animateFriend(g, 0.4);
    g.rotation.y = -0.3;
    if (ghost) g.traverse((o) => { if (o.isMesh && o.material !== OUTLINE) o.material = new THREE.MeshBasicMaterial({ color: 0xE3D5C2 }); });
    tScene.add(g);
    const h = g.userData.height;
    tCam.position.set(0, h * 0.55, Math.max(4.3, h * 1.8)); tCam.lookAt(0, h * 0.47, 0);
    tR.render(tScene, tCam);
    const url = tR.domElement.toDataURL('image/png');
    tScene.remove(g); disposeGroup(g);
    thumbCache.set(key, url);
    return url;
  } catch (e) {
    console.warn('[thumb]', e);
    return '';
  }
}
