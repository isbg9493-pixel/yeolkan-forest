// 6단원 똑같이 나누기: 나눠 주기, 반, 평평하게 맞추기(평균의 씨앗), 몇 묶음
import { sino, randInt, numOpts, eggs } from './kit.js';
import { icon } from '../ui.js';
import { sfx } from '../sound.js';

const PLATE = (inner, i) => `<div class="plate" data-p="${i}"><div class="plate-in">${inner}</div></div>`;

export function gen(type) {
  if (type === 'share') {
    const k = randInt(2, 3), each = randInt(2, 5), n = k * each;
    return {
      type, desc: `share:${n}/${k}`, answer: each,
      text: `열매 <span class="em">${n}개</span>를 친구 <span class="em">${k}명</span>에게 똑같이. 한 명은 몇 개?`,
      say: `열매 ${n}개를 친구 ${k}명에게 똑같이 나눠 주면, 한 명은 몇 개를 받을까? 나눠 주기 버튼을 눌러 봐도 돼.`,
      visualMount: (el) => {
        let left = n; const got = Array(k).fill(0);
        const draw = () => {
          el.innerHTML = `<div class="share">
            <div class="basket-pile">${Array.from({ length: left }, () => icon.berry(30)).join('')}</div>
            <div class="plates">${got.map((g, i) => PLATE(Array.from({ length: g }, () => icon.berry(26)).join(''), i)).join('')}</div>
            <button class="btn small-btn" data-deal="1" ${left < k ? 'disabled' : ''}>한 바퀴 나눠 주기</button></div>`;
        };
        el.addEventListener('click', (e) => {
          if (!e.target.closest('[data-deal]') || left < k) return;
          for (let i = 0; i < k; i++) got[i]++;
          left -= k; sfx.pop(); draw();
        });
        draw();
      },
      options: numOpts(each, [1, 2], { min: 1, max: 12 }),
      hint2: (x) => x.speak('한 명에게 하나씩, 돌아가며 나눠 줘 봐.'),
      hint3: (x) => x.speak(`${k}명에게 한 바퀴 줄 때마다 ${k}개씩 줄어.`),
      sentence: `${n}개를 ${k}명이 나누면 ${each}개씩!`,
      sentenceSay: `${sino(n)}개를 ${k}명이 똑같이 나누면 ${sino(each)}개씩!`
    };
  }

  if (type === 'half') {
    const h = randInt(1, 6), n = h * 2;
    return {
      type, desc: `half:${n}`, answer: h,
      text: `알 <span class="em">${n}개</span>를 반으로 나누면 한쪽은?`,
      say: `알 ${n}개를 똑같이 반으로 나누면 한쪽은 몇 개일까?`,
      visual: `<div class="half">${eggs(n, { size: 44 })}</div>`,
      options: numOpts(h, [1, 2], { min: 1, max: 12 }),
      hint2: (x) => x.speak('양쪽에 하나씩, 하나씩 놓아 봐.'),
      hint3: (x) => x.speak(`${sino(h)}에 ${sino(h)}를 더하면 ${sino(n)}이야.`),
      sentence: `${n}의 반은 ${h}. ${h} + ${h} = ${n}`,
      sentenceSay: `${sino(n)}의 반은 ${sino(h)}!`
    };
  }

  if (type === 'levelUp') {
    const lo = randInt(1, 4), move = randInt(1, 3), hi = lo + move * 2;
    const tower = (n, c) => `<div class="tower">${Array.from({ length: n }, () => `<span class="block" style="background:${c}"></span>`).join('')}</div>`;
    return {
      type, desc: `levelUp:${hi}-${lo}`, answer: move,
      text: '블록 몇 개를 옮기면 두 탑 높이가 같아질까?',
      say: '높은 탑에서 낮은 탑으로 블록을 옮겨서 높이를 똑같이 만들고 싶어. 몇 개를 옮기면 될까?',
      visual: `<div class="towers">${tower(hi, '#FF9EAD')}${tower(lo, '#9CCBFF')}</div>`,
      options: numOpts(move, [1, 2], { min: 1, max: 8 }),
      hint2: (x) => x.speak(`두 탑의 차이는 ${hi - lo}개야.`),
      hint3: (x) => x.speak(`차이 ${hi - lo}개를 반으로 나누면?`),
      sentence: `${move}개 옮기면 둘 다 ${lo + move}! 평평하게 맞추기.`,
      sentenceSay: `${sino(move)}개를 옮기면 둘 다 ${sino(lo + move)}. 평평하게 맞춘 높이가 평균이야!`
    };
  }

  // groupsOf: n개를 g개씩 묶으면 몇 묶음
  const g = [2, 5][randInt(0, 1)], k = randInt(2, 5), n = g * k;
  return {
    type: 'groupsOf', desc: `groupsOf:${n}/${g}`, answer: k,
    text: `알 <span class="em">${n}개</span>를 <span class="em">${g}개씩</span> 바구니에 담으면 몇 바구니?`,
    say: `알 ${n}개를 ${g}개씩 바구니에 담으면 바구니가 몇 개 필요할까?`,
    visual: eggs(n, { size: 40 }),
    options: numOpts(k, [1, 2], { min: 1, max: 12 }),
    hint2: (x) => { x.root.querySelectorAll('.egg-i').forEach((e, i) => { if (Math.floor(i / g) % 2 === 0) e.classList.add('grp'); }); x.speak(`${g}개씩 색을 나눠 봤어.`); },
    hint3: (x) => { const s = []; for (let i = 1; i <= k; i++) s.push(sino(g * i)); x.speak(s.join(', ')); },
    sentence: `${n}개를 ${g}개씩 = ${k}묶음`,
    sentenceSay: `${sino(n)}개를 ${sino(g)}개씩 묶으면 ${k}묶음!`
  };
}
