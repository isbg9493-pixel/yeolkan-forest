// 공부 숲길: 위에는 단원 탭(부모가 연 단원만 들어갈 수 있음), 아래는 스테이지.
// 스테이지는 앞에서 별을 받아야 열린다(부모가 '모두 열기'를 켜면 바로 열림).
import { el, icon, homeButton, walletPill, wireGo, esc } from '../ui.js';
import { store, update, unitOpen } from '../store.js';
import { DATA, unitById } from '../data.js';
import { speak, sfx } from '../sound.js';
import { go } from '../router.js';

const LINE_COLOR = { berry: '#FF7A8A', sky: '#4D9BE8', sun: '#F2B705', leaf: '#5FB36A', grape: '#9B6BE8', teal: '#14A3A3' };

export function render(root, { unitId } = {}) {
  let cur = unitId || store.state.lastUnit || 'u1';
  if (!unitOpen(cur)) cur = 'u1';

  const s = el(`<section class="screen map enter">
<header class="topbar">${homeButton()}<h1>공부 숲길</h1><div class="right">${walletPill()}</div></header>
<nav class="unit-tabs" id="tabs" aria-label="단원"></nav>
<div class="unit-head" id="head"></div>
<ol class="stages" id="stages"></ol>
</section>`);
  root.appendChild(s);
  wireGo(s, go);

  function draw() {
    const units = DATA.units.units;
    s.querySelector('#tabs').innerHTML = units.map((u, i) => {
      const open = unitOpen(u.id);
      const prog = store.state.progress[u.id] || {};
      const stars = Object.values(prog).reduce((a, p) => a + (p.stars || 0), 0);
      return `<button class="unit-tab${u.id === cur ? ' on' : ''}${open ? '' : ' locked'}" data-unit="${u.id}" style="--lc:${LINE_COLOR[u.color] || '#FF7A8A'}">
        <span class="ut-no">${i + 1}</span><span class="ut-name">${esc(u.title)}</span>
        <span class="ut-sub">${open ? `${icon.star(16)} ${stars}/15` : '부모님이 열어 줘요'}</span></button>`;
    }).join('');

    const unit = unitById(cur);
    s.querySelector('#head').innerHTML = `<span class="line-chip" style="background:${LINE_COLOR[unit.color]}">${esc(unit.line)} 노선</span><h2>${esc(unit.title)}</h2>`;
    const prog = store.state.progress[unit.id] || {};
    const openAll = !!store.state.settings.openStages;
    let open = true;
    s.querySelector('#stages').innerHTML = unit.stages.map((st, i) => {
      const p = prog[st.id] || { stars: 0 };
      const isOpen = openAll || open;
      open = isOpen && p.stars > 0;
      const stars = [0, 1, 2].map((k) => icon.star(26, k < p.stars ? '#FFD45C' : '#EFE6DA')).join('');
      return `<li><button class="stage${isOpen ? '' : ' locked'}" data-stage="${st.id}" ${isOpen ? '' : 'aria-disabled="true"'}>
        <span class="stage-num">${unit.id.slice(1)}-${i + 1}</span>
        <span class="stage-name">${esc(st.name)}</span>
        <span class="stage-stars">${isOpen ? stars : '<span class="muted">앞 길에서 별을 받으면 열려</span>'}</span>
      </button></li>`;
    }).join('');
    const on = s.querySelector('.unit-tab.on');
    if (on) on.scrollIntoView({ inline: 'center', block: 'nearest' });
  }

  s.addEventListener('click', (e) => {
    const t = e.target.closest('.unit-tab');
    if (t) {
      if (t.classList.contains('locked')) { sfx.soft(); speak('이 길은 부모님이 열어 주셔야 갈 수 있어.'); t.classList.add('wiggle'); setTimeout(() => t.classList.remove('wiggle'), 400); return; }
      cur = t.dataset.unit; update({ lastUnit: cur }); sfx.pop(); draw();
      speak(unitById(cur).title);
      return;
    }
    const b = e.target.closest('.stage');
    if (b) {
      if (b.classList.contains('locked')) { sfx.soft(); speak('앞 길에서 별을 하나 받으면 열려.'); b.classList.add('wiggle'); setTimeout(() => b.classList.remove('wiggle'), 400); return; }
      sfx.pop();
      update({ lastUnit: cur });
      go('play', { unitId: cur, stageId: b.dataset.stage });
    }
  });

  draw();
  const t = setTimeout(() => speak('어디로 갈까?'), 300);
  return () => clearTimeout(t);
}
