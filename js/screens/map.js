// 단원 지도: 스테이지 고르기. 앞 스테이지에서 별을 받아야 다음이 열린다.
import { el, icon, homeButton, walletPill, wireGo, esc } from '../ui.js';
import { store } from '../store.js';
import { DATA } from '../data.js';
import { speak, sfx } from '../sound.js';
import { go } from '../router.js';

export function render(root) {
  const unit = DATA.unit1;
  const prog = store.state.progress[unit.id] || {};
  let open = true;
  const items = unit.stages.map((st, i) => {
    const p = prog[st.id] || { stars: 0 };
    const isOpen = open;
    open = isOpen && p.stars > 0;
    const stars = [0, 1, 2].map((k) => icon.star(26, k < p.stars ? '#FFD45C' : '#EFE6DA')).join('');
    return `<li><button class="stage${isOpen ? '' : ' locked'}" data-stage="${st.id}" ${isOpen ? '' : 'aria-disabled="true"'}>
      <span class="stage-num">1-${i + 1}</span>
      <span class="stage-name">${esc(st.name)}</span>
      <span class="stage-stars">${isOpen ? stars : '<span class="muted">잠겨 있어</span>'}</span>
    </button></li>`;
  }).join('');

  const s = el(`<section class="screen map">
<header class="topbar">${homeButton()}<h1>공부 숲길 · ${esc(unit.title)}</h1><div class="right">${walletPill()}</div></header>
<ol class="stages">${items}</ol>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  s.querySelectorAll('.stage').forEach((b) => b.addEventListener('click', () => {
    if (b.classList.contains('locked')) { sfx.soft(); speak('앞 길에서 별을 하나 받으면 열려.'); b.classList.add('wiggle'); setTimeout(() => b.classList.remove('wiggle'), 400); return; }
    sfx.pop();
    go('play', { stageId: b.dataset.stage });
  }));
  const t = setTimeout(() => speak('어디로 갈까?'), 300);
  return () => clearTimeout(t);
}
