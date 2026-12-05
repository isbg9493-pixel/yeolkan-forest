// 4단원 빼기는 차이: 꺼내고 남은 것, 두 수 사이 거리, 10까지 내려가기, 몇 개 더 많아
import { W, sino, randInt, numOpts, numberLine, frame, eggs } from './kit.js';
import { tenFrameHTML } from '../parts/tenframe.js';

export function gen(type) {
  if (type === 'takeAway') {
    const n = randInt(5, 10), k = randInt(1, n - 1), ans = n - k;
    return {
      type, desc: `takeAway:${n}-${k}`, answer: ans,
      text: `알 <span class="em">${n}개</span> 중에 <span class="em">${k}개</span>가 굴러갔어. 남은 건?`,
      say: `알 ${n}개 중에 ${k}개가 굴러갔어. 남은 알은 몇 개일까?`,
      visual: eggs(n, { size: 52, faded: k, cls: 'take' }),
      options: numOpts(ans, [1, 2], { min: 0, max: 10 }),
      hint2: (x) => { x.blink('.egg-i:not(.faded)'); x.speak('흐린 알은 빼고, 진한 알만 세자.'); },
      hint3: (x) => { x.blink('.egg-i:not(.faded)'); x.countAloud(1, ans); },
      sentence: `${n} − ${k} = ${ans}`,
      sentenceSay: `${sino(n)} 빼기 ${sino(k)}는 ${sino(ans)}!`
    };
  }

  if (type === 'gap') {
    const a = randInt(0, 14), d = randInt(2, 6), b = a + d;
    const hops = []; for (let i = 0; i < d; i++) hops.push([a + i, a + i + 1]);
    return {
      type, desc: `gap:${b}-${a}`, answer: d,
      text: `<span class="em">${a}</span>에서 <span class="em">${b}</span>까지 몇 칸일까?`,
      say: `${sino(a)}에서 ${sino(b)}까지는 몇 칸 떨어져 있을까?`,
      visual: numberLine({ from: 0, to: 20, marks: [a, b] }),
      options: numOpts(d, [1, 2], { min: 1, max: 10 }),
      hint2: (x) => { x.setVisual(numberLine({ from: 0, to: 20, marks: [a, b], hops: hops.slice(0, 1) })); x.speak('작은 수에서 큰 수까지 한 칸씩 가 보자.'); },
      hint3: (x) => { x.setVisual(numberLine({ from: 0, to: 20, marks: [a, b], hops })); x.countAloud(1, d); },
      reveal: () => numberLine({ from: 0, to: 20, marks: [a, b], hops }),
      sentence: `${b} − ${a} = ${d}. 빼기는 두 수의 차이!`,
      sentenceSay: `${sino(b)} 빼기 ${sino(a)}는 ${sino(d)}. 빼기는 얼마나 떨어져 있는지야!`
    };
  }

  if (type === 'backTo10') {
    const o = randInt(1, 8), n = 10 + o, k = randInt(o + 1, Math.min(9, o + 6)), ans = n - k, more = k - o;
    return {
      type, desc: `backTo10:${n}-${k}`, answer: ans,
      text: `<span class="em">${n} − ${k}</span>는? 낱개부터 빼 봐.`,
      say: `${sino(n)} 빼기 ${sino(k)}는 얼마일까? 낱개부터 먼저 빼 봐.`,
      visual: `<div class="row center">${frame(10)}${eggs(o, { size: 40 })}</div>`,
      options: numOpts(ans, [1, 2], { min: 0, max: 10 }),
      hint2: (x) => { x.setVisual(`<div class="row center">${frame(10)}${eggs(o, { size: 40, faded: o })}</div>`); x.speak(`낱개 ${o}개를 빼면 딱 열! 이제 ${more}개만 더 빼면 돼.`); },
      hint3: (x) => { x.setVisual(`<div class="row center">${tenFrameHTML({ filled: 10 - more })}${eggs(o, { size: 40, faded: o })}</div>`); x.speak(`열에서 ${W[more]} 빼면?`); },
      sentence: `${n} − ${o} = 10, 10 − ${more} = ${ans}`,
      sentenceSay: `${sino(n)}에서 ${sino(o)} 빼면 열, 열에서 ${sino(more)} 빼면 ${sino(ans)}!`
    };
  }

  // diffCompare: 짝 지어 남는 것
  const small = randInt(2, 6), d = randInt(1, 4), big = small + d;
  return {
    type: 'diffCompare', desc: `diffCompare:${big}-${small}`, answer: d,
    text: `분홍 알이 노란 알보다 몇 개 더 많을까?`,
    say: '분홍 알이 노란 알보다 몇 개 더 많을까? 짝을 지어 봐.',
    visual: `<div class="two-rows">${eggs(big, { size: 46 })}${eggs(small, { size: 46, color: '#FFD45C' })}</div>`,
    options: numOpts(d, [1, 2], { min: 1, max: 8 }),
    hint2: (x) => { x.root.querySelectorAll('.two-rows .egg-row:first-child .egg-i').forEach((e, i) => { if (i >= small) { e.classList.add('blink'); } }); x.speak('짝이 없는 분홍 알을 봐.'); },
    hint3: (x) => x.countAloud(1, d),
    sentence: `${big} − ${small} = ${d}. 짝 없는 알이 차이!`,
    sentenceSay: `${sino(big)} 빼기 ${sino(small)}는 ${sino(d)}. 짝이 없는 알이 차이야!`
  };
}
