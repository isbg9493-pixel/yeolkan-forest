// 마을 홈: 모든 길이 여기로 돌아온다
import { el, hillsSVG, icon, walletPill, starTotal, wireGo, esc } from '../ui.js';
import { friendSVG, friendName, levelOf } from '../parts/friend.js';
import { store, berry, unitOpen } from '../store.js';
import { DATA, unitById } from '../data.js';
import { speak, sfx } from '../sound.js';
import { go } from '../router.js';
import { DRAW_COST } from '../game.js';

function nextStage() {
  const uid = unitOpen(store.state.lastUnit) ? store.state.lastUnit : 'u1';
  const unit = unitById(uid);
  const prog = store.state.progress[uid] || {};
  const st = unit.stages.find((x) => !(prog[x.id] && prog[x.id].stars > 0)) || unit.stages[unit.stages.length - 1];
  return { ...st, no: `${uid.slice(1)}-${unit.stages.indexOf(st) + 1}` };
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
    ? `${friendSVG(partner, { size: 200, label: friendName(partner, DATA.friends), live: true })}
       <span class="pill small">${esc(friendName(partner, DATA.friends))} · Lv.${levelOf(f.exp)}</span>`
    : `<div class="bob">${icon.egg(120, '#FFF3D1')}</div><span class="pill small">아직 친구가 없어</span>`;

  const s = el(`<section class="screen village">
${hillsSVG('village')}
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
    <b>알 부화 나무</b><span>열매 ${DRAW_COST}개면 한 번</span>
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
  return () => clearTimeout(t);
}
