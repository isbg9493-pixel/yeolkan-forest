// 중1: 음수와 수직선(수 감각) · 식과 저울(관계) · 좌표와 그래프(관계, 함수)
import { mc, nOpts, opts, randInt, pick, balance, plot, table, readNum } from './kit2.js';
import { numberLine } from './kit.js';

const sgn = (v) => (v < 0 ? `(−${-v})` : `${v}`);
const pt = (x, y) => `(${x}, ${y})`;

export function gen(type) {
  if (type === 'intAdd') {
    const a = randInt(-8, 3), b = randInt(2, 9) * (randInt(0, 2) ? 1 : -1), ans = a + b;
    if (ans < -10 || ans > 10) return gen(type);
    const hops = []; const st = b > 0 ? 1 : -1; for (let i = 0; i < Math.abs(b); i++) hops.push([a + st * i, a + st * (i + 1)]);
    return mc({
      type, desc: `intAdd:${a}+${b}`, answer: ans,
      text: `<span class="em">${sgn(a)} + ${sgn(b)}</span> = ?`,
      say: `${readNum(a)} 더하기 ${readNum(b)}는 얼마일까?`,
      visual: numberLine({ from: -10, to: 10, marks: [a] }),
      options: nOpts(ans, [a - b, -ans, Math.abs(a) + Math.abs(b)], { min: -20, max: 20 }),
      hint: b > 0 ? '양수를 더하면 오른쪽으로 가.' : '음수를 더하면 왼쪽으로 가.',
      hint3: `${readNum(a)}에서 ${b > 0 ? '오른쪽' : '왼쪽'}으로 ${Math.abs(b)}칸`,
      hint3Visual: numberLine({ from: -10, to: 10, marks: [a], hops }),
      reveal: () => numberLine({ from: -10, to: 10, marks: [a, ans], hops }),
      sentence: `${sgn(a)} + ${sgn(b)} = ${ans}`,
      sentenceSay: `${readNum(a)} 더하기 ${readNum(b)}는 ${readNum(ans)}. 더하기는 수직선 위의 이동!`
    });
  }
  if (type === 'intCompare') {
    const a = randInt(-9, -1), b = randInt(-9, 9);
    if (a === b) return gen(type);
    const ans = Math.min(a, b);
    return mc({
      type, desc: `intCompare:${a},${b}`, answer: ans,
      text: `<span class="em">${a}</span>와 <span class="em">${b}</span> 중 더 <span class="em">작은</span> 수는?`,
      say: `${readNum(a)}와 ${readNum(b)} 중에 더 작은 수는?`,
      visual: numberLine({ from: -10, to: 10, marks: [a, b] }),
      options: opts(ans, [Math.max(a, b)]),
      hint: '수직선에서 왼쪽에 있을수록 작아.',
      hint3: '0보다 아래로 멀리 갈수록 더 작아.',
      sentence: `${ans} < ${Math.max(a, b)}`,
      sentenceSay: `${readNum(ans)}가 더 작아. 왼쪽에 있으니까!`
    });
  }
  if (type === 'tempChange') {
    const a = randInt(-9, -1), b = randInt(1, 9), ans = b - a;
    return mc({
      type, desc: `tempChange:${a}->${b}`, answer: ans,
      text: `아침 <span class="em">${a}°C</span>, 낮 <span class="em">${b}°C</span>. 몇 도 올랐을까?`,
      say: `아침 기온이 영하 ${-a}도, 낮 기온이 ${b}도야. 몇 도 올랐을까?`,
      visual: numberLine({ from: -10, to: 10, marks: [a, b] }),
      options: nOpts(ans, [b + a, b, -a], { min: 0, max: 30 }),
      hint: '먼저 0까지 몇 도, 0에서 낮까지 몇 도.',
      hint3: `${-a} + ${b} = ?`,
      sentence: `${b} − (${a}) = ${ans}°C`,
      sentenceSay: `${b} 빼기 영하 ${-a}는 ${ans}. 차이는 수직선 위의 거리!`
    });
  }

  if (type === 'eqSolve1') {
    const x = randInt(2, 15), a = randInt(2, 12), b = x + a;
    return mc({
      type, desc: `eqSolve1:x+${a}=${b}`, answer: x,
      text: `<span class="em">x + ${a} = ${b}</span>. x는?`,
      say: `엑스 더하기 ${a}는 ${b}. 엑스는 얼마일까?`,
      visual: balance(`x + ${a}`, `${b}`),
      options: nOpts(x, [b + a, x + 1, b], { min: -50, max: 50 }),
      hint: `저울 양쪽에서 ${a}를 똑같이 빼도 균형은 그대로.`,
      hint3: `x = ${b} − ${a}`,
      reveal: () => balance('x', `${x}`),
      sentence: `x = ${b} − ${a} = ${x}`,
      sentenceSay: `양쪽에서 ${a}를 빼면 엑스는 ${x}!`
    });
  }
  if (type === 'eqSolve2') {
    const x = randInt(1, 9), a = randInt(2, 6), b = randInt(1, 12), c = a * x + b;
    return mc({
      type, desc: `eqSolve2:${a}x+${b}=${c}`, answer: x,
      text: `<span class="em">${a}x + ${b} = ${c}</span>. x는?`,
      say: `${a}엑스 더하기 ${b}는 ${c}. 엑스는 얼마일까?`,
      visual: balance(`${a}x + ${b}`, `${c}`),
      options: nOpts(x, [(c + b) / a, c - b, Math.round((c - b) / (a + 1))].filter(Number.isInteger), { min: -50, max: 50 }),
      hint: `먼저 양쪽에서 ${b}를 빼.`,
      hint3: `${a}x = ${c - b} → 양쪽을 ${a}로 나눠.`,
      hint3Visual: balance(`${a}x`, `${c - b}`),
      reveal: () => balance('x', `${x}`),
      sentence: `${a}x = ${c - b}, x = ${x}`,
      sentenceSay: `${b}를 빼고, ${a}로 나누면 엑스는 ${x}. 저울은 늘 균형!`
    });
  }
  if (type === 'exprValue') {
    const a = randInt(2, 5), b = randInt(-5, 9), x = randInt(-3, 6), ans = a * x + b;
    const expr = `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
    return mc({
      type, desc: `exprValue:${a}x+${b}@${x}`, answer: ans,
      text: `x = <span class="em">${x}</span>일 때 <span class="em">${expr}</span>의 값은?`,
      say: `엑스가 ${readNum(x)}일 때, ${a}엑스 ${b < 0 ? '빼기' : '더하기'} ${Math.abs(b)}의 값은?`,
      visual: table([['x', x - 1, x, x + 1], [expr, a * (x - 1) + b, '?', a * (x + 1) + b]]),
      options: nOpts(ans, [a + x + b, Number(`${a}${Math.abs(x)}`) + b, a * x - b], { min: -99, max: 99 }),
      hint: `x 자리에 ${x}를 넣어. ${a}x는 ${a} × x야.`,
      hint3: `${a} × ${sgn(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}`,
      sentence: `${a} × ${sgn(x)} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${ans}`,
      sentenceSay: `값은 ${readNum(ans)}. 표를 보면 x가 1 늘 때마다 ${a}씩 늘어!`
    });
  }

  if (type === 'coordRead') {
    const x = randInt(-4, 4), y = randInt(-4, 4);
    if (!x || !y) return gen(type);
    const ans = pt(x, y);
    return mc({
      type, desc: `coordRead:${x},${y}`, answer: ans,
      text: '점의 좌표는?',
      visual: plot({ xr: [-5, 5], yr: [-5, 5], points: [[x, y, 'P']] }),
      options: opts(ans, [pt(y, x), pt(-x, y), pt(x, -y), pt(-x, -y)]),
      hint: '먼저 옆으로(x) 몇 칸, 그다음 위아래로(y) 몇 칸.',
      hint3: `x는 ${x > 0 ? '오른쪽' : '왼쪽'} ${Math.abs(x)}, y는 ${y > 0 ? '위' : '아래'} ${Math.abs(y)}`,
      sentence: `P${ans}`,
      sentenceSay: `점 P는 ${readNum(x)}, ${readNum(y)}!`
    });
  }
  const a = pick([-3, -2, -1, 2, 3]);
  if (type === 'propGraph') {
    const px = pick([1, 2]), py = a * px;
    return mc({
      type, desc: `propGraph:a${a}`, answer: a,
      text: '이 정비례 그래프의 식 y = a × x 에서 a는?',
      visual: plot({ xr: [-5, 5], yr: [-6, 6], fns: [{ f: (t) => a * t }], points: [[px, py, pt(px, py)]] }),
      options: nOpts(a, [-a, py, a + 1], { min: -9, max: 9 }),
      hint: `점 ${pt(px, py)}을 지나. x가 ${px}일 때 y가 ${py}.`,
      hint3: `a = y ÷ x = ${py} ÷ ${px}`,
      sentence: `y = ${a}x`,
      sentenceSay: `a는 ${readNum(a)}. x가 1 늘면 y는 ${readNum(a)}만큼 변해!`
    });
  }
  // graphFind
  const x = pick([-3, -2, 2, 3, 4]), ans = a * x;
  return mc({
    type: 'graphFind', desc: `graphFind:a${a}@${x}`, answer: ans,
    text: `y = <span class="em">${a}x</span> 에서 x = ${x}일 때 y는?`,
    say: `와이는 ${readNum(a)} 곱하기 엑스. 엑스가 ${readNum(x)}일 때 와이는?`,
    visual: plot({ xr: [-5, 5], yr: [-12, 12], step: 1, labelStep: 1, ystep: 2, yLabelStep: 4, fns: [{ f: (t) => a * t }] }),
    options: nOpts(ans, [-ans, a + x, ans + a], { min: -50, max: 50 }),
    hint: '그래프에서 x 자리 위아래로 가서 선을 만나는 곳을 봐.',
    hint3: `${a} × ${sgn(x)} = ?`,
    reveal: () => plot({ xr: [-5, 5], yr: [-12, 12], step: 1, labelStep: 1, ystep: 2, yLabelStep: 4, fns: [{ f: (t) => a * t }], points: [[x, ans, pt(x, ans)]] }),
    sentence: `y = ${a} × ${sgn(x)} = ${ans}`,
    sentenceSay: `와이는 ${readNum(ans)}!`
  });
}
