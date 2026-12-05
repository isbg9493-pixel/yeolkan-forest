// 알 부화 나무: 열매를 하나씩 10칸에 넣어야 돌아간다(뽑기 자체가 10 만들기 연습)
// 3D가 되면 '알 부화 기계'(유리 돔 속 알이 굴러다님): 10칸 채우기 → 손잡이 → 알이 굴러 나옴 → 톡톡 세 번 → 친구 등장
// 결과는 손잡이를 돌리는 순간 pending 에 먼저 저장(새로고침해도 같은 친구)
import { el, icon, esc, homeButton, wireGo, $$ } from '../ui.js';
import { friendSVG, friendName } from '../parts/friend.js';
import { store, berry } from '../store.js';
import { DATA } from '../data.js';
import { commitDraw, applyDraw, DRAW_COST } from '../game.js';
import { speak, sfx, NUM_WORDS } from '../sound.js';
import { go } from '../router.js';
import { burst, raysHTML } from '../parts/effects.js';
import { getWorld, worldNow, showWorld, want3D } from '../three/index.js';

const TREE = `<svg aria-hidden="true" class="tree" viewBox="0 0 420 260" width="380" height="235">
<circle cx="210" cy="120" r="118" fill="#5FB36A" stroke="#4A3B32" stroke-width="4"/>
<circle cx="140" cy="80" r="44" fill="#7CC783"/><circle cx="280" cy="96" r="38" fill="#7CC783"/>
<g fill="#FF7A8A" stroke="#4A3B32" stroke-width="2"><circle cx="110" cy="140" r="10"/><circle cx="300" cy="60" r="10"/><circle cx="320" cy="170" r="10"/></g>
<rect x="170" y="234" width="80" height="26" rx="6" fill="#C99A6B"/></svg>`;

const EGG = (cls = '', crack = 0) => `<svg aria-hidden="true" class="big-egg ${cls}" viewBox="0 0 120 140" width="170" height="198">
<defs><radialGradient id="eggg" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="#FFFDF4"/><stop offset=".6" stop-color="#FFF0C2"/><stop offset="1" stop-color="#F2D58A"/></radialGradient></defs>
<ellipse cx="60" cy="134" rx="40" ry="5" fill="#4A3B32" opacity=".18"/>
<path d="M60 8c30 0 52 46 52 80 0 30-24 46-52 46S8 118 8 88C8 54 30 8 60 8z" fill="url(#eggg)" stroke="#4A3B32" stroke-width="4"/>
<path d="M18 80l14-10 14 12 14-12 14 12 14-12 14 10" fill="none" stroke="#4A3B32" stroke-width="3.5" stroke-linejoin="round"/>
<circle cx="42" cy="48" r="7" fill="#8FD694"/><circle cx="80" cy="108" r="8" fill="#BDE4FF"/><circle cx="82" cy="46" r="5" fill="#FF9EAD"/>
<path d="M34 28q6-10 16-12" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>
${crack >= 1 ? '<path d="M60 14l-6 12 8 6-6 12" fill="none" stroke="#4A3B32" stroke-width="3" stroke-linejoin="round"/>' : ''}
${crack >= 2 ? '<path d="M62 32l12 4-4 10 10 6M54 44l-12 6 4 8" fill="none" stroke="#4A3B32" stroke-width="3" stroke-linejoin="round"/>' : ''}
</svg>`;

export function render(root, { resume = false } = {}) {
  let placed = 0;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  let w = worldNow();
  if (!w && want3D()) {
    // 3D를 처음 불러오는 중: 잠깐 기다렸다가 다시 그린다(못 불러오면 2D)
    const s0 = el('<section class="screen hatch center"><p class="big-line">알 부화 기계로 가는 중…</p></section>');
    root.appendChild(s0);
    let alive = true;
    getWorld().then(() => { if (alive) go('hatch', { resume, _again: true }); });
    return () => { alive = false; };
  }
  const three = !!w;

  const s = el(`<section class="screen hatch${three ? ' three' : ''}">
<button class="world-tap" id="worldTap" aria-label="알 부화 기계" tabindex="-1" ${three ? '' : 'hidden'}></button>
<svg class="scene" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice"><path d="M0 720 Q400 680 800 720 T1180 712 V820 H0Z" fill="#8FD694"/></svg>
<header class="topbar">${homeButton()}<h1>${three ? '알 부화 기계' : '알 부화 나무'}</h1><span class="pill" id="basketPill">${icon.berry()}<span id="basketN">${berry()}</span></span></header>
<div class="hatch-main" id="main"></div>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  const main = s.querySelector('#main');

  function viewFill() {
    const b = berry();
    if (b < DRAW_COST) {
      const need = DRAW_COST - b;
      if (three) w.setLamps(b);
      main.innerHTML = `<div class="hatch-col${three ? ' hatch3d-panel' : ''}"><div class="hide3d">${TREE}</div>
        <div class="bubble">열매가 ${b}개 있어. 10개가 되려면 <span class="em">${need}개</span> 더!</div>
        <div class="slots" aria-hidden="true">${slotsHTML(b)}</div>
        <button class="btn btn-primary" data-go="map">열매 모으러 가기</button></div>`;
      speak(`열매가 ${NUM_WORDS[b] || b}개 있어. 열 개가 되려면 ${NUM_WORDS[need]}개 더 있어야 해.`);
      return;
    }
    main.innerHTML = `<div class="hatch-grid${three ? ' hatch3d-panel' : ''}">
      <div class="hatch-col"><div class="hide3d">${TREE}</div>
        <div class="slots" id="slots">${slotsHTML(placed)}</div>
        <p class="big-line" id="line"></p></div>
      <div class="hatch-side">
        <button class="basket card" id="basket" aria-label="열매 하나 넣기">
          <svg aria-hidden="true" width="110" height="88" viewBox="0 0 88 70"><path d="M6 26h76l-8 38H14z" fill="#E8C9A4" stroke="#4A3B32" stroke-width="3" stroke-linejoin="round"/><path d="M18 26q26-30 52 0" fill="none" stroke="#4A3B32" stroke-width="3"/><g fill="#FF7A8A" stroke="#4A3B32" stroke-width="1.6"><circle cx="30" cy="22" r="8"/><circle cx="46" cy="18" r="8"/><circle cx="60" cy="23" r="8"/></g></svg>
          <b>바구니를 눌러<br>열매를 넣어요</b>
        </button>
        <button class="btn" id="undo">하나 빼기</button>
        <button class="btn btn-primary" id="lever" disabled>10칸이 차면 돌려요</button>
      </div></div>`;
    updateFill();
    s.querySelector('#basket').addEventListener('click', () => {
      if (placed >= DRAW_COST) { speak('벌써 꽉 찼어! 손잡이를 돌려 봐.'); return; }
      placed += 1; sfx.pop(); speak(NUM_WORDS[placed], { rate: 1.05 }); updateFill(true);
    });
    s.querySelector('#undo').addEventListener('click', () => { if (placed > 0) { placed -= 1; sfx.soft(); updateFill(); } });
    s.querySelector('#lever').addEventListener('click', () => {
      if (placed !== DRAW_COST) return;
      commitDraw(DATA.friends);
      if (three) view3DPull(); else viewShake();
    });
    speak('바구니를 눌러서 열매 열 개를 넣어 봐.');
  }

  function slotsHTML(n) {
    let h = '';
    for (let i = 0; i < 10; i++) h += `<span class="slot${i < n ? ' full' : ''}">${i < n ? icon.berry(44) : icon.berryEmpty(44)}</span>`;
    return h;
  }

  function updateFill(popLast) {
    const sl = s.querySelector('#slots');
    sl.innerHTML = slotsHTML(placed);
    if (popLast && placed > 0) sl.children[placed - 1].classList.add('pop');
    s.querySelector('#basketN').textContent = berry() - placed;
    const left = DRAW_COST - placed;
    s.querySelector('#line').innerHTML = left > 0
      ? `열매 <span class="em">${placed}개</span> 넣었어. <span class="em">${left}개</span> 더!`
      : '꽉 찼다! 손잡이를 돌려 봐!';
    const lever = s.querySelector('#lever');
    lever.disabled = left !== 0;
    lever.textContent = left === 0 ? '돌려라!' : '10칸이 차면 돌려요';
    if (left === 0) speak('꽉 찼다! 열이야!');
    if (three) w.setLamps(placed);
  }

  // ---------- 3D: 손잡이 → 알 → 톡톡 ----------
  let pulling = false;
  async function view3DPull() {
    if (pulling) return;
    pulling = true;
    s.querySelector('#basketN').textContent = berry();
    w.setLamps(10);
    main.innerHTML = `<div class="hatch3d-panel"><div class="bubble big-line">손잡이가 빙글빙글…</div></div>`;
    speak('손잡이가 빙글빙글 돌아가!');
    sfx.pop();
    const id = store.state.pending && store.state.pending.draw && store.state.pending.draw.result;
    if (!id) { go('village'); return; }
    await w.pull(id);
    if (!alive) return;
    w.setLamps(0);
    main.innerHTML = `<div class="hatch3d-panel"><div class="bubble big-line" id="eggLine">알이 나왔어! 톡톡 세 번 두드려 봐.</div>
      <button class="btn btn-primary egg-tap" id="tapEgg">톡! 두드리기</button></div>`;
    speak('알이 나왔어! 톡톡 세 번 두드려 봐.');
    s.querySelector('#tapEgg').addEventListener('click', tapEgg);
  }
  let tapping = false, eggTaps = 0;
  async function tapEgg() {
    if (tapping) return;
    tapping = true;
    eggTaps += 1;
    if (eggTaps >= 3) sfx.crack(); else sfx.knock(); // 누르는 순간 소리
    const r = await w.tapEgg();
    tapping = false;
    if (!alive) return;
    if (r === 'crack1' || r === 'crack2') {
      const n = r === 'crack1' ? 1 : 2;
      s.querySelector('#eggLine').textContent = n === 1 ? '톡! 한 번 더!' : '톡톡! 마지막 한 번!';
      speak(n === 1 ? '하나!' : '둘!');
      return;
    }
    if (r === 'open') { sfx.sparkle(); reveal3D(); }
  }
  function reveal3D() {
    const r = applyDraw();
    if (!r) { go('village'); return; }
    const name = friendName(r.id, DATA.friends);
    const combo = r.id[0] === 'c';
    const num = combo ? 10 : Number(r.id[1]);
    const mate = 10 - num;
    main.innerHTML = `<div class="hatch3d-panel"><div class="card stack">
      <h2 class="reveal-name">${r.isNew ? '새 친구! ' : ''}${esc(num)} ${esc(name)}</h2>
      <div class="bubble">${r.isNew ? '' : '또 만났네! 경험치가 쑥 올랐어. '}${combo ? '' : `짝꿍 ${mate}이랑 만나면 10!`}</div>
      <div class="row center">
        <button class="btn" data-go="dex">도감 보기</button>
        ${berry() >= DRAW_COST ? '<button class="btn btn-primary" id="again">한 번 더</button>' : '<button class="btn btn-primary" data-go="village">마을로</button>'}
      </div></div></div>`;
    burst(main.querySelector('.card'), 20);
    speak(`${r.isNew ? '새 친구' : '또 만났네'}, ${NUM_WORDS[num] || num} ${name}!${combo ? '' : ` 짝꿍 ${NUM_WORDS[mate]}이랑 만나면 열이야.`}`);
    const again = s.querySelector('#again');
    if (again) again.addEventListener('click', () => go('hatch'));
  }

  function viewShake() {
    s.querySelector('#basketN').textContent = berry();
    let crack = 0;
    const paint = () => { main.innerHTML = `<div class="hatch-col reveal"><div class="egg-stage">${EGG('shake', crack)}</div><p class="big-line">${crack < 2 ? '알이 흔들흔들…' : '톡, 톡! 곧 나온다!'}</p></div>`; };
    paint();
    sfx.knock();
    later(() => { crack = 1; paint(); sfx.knock(); }, 700);
    later(() => { crack = 2; paint(); sfx.crack(); }, 1400);
    later(viewReveal, 2100);
  }

  function viewReveal() {
    const r = applyDraw();
    if (!r) { go('village'); return; }
    const name = friendName(r.id, DATA.friends);
    const num = Number(r.id[1]);
    const mate = 10 - num;
    sfx.sparkle();
    main.innerHTML = `<div class="hatch-col reveal">
      <div class="egg-stage">${raysHTML()}<div class="pop">${friendSVG(r.id, { size: 240, label: name, live: true })}</div></div>
      <h2 class="reveal-name">${r.isNew ? '새 친구! ' : ''}${esc(num)} ${esc(name)}</h2>
      <div class="bubble">${r.isNew ? '' : '또 만났네! 경험치가 쑥 올랐어. '}짝꿍 ${mate}이랑 만나면 10!</div>
      <div class="row center">
        <button class="btn" data-go="dex">도감 보기</button>
        ${berry() >= DRAW_COST ? '<button class="btn btn-primary" id="again">한 번 더</button>' : '<button class="btn btn-primary" data-go="village">마을로</button>'}
      </div></div>`;
    burst(main.querySelector('.egg-stage'), 28);
    speak(`${r.isNew ? '새 친구' : '또 만났네'}, ${NUM_WORDS[num]} ${name}! 짝꿍 ${NUM_WORDS[mate]}이랑 만나면 열이야.`);
    const again = s.querySelector('#again');
    if (again) again.addEventListener('click', () => go('hatch'));
  }

  let alive = true;
  if (three) {
    w.endGacha();
    showWorld('hatch');
    s.querySelector('#worldTap').addEventListener('click', (e) => {
      const hit = w.pickAt(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.type === 'egg') { tapEgg(); return; }
      if (hit.type === 'machine' && !pulling) { w.shakeEggs(0.6); sfx.tap(); }
    });
  }
  const pend = store.state.pending && store.state.pending.draw;
  if (resume || pend) { if (three) view3DPull(); else viewShake(); }
  else viewFill();

  return () => { alive = false; timers.forEach(clearTimeout); if (three) w.endGacha(); };
}
