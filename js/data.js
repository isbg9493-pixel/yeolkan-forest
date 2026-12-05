// 콘텐츠(JSON)는 시작할 때 한 번 읽어 두고 모든 화면이 같이 쓴다.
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
