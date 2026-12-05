// 3단원 더하기는 변화: 수직선에서 앞으로 가기, 10 먼저 채우기, 9 = 10 − 1
import { W, sino, rang, randInt, numOpts, numberLine, frame, eggs } from './kit.js';

export function gen(type, st) {
  if (type === 'jump') {
    const a = randInt(0, 12), b = randInt(1, 6), ans = a + b;
    const hops = []; for (let i = 0; i < b; i++) hops.push([a + i, a + i + 1]);
    return {
      type, desc: `jump:${a}+${b}`, answer: ans,
      text: `<span class="em">${a}</span>에서 앞으로 <span class="em">${b}칸</span> 깡충! 어디에 설까?`,
      say: `${sino(a)}에서 앞으로 ${b}칸 뛰면 어디에 설까?`,
      visual: numberLine({ from: 0, to: 20, token: a, marks: [a] }),
      options: numOpts(ans, [1, 2], { min: 0, max: 20 }),
      hint2: (x) => { x.setVisual(numberLine({ from: 0, to: 20, token: a, marks: [a], hops: hops.slice(0, 1) })); x.speak('한 칸씩 뛰어 보자.'); },
      hint3: (x) => { x.setVisual(numberLine({ from: 0, to: 20, token: a, marks: [a], hops })); x.countAloud(1, b); },
      reveal: () => numberLine({ from: 0, to: 20, token: ans, marks: [a, ans], hops }),
      sentence: `${a} + ${b} = ${ans}. 더하기는 앞으로 가기!`,
      sentenceSay: `${sino(a)} 더하기 ${sino(b)}는 ${sino(ans)}. 더하기는 앞으로 가는 거야!`
    };
  }

  if (type === 'tenPlus') {
    const n = randInt(1, 9), ans = 10 + n;
    return {
      type, desc: `tenPlus:${n}`, answer: ans,
      text: `꽉 찬 둥지 하나랑 알 <span class="em">${n}개</span>. 모두 몇 개?`,
      say: `꽉 찬 둥지 하나는 열 개. 거기에 ${n}개가 더 있으면 모두 몇 개일까?`,
      visual: `<div class="row center">${frame(10)}${eggs(n, { size: 40, color: '#FFD45C' })}</div>`,
      options: numOpts(ans, [1, 9], { min: 10, max: 20 }),
      hint2: (x) => x.speak('꽉 찬 둥지는 열이야.'),
      hint3: (x) => x.speak(`열, 그리고 ${W[n]}. 십${sino(n)}!`),
      sentence: `10 + ${n} = ${ans}`,
      sentenceSay: `열 더하기 ${sino(n)}는 ${sino(ans)}!`
    };
  }

  if (type === 'make10add') {
    const a = randInt(6, 9), b = randInt(11 - a, 9), sum = a + b, give = 10 - a, rest = b - give;
    return {
      type, desc: `make10add:${a}+${b}`, answer: sum,
      text: `<span class="em">${a} + ${b}</span>는? 둥지를 먼저 꽉 채워 봐.`,
      say: `${sino(a)} 더하기 ${sino(b)}는 얼마일까? 둥지를 먼저 꽉 채우면 쉬워.`,
      visual: `<div class="row center">${frame(a)}${eggs(b, { size: 40, color: '#FFD45C' })}</div>`,
      options: numOpts(sum, [1, 2], { min: 10, max: 20 }),
      hint2: (x) => { x.setVisual(`<div class="row center">${frame(a, give)}${eggs(rest, { size: 40, color: '#FFD45C' })}</div>`); x.speak(`노란 알 ${give}개가 둥지로 갔어. 둥지가 꽉 찼지?`); },
      hint3: (x) => x.speak(`꽉 찬 둥지 열, 남은 알 ${W[rest] || rest}. 그러면?`),
      reveal: () => `<div class="row center">${frame(a, give)}${eggs(rest, { size: 40, color: '#FFD45C' })}</div>`,
      sentence: `${a} + ${b} = 10 + ${rest} = ${sum}`,
      sentenceSay: `${sino(a)} 더하기 ${sino(b)}는 열 더하기 ${sino(rest)}, ${sino(sum)}!`
    };
  }

  // nineAdd: 9 + n = 10 + n − 1
  const n = randInt(2, 9), ans = 9 + n;
  return {
    type: 'nineAdd', desc: `nineAdd:${n}`, answer: ans,
    text: `<span class="em">9 + ${n}</span>는? 9는 10에서 하나 모자라.`,
    say: `구 더하기 ${sino(n)}는 얼마일까? 구는 열에서 하나 모자라.`,
    visual: `<div class="row center">${frame(9)}${eggs(n, { size: 40, color: '#FFD45C' })}</div>`,
    options: numOpts(ans, [1, 10], { min: 10, max: 20 }),
    hint2: (x) => { x.setVisual(`<div class="row center">${frame(9, 1)}${eggs(n - 1, { size: 40, color: '#FFD45C' })}</div>`); x.speak('노란 알 하나가 빈칸으로 쏙!'); },
    hint3: (x) => x.speak(`열, 그리고 ${W[n - 1]}.`),
    reveal: () => `<div class="row center">${frame(9, 1)}${eggs(n - 1, { size: 40, color: '#FFD45C' })}</div>`,
    sentence: `9 + ${n} = 10 + ${n - 1} = ${ans}`,
    sentenceSay: `구 더하기 ${sino(n)}는 열 더하기 ${sino(n - 1)}, ${sino(ans)}!`
  };
}

export { rang };
