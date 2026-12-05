// 상태 한 곳 + 저장. 화면은 Firebase를 직접 부르지 않고 이 파일만 쓴다.
// 1) 먼저 기기(localStorage)에 저장  2) Firebase가 연결돼 있으면 같은 내용을 DB에도 보낸다.
import { initFirebase } from './firebase.js';
import { firebaseConfig } from './firebase-config.js';
import { levelOfUnit, levelById } from './data.js';

const KEY = 'yeolkan-forest-v1';
const MAX_LOCAL_ATTEMPTS = 300;

const DEFAULT = {
  profile: { name: '꼬마', avatar: 'rabbit', createdAt: 0 },
  wallet: { berry: 0 },
  progress: {},          // { u1: { s1: { stars, best, tries } } }
  friends: {},           // { n3a: { count, level, exp, got } }
  combos: {},            // { c3: { got } }
  partner: '',           // 마을·방에 나오는 친구 id
  items: {},             // { rug: true }
  room: {},              // { slot1: 'rug' }
  settings: { limitOn: false, playMin: 20, drawMax: 3, sound: true, pin: '0000', units: { u1: true }, openStages: false, level: 'k6', use3d: true, voice: '', rate: 1 },
  lastUnit: 'u1',
  daily: {},             // { 20261206: { playMs, draws } }
  pending: null,         // { draw: { result, at } }
  meta: { sinceNew: 0 },
  attempts: []           // 기기에만 최근 기록(DB에는 push로 따로 쌓임)
};

let fb = null;
let online = false;

export const store = {
  state: clone(DEFAULT),
  get online() { return online; },
  get fb() { return fb; }
};

function clone(o) { return JSON.parse(JSON.stringify(o)); }

function merge(base, extra) {
  if (!extra || typeof extra !== 'object' || Array.isArray(extra)) return extra === undefined ? base : extra;
  const out = Array.isArray(base) ? [] : { ...base };
  for (const k of Object.keys(extra)) {
    const b = base ? base[k] : undefined;
    out[k] = b && typeof b === 'object' && !Array.isArray(b) ? merge(b, extra[k]) : extra[k];
  }
  return out;
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
}

function saveLocal() {
  try { localStorage.setItem(KEY, JSON.stringify(store.state)); } catch (e) { /* 저장 공간 부족 등 */ }
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

export async function loadStore() {
  store.state = merge(clone(DEFAULT), loadLocal() || {});
  if (!store.state.profile.createdAt) store.state.profile.createdAt = Date.now();
  try {
    fb = await initFirebase(firebaseConfig);
    if (fb) {
      const remote = await fb.read();
      if (remote) {
        const { attempts, ...rest } = remote; // DB의 attempts는 객체(push 키) → 기기 배열과 섞지 않음
        const localAttempts = store.state.attempts;
        store.state = merge(store.state, rest);
        store.state.attempts = localAttempts;
        if (!remote.pending) store.state.pending = null;
      } else {
        await fb.write(toRemote(store.state));
      }
      online = true;
    }
  } catch (e) {
    console.warn('Firebase 연결 실패, 기기 저장만 사용', e);
    fb = null;
    online = false;
  }
  saveLocal();
  return store.state;
}

function toRemote(s) {
  const { attempts, ...rest } = s;
  return rest;
}

function setPath(obj, path, value) {
  const keys = path.split('/');
  let o = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (!o[keys[i]] || typeof o[keys[i]] !== 'object') o[keys[i]] = {};
    o = o[keys[i]];
  }
  const last = keys[keys.length - 1];
  if (value === null && last !== 'pending') delete o[last];
  else o[last] = value;
}

// update({'wallet/berry': 12, 'friends/n3a': {...}}) : 여러 곳을 한 번에 바꾼다
export function update(paths) {
  for (const [p, v] of Object.entries(paths)) setPath(store.state, p, v);
  saveLocal();
  if (fb) fb.write(paths).catch((e) => console.warn('DB 저장 실패(다시 연결되면 자동 전송)', e));
}

export function get(path) {
  return path.split('/').reduce((o, k) => (o == null ? undefined : o[k]), store.state);
}

export function addAttempt(a) {
  const rec = { ...a, at: Date.now() };
  store.state.attempts.push(rec);
  if (store.state.attempts.length > MAX_LOCAL_ATTEMPTS) store.state.attempts.splice(0, store.state.attempts.length - MAX_LOCAL_ATTEMPTS);
  saveLocal();
  if (fb) fb.pushAttempt(rec).catch((e) => console.warn('기록 전송 실패', e));
}

// ---------- 하루 사용량과 한도 ----------
export function daily() {
  const k = todayKey();
  return store.state.daily[k] || { playMs: 0, draws: 0 };
}

export function addPlayMs(ms) {
  if (!ms || ms < 0) return;
  const k = todayKey();
  const d = daily();
  update({ [`daily/${k}/playMs`]: Math.round(d.playMs + ms), [`daily/${k}/draws`]: d.draws });
}

export function limitReached(kind) {
  const s = store.state.settings;
  if (!s.limitOn) return false;
  const d = daily();
  if (kind === 'play') return d.playMs >= s.playMin * 60000;
  if (kind === 'hatch') return d.draws >= s.drawMax;
  return false;
}

// ---------- 지갑 ----------
export function berry() { return store.state.wallet.berry || 0; }

export function addBerry(n) {
  const v = Math.max(0, Math.min(9999, berry() + n));
  update({ 'wallet/berry': v });
  return v;
}

export function resetAll() {
  const keepPin = store.state.settings.pin;
  store.state = clone(DEFAULT);
  store.state.settings.pin = keepPin;
  store.state.profile.createdAt = Date.now();
  saveLocal();
  if (fb) fb.write({ ...toRemote(store.state), attempts: null }).catch(() => {});
}

// ---------- 단원 개방(부모가 정함) ----------
// 학년마다 첫 단원은 늘 열려 있고, 나머지는 부모가 켠다.
export function unitOpen(id) {
  if (levelOfUnit(id).units[0] === id) return true;
  return !!(store.state.settings.units && store.state.settings.units[id]);
}

// 지금 고른 학년(부모 화면에서 바꿈)
export function currentLevel() { return levelById(store.state.settings.level || 'k6'); }
