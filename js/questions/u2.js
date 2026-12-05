// 2단원 10 묶음과 자리: 10이 되면 상자 하나로 묶는다. 0은 빈자리 표시.
import { sino, randInt, shuffle, numOpts, bundleHTML, eggs, cartons, pairBox, sideOpts } from './kit.js';
import { icon } from '../ui.js';
import { sfx } from '../sound.js';

export function gen(type, st) {
  const maxT = st.max ?? 3;

  if (type === 'bundleRead') {
    const t = randInt(1, maxT), o = randInt(0, 9), n = t * 10 + o;
    const swap = o * 10 + t;
    const opts = [n];
    if (o > 0 && swap !== n && swap <= 99) opts.push(swap);
    for (const d of [10, -10, 1, -1]) if (opts.length < 3 && n + d > 0 && !opts.includes(n + d)) opts.push(n + d);
    return {
      type, desc: `bundleRead:${n}`, answer: n,
      text: '알이 모두 몇 개일까?',
      say: `열 개짜리 상자가 ${t}개, 낱개가 ${o}개. 모두 몇 개일까?`,
      visual: bundleHTML(n),
      options: shuffle(opts).map((v) => ({ v, html: `<span class="numcard">${v}</span>`, label: String(v) })),
      hint2: (x) => { x.blink('.carton'); x.speak('상자 하나는 열 개! 상자부터 세자.'); },
      hint3: (x) => { const tens = []; for (let i = 1; i <= t; i++) tens.push(sino(i * 10)); x.speak(`${tens.join(', ')}, 그리고 낱개 ${o}개.`); },
      sentence: `10 상자 ${t}개, 낱개 ${o}개면 ${n}!`,
      sentenceSay: `열 상자 ${t}개, 낱개 ${o}개면 ${sino(n)}!`
    };
  }

  if (type === 'bundleBuild') {
    const t = randInt(1, maxT), o = randInt(1, 9), n = t * 10 + o;
    return {
      type, desc: `bundleBuild:${n}`, answer: n,
      text: `알 <span class="em">${n}개</span>를 만들어 봐!`,
      say: `알 ${sino(n)}개를 만들어 봐. 열 상자랑 낱개를 눌러.`,
      mount: (el) => {
        let tens = 0, ones = 0;
        const stack = [];
        const draw = () => {
          el.innerHTML = `<div class="build">
            <div class="build-show">${bundleHTML(tens * 10 + ones)}<span class="build-total">${tens * 10 + ones}</span></div>
            <div class="row center">
              <button class="btn" data-add="10">${icon.egg(30)} 10 상자 +</button>
              <button class="btn" data-add="1">${icon.egg(30, '#FFD45C')} 낱개 +</button>
              <button class="btn" data-add="-">하나 빼기</button>
            </div></div>`;
        };
        el.addEventListener('click', (e) => {
          const b = e.target.closest('[data-add]');
          if (!b) return;
          const k = b.dataset.add;
          if (k === '10' && tens < 9) { tens++; stack.push(10); sfx.pop(); }
          else if (k === '1' && ones < 9) { ones++; stack.push(1); sfx.pop(); }
          else if (k === '1' && ones === 9) { sfx.soft(); }
          else if (k === '-' && stack.length) { const last = stack.pop(); if (last === 10) tens--; else ones--; sfx.soft(); }
          draw();
        });
        draw();
        return {
          value: () => tens * 10 + ones,
          blink: () => el.querySelectorAll('[data-add="10"],[data-add="1"]').forEach((b) => { b.classList.remove('blink'); void b.offsetWidth; b.classList.add('blink'); }),
          solve: () => { tens = t; ones = o; stack.length = 0; draw(); }
        };
      },
      hint2: (x) => { x.ctl.blink(); x.speak(`${sino(n)}은 열 상자 ${t}개, 낱개 ${o}개야.`); },
      hint3: (x) => { x.ctl.blink(); x.speak(`열 상자를 ${t}번, 낱개를 ${o}번 눌러 봐.`); },
      sentence: `${n} = 10 상자 ${t}개 + 낱개 ${o}개`,
      sentenceSay: `${sino(n)}은 열 상자 ${t}개와 낱개 ${o}개!`
    };
  }

  if (type === 'zeroPlace') {
    const t = randInt(2, 5), n = t * 10;
    const pics = shuffle([
      { v: 'A', html: `<div class="opt-pic">${bundleHTML(n)}</div>`, label: `${n}` },
      { v: 'B', html: `<div class="opt-pic">${eggs(t, { size: 34 })}</div>`, label: `${t}` },
      { v: 'C', html: `<div class="opt-pic">${bundleHTML(10 + t)}</div>`, label: `${10 + t}` }
    ]);
    return {
      type, desc: `zeroPlace:${n}`, answer: 'A',
      text: `<span class="em">${n}</span>은 어느 그림일까?`,
      say: `${sino(n)}은 어느 그림일까?`,
      visual: `<div class="numcard big">${n}</div>`,
      options: pics,
      hint2: (x) => x.speak(`${n}의 앞자리 ${t}는 열 상자 ${t}개라는 뜻이야.`),
      hint3: (x) => x.speak('뒤에 있는 영은 낱개가 하나도 없다는 표시야.'),
      sentence: `${n}은 10 상자 ${t}개, 낱개 0개! 0은 빈자리 표시.`,
      sentenceSay: `${sino(n)}은 열 상자 ${t}개, 낱개는 없어! 영은 빈자리 표시야.`
    };
  }

  // compare
  let a, b;
  do { a = randInt(11, 49); b = randInt(11, 49); } while (a === b);
  if (Math.random() < 0.5 && Math.floor(a / 10) !== Math.floor(b / 10)) {
    // 낱개가 많은 쪽이 작게: 함정
    const ta = Math.floor(a / 10), tb = Math.floor(b / 10);
    if (ta > tb) { a = ta * 10 + randInt(0, 3); b = tb * 10 + randInt(6, 9); }
    else { a = ta * 10 + randInt(6, 9); b = tb * 10 + randInt(0, 3); }
  }
  const ans = a > b ? 'L' : 'R';
  return {
    type: 'compare', desc: `compare:${a}vs${b}`, answer: ans,
    text: '알이 더 많은 쪽은?', say: '알이 더 많은 쪽은 어디일까?',
    visual: pairBox(bundleHTML(a), bundleHTML(b)),
    options: sideOpts(false),
    hint2: (x) => { x.blink('.carton'); x.speak('열 상자 개수부터 비교해.'); },
    hint3: (x) => x.speak(`왼쪽은 ${sino(a)}, 오른쪽은 ${sino(b)}.`),
    sentence: `${Math.max(a, b)}이 ${Math.min(a, b)}보다 커! 상자부터 비교.`,
    sentenceSay: `${sino(Math.max(a, b))}이 더 많아! 열 상자부터 비교하면 쉬워.`
  };
}

export { cartons, numOpts };
