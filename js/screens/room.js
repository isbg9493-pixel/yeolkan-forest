// 내 방: 대표 친구 키우기(열매 먹이) + 가구 사서 6칸에 놓기
import { el, esc, homeButton, walletPill, wireGo, toast, icon } from '../ui.js';
import { friendSVG, friendName, levelOf, expInLevel } from '../parts/friend.js';
import { store, berry } from '../store.js';
import { DATA } from '../data.js';
import { feed, buy, place, FEED_COST } from '../game.js';
import { speak, sfx } from '../sound.js';
import { go } from '../router.js';

const ITEM_SVG = {
  mushroom_lamp: '<svg viewBox="0 0 60 60"><rect x="26" y="30" width="8" height="24" rx="3" fill="#FFF3D1" stroke="#4A3B32" stroke-width="2.5"/><path d="M8 32q22-34 44 0z" fill="#FF7A8A" stroke="#4A3B32" stroke-width="2.5"/><circle cx="22" cy="22" r="3" fill="#fff"/><circle cx="36" cy="18" r="4" fill="#fff"/></svg>',
  plant: '<svg viewBox="0 0 60 60"><path d="M18 36h24l-4 20H22z" fill="#C99A6B" stroke="#4A3B32" stroke-width="2.5"/><path d="M30 36V18" stroke="#4A3B32" stroke-width="2.5"/><ellipse cx="22" cy="20" rx="9" ry="5" fill="#8FD694" stroke="#4A3B32" stroke-width="2.5"/><ellipse cx="38" cy="16" rx="9" ry="5" fill="#8FD694" stroke="#4A3B32" stroke-width="2.5"/></svg>',
  ball: '<svg viewBox="0 0 60 60"><circle cx="30" cy="34" r="18" fill="#9CCBFF" stroke="#4A3B32" stroke-width="2.5"/><path d="M12 34h36M30 16q10 18 0 36" stroke="#fff" stroke-width="3" fill="none"/></svg>',
  rug: '<svg viewBox="0 0 60 60"><ellipse cx="30" cy="38" rx="26" ry="12" fill="#C9A7FF" stroke="#4A3B32" stroke-width="2.5"/><ellipse cx="30" cy="38" rx="16" ry="6" fill="#E9DDFF"/></svg>',
  star_light: '<svg viewBox="0 0 60 60"><path d="M4 14q26 16 52 0" stroke="#4A3B32" stroke-width="2" fill="none"/><g fill="#FFD45C" stroke="#4A3B32" stroke-width="1.5"><path d="M14 20l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"/><path d="M30 24l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"/><path d="M46 20l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z"/></g></svg>',
  bookshelf: '<svg viewBox="0 0 60 60"><rect x="12" y="8" width="36" height="48" rx="4" fill="#C99A6B" stroke="#4A3B32" stroke-width="2.5"/><path d="M12 24h36M12 40h36" stroke="#4A3B32" stroke-width="2.5"/><g stroke="#4A3B32" stroke-width="1.5"><rect x="16" y="12" width="5" height="11" fill="#FF7A8A"/><rect x="22" y="13" width="5" height="10" fill="#8FD694"/><rect x="18" y="28" width="5" height="11" fill="#9CCBFF"/><rect x="24" y="29" width="5" height="10" fill="#FFD45C"/></g></svg>',
  bed: '<svg viewBox="0 0 60 60"><rect x="6" y="30" width="48" height="16" rx="6" fill="#FFF3D1" stroke="#4A3B32" stroke-width="2.5"/><path d="M8 30q6-14 18-8 8-10 18-2 10-2 10 10z" fill="#fff" stroke="#4A3B32" stroke-width="2.5"/><path d="M10 46v8M50 46v8" stroke="#4A3B32" stroke-width="3"/></svg>',
  window_flower: '<svg viewBox="0 0 60 60"><rect x="8" y="6" width="44" height="34" rx="6" fill="#BDE4FF" stroke="#4A3B32" stroke-width="2.5"/><path d="M30 6v34M8 23h44" stroke="#4A3B32" stroke-width="2"/><rect x="6" y="40" width="48" height="10" rx="3" fill="#C99A6B" stroke="#4A3B32" stroke-width="2.5"/><g fill="#FF7A8A" stroke="#4A3B32" stroke-width="1.5"><circle cx="16" cy="38" r="4"/><circle cx="30" cy="37" r="4"/><circle cx="44" cy="38" r="4"/></g></svg>'
};

export function render(root) {
  const data = DATA.items;
  let picking = '';
  const s = el(`<section class="screen room">
<header class="topbar">${homeButton()}<h1>내 방</h1><div class="right">${walletPill()}</div></header>
<div class="room-grid">
  <div class="stack">
    <div class="room-box">
      <div class="room-wall"></div><div class="room-floor"></div>
      <div class="slots-room" id="slots"></div>
      <div class="room-friend" id="friend"></div>
    </div>
    <div class="row">
      <div class="card grow"><div class="muted" id="lvLabel"></div><div class="bar"><div class="bar-fill" id="bar"></div></div></div>
      <button class="btn btn-primary" id="feed">${icon.berry(28)} 열매 ${FEED_COST}개 주기</button>
    </div>
  </div>
  <div class="card shop"><h2>가구 가게</h2><p class="muted">사고 나서 방의 빈칸을 눌러 놓아요</p><div id="shop"></div></div>
</div>
<div class="picker card" id="picker" hidden></div>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  const $ = (q) => s.querySelector(q);

  function refreshWallet() { s.querySelectorAll('[data-berry]').forEach((x) => { x.textContent = berry(); }); }

  function draw() {
    const id = store.state.partner;
    const f = id ? store.state.friends[id] : null;
    if (f) {
      $('#friend').innerHTML = `<div class="bob">${friendSVG(id, { size: 170, label: friendName(id, DATA.friends), live: true })}</div><span class="pill small">${esc(friendName(id, DATA.friends))} · Lv.${levelOf(f.exp)}</span>`;
      $('#lvLabel').textContent = levelOf(f.exp) >= 9 ? '최고 레벨!' : `다음 레벨까지 ${30 - expInLevel(f.exp)}`;
      $('#bar').style.width = `${levelOf(f.exp) >= 9 ? 100 : (expInLevel(f.exp) / 30) * 100}%`;
      $('#feed').disabled = berry() < FEED_COST;
    } else {
      $('#friend').innerHTML = '<div class="bubble">알 부화 나무에서 친구를 데려와요</div>';
      $('#lvLabel').textContent = '친구가 없어요';
      $('#bar').style.width = '0%';
      $('#feed').disabled = true;
    }
    let slots = '';
    for (let i = 1; i <= data.slots; i++) {
      const it = store.state.room[`slot${i}`];
      slots += `<button class="room-slot${it ? ' has' : ''}" data-slot="slot${i}" aria-label="${i}번 자리">${it && ITEM_SVG[it] ? ITEM_SVG[it] : '<span>+</span>'}</button>`;
    }
    $('#slots').innerHTML = slots;
    $('#shop').innerHTML = data.items.map((it) => {
      const have = !!store.state.items[it.id];
      const dots = Array.from({ length: it.price / 10 }, () => '<i class="ten"></i>').join('');
      return `<div class="shop-row"><span class="shop-ico">${ITEM_SVG[it.id]}</span><span class="shop-name">${esc(it.name)}<small>열매 ${it.price} <span class="tens" aria-hidden="true">${dots}</span></small></span>
        ${have ? '<span class="muted">있어요</span>' : `<button class="btn small-btn" data-buy="${it.id}" ${berry() < it.price ? 'disabled' : ''}>사기</button>`}</div>`;
    }).join('');
    refreshWallet();
  }

  function openPicker(slot) {
    picking = slot;
    const own = data.items.filter((it) => store.state.items[it.id]);
    $('#picker').innerHTML = `<h2>무엇을 놓을까?</h2><div class="row">${own.map((it) => `<button class="tile" data-put="${it.id}" aria-label="${esc(it.name)}">${ITEM_SVG[it.id]}</button>`).join('') || '<span class="muted">먼저 가구 가게에서 사요</span>'}
      <button class="btn" data-put="">비우기</button><button class="btn" data-close="1">닫기</button></div>`;
    $('#picker').hidden = false;
  }

  s.addEventListener('click', (e) => {
    const slotB = e.target.closest('.room-slot');
    if (slotB) { sfx.tap(); openPicker(slotB.dataset.slot); return; }
    const put = e.target.closest('[data-put]');
    if (put) { place(picking, put.dataset.put); sfx.pop(); $('#picker').hidden = true; draw(); return; }
    if (e.target.closest('[data-close]')) { $('#picker').hidden = true; return; }
    const b = e.target.closest('[data-buy]');
    if (b) {
      const it = data.items.find((x) => x.id === b.dataset.buy);
      if (buy(it)) { sfx.ding(); speak(`${it.name}을 샀어! 방 빈칸을 눌러 놓아 봐.`); draw(); }
      else { sfx.soft(); speak(`열매가 ${it.price}개 있어야 해.`); }
    }
  });

  $('#feed').addEventListener('click', () => {
    const r = feed(store.state.partner);
    if (!r) { speak(`열매가 ${FEED_COST}개 있어야 해.`); return; }
    sfx.pop();
    $('#friend').firstElementChild && $('#friend').firstElementChild.classList.add('pop');
    if (r.levelUp) { sfx.sparkle(); speak(`냠냠! 레벨 ${r.level}이 됐어!`); toast(`레벨 ${r.level}!`); } else speak('냠냠, 맛있다!');
    draw();
  });

  draw();
  return () => {};
}
