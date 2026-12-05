// 화면 전환. 각 화면은 render(root, params) 를 가지며, 정리 함수를 돌려줄 수 있다.
import { limitReached } from './store.js';
import { stopSpeak } from './sound.js';
import { hideWorld } from './three/index.js';

const screens = {};
let cleanup = null;
let current = '';

export function register(name, view) { screens[name] = view; }
export function currentScreen() { return current; }

export function go(name, params = {}) {
  if (cleanup) { try { cleanup(); } catch (e) { console.warn(e); } cleanup = null; }
  stopSpeak();
  hideWorld(); // 3D 화면(마을·알 부화)은 render 안에서 다시 켠다
  if ((name === 'map' || name === 'play') && limitReached('play')) { params = { reason: 'play' }; name = 'sleep'; }
  if (name === 'hatch' && !params.resume && limitReached('hatch')) { params = { reason: 'hatch' }; name = 'sleep'; }
  const view = screens[name];
  if (!view) { console.error('없는 화면', name); return; }
  const root = document.getElementById('app');
  root.innerHTML = '';
  current = name;
  const res = view.render(root, params);
  cleanup = typeof res === 'function' ? res : null;
  window.scrollTo(0, 0);
}
