// 미적분까지 가는 길: 6개 노선 × 11개 학년. 지금 학년을 밝게, 각 단원이 미적분의 어떤 씨앗인지 보여 준다.
import { el, esc, homeButton, wireGo } from '../ui.js';
import { store, currentLevel, unitOpen, update } from '../store.js';
import { DATA, unitById, levels } from '../data.js';
import { speak, sfx } from '../sound.js';
import { go } from '../router.js';

const LINE_CLS = { '수 감각': 'berry', '변화': 'sky', '넓이': 'sun', '관계': 'leaf', '도형': 'grape', '확률·논리': 'teal' };

export function render(root) {
  const cur = currentLevel();
  const lines = DATA.units.lines;
  const lvs = levels();
  const head = `<div class="rd-corner"></div>${lvs.map((l) => `<div class="rd-lv${l.id === cur.id ? ' now' : ''}">${esc(l.name)}</div>`).join('')}<div class="rd-lv goal">미적분</div>`;
  const rows = lines.map((line) => {
    const cells = lvs.map((l) => {
      const us = l.units.map(unitById).filter((u) => u.line === line);
      return `<div class="rd-cell${l.id === cur.id ? ' now' : ''}">${us.map((u) => {
        const prog = store.state.progress[u.id] || {};
        const stars = Object.values(prog).reduce((a, p) => a + (p.stars || 0), 0);
        return `<button class="rd-unit c-${LINE_CLS[line]}${stars ? ' done' : ''}" data-unit="${u.id}" data-level="${l.id}">${esc(u.title)}</button>`;
      }).join('')}</div>`;
    }).join('');
    const goal = { '변화': '미분<br><small>순간 기울기</small>', '넓이': '적분<br><small>쌓인 넓이</small>', '관계': '함수', '수 감각': '실수·극한', '도형': '기울기·각', '확률·논리': '확률·통계' }[line];
    return `<div class="rd-line c-${LINE_CLS[line]}">${esc(line)}</div>${cells}<div class="rd-goal c-${LINE_CLS[line]}">${goal}</div>`;
  }).join('');

  const s = el(`<section class="screen road enter">
<header class="topbar">${homeButton()}<h1>미적분까지 가는 길</h1><button class="btn small-btn" data-go="map">공부 숲길</button></header>
<p class="road-lead" id="lead">덧셈은 변화, 곱셈은 넓이. 작은 생각이 이어져서 미분(순간의 기울기)과 적분(쌓인 넓이)이 돼요.</p>
<div class="road-wrap"><div class="road-grid" style="--cols:${lvs.length}">${head}${rows}</div></div>
<div class="bubble road-tip" id="tip">단원을 누르면 어떤 씨앗인지 알려 줄게.</div>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  const tip = s.querySelector('#tip');
  s.querySelector('.road-grid').addEventListener('click', (e) => {
    const b = e.target.closest('.rd-unit');
    if (!b) return;
    const u = unitById(b.dataset.unit);
    sfx.tap();
    const here = b.dataset.level === cur.id;
    const msg = `${u.title}: ${u.seed || ''}`;
    tip.innerHTML = `<b>${esc(u.title)}</b> → ${esc(u.seed || '')}${here && unitOpen(u.id) ? ' <button class="btn small-btn btn-primary" id="goUnit">가 보기</button>' : ''}`;
    speak(msg);
    const g = tip.querySelector('#goUnit');
    if (g) g.addEventListener('click', () => { update({ lastUnit: u.id }); go('map', { unitId: u.id }); });
  });
  const now = s.querySelector('.rd-lv.now');
  if (now) now.scrollIntoView({ inline: 'center', block: 'nearest' });
  const t = setTimeout(() => speak(s.querySelector('#lead').textContent), 300);
  return () => clearTimeout(t);
}
