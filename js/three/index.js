// 3D 켜고 끄기. three.js(CDN)를 처음 필요할 때만 불러오고, 못 불러오면 null → 화면은 2D 그대로.
// 화면은 이 파일만 쓴다: const w = await getWorld(); if (w) { showWorld('village'); ... }
import { store } from '../store.js';

let worldP = null;
let world = null;
let friendMod = null;

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

export function want3D() {
  return store.state.settings.use3d !== false && webglOK() && !window.__yeolkanNo3D;
}

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('3D 불러오기 시간 초과')), ms));

export function getWorld() {
  if (!want3D()) return Promise.resolve(null);
  if (!worldP) {
    worldP = Promise.race([
      Promise.all([import('./world.js'), import('./friend3d.js')]),
      timeout(12000)
    ]).then(([w, f]) => {
      friendMod = f;
      const canvas = document.getElementById('world');
      world = w.createWorld(canvas);
      return world;
    }).catch((e) => {
      console.warn('[3D] 2D로 진행', e);
      worldP = Promise.resolve(null);
      return null;
    });
  }
  return worldP;
}

// 이미 불러와 있으면 바로(동기) 돌려준다
export function worldNow() { return world; }

export function showWorld(mode) {
  if (!world) return;
  document.body.classList.add('world-on');
  document.getElementById('world').hidden = false;
  world.setMode(mode, { fly: document.body.dataset.worldMode !== undefined && document.body.dataset.worldMode !== mode });
  document.body.dataset.worldMode = mode;
  world.resize();
  world.start();
}

export function hideWorld() {
  document.body.classList.remove('world-on');
  const c = document.getElementById('world');
  if (c) c.hidden = true;
  if (world) world.stop();
}

// 도감 썸네일(3D가 없으면 '')
export async function thumb(id, opts) {
  const w = await getWorld();
  if (!w || !friendMod) return '';
  return friendMod.friendThumb(id, opts);
}
