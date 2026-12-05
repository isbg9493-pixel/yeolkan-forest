// 초5: 넓이는 자르고 옮기기(넓이) · 약수와 배수(관계) · 분수 더하기(수 감각)
import { mc, nOpts, fOpts, opts, randInt, pick, gcd, shape2, fracBar, table, COL } from './kit2.js';

const simp = (n, d) => { const g = gcd(n, d); return `${n / g}/${d / g}`; };

export function gen(type) {
  if (type === 'rectArea') {
    const b = randInt(3, 12), h = randInt(2, 8), ans = b * h;
    return mc({
      type, desc: `rectArea:${b}x${h}`, answer: ans,
      text: `가로 <span class="em">${b}cm</span>, 세로 <span class="em">${h}cm</span> 직사각형의 넓이는?`,
      say: `가로 ${b}센티미터, 세로 ${h}센티미터인 직사각형의 넓이는 몇 제곱센티미터일까?`,
      visual: shape2('rect', b, h, { unit: 22 }),
      options: opts(ans, [2 * (b + h), b + h, ans + b], (v) => `${v}`),
      hint: '1cm 네모가 몇 개 들어가는지 생각해 봐.',
      hint3: `한 줄에 ${b}개씩 ${h}줄 → ${b} × ${h}`,
      sentence: `${b} × ${h} = ${ans}cm²`,
      sentenceSay: `${b} 곱하기 ${h}는 ${ans} 제곱센티미터!`
    });
  }
  if (type === 'paraArea') {
    const b = randInt(4, 10), h = randInt(3, 7), slant = h + randInt(1, 2), ans = b * h;
    return mc({
      type, desc: `paraArea:${b}x${h}`, answer: ans,
      text: `밑변 <span class="em">${b}</span>, 높이 <span class="em">${h}</span>인 평행사변형의 넓이는? (빗변은 ${slant})`,
      say: `밑변이 ${b}, 높이가 ${h}인 평행사변형의 넓이는 얼마일까? 빗변은 ${slant}이야.`,
      visual: shape2('para', b, h, { unit: 24 }),
      options: nOpts(ans, [b * slant, (b * h) / 2, b + h + slant].map(Math.round), { min: 1, max: 200 }),
      hint: '왼쪽 삼각형을 잘라 오른쪽에 붙이면 직사각형이 돼.',
      hint3: `직사각형이 되면 가로 ${b}, 세로는 높이 ${h}. 빗변이 아니라 높이!`,
      sentence: `${b} × ${h} = ${ans}. 잘라 옮기면 직사각형!`,
      sentenceSay: `잘라서 옮기면 직사각형. ${b} 곱하기 ${h}는 ${ans}!`
    });
  }
  if (type === 'triArea') {
    const b = pick([4, 6, 8, 10, 12]), h = randInt(3, 9), ans = (b * h) / 2;
    return mc({
      type, desc: `triArea:${b}x${h}`, answer: ans,
      text: `밑변 <span class="em">${b}</span>, 높이 <span class="em">${h}</span>인 삼각형의 넓이는?`,
      say: `밑변이 ${b}, 높이가 ${h}인 삼각형의 넓이는 얼마일까?`,
      visual: shape2('tri', b, h, { unit: 24 }),
      options: nOpts(ans, [b * h, b + h, ans + h], { min: 1, max: 200 }),
      hint: '똑같은 삼각형 두 개를 붙이면 평행사변형이 돼.',
      hint3: `평행사변형은 ${b} × ${h} = ${b * h}. 삼각형은 그 반!`,
      sentence: `${b} × ${h} ÷ 2 = ${ans}`,
      sentenceSay: `${b} 곱하기 ${h} 나누기 2는 ${ans}. 삼각형은 평행사변형의 반!`
    });
  }

  if (type === 'factors') {
    const n = pick([12, 18, 20, 24, 28, 30, 36]);
    const fs = []; for (let i = 1; i <= n; i++) if (n % i === 0) fs.push(i);
    const non = []; for (let i = 2; i < n; i++) if (n % i) non.push(i);
    const ans = pick(fs.filter((v) => v > 1 && v < n));
    return mc({
      type, desc: `factors:${n}`, answer: ans,
      text: `<span class="em">${n}</span>의 약수(나누어떨어지는 수)는 어느 것?`,
      say: `${n}을 똑같이 나누어떨어지게 하는 수는 어느 것일까?`,
      visual: `<div class="bigtext">${n}</div>`,
      options: opts(ans, non.filter((v) => v < 15)),
      hint: `${n}개를 직사각형으로 늘어놓을 수 있는 줄 수를 찾아.`,
      hint3: `${n}의 약수: ${fs.join(', ')}`,
      sentence: `${n} ÷ ${ans} = ${n / ans}`,
      sentenceSay: `${n} 나누기 ${ans}는 ${n / ans}, 딱 나누어떨어져!`
    });
  }
  if (type === 'lcm') {
    const [a, b] = pick([[2, 3], [3, 4], [4, 6], [6, 8], [3, 5], [4, 10], [6, 9]]);
    const ans = (a * b) / gcd(a, b);
    return mc({
      type, desc: `lcm:${a},${b}`, answer: ans,
      text: `빨간 버스는 <span class="em">${a}분</span>마다, 파란 버스는 <span class="em">${b}분</span>마다 와. 방금 같이 왔다면 다음엔 몇 분 뒤 같이 올까?`,
      say: `빨간 버스는 ${a}분마다, 파란 버스는 ${b}분마다 와. 방금 같이 왔다면 몇 분 뒤에 다시 같이 올까?`,
      visual: table([['빨강', ...Array.from({ length: 6 }, (_, i) => a * (i + 1))], ['파랑', ...Array.from({ length: 6 }, (_, i) => b * (i + 1))]]),
      options: nOpts(ans, [a * b === ans ? ans * 2 : a * b, a + b, Math.max(a, b)], { min: 1, max: 120 }),
      hint: '두 줄에 똑같이 나오는 수를 찾아.',
      hint3: '공통으로 나오는 가장 작은 수가 답이야.',
      sentence: `${a}와 ${b}의 최소공배수 = ${ans}`,
      sentenceSay: `${ans}분 뒤! ${a}의 배수이면서 ${b}의 배수인 가장 작은 수야.`
    });
  }
  if (type === 'gcd') {
    const g = pick([2, 3, 4, 6]), a = g * randInt(2, 5), b = g * randInt(2, 5);
    const ans = gcd(a, b);
    return mc({
      type, desc: `gcd:${a},${b}`, answer: ans,
      text: `사탕 <span class="em">${a}개</span>, 젤리 <span class="em">${b}개</span>를 남김없이 똑같이 나누어 줄 수 있는 가장 많은 사람 수는?`,
      say: `사탕 ${a}개와 젤리 ${b}개를 남김없이 똑같이 나누어 주려고 해. 가장 많이 몇 명에게 줄 수 있을까?`,
      visual: table([['사탕', ...Array.from({ length: a }, (_, i) => i + 1).filter((v) => a % v === 0)], ['젤리', ...Array.from({ length: b }, (_, i) => i + 1).filter((v) => b % v === 0)]]),
      options: nOpts(ans, [Math.min(a, b), 1, ans * 2], { min: 1, max: 50 }),
      hint: '두 줄은 각각의 약수야. 같이 있는 수를 찾아.',
      hint3: '공통 약수 중 가장 큰 수!',
      sentence: `${a}와 ${b}의 최대공약수 = ${ans}`,
      sentenceSay: `${ans}명! 두 수를 모두 나누어떨어지게 하는 가장 큰 수야.`
    });
  }

  if (type === 'equivFrac') {
    const d = pick([2, 3, 4, 5]), n = randInt(1, d - 1), k = randInt(2, 4), ans = n * k;
    return mc({
      type, desc: `equivFrac:${n}/${d}=?/${d * k}`, answer: ans,
      text: `<span class="em">${d}분의 ${n}</span> = <span class="em">${d * k}분의 □</span>`,
      say: `${d}분의 ${n}은 ${d * k}분의 몇과 같을까?`,
      visual: `<div class="stack center">${fracBar(n, d, { w: 480, h: 46 })}${fracBar(ans, d * k, { w: 480, h: 46, color: COL.SKY })}</div>`,
      hintVisual: `<div class="stack center">${fracBar(n, d, { w: 480, h: 46 })}${fracBar(0, d * k, { w: 480, h: 46, color: COL.SKY })}</div>`,
      options: nOpts(ans, [n + k, n * k + 1, d * k - n], { min: 1, max: 40 }),
      hint: `한 조각을 ${k}조각으로 더 잘게 나누면?`,
      hint3: `분모가 ${k}배 되면 분자도 ${k}배: ${n} × ${k}`,
      sentence: `${n}/${d} = ${ans}/${d * k}`,
      sentenceSay: `${d}분의 ${n}은 ${d * k}분의 ${ans}. 잘게 나눠도 크기는 그대로!`
    });
  }
  if (type === 'sameDenom') {
    const d = randInt(5, 12), a = randInt(1, d - 3), b = randInt(1, d - a - 1), s = a + b;
    const ans = `${s}/${d}`;
    return mc({
      type, desc: `sameDenom:${a}/${d}+${b}/${d}`, answer: ans,
      text: `<span class="em">${d}분의 ${a} + ${d}분의 ${b}</span> = ?`,
      visual: fracBar(s, d, { w: 520, h: 54 }),
      options: fOpts(ans, [`${s}/${2 * d}`, `${s + 1}/${d}`, `${a * b}/${d}`, `${s}/${d + 1}`]),
      hint: '같은 크기 조각끼리는 개수만 더하면 돼.',
      hint3: `${d}분의 1이 ${a}개, ${b}개 → 모두 ${s}개`,
      sentence: `${a}/${d} + ${b}/${d} = ${s}/${d}`,
      sentenceSay: `${d}분의 1짜리 조각이 ${s}개, ${d}분의 ${s}!`
    });
  }
  // commonDenom: 1/a + 1/b
  const [a, b] = pick([[2, 3], [2, 4], [3, 4], [2, 5], [3, 6], [4, 6]]);
  const L = (a * b) / gcd(a, b), n = L / a + L / b, ans = simp(n, L);
  return mc({
    type: 'commonDenom', desc: `commonDenom:1/${a}+1/${b}`, answer: ans,
    text: `<span class="em">${a}분의 1 + ${b}분의 1</span> = ?`,
    say: `${a}분의 1 더하기 ${b}분의 1은 얼마일까?`,
    visual: `<div class="stack center">${fracBar(1, a, { w: 480, h: 44 })}${fracBar(1, b, { w: 480, h: 44, color: COL.SKY })}</div>`,
    hintVisual: `<div class="stack center">${fracBar(L / a, L, { w: 480, h: 44 })}${fracBar(L / b, L, { w: 480, h: 44, color: COL.SKY })}</div>`,
    options: fOpts(ans, [`2/${a + b}`, `1/${a + b}`, `2/${a * b}`, `${n + 1}/${L}`]),
    hint: `조각 크기가 달라서 바로 못 더해. 둘 다 ${L}조각으로 잘라 봐.`,
    hint3: `${a}분의 1 = ${L}분의 ${L / a}, ${b}분의 1 = ${L}분의 ${L / b}`,
    sentence: `1/${a} + 1/${b} = ${L / a}/${L} + ${L / b}/${L} = ${ans}`,
    sentenceSay: `조각 크기를 맞추면 ${L}분의 ${L / a} 더하기 ${L}분의 ${L / b}, 답은 ${ans.split('/')[1]}분의 ${ans.split('/')[0]}!`
  });
}
