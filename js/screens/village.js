// 마을 홈: 모든 길이 여기로 돌아온다. 3D가 되면 숲섬(친구들이 돌아다님) 위에 메뉴만 얹는다.
import { el, hillsSVG, icon, walletPill, starTotal, wireGo, esc } from '../ui.js';
import { friendSVG, friendName, levelOf } from '../parts/friend.js';
import { store, berry, unitOpen, currentLevel } from '../store.js';
import { DATA, unitById, stageNo } from '../data.js';
import { speak, sfx } from '../sound.js';
import { go } from '../router.js';
import { DRAW_COST } from '../game.js';
import { getWorld, showWorld } from '../three/index.js';

function nextStage() {
  const lv = currentLevel();
  const last = store.state.lastUnit;
  const uid = lv.units.includes(last) && unitOpen(last) ? last : lv.units[0];
  const unit = unitById(uid);
  const prog = store.state.progress[uid] || {};
  const st = unit.stages.find((x) => !(prog[x.id] && prog[x.id].stars > 0)) || unit.stages[unit.stages.length - 1];
  return { ...st, no: `${lv.name} ${stageNo(uid, st.id)}` };
}

export function render(root) {
  const partner = store.state.partner;
  const f = partner ? store.state.friends[partner] : null;
  const st = nextStage();
  const owned = Object.keys(store.state.friends).filter((id) => id[0] === 'n').length;
  const b = berry();
  const say = !f
    ? '알 부화 나무에서 첫 친구를 만나 봐!'
    : b >= DRAW_COST ? `열매가 ${b}개! 알을 뽑을 수 있어.` : `오늘은 ${st.name} 하러 갈까?`;

  const friendBlock = f
    ? `<div class="hide3d">${friendSVG(partner, { size: 200, label: friendName(partner, DATA.friends), live: true })}</div>
       <span class="pill small">${esc(friendName(partner, DATA.friends))} · Lv.${levelOf(f.exp)}</span>`
    : `<div class="bob hide3d">${icon.egg(120, '#FFF3D1')}</div><span class="pill small">아직 친구가 없어</span>`;

  const s = el(`<section class="screen village three">
${hillsSVG('village')}
<button class="world-tap" id="worldTap" aria-label="숲섬" tabindex="-1"></button>
<header class="topbar">
  <span class="pill"><span class="avatar">${friendSVG('n1a', { size: 44 })}</span>${esc(store.state.profile.name)}네 마을</span>
  <div class="right">
    <span class="pill" aria-label="별 ${starTotal()}개">${icon.star()}${starTotal()}</span>
    ${walletPill()}
    <button class="iconbtn" data-go="parent" aria-label="부모 화면">${icon.key}</button>
  </div>
</header>
<div class="village-mid">
  <button class="bubble say" id="say">${esc(say)}</button>
  <div class="partner">${friendBlock}</div>
</div>
<nav class="places">
  <button class="place primary" data-go="map">
    <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64"><rect x="6" y="18" width="52" height="30" rx="8" fill="#FFF8EC" stroke="#4A3B32" stroke-width="2.5"/><g fill="#FF7A8A"><circle cx="16" cy="27" r="4"/><circle cx="26" cy="27" r="4"/><circle cx="36" cy="27" r="4"/><circle cx="46" cy="27" r="4"/><circle cx="16" cy="39" r="4"/><circle cx="26" cy="39" r="4"/></g><g fill="none" stroke="#C99A6B" stroke-width="2" stroke-dasharray="3 3"><circle cx="36" cy="39" r="4"/><circle cx="46" cy="39" r="4"/></g></svg>
    <b>공부 숲길</b><span>${esc(st.no)} ${esc(st.name)}</span>
  </button>
  <button class="place" data-go="hatch">
    <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64"><path d="M32 8c13 0 22 18 22 32 0 11-9 18-22 18S10 51 10 40C10 26 19 8 32 8z" fill="#FFE9A8" stroke="#4A3B32" stroke-width="2.5"/><path d="M14 36l8-5 7 6 7-6 8 5 6-3" fill="none" stroke="#4A3B32" stroke-width="2.5" stroke-linejoin="round"/></svg>
    <b class="hatch-name">알 부화 나무</b><span>열매 ${DRAW_COST}개면 한 번</span>
  </button>
  <button class="place" data-go="dex">
    <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="46" rx="8" fill="#BDE4FF" stroke="#4A3B32" stroke-width="2.5"/><path d="M10 24h44M27 10v46" stroke="#4A3B32" stroke-width="2"/><circle cx="40" cy="38" r="8" fill="#8FD694" stroke="#4A3B32" stroke-width="2"/></svg>
    <b>친구 도감</b><span>27마리 중 ${owned}마리</span>
  </button>
  <button class="place" data-go="room">
    <svg aria-hidden="true" width="64" height="64" viewBox="0 0 64 64"><path d="M8 30L32 10l24 20v24H8z" fill="#FFD9DE" stroke="#4A3B32" stroke-width="2.5" stroke-linejoin="round"/><rect x="26" y="38" width="12" height="16" rx="3" fill="#C99A6B"/><rect x="14" y="34" width="9" height="9" rx="2" fill="#FFD45C"/></svg>
    <b>내 방</b><span>키우기 · 꾸미기</span>
  </button>
</nav>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  s.querySelector('#say').addEventListener('click', () => { sfx.tap(); speak(say); });
  const t = setTimeout(() => speak(say), 400);

  // 3D 숲섬
  let alive = true, w = null;
  getWorld().then((world) => {
    if (!alive || !world) return;
    w = world;
    const owned = Object.keys(store.state.friends).filter((id) => id !== partner);
    // 같은 수는 한 마리만, 합체 친구 먼저
    const seen = new Set();
    const list = owned.sort((a, b) => (a[0] === 'c' ? -1 : 0) - (b[0] === 'c' ? -1 : 0)).filter((id) => { const k = id[0] === 'c' ? id : id[1]; if (seen.has(k)) return false; seen.add(k); return true; });
    w.setPartner(partner || '');
    w.setResidents(list);
    w.setLamps(Math.min(10, b));
    const hn = s.querySelector('.hatch-name'); if (hn) hn.textContent = '알 부화 기계';
    showWorld('village');
  });
  s.querySelector('#worldTap').addEventListener('click', (e) => {
    if (!w) return;
    const hit = w.pickAt(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.type === 'machine') { sfx.pop(); go('hatch'); return; }
    sfx.tap();
    const nm = friendName(hit.id, DATA.friends);
    if (hit.type === 'partner') { w.hopPartner(); speak(`나는 ${nm}! 같이 공부하러 가자.`); }
    else speak(`${nm}야! 짝꿍 ${hit.id[0] === 'c' ? '' : 10 - Number(hit.id[1])}${hit.id[0] === 'c' ? '' : '이랑 만나면 열!'}`);
  });
  return () => { alive = false; clearTimeout(t); };
}
