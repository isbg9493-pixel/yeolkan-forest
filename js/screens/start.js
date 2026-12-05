// 시작 화면: 첫 터치로 소리를 켠다(아이패드 자동재생 제한 대응)
import { el, hillsSVG } from '../ui.js';
import { friendSVG } from '../parts/friend.js';
import { unlock, speak, sfx, setEnabled } from '../sound.js';
import { store } from '../store.js';
import { go } from '../router.js';

export function render(root) {
  const s = el(`<section class="screen start">
${hillsSVG('village')}
<div class="start-box">
  <h1 class="start-title">열칸숲</h1>
  <div class="bob">${friendSVG('n7a', { size: 220, label: '수 친구', live: true })}</div>
  <button class="btn btn-primary start-btn" id="startBtn">소리 켜고 시작!</button>
  <p class="muted start-note">소리가 안 나면 아이패드 옆 무음 스위치를 확인해 주세요</p>
</div>
</section>`);
  root.appendChild(s);
  s.querySelector('#startBtn').addEventListener('click', () => {
    setEnabled(store.state.settings.sound !== false);
    unlock();
    sfx.ding();
    if (store.state.pending && store.state.pending.draw) { go('hatch', { resume: true }); return; }
    go('village');
    setTimeout(() => speak('열칸숲에 온 걸 환영해!'), 250);
  });
}
