// 친구 도감: 27마리 + 짝꿍 합체 5마리. 친구를 누르면 마을·방 대표 친구로 정한다.
import { el, esc, homeButton, walletPill, wireGo, toast } from '../ui.js';
import { friendSVG, friendName, allFriendIds } from '../parts/friend.js';
import { store, update } from '../store.js';
import { DATA } from '../data.js';
import { comboReady, makeCombo, hasNumber, countOfNumber } from '../game.js';
import { speak, sfx, NUM_WORDS } from '../sound.js';
import { go } from '../router.js';

export function render(root) {
  const data = DATA.friends;
  const s = el(`<section class="screen dex">
<header class="topbar">${homeButton()}<h1>친구 도감</h1><div class="right">${walletPill()}</div></header>
<div class="dex-grid">
  <div class="card dex-friends"><h2>수 친구</h2><div class="tiles" id="tiles"></div></div>
  <div class="card dex-pairs"><h2>짝꿍 합체</h2><p class="muted">합이 10인 두 친구가 모이면 합체!</p><div id="pairs"></div></div>
</div>
</section>`);
  root.appendChild(s);
  wireGo(s, go);

  function draw() {
    const owned = store.state.friends;
    const tiles = allFriendIds(data).map((id) => {
      const has = !!owned[id];
      const name = has ? friendName(id, data) : '아직 몰라';
      const sel = store.state.partner === id ? ' selected' : '';
      return `<button class="tile${sel}${has ? '' : ' unknown'}" data-id="${id}" aria-label="${esc(name)}">
        ${friendSVG(id, { size: 76, ghost: !has })}<span>${has ? esc(id[1]) : '?'}</span></button>`;
    }).join('');
    s.querySelector('#tiles').innerHTML = tiles;

    const pairs = data.combos.map((c) => {
      const [a, b] = c.pair;
      const ha = hasNumber(a);
      const hb = a === b ? countOfNumber(a) >= 2 : hasNumber(b);
      const got = !!store.state.combos[c.id];
      const ready = comboReady(c);
      const right = got
        ? `<button class="tile mini${store.state.partner === c.id ? ' selected' : ''}" data-id="${c.id}" aria-label="${esc(c.name)}">${friendSVG(c.id, { size: 56 })}</button>`
        : ready ? `<button class="btn btn-sun combo-btn" data-combo="${c.id}">합체!</button>`
          : `<span class="muted combo-note">${ha || hb ? '한 명 더!' : '아직 몰라'}</span>`;
      return `<div class="pair-row"><span class="numball${ha ? ' on' : ''}">${a}</span><span class="pair-line"></span><span class="numball${hb ? ' on' : ''}">${b}</span>${right}</div>`;
    }).join('');
    s.querySelector('#pairs').innerHTML = pairs;
  }

  s.addEventListener('click', (e) => {
    const t = e.target.closest('.tile');
    if (t) {
      const id = t.dataset.id;
      if (!store.state.friends[id]) { sfx.soft(); speak('알 부화 나무에서 만날 수 있어.'); return; }
      update({ partner: id });
      sfx.pop();
      const name = friendName(id, data);
      speak(id[0] === 'n' ? `${NUM_WORDS[Number(id[1])]} ${name}! 짝꿍은 ${NUM_WORDS[10 - Number(id[1])]}.` : `${name}!`);
      toast(`${name}(이)가 대표 친구가 됐어`);
      draw();
      return;
    }
    const c = e.target.closest('[data-combo]');
    if (c) {
      const combo = data.combos.find((x) => x.id === c.dataset.combo);
      if (makeCombo(combo)) {
        sfx.sparkle();
        speak(`${NUM_WORDS[combo.pair[0]]}이랑 ${NUM_WORDS[combo.pair[1]]}이 만나서 열! ${combo.name} 탄생!`);
        toast(`${combo.name} 탄생!`);
        draw();
      }
    }
  });

  draw();
  const t = setTimeout(() => speak('친구를 누르면 대표 친구가 돼.'), 300);
  return () => clearTimeout(t);
}
