// 게임 규칙: 별·열매 계산, 알 뽑기, 합체, 먹이, 가구. 화면은 계산을 여기에 맡긴다.
import { store, update, berry, daily, todayKey } from './store.js';
import { allFriendIds, levelOf } from './parts/friend.js';

export const DRAW_COST = 10;
export const FEED_COST = 3;
export const FEED_EXP = 10;
export const DUP_EXP = 10;

// 한 판 결과 → 별과 열매
export function scoreStage(results) {
  const first = results.filter((r) => r.ok && r.hint === 0).length;
  const stars = first >= 5 ? 3 : first >= 3 ? 2 : 1;
  return { stars, berries: stars * 3 + 1, first };
}

export function recordStage(unitId, stageId, stars, ms) {
  const cur = (store.state.progress[unitId] || {})[stageId] || { stars: 0, best: 0, tries: 0 };
  const secs = Math.round(ms / 1000);
  update({
    [`progress/${unitId}/${stageId}`]: {
      stars: Math.max(cur.stars || 0, stars),
      best: cur.best ? Math.min(cur.best, secs) : secs,
      tries: (cur.tries || 0) + 1
    }
  });
}

function weighted(variants) {
  const total = variants.reduce((s, v) => s + v.weight, 0);
  let r = Math.random() * total;
  for (const v of variants) { r -= v.weight; if (r < 0) return v.id; }
  return variants[0].id;
}

// 결과를 먼저 정하고 저장(새로고침해도 같은 결과) → 그다음 연출
export function commitDraw(data) {
  const owned = store.state.friends || {};
  const sinceNew = store.state.meta.sinceNew || 0;
  const unowned = allFriendIds(data).filter((id) => !owned[id]);
  let result;
  if (unowned.length && sinceNew >= data.pity) {
    result = unowned[Math.floor(Math.random() * unowned.length)];
  } else {
    const n = 1 + Math.floor(Math.random() * 9);
    result = `n${n}${weighted(data.variants)}`;
  }
  const isNew = !owned[result];
  const k = todayKey();
  const d = daily();
  update({
    'wallet/berry': berry() - DRAW_COST,
    pending: { draw: { result, at: Date.now() } },
    'meta/sinceNew': isNew ? 0 : sinceNew + 1,
    [`daily/${k}/draws`]: d.draws + 1,
    [`daily/${k}/playMs`]: d.playMs
  });
  return result;
}

// 연출이 끝나면 친구를 실제로 넣고 pending 을 지운다
export function applyDraw() {
  const p = store.state.pending && store.state.pending.draw;
  if (!p) return null;
  const id = p.result;
  const cur = store.state.friends[id];
  const paths = { pending: null };
  let isNew = false;
  if (cur) {
    paths[`friends/${id}`] = { ...cur, count: (cur.count || 1) + 1, exp: (cur.exp || 0) + DUP_EXP, level: levelOf((cur.exp || 0) + DUP_EXP) };
  } else {
    isNew = true;
    paths[`friends/${id}`] = { count: 1, level: 1, exp: 0, got: Date.now() };
    if (!store.state.partner) paths.partner = id;
  }
  update(paths);
  return { id, isNew };
}

export function countOfNumber(n) {
  let c = 0;
  for (const [id, f] of Object.entries(store.state.friends || {})) if (id[0] === 'n' && id[1] === String(n)) c += f.count || 1;
  return c;
}

export function hasNumber(n) { return countOfNumber(n) > 0; }

export function comboReady(combo) {
  const [a, b] = combo.pair;
  if (store.state.combos[combo.id]) return false;
  if (a === b) return countOfNumber(a) >= 2;
  return hasNumber(a) && hasNumber(b);
}

export function makeCombo(combo) {
  if (!comboReady(combo)) return false;
  update({ [`combos/${combo.id}`]: { got: Date.now() }, [`friends/${combo.id}`]: { count: 1, level: 1, exp: 0, got: Date.now() } });
  return true;
}

export function feed(id) {
  const f = store.state.friends[id];
  if (!f || berry() < FEED_COST) return null;
  const exp = (f.exp || 0) + FEED_EXP;
  const before = levelOf(f.exp);
  const after = levelOf(exp);
  update({ 'wallet/berry': berry() - FEED_COST, [`friends/${id}`]: { ...f, exp, level: after } });
  return { levelUp: after > before, level: after };
}

export function buy(item) {
  if (store.state.items[item.id] || berry() < item.price) return false;
  update({ 'wallet/berry': berry() - item.price, [`items/${item.id}`]: true });
  return true;
}

export function place(slot, itemId) {
  update({ [`room/${slot}`]: itemId || null });
}
