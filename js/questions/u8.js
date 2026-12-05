// 8단원 빠짐없이 세기: 경우의 수는 나뭇가지·표로 빠짐없이, 논리는 아닌 것을 지우기
import { sino, randInt, shuffle, numOpts } from './kit.js';

const HAT_C = ['#FF7A8A', '#4D9BE8', '#F2B705'];
const SHIRT_C = ['#8FD694', '#C9A7FF', '#FFB38A'];
const hat = (c) => `<svg aria-hidden="true" width="54" height="40" viewBox="0 0 54 40"><path d="M10 30q17-34 34 0z" fill="${c}" stroke="#4A3B32" stroke-width="2.5"/><rect x="4" y="28" width="46" height="8" rx="4" fill="${c}" stroke="#4A3B32" stroke-width="2.5"/></svg>`;
const shirt = (c) => `<svg aria-hidden="true" width="54" height="50" viewBox="0 0 54 50"><path d="M16 4l-12 10 6 8 6-4v28h22V18l6 4 6-8-12-10q-5 6-11 6T16 4z" fill="${c}" stroke="#4A3B32" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const kid = (c, label) => `<span class="kid"><svg aria-hidden="true" width="48" height="56" viewBox="0 0 48 56"><circle cx="24" cy="16" r="12" fill="#FFE0C4" stroke="#4A3B32" stroke-width="2.5"/><path d="M6 54q0-22 18-22t18 22z" fill="${c}" stroke="#4A3B32" stroke-width="2.5"/><circle cx="20" cy="15" r="2" fill="#4A3B32"/><circle cx="28" cy="15" r="2" fill="#4A3B32"/></svg><b>${label}</b></span>`;

export function gen(type) {
  if (type === 'outfits') {
    const a = randInt(2, 3), b = randInt(2, 3), ans = a * b;
    const table = () => {
      let h = '<div class="combo-table">';
      for (let i = 0; i < a; i++) {
        h += '<div class="combo-row">';
        for (let j = 0; j < b; j++) h += `<span class="combo-cell">${hat(HAT_C[i])}${shirt(SHIRT_C[j])}</span>`;
        h += '</div>';
      }
      return h + '</div>';
    };
    const base = `<div class="wardrobe"><div class="row center">${HAT_C.slice(0, a).map(hat).join('')}</div><div class="row center">${SHIRT_C.slice(0, b).map(shirt).join('')}</div></div>`;
    return {
      type, desc: `outfits:${a}x${b}`, answer: ans,
      text: `모자 <span class="em">${a}개</span>, 옷 <span class="em">${b}벌</span>. 하나씩 골라 입는 방법은 몇 가지?`,
      say: `모자 ${a}개와 옷 ${b}벌이 있어. 모자 하나, 옷 하나를 골라 입는 방법은 모두 몇 가지일까?`,
      visual: base,
      options: numOpts(ans, [1, 2], { min: 1, max: 12 }),
      hint2: (x) => { x.setVisual(`${base}<div class="combo-table">${`<div class="combo-row">${SHIRT_C.slice(0, b).map((c) => `<span class="combo-cell">${hat(HAT_C[0])}${shirt(c)}</span>`).join('')}</div>`}</div>`); x.speak(`첫 번째 모자 하나로 ${b}가지를 입을 수 있어.`); },
      hint3: (x) => { x.setVisual(table()); x.speak(`모자마다 ${b}가지씩, 모자가 ${a}개.`); },
      reveal: () => table(),
      sentence: `${b}가지씩 ${a}줄 = ${ans}가지`,
      sentenceSay: `${sino(b)}가지씩 ${a}줄이면 ${sino(ans)}가지! 표로 그리면 빠짐없이 셀 수 있어.`
    };
  }

  if (type === 'orders') {
    const n = randInt(2, 3), ans = n === 2 ? 2 : 6;
    const names = ['가', '나', '다'].slice(0, n);
    const cols = ['#FF9EAD', '#9CCBFF', '#8FD694'];
    const perms = n === 2 ? [[0, 1], [1, 0]] : [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    const list = (k) => `<div class="perm-list">${perms.slice(0, k).map((p) => `<div class="perm">${p.map((i) => kid(cols[i], names[i])).join('')}</div>`).join('')}</div>`;
    return {
      type, desc: `orders:${n}`, answer: ans,
      text: `친구 <span class="em">${n}명</span>이 한 줄로 서는 방법은 몇 가지?`,
      say: `친구 ${n}명이 한 줄로 서려고 해. 서는 방법은 모두 몇 가지일까?`,
      visual: `<div class="row center">${names.map((nm, i) => kid(cols[i], nm)).join('')}</div>`,
      options: numOpts(ans, n === 2 ? [1, 2] : [1, 3], { min: 1, max: 12 }),
      hint2: (x) => { x.setVisual(list(n === 2 ? 1 : 2)); x.speak('맨 앞에 설 친구부터 정해 봐.'); },
      hint3: (x) => { x.setVisual(list(n === 2 ? 2 : 4)); x.speak(n === 2 ? '앞뒤를 바꾸면?' : '맨 앞 친구마다 두 가지씩.'); },
      reveal: () => list(perms.length),
      sentence: n === 2 ? '앞뒤 바꾸기 2가지!' : '맨 앞 3명 × 2가지 = 6가지',
      sentenceSay: n === 2 ? '앞뒤를 바꾸면 두 가지!' : '맨 앞에 설 친구가 셋, 그다음은 두 가지씩. 모두 여섯 가지!'
    };
  }

  if (type === 'whereIs') {
    const boxes = shuffle([{ c: '#FF7A8A', n: '빨간' }, { c: '#4D9BE8', n: '파란' }, { c: '#F2B705', n: '노란' }]);
    const ans = randInt(0, 2);
    const not = [0, 1, 2].filter((i) => i !== ans);
    const box = (b) => `<svg aria-hidden="true" width="90" height="80" viewBox="0 0 90 80"><rect x="8" y="26" width="74" height="48" rx="8" fill="${b.c}" stroke="#4A3B32" stroke-width="3"/><rect x="4" y="16" width="82" height="16" rx="6" fill="${b.c}" stroke="#4A3B32" stroke-width="3"/><path d="M45 16v58" stroke="#fff" stroke-width="5" opacity=".7"/></svg>`;
    return {
      type, desc: `whereIs:${boxes[ans].n}`, answer: ans,
      text: `열매는 <span class="em">${boxes[not[0]].n} 상자</span>에도, <span class="em">${boxes[not[1]].n} 상자</span>에도 없어. 어디 있을까?`,
      say: `열매는 ${boxes[not[0]].n} 상자에 없어. ${boxes[not[1]].n} 상자에도 없어. 그럼 어디에 있을까?`,
      options: boxes.map((b, i) => ({ v: i, html: box(b), label: `${b.n} 상자` })),
      hint2: (x) => { x.root.querySelectorAll('.choice').forEach((c) => { if (Number(c.dataset.v) === not[0]) c.classList.add('dim'); }); x.speak(`${boxes[not[0]].n} 상자는 아니야. 지워 볼게.`); },
      hint3: (x) => { x.root.querySelectorAll('.choice').forEach((c) => { if (not.includes(Number(c.dataset.v))) c.classList.add('dim'); }); x.speak('아닌 걸 다 지우면 남는 게 답이야.'); },
      sentence: `아닌 걸 지우면 ${boxes[ans].n} 상자!`,
      sentenceSay: `아닌 상자를 지우면 남는 건 ${boxes[ans].n} 상자!`
    };
  }

  // pairsPick: n개 과일 중 2개 고르기
  const n = randInt(3, 4), ans = n === 3 ? 3 : 6;
  const fruit = ['#FF7A8A', '#F2B705', '#8FD694', '#C9A7FF'].slice(0, n);
  const f = (c) => `<svg aria-hidden="true" width="50" height="50" viewBox="0 0 30 30"><path d="M15 6 q2-4 6-3" stroke="#5FB36A" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="15" cy="18" r="10" fill="${c}" stroke="#4A3B32" stroke-width="1.6"/></svg>`;
  const allPairs = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) allPairs.push([i, j]);
  const list = (k) => `<div class="perm-list">${allPairs.slice(0, k).map(([i, j]) => `<div class="perm">${f(fruit[i])}${f(fruit[j])}</div>`).join('')}</div>`;
  return {
    type: 'pairsPick', desc: `pairsPick:${n}`, answer: ans,
    text: `열매 <span class="em">${n}개</span> 중에 <span class="em">2개</span>를 고르는 방법은 몇 가지?`,
    say: `열매 ${n}개 중에서 두 개를 골라 먹으려고 해. 고르는 방법은 몇 가지일까? 순서는 상관없어.`,
    visual: `<div class="row center">${fruit.map(f).join('')}</div>`,
    options: numOpts(ans, [1, 2], { min: 1, max: 12 }),
    hint2: (x) => { x.setVisual(list(n - 1)); x.speak('첫 번째 열매와 짝 짓는 방법부터.'); },
    hint3: (x) => { x.setVisual(list(allPairs.length - 1)); x.speak('같은 짝을 두 번 세지 않게!'); },
    reveal: () => list(allPairs.length),
    sentence: `빠짐없이, 겹치지 않게 ${ans}가지!`,
    sentenceSay: `빠짐없이, 겹치지 않게 세면 ${sino(ans)}가지!`
  };
}
