// 3D 숲섬: 마을(친구들이 돌아다님) + 알 부화 기계(알이 굴러다니는 유리 돔, 손잡이, 알 받침).
// monstudy 의 섬·뽑기 기계를 가져와 열칸숲에 맞게 고쳤다. 물리는 가벼운 자체 계산(알 14개).
// 문제 화면은 2D 그대로. 이 파일은 three.js 를 쓰는 화면에서만 동적으로 불러온다.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { part, toon, GEO, buildFriendAsync, animateFriend, friendAct, disposeGroup, textSprite, PAIR, preloadModels } from './friend3d.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// ---------- 아주 작은 트윈 ----------
const EASE = {
  lin: (t) => t,
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  back: (t) => { const c = 2.2; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; }
};
const tweens = [];
function tween(obj, to, dur, ease = 'inOut') {
  return new Promise((res) => {
    const from = {}; for (const k in to) from[k] = obj[k];
    tweens.push({ obj, from, to, t: 0, dur: Math.max(0.001, dur), ease: EASE[ease] || EASE.inOut, res });
  });
}
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));
function stepTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const w = tweens[i]; w.t += dt;
    const k = Math.min(1, w.t / w.dur), e = w.ease(k);
    for (const key in w.to) w.obj[key] = w.from[key] + (w.to[key] - w.from[key]) * e;
    if (k >= 1) { tweens.splice(i, 1); w.res(); }
  }
}

const MACHINE = { x: 0, z: -2.2 };
const DOME = { y: 3.45, r: 1.35 };
const EGG_R = 0.27;
const EGG_COLORS = ['#FFB3C1', '#FFE08A', '#9EDCA2', '#A9D3FF', '#D2B5FF', '#FFD0A8'];

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 220);
  const look = new THREE.Vector3(0, 1.4, 0);

  // 하늘·빛
  const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#7cc6f2') }, mid: { value: new THREE.Color('#bde4ff') }, bottom: { value: new THREE.Color('#fff3dc') } },
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying float h; void main(){ vec3 c = h > 0.2 ? mix(mid, top, smoothstep(0.2, 0.8, h)) : mix(bottom, mid, smoothstep(-0.05, 0.2, h)); gl_FragColor = vec4(c, 1.0); }'
  }));
  scene.add(sky);
  scene.fog = new THREE.Fog(0xd6eefc, 36, 90);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xb59a7a, 1.3));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.9);
  sun.position.set(6, 14, 8); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
  scene.add(sun);
  const flash = new THREE.PointLight(0xfff2b0, 0, 8);
  scene.add(flash);

  // 해
  const sunDisk = new THREE.Mesh(new THREE.CircleGeometry(4, 32), new THREE.MeshBasicMaterial({ color: 0xfff2a0, fog: false }));
  sunDisk.position.set(-30, 26, -62); sunDisk.lookAt(0, 4, 15); scene.add(sunDisk);

  // 물·섬
  const water = new THREE.Mesh(new THREE.CircleGeometry(90, 48), new THREE.MeshToonMaterial({ color: 0x7fd0f0 }));
  water.rotation.x = -Math.PI / 2; water.position.y = -0.55; scene.add(water);
  const ripples = new THREE.Group(); scene.add(ripples);
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.RingGeometry(10.8 + i * 1.4, 11 + i * 1.4, 64), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }));
    r.rotation.x = -Math.PI / 2; r.position.y = -0.53; r.userData.k = i; ripples.add(r);
  }
  const sand = part(new THREE.CylinderGeometry(10, 10.6, 0.7, 48), '#FFE4B0', { pos: [0, -0.4, 0], shadow: false });
  sand.children[0].receiveShadow = true; scene.add(sand);
  const ground = part(new THREE.CylinderGeometry(9, 9.3, 0.6, 48), '#A6DE8A', { pos: [0, -0.3, 0], shadow: false });
  ground.children[0].receiveShadow = true; scene.add(ground);
  // 흙길: 앞쪽에서 기계까지
  const path = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 7.5), new THREE.MeshToonMaterial({ color: 0xf1d6a6 }));
  path.rotation.x = -Math.PI / 2; path.position.set(0, 0.011, 1.6); path.receiveShadow = true; scene.add(path);

  const decor = new THREE.Group(); scene.add(decor);
  const tree = (x, z, s = 1, fruit = false) => {
    const t = new THREE.Group();
    t.add(part(new THREE.CylinderGeometry(0.18, 0.26, 1.2, 10), '#B07A48', { pos: [0, 0.6, 0] }));
    t.add(part(new THREE.SphereGeometry(0.95, 16, 12), pick(['#6CC274', '#7CCB7E', '#5DB767']), { pos: [0, 1.75, 0], scale: [1, 0.9, 1] }));
    t.add(part(new THREE.SphereGeometry(0.6, 16, 12), '#8FD694', { pos: [0.42, 2.25, 0.22] }));
    if (fruit) for (let i = 0; i < 5; i++) { const a = rnd(0, Math.PI * 2); t.add(part(new THREE.SphereGeometry(0.12, 10, 8), '#FF7A8A', { pos: [Math.cos(a) * 0.85, rnd(1.4, 2.1), Math.sin(a) * 0.85] })); }
    t.position.set(x, 0, z); t.scale.setScalar(s); decor.add(t);
  };
  [[-7, -3, 1, true], [6.8, -2.5, 1, true], [6.3, 4], [-3.8, -6.5], [4, -6.8, 1, true], [-8, 0.5], [8, 1]].forEach(([x, z, s, f]) => tree(x, z, (s || 1) * rnd(0.85, 1.12), !!f));
  const house = (x, z, roof, ry) => {
    const h = new THREE.Group();
    h.add(part(GEO.BOX, '#FFF3DC', { pos: [0, 0.6, 0], scale: [1.5, 1.2, 1.3] }));
    h.add(part(new THREE.ConeGeometry(1.25, 0.95, 4), roof, { pos: [0, 1.65, 0], rot: [0, Math.PI / 4, 0] }));
    h.add(part(GEO.BOX, '#C99A6B', { pos: [0, 0.38, 0.66], scale: [0.4, 0.72, 0.06], outline: false }));
    h.add(part(GEO.BOX, '#BDE4FF', { pos: [0.45, 0.78, 0.66], scale: [0.32, 0.32, 0.05], outline: false }));
    h.position.set(x, 0, z); h.rotation.y = ry; decor.add(h);
  };
  house(-4.6, -2.4, '#FF7A8A', 0.5); house(4.7, -2.2, '#4D9BE8', -0.5); house(-6.3, 3.2, '#F2B705', 0.9);
  for (let i = 0; i < 34; i++) {
    const a = rnd(0, Math.PI * 2), r = rnd(2.6, 8.4), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(x) < 1.6 && z > -1) continue;
    const f = new THREE.Group();
    f.add(part(GEO.CYL, '#6b8f3a', { pos: [0, 0.12, 0], scale: [0.02, 0.24, 0.02], outline: false }));
    f.add(part(new THREE.SphereGeometry(0.13, 10, 8), pick(['#FF9EAD', '#FFD45C', '#FFFFFF', '#C9A7FF', '#9CCBFF']), { pos: [0, 0.28, 0], outline: false }));
    f.position.set(x, 0, z); decor.add(f);
  }
  for (const [x, z, s] of [[-3.6, 6, 0.6], [5, 6.2, 0.45], [-7.6, -5, 0.7], [7.4, -4.6, 0.5]]) decor.add(part(new RoundedBoxGeometry(1, 0.7, 0.9, 3, 0.25), '#D9D2C7', { pos: [x, 0.2, z], scale: [s, s, s], rot: [0, rnd(0, 3), 0] }));
  const clouds = new THREE.Group(); scene.add(clouds);
  for (let i = 0; i < 7; i++) {
    const c = new THREE.Group();
    for (let k = 0; k < 4; k++) c.add(part(new THREE.SphereGeometry(1, 14, 10), '#ffffff', { pos: [k * 0.9 - 1.3, Math.sin(k) * 0.3, 0], scale: [1, 0.7, 0.8].map((v) => v * rnd(0.7, 1.1)), outline: false, shadow: false }));
    c.position.set(rnd(-32, 32), rnd(9, 16), rnd(-38, -16)); c.userData.v = rnd(0.2, 0.5);
    clouds.add(c);
  }

  // ---------- 알 부화 기계 ----------
  const machine = new THREE.Group(); scene.add(machine);
  machine.position.set(MACHINE.x, 0, MACHINE.z);
  machine.add(part(new RoundedBoxGeometry(2.7, 2.2, 2.5, 4, 0.35), '#E8C9A4', { pos: [0, 1.1, 0] }));
  machine.add(part(new RoundedBoxGeometry(2.76, 0.32, 2.56, 3, 0.12), '#8FD694', { pos: [0, 2.12, 0] }));
  machine.add(part(new THREE.CylinderGeometry(1.25, 1.4, 0.32, 32), '#FF7A8A', { pos: [0, 2.4, 0] }));
  const chute = part(new RoundedBoxGeometry(0.9, 0.75, 0.3, 3, 0.12), '#4A3B32', { pos: [0, 0.72, 1.18], outline: false });
  machine.add(chute);
  machine.add(part(new RoundedBoxGeometry(1.3, 0.18, 1, 3, 0.08), '#FFD45C', { pos: [0, 0.16, 1.62] }));
  const crank = new THREE.Group(); crank.position.set(0.95, 1.42, 1.28); machine.add(crank);
  crank.add(part(new THREE.CylinderGeometry(0.34, 0.34, 0.15, 24), '#FFF3DC', { rot: [Math.PI / 2, 0, 0] }));
  crank.add(part(new RoundedBoxGeometry(0.7, 0.16, 0.12, 2, 0.05), '#5FB36A', { pos: [0, 0, 0.12] }));
  crank.add(part(new THREE.SphereGeometry(0.12, 12, 10), '#FF7A8A', { pos: [0.3, 0, 0.22] }));
  const glass = new THREE.Mesh(new THREE.SphereGeometry(DOME.r, 40, 28), new THREE.MeshPhysicalMaterial({ color: 0xeaf7ff, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }));
  glass.position.set(0, DOME.y, 0); machine.add(glass);
  machine.add(part(new THREE.CylinderGeometry(0.42, 0.52, 0.28, 24), '#FF7A8A', { pos: [0, DOME.y + DOME.r - 0.05, 0] }));
  // 꼭대기 새싹
  const sprout = new THREE.Group(); sprout.position.set(0, DOME.y + DOME.r + 0.1, 0); machine.add(sprout);
  sprout.add(part(GEO.CYL, '#6b8f3a', { pos: [0, 0.2, 0], scale: [0.04, 0.4, 0.04], outline: false }));
  for (const sx of [-1, 1]) sprout.add(part(GEO.SPH, '#7CCB7E', { pos: [sx * 0.2, 0.42, 0], rot: [0, 0, sx * 0.6], scale: [0.22, 0.09, 0.13] }));
  const sign = textSprite('알 부화 기계', { size: 56, w: 360, h: 96, bg: 'rgba(255,248,236,.96)' });
  sign.position.set(0, 1.78, 1.32); sign.scale.set(1.9, 0.5, 1); machine.add(sign);
  // 10칸 램프: 열매를 넣은 만큼 켜진다
  const lamps = [];
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: 0xe3d5c2 }));
    m.position.set(-1.0 + (i % 5) * 0.22 - 0.05, 1.18 - Math.floor(i / 5) * 0.2, 1.27); machine.add(m); lamps.push(m);
  }
  const lampOn = new THREE.Color('#FF7A8A'), lampOff = new THREE.Color('#E3D5C2');
  function setLamps(n) { lamps.forEach((m, i) => m.material.color.copy(i < n ? lampOn : lampOff)); }

  // 알(머리 반 + 아래 반)
  const eggTop = new THREE.SphereGeometry(EGG_R, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  const eggBot = new THREE.SphereGeometry(EGG_R, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
  function makeEgg(color) {
    const g = new THREE.Group();
    const top = part(eggTop, '#FFF8EC'); const bot = part(eggBot, color);
    top.scale.set(1, 1.3, 1); bot.scale.set(1, 1.15, 1);
    const band = part(new THREE.TorusGeometry(EGG_R * 1.0, 0.025, 6, 24), '#4A3B32', { rot: [Math.PI / 2, 0, 0], outline: false });
    g.add(top, bot, band); g.userData = { top, bot, band };
    return g;
  }

  // ---------- 가벼운 물리: 돔 안 공 ----------
  const C = new THREE.Vector3(MACHINE.x, DOME.y, MACHINE.z);
  const FLOOR = DOME.y - DOME.r * 0.62;
  const eggs = [];
  function addEgg(i) {
    const mesh = makeEgg(EGG_COLORS[i % EGG_COLORS.length]);
    const a = i * 2.4, rr = 0.2 + (i % 3) * 0.32;
    mesh.position.set(C.x + Math.cos(a) * rr, FLOOR + EGG_R + 0.05 + Math.floor(i / 6) * 0.5, C.z + Math.sin(a) * rr);
    mesh.rotation.set(rnd(-0.6, 0.6), rnd(0, 3), rnd(-0.6, 0.6));
    scene.add(mesh);
    eggs.push({ mesh, v: new THREE.Vector3() });
  }
  for (let i = 0; i < 14; i++) addEgg(i);
  const tmp = new THREE.Vector3();
  function physics(dt) {
    const sub = 3, h = Math.min(dt, 1 / 30) / sub;
    for (let s = 0; s < sub; s++) {
      for (const e of eggs) {
        e.v.y -= 9.8 * h;
        e.v.multiplyScalar(1 - 0.6 * h);
        e.mesh.position.addScaledVector(e.v, h);
        // 돔 벽
        tmp.subVectors(e.mesh.position, C);
        const d = tmp.length(), lim = DOME.r - EGG_R - 0.02;
        if (d > lim) {
          tmp.multiplyScalar(1 / d);
          e.mesh.position.copy(C).addScaledVector(tmp, lim);
          const vn = e.v.dot(tmp);
          if (vn > 0) e.v.addScaledVector(tmp, -vn * 1.4);
        }
        // 바닥
        if (e.mesh.position.y < FLOOR + EGG_R) { e.mesh.position.y = FLOOR + EGG_R; if (e.v.y < 0) e.v.y *= -0.35; e.v.x *= 0.96; e.v.z *= 0.96; }
      }
      for (let i = 0; i < eggs.length; i++) for (let j = i + 1; j < eggs.length; j++) {
        const a = eggs[i], b = eggs[j];
        tmp.subVectors(b.mesh.position, a.mesh.position);
        const d = tmp.length(), min = EGG_R * 2.05;
        if (d > 0.0001 && d < min) {
          tmp.multiplyScalar(1 / d);
          const push = (min - d) / 2;
          a.mesh.position.addScaledVector(tmp, -push); b.mesh.position.addScaledVector(tmp, push);
          const rel = b.v.dot(tmp) - a.v.dot(tmp);
          if (rel < 0) { const imp = -rel * 0.7; a.v.addScaledVector(tmp, -imp); b.v.addScaledVector(tmp, imp); }
        }
      }
    }
    for (const e of eggs) { e.mesh.rotation.x += e.v.z * dt * 2.5; e.mesh.rotation.z -= e.v.x * dt * 2.5; }
  }
  function shakeEggs(k = 1) {
    for (const e of eggs) e.v.add(new THREE.Vector3(rnd(-1.6, 1.6) * k, rnd(2.2, 4.4) * k, rnd(-1.6, 1.6) * k));
  }

  // ---------- 반짝이 파편 ----------
  const bursts = [];
  function burst(pos, color, n = 50, speed = 4) {
    const geo = new THREE.BufferGeometry(), p = new Float32Array(n * 3), v = [];
    for (let i = 0; i < n; i++) { p.set([pos.x, pos.y, pos.z], i * 3); v.push(new THREE.Vector3(rnd(-1, 1), rnd(0.2, 1.6), rnd(-1, 1)).normalize().multiplyScalar(rnd(0.5, 1) * speed)); }
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.2, transparent: true }));
    scene.add(pts); bursts.push({ pts, v, life: 1.1 });
  }
  function stepBursts(dt) {
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i]; b.life -= dt;
      const a = b.pts.geometry.attributes.position;
      for (let k = 0; k < b.v.length; k++) { b.v[k].y -= 6 * dt; a.array[k * 3] += b.v[k].x * dt; a.array[k * 3 + 1] += b.v[k].y * dt; a.array[k * 3 + 2] += b.v[k].z * dt; }
      a.needsUpdate = true; b.pts.material.opacity = Math.max(0, b.life);
      if (b.life <= 0) { scene.remove(b.pts); b.pts.geometry.dispose(); b.pts.material.dispose(); bursts.splice(i, 1); }
    }
  }

  // ---------- 친구들 ----------
  const residents = [];
  let partner = null, partnerId = '';
  function freeSpot() {
    for (let k = 0; k < 40; k++) {
      const a = rnd(0, Math.PI * 2), r = rnd(2.4, 7.4), x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (Math.abs(x - MACHINE.x) < 2.2 && Math.abs(z - MACHINE.z) < 2.2) continue;
      if (Math.abs(x) < 1.8 && z > 1.4 && z < 5) continue; // 짝꿍 자리
      if (Math.hypot(x + 4.6, z + 2.4) < 1.5 || Math.hypot(x - 4.7, z + 2.2) < 1.5 || Math.hypot(x + 6.3, z - 3.2) < 1.5) continue;
      return { x, z };
    }
    return { x: 4, z: 3 };
  }
  let resToken = 0;
  async function setResidents(ids) {
    const my = ++resToken;
    const built = await Promise.all(ids.slice(0, 9).map((id) => buildFriendAsync(id)));
    if (my !== resToken) { built.forEach(disposeGroup); return; }
    for (const r of residents) { scene.remove(r.g); disposeGroup(r.g); }
    residents.length = 0;
    built.forEach((g) => {
      const id = g.userData.id;
      g.scale.multiplyScalar(0.62);
      const sp = freeSpot(); g.position.set(sp.x, 0, sp.z);
      g.rotation.y = rnd(-1, 1);
      g.traverse((o) => { o.userData.friendId = id; });
      g.visible = mode === 'village';
      scene.add(g);
      residents.push({ g, target: freeSpot(), wait: rnd(0, 3), speed: rnd(0.7, 1.0), hop: 0, walking: false });
    });
  }
  let partnerToken = 0;
  async function setPartner(id) {
    if (id === partnerId) return;
    partnerId = id;
    const my = ++partnerToken;
    const g = id ? await buildFriendAsync(id) : null;
    if (my !== partnerToken) { if (g) disposeGroup(g); return; }
    if (partner) { scene.remove(partner); disposeGroup(partner); partner = null; }
    if (!g) return;
    partner = g;
    partner.position.set(0, 0, 3.1);
    partner.traverse((o) => { o.userData.friendId = id; o.userData.partner = true; });
    partner.visible = mode === 'village';
    scene.add(partner);
    friendAct(partner, 'Yes');
  }
  function stepResidents(dt) {
    for (const r of residents) {
      animateFriend(r.g, dt);
      const model = r.g.userData.model;
      if (r.wait > 0) {
        r.wait -= dt; if (!model) r.g.position.y = 0;
        if (r.walking) { r.walking = false; friendAct(r.g, 'Idle'); if (Math.random() < 0.35) friendAct(r.g, pick(['Yes', 'Dance', 'Jump'])); }
        continue;
      }
      if (!r.walking) { r.walking = true; friendAct(r.g, 'Walk'); }
      const dx = r.target.x - r.g.position.x, dz = r.target.z - r.g.position.z, d = Math.hypot(dx, dz);
      if (d < 0.15) { r.target = freeSpot(); r.wait = rnd(1.5, 4); continue; }
      const step = Math.min(d, r.speed * (model ? 0.8 : 1) * dt);
      r.g.position.x += (dx / d) * step; r.g.position.z += (dz / d) * step;
      if (!model) { r.hop += dt * 9; r.g.position.y = Math.abs(Math.sin(r.hop)) * 0.16; }
      let diff = Math.atan2(dx, dz) - r.g.rotation.y; diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      r.g.rotation.y += diff * Math.min(1, dt * 6);
    }
    if (partner) animateFriend(partner, dt);
  }
  // 짝꿍 깡충(눌렀을 때)
  function hopPartner() {
    if (!partner) return;
    friendAct(partner, pick(['Jump', 'Yes', 'Dance']));
  }

  // ---------- 카메라 ----------
  const VIEWS = {
    village: { pos: [0, 7.6, 15.2], look: [0, 0.6, 0.4] },
    hatch: { pos: [1.9, 3.3, 7.6], look: [1.55, 2.1, MACHINE.z] },
    hatchOpen: { pos: [1.4, 2.7, 7.6], look: [1.4, 1.5, 0.2] }
  };
  let mode = 'village';
  function fit(v) {
    // 세로 화면이면 뒤로 물러나 섬이 잘리지 않게
    const asp = camera.aspect, k = asp < 1 ? 1 + (1 - asp) * 0.9 : 1;
    const p = new THREE.Vector3(...v.pos), l = new THREE.Vector3(...v.look);
    if (asp < 1 && mode !== 'village') { p.x = l.x = MACHINE.x; }
    return { p: l.clone().add(p.sub(l).multiplyScalar(k)), l };
  }
  function flyCam(name, dur = 1) {
    const { p, l } = fit(VIEWS[name]);
    tween(camera.position, { x: p.x, y: p.y, z: p.z }, dur, 'inOut');
    return tween(look, { x: l.x, y: l.y, z: l.z }, dur, 'inOut');
  }
  function snapCam(name) {
    const { p, l } = fit(VIEWS[name]);
    camera.position.copy(p); look.copy(l);
  }
  function setMode(m, { fly = true } = {}) {
    const prev = mode; mode = m;
    const inVillage = m === 'village';
    residents.forEach((r) => { r.g.visible = inVillage; });
    if (partner) partner.visible = inVillage;
    if (fly && prev !== m) flyCam(m, 1.0); else snapCam(m);
  }

  // ---------- 뽑기 연출 ----------
  let gacha = null;
  async function pull(resultId) {
    endGacha();
    const g = gacha = { id: resultId };
    const gone = () => gacha !== g; // 화면을 떠나면 연출을 멈춘다
    buildFriendAsync(resultId).then((f) => { if (gacha === g) g.ready3d = f; else disposeGroup(f); });
    // 1) 손잡이 돌리기 + 돔 흔들기
    await flyCam('hatch', 0.6);
    if (gone()) return;
    let n = 0;
    const iv = setInterval(() => { shakeEggs(1); if (++n > 7) clearInterval(iv); }, 180);
    await tween(crank.rotation, { z: crank.rotation.z - Math.PI * 4 }, 1.5, 'inOut');
    clearInterval(iv);
    if (gone()) return;
    // 2) 돔 속 알 하나가 빠지고, 결과 알이 굴러 나온다
    const old = eggs.pop(); if (old) scene.remove(old.mesh);
    const num = Number(resultId[1]);
    const col = resultId[0] === 'c' ? '#FFC21A' : resultId[2] === 'c' ? '#7CC4FF' : resultId[2] === 'b' ? '#FFD45C' : PAIR[num === 5 ? 4 : num < 5 ? num - 1 : 9 - num].body;
    const egg = makeEgg(col);
    egg.position.set(MACHINE.x, 0.72, MACHINE.z + 1.15); egg.scale.setScalar(0.8);
    egg.traverse((o) => { o.userData.egg = true; });
    scene.add(egg); g.egg = egg;
    await tween(egg.position, { z: MACHINE.z + 1.9, y: 0.42 }, 0.4, 'in');
    tween(egg.scale, { x: 1.7, y: 1.7, z: 1.7 }, 0.45, 'back');
    await tween(egg.position, { y: 1.05, z: MACHINE.z + 2.6 }, 0.3, 'out');
    await tween(egg.position, { y: 0.55, z: MACHINE.z + 2.9 }, 0.45, 'bounce');
    if (gone()) return;
    flyCam('hatchOpen', 0.6);
    g.ready = true;
    setTimeout(() => { if (eggs.length < 14) addEgg(eggs.length); }, 600); // 돔 다시 채우기
  }
  // 톡톡: 1~2번은 흔들, 3번째에 깨짐
  let taps = 0;
  async function tapEgg() {
    if (!gacha || !gacha.ready || gacha.opened) return 'none';
    taps += 1;
    const e = gacha.egg;
    if (taps < 3) {
      burst(e.position.clone().add(new THREE.Vector3(0, 0.5, 0)), '#FFFFFF', 12, 2);
      await tween(e.rotation, { z: 0.4 }, 0.08, 'out'); await tween(e.rotation, { z: -0.4 }, 0.12, 'inOut'); await tween(e.rotation, { z: 0 }, 0.1, 'out');
      return 'crack' + taps;
    }
    taps = 0;
    const g = gacha;
    g.opened = true;
    const { top, bot, band } = e.userData;
    const at = e.position.clone();
    band.visible = false;
    burst(at.clone().add(new THREE.Vector3(0, 0.5, 0)), '#FFD45C', 80, 5);
    burst(at.clone().add(new THREE.Vector3(0, 0.5, 0)), '#FFFFFF', 40, 3.5);
    flash.position.copy(at).add(new THREE.Vector3(0, 0.8, 0.8));
    flash.intensity = 30; tween(flash, { intensity: 0 }, 0.9, 'out');
    tween(top.position, { y: 1.2, x: -0.4 }, 0.5, 'out'); tween(top.rotation, { z: 1.4 }, 0.5, 'out');
    tween(bot.position, { y: -0.3 }, 0.4, 'in');
    const f = g.ready3d || await buildFriendAsync(g.id);
    if (gacha !== g) { disposeGroup(f); return 'open'; }
    f.position.set(at.x, 0, at.z); f.scale.setScalar(0.01);
    scene.add(f); g.friend = f;
    await tween(f.scale, { x: 1, y: 1, z: 1 }, 0.6, 'back');
    scene.remove(e);
    if (gacha !== g) { scene.remove(f); return 'open'; }
    friendAct(f, 'Jump');
    setTimeout(() => { if (gacha === g) friendAct(f, 'Dance'); }, 900);
    return 'open';
  }
  function endGacha() {
    taps = 0;
    if (!gacha) return;
    if (gacha.egg) scene.remove(gacha.egg);
    if (gacha.friend) { scene.remove(gacha.friend); disposeGroup(gacha.friend); }
    gacha = null; taps = 0;
  }

  // ---------- 누르기 ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let onPick = null;
  function pickAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(scene.children, true).find((h) => h.object.visible && (h.object.userData.friendId || h.object.userData.egg || isIn(h.object, machine)));
    if (!hit) return null;
    if (hit.object.userData.egg) return { type: 'egg' };
    if (hit.object.userData.friendId) return { type: hit.object.userData.partner ? 'partner' : 'friend', id: hit.object.userData.friendId };
    return { type: 'machine' };
  }
  const isIn = (o, g) => { while (o) { if (o === g) return true; o = o.parent; } return false; };

  // ---------- 그리기 ----------
  let running = false, last = 0, raf = 0, clock = 0;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 52 : 40;
    camera.updateProjectionMatrix();
    snapCam(mode === 'hatch' && gacha && gacha.ready ? 'hatchOpen' : mode);
  }
  function frame(t) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t; clock += dt;
    stepTweens(dt);
    physics(dt);
    stepResidents(dt);
    stepBursts(dt);
    clouds.children.forEach((c) => { c.position.x += c.userData.v * dt; if (c.position.x > 36) c.position.x = -36; });
    ripples.children.forEach((r) => { const k = (clock * 0.25 + r.userData.k / 3) % 1; r.scale.setScalar(1 + k * 0.25); r.material.opacity = 0.45 * (1 - k); });
    sprout.rotation.z = Math.sin(clock * 2) * 0.12;
    if (gacha && gacha.friend) animateFriend(gacha.friend, dt);
    if (gacha && gacha.ready && !gacha.opened && gacha.egg) gacha.egg.rotation.z = Math.sin(clock * 5) * 0.12;
    camera.lookAt(look);
    renderer.render(scene, camera);
  }
  function start() { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  window.addEventListener('resize', resize);
  resize();
  preloadModels(['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9']);
  setLamps(0);

  return {
    start, stop, resize, setMode, setResidents, setPartner, hopPartner, setLamps, shakeEggs,
    pull, tapEgg, endGacha,
    pickAt,
    set onPick(fn) { onPick = fn; }, get onPick() { return onPick; },
    get mode() { return mode; }
  };
}
