// 5단원 묶어 세기: 줄로 세기(곱하기 = 직사각형의 씨앗), 뛰어 세기, 짝 지어 세기, 돌려도 같아
import { sino, randInt, shuffle, numOpts, berryGrid, pairBox, sideOpts } from './kit.js';

function skipSay(step, times) {
  const out = [];
  for (let i = 1; i <= times; i++) out.push(sino(step * i));
  return out.join(', ');
}

export function gen(type) {
  if (type === 'rows') {
    const c = [2, 5, 10][randInt(0, 2)], r = c === 10 ? randInt(2, 3) : randInt(2, 4), ans = r * c;
    return {
      type, desc: `rows:${r}x${c}`, answer: ans,
      text: `열매가 한 줄에 <span class="em">${c}개</span>씩 <span class="em">${r}줄</span>. 모두 몇 개?`,
      say: `열매가 한 줄에 ${c}개씩 ${r}줄 있어. 모두 몇 개일까?`,
      visual: berryGrid(r, c),
      options: numOpts(ans, [c, 1], { min: 1, max: 60 }),
      hint2: (x) => { x.blink('.bg-row'); x.speak(`한 줄씩 세자. ${c}, 그다음은?`); },
      hint3: (x) => x.speak(skipSay(c, r)),
      sentence: `${c}씩 ${r}줄 = ${ans}`,
      sentenceSay: `${sino(c)}씩 ${r}줄이면 ${sino(ans)}!`
    };
  }

  if (type === 'skip') {
    const step = [2, 5, 10][randInt(0, 2)], len = 5, miss = randInt(2, 4);
    const seq = Array.from({ length: len }, (_, i) => step * (i + 1));
    const ans = seq[miss];
    return {
      type, desc: `skip:${step}@${miss}`, answer: ans,
      text: '빈칸에 들어갈 수는?',
      say: `${step}씩 뛰어 세기야. 빈칸에 들어갈 수는?`,
      visual: `<div class="seq">${seq.map((v, i) => `<span class="numcard seq-card${i === miss ? ' blank' : ''}">${i === miss ? '?' : v}</span>`).join('')}</div>`,
      options: numOpts(ans, [step, 1], { min: 1, max: 60 }),
      hint2: (x) => x.speak(`하나씩 갈 때마다 ${sino(step)}씩 커져.`),
      hint3: (x) => x.speak(skipSay(step, miss + 1)),
      sentence: `${step}씩 커지니까 ${ans}!`,
      sentenceSay: `${sino(step)}씩 커지니까 ${sino(ans)}!`
    };
  }

  if (type === 'pairsCount') {
    const p = randInt(2, 7), ans = p * 2;
    const sock = (c) => `<svg aria-hidden="true" width="34" height="46" viewBox="0 0 34 46"><path d="M8 2h14v24l8 8c4 4 0 10-6 10H12C6 44 4 38 4 34V2z" fill="${c}" stroke="#4A3B32" stroke-width="2.4"/><path d="M8 8h14" stroke="#fff" stroke-width="3"/></svg>`;
    const colors = ['#FF9EAD', '#9CCBFF', '#8FD694', '#FFD45C', '#C9A7FF', '#FFB38A', '#A0E0D8'];
    const pairs = Array.from({ length: p }, (_, i) => `<span class="sock-pair">${sock(colors[i])}${sock(colors[i])}</span>`).join('');
    return {
      type, desc: `pairsCount:${p}`, answer: ans,
      text: `양말 <span class="em">${p}켤레</span>. 양말은 모두 몇 짝?`,
      say: `양말이 ${p}켤레 있어. 한 켤레는 두 짝이야. 모두 몇 짝일까?`,
      visual: `<div class="socks">${pairs}</div>`,
      options: numOpts(ans, [1, 2], { min: 1, max: 20 }),
      hint2: (x) => { x.blink('.sock-pair'); x.speak('둘씩 세자. 이, 사, 육…'); },
      hint3: (x) => x.speak(skipSay(2, p)),
      sentence: `2씩 ${p}번 = ${ans}`,
      sentenceSay: `둘씩 ${p}번 세면 ${sino(ans)}!`
    };
  }

  // rectSame: 가로세로를 돌려도 개수는 같다
  const r = randInt(2, 4), c = randInt(3, 5);
  const same = Math.random() < 0.7;
  const r2 = same ? c : c, c2 = same ? r : r + 1;
  const left = r * c, right = r2 * c2;
  const ans = left === right ? 'S' : left > right ? 'L' : 'R';
  return {
    type: 'rectSame', desc: `rectSame:${r}x${c}vs${r2}x${c2}`, answer: ans,
    text: '열매가 더 많은 쪽은? 똑같을 수도 있어.',
    say: '열매가 더 많은 쪽은 어디일까? 똑같을 수도 있어.',
    visual: pairBox(berryGrid(r, c, { size: 26 }), berryGrid(r2, c2, { size: 26 })),
    options: sideOpts(true),
    hint2: (x) => x.speak('오른쪽 상자를 옆으로 돌려 보면 어떨까?'),
    hint3: (x) => x.speak(`왼쪽은 ${c}씩 ${r}줄, 오른쪽은 ${c2}씩 ${r2}줄.`),
    sentence: ans === 'S' ? `${c}씩 ${r}줄 = ${r}씩 ${c}줄. 돌려도 같아!` : `왼쪽 ${left}, 오른쪽 ${right}`,
    sentenceSay: ans === 'S' ? '네모를 옆으로 돌려도 개수는 똑같아!' : `왼쪽은 ${sino(left)}, 오른쪽은 ${sino(right)}.`
  };
}

export { shuffle };
