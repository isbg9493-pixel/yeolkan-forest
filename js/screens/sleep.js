// 오늘 한도에 닿았을 때(부모가 한도를 켠 경우만)
import { el, hillsSVG, wireGo } from '../ui.js';
import { friendSVG } from '../parts/friend.js';
import { store } from '../store.js';
import { speak } from '../sound.js';
import { go } from '../router.js';

export function render(root, { reason = 'play' } = {}) {
  const id = store.state.partner && store.state.partner[0] === 'n' ? store.state.partner : 'n7a';
  const msg = reason === 'hatch' ? '오늘 알은 다 뽑았어. 내일 또 만나!' : '오늘 공부는 여기까지! 내일 또 만나!';
  const s = el(`<section class="screen sleep">
${hillsSVG('village')}
<div class="start-box">
  ${friendSVG(id, { size: 200, mood: 'sleep', label: '잠든 친구' })}
  <div class="bubble">${msg}</div>
  <div class="row center"><button class="btn" data-go="room">내 방 가기</button><button class="btn" data-go="dex">도감 보기</button></div>
</div>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  speak(msg);
}
