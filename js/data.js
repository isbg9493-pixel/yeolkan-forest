// 콘텐츠(JSON)는 시작할 때 한 번 읽어 두고 모든 화면이 같이 쓴다.
// 학년(level) → 단원(unit) → 스테이지(stage). 단원 id: u1~u8(6·7세·초1·2), e1a…(초등), m1a…(중등)
export const DATA = { units: null, friends: null, items: null };

export async function loadData() {
  const get = (p) => fetch(p).then((r) => { if (!r.ok) throw new Error(`${p} 를 읽지 못함`); return r.json(); });
  const [units, friends, items] = await Promise.all([
    get('data/units.json'), get('data/friends.json'), get('data/items.json')
  ]);
  Object.assign(DATA, { units, friends, items });
  return DATA;
}

export function unitById(id) {
  return DATA.units.units.find((u) => u.id === id) || DATA.units.units[0];
}

export function levels() { return DATA.units.levels; }
export function levelById(id) { return levels().find((l) => l.id === id) || levels()[0]; }
export function levelOfUnit(uid) { return levels().find((l) => l.units.includes(uid)) || levels()[0]; }
export function unitsOfLevel(lid) { return levelById(lid).units.map(unitById); }

// 화면에 보이는 번호: "초3 2단원" → unitNo = 2, 스테이지 "2-3"
export function unitNo(uid) { return levelOfUnit(uid).units.indexOf(uid) + 1; }
export function stageNo(uid, stageId) {
  const u = unitById(uid);
  return `${unitNo(uid)}-${u.stages.findIndex((s) => s.id === stageId) + 1}`;
}
// attempts 의 stage 값(u1s3, e3bs2)을 단원·스테이지로 나눈다
export function splitStageKey(key) {
  const m = String(key).match(/^(.*?)(s\d+)$/);
  return m ? { unitId: m[1], stageId: m[2] } : { unitId: 'u1', stageId: 's1' };
}
