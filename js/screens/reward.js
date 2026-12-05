// 결과·보상: 별과 열매를 주고, 열매가 10개 넘으면 알 뽑기로 안내
import { el, icon, esc, wireGo } from '../ui.js';
import { friendSVG } from '../parts/friend.js';
import { store, addBerry } from '../store.js';
import { unitById } from '../data.js';
import { scoreStage, recordStage, DRAW_COST } from '../game.js';
import { speak, sfx } from '../sound.js';
import { go } from '../router.js';
import { burst } from '../parts/effects.js';

export function render(root, { unitId = 'u1', stageId, results = [], ms = 0 } = {}) {
  const unit = unitById(unitId);
  const stage = unit.stages.find((x) => x.id === stageId) || unit.stages[0];
  const { stars, berries, first } = scoreStage(results);
  recordStage(unit.id, stage.id, stars, ms);
  const total = addBerry(berries);
  const partner = store.state.partner && store.state.partner[0] === 'n' ? store.state.partner : 'n7a';
  const canDraw = total >= DRAW_COST;
  const need = DRAW_COST - (total % DRAW_COST);

  const starRow = [0, 1, 2].map((k) => `<span class="big-star" style="animation-delay:${k * 0.25}s">${icon.star(72, k < stars ? '#FFD45C' : '#EFE6DA')}</span>`).join('');
  const berryRow = Array.from({ length: berries }, (_, i) => `<span class="pop" style="animation-delay:${0.8 + i * 0.08}s">${icon.berry(40)}</span>`).join('');
  const line = canDraw
    ? `열매가 ${total}개! 알을 뽑을 수 있어.`
    : `열매 ${total}개. ${need}개 더 모으면 알을 뽑을 수 있어!`;

  const s = el(`<section class="screen reward">
<svg class="scene" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice"><path d="M0 700 Q400 650 800 700 T1180 690 V820 H0Z" fill="#8FD694"/></svg>
<div class="reward-box card">
  <h1>${esc(stage.name)} 끝!</h1>
  <div class="stars">${starRow}</div>
  <p class="muted">처음에 바로 맞힌 문제 ${first}개</p>
  <div class="berries" aria-label="열매 ${berries}개 받음">${berryRow}</div>
  <div class="row center">${friendSVG(partner, { size: 110 })}<div class="bubble">${esc(line)}</div></div>
  <div class="row center">
    <button class="btn" data-go="village">마을로</button>
    <button class="btn" id="again">한 번 더</button>
    <button class="btn" data-go="map">다른 길</button>
    ${canDraw ? '<button class="btn btn-primary" data-go="hatch">알 뽑으러 가기</button>' : ''}
  </div>
</div>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  s.querySelector('#again').addEventListener('click', () => go('play', { unitId: unit.id, stageId: stage.id }));
  sfx.sparkle();
  burst(s.querySelector('.stars'), 26);
  const t = setTimeout(() => speak(`별 ${stars}개! 열매 ${berries}개를 받았어. ${line}`), 600);
  return () => clearTimeout(t);
}
