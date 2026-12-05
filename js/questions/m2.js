// 중2: 일차함수 기울기(변화) · 확률(확률·논리) · 피타고라스(도형)
import { mc, nOpts, opts, fOpts, randInt, pick, gcd, plot, table, bag, rightTri, readNum } from './kit2.js';

const simp = (n, d) => { const g = gcd(n, d); return d / g === 1 ? `${n / g}` : `${n / g}/${d / g}`; };
const lin = (m, b) => `y=${m === 1 ? '' : m === -1 ? '−' : m}x${b ? (b > 0 ? `+${b}` : `−${-b}`) : ''}`;

export function gen(type) {
  const m = pick([-3, -2, -1, 1, 2, 3]), b = randInt(-3, 3);
  if (type === 'slopeRead') {
    const x1 = pick([-2, -1, 0]), x2 = x1 + pick([1, 2]);
    return mc({
      type, desc: `slopeRead:${m},${b}`, answer: m,
      text: '이 직선의 기울기는?',
      visual: plot({ xr: [-5, 5], yr: [-7, 7], fns: [{ f: (x) => m * x + b }], points: [[x1, m * x1 + b], [x2, m * x2 + b]], segs: [[x1, m * x1 + b, x2, m * x1 + b, '#4A3B32', '6 5'], [x2, m * x1 + b, x2, m * x2 + b, '#d4536a', '6 5']] }),
      options: nOpts(m, [-m, b, m * 2], { min: -9, max: 9 }),
      hint: '두 점 사이에서 옆으로 간 만큼(가로), 위아래로 간 만큼(세로)을 세어 봐.',
      hint3: `기울기 = 세로 변화 ÷ 가로 변화 = ${m * (x2 - x1)} ÷ ${x2 - x1}`,
      sentence: `기울기 = ${m}`,
      sentenceSay: `기울기는 ${readNum(m)}. x가 1 늘 때 y가 변하는 양, 변화의 빠르기야!`
    });
  }
  if (type === 'interceptRead') {
    return mc({
      type, desc: `interceptRead:${m},${b}`, answer: lin(m, b),
      text: '이 직선의 식은?',
      visual: plot({ xr: [-5, 5], yr: [-7, 7], fns: [{ f: (x) => m * x + b }], points: [[0, b, `(0, ${b})`], [1, m + b]] }),
      options: opts(lin(m, b), [lin(-m, b), lin(m, -b), lin(b || 1, m), lin(m + 1, b)]),
      hint: `y축과 만나는 점이 (0, ${b})이야.`,
      hint3: `x가 0에서 1이 되면 y는 ${b}에서 ${m + b}로, ${m}만큼 변해.`,
      sentence: lin(m, b),
      sentenceSay: `기울기 ${readNum(m)}, 와이절편 ${readNum(b)}인 직선!`
    });
  }
  if (type === 'slopeTable') {
    const xs = [0, 2, 4, 6];
    const mm = pick([1, 2, 3, -1]);
    const ys = xs.map((x) => mm * x + b);
    return mc({
      type, desc: `slopeTable:${mm},${b}`, answer: mm,
      text: '표를 보고 기울기(변화율)를 구해.',
      visual: table([['x', ...xs], ['y', ...ys]]),
      options: nOpts(mm, [mm * 2, ys[1] - ys[0], b], { min: -9, max: 9 }),
      hint: 'x가 2 늘 때 y는 얼마나 늘었나?',
      hint3: `(${ys[1]} − ${ys[0]}) ÷ (2 − 0)`,
      sentence: `변화율 = ${(ys[1] - ys[0])} ÷ 2 = ${mm}`,
      sentenceSay: `기울기는 ${readNum(mm)}. 일차함수는 변화율이 어디서나 같아!`
    });
  }

  if (type === 'probBag') {
    const r = randInt(1, 5), bl = randInt(1, 5), y = randInt(0, 3), n = r + bl + y;
    const ans = simp(r, n);
    return mc({
      type, desc: `probBag:${r},${bl},${y}`, answer: ans,
      text: '주머니에서 공 하나를 꺼낼 때 <span class="em">빨간 공</span>일 확률은?',
      say: '주머니에서 공 하나를 꺼낼 때 빨간 공이 나올 확률은?',
      visual: bag({ 빨강: r, 파랑: bl, 노랑: y }),
      options: fOpts(ans, [simp(bl, n), `${r}/${n - r}`, simp(r, n + 1), simp(n - r, n)].filter((v) => v !== ans)),
      hint: '전체 공 수가 분모, 빨간 공 수가 분자.',
      hint3: `빨강 ${r}개, 전체 ${n}개`,
      sentence: `P(빨강) = ${r}/${n}${ans !== `${r}/${n}` ? ` = ${ans}` : ''}`,
      sentenceSay: `빨간 공 ${r}개, 전체 ${n}개. 확률은 ${n}분의 ${r}!`
    });
  }
  if (type === 'probDice') {
    const evs = [['짝수가', [2, 4, 6]], ['3의 배수가', [3, 6]], ['4 이상이', [4, 5, 6]], ['소수가', [2, 3, 5]], ['6의 약수가', [1, 2, 3, 6]], ['5 이상이', [5, 6]]];
    const [name, set] = pick(evs);
    const ans = simp(set.length, 6);
    return mc({
      type, desc: `probDice:${name}`, answer: ans,
      text: `주사위를 한 번 던질 때 <span class="em">${name}</span> 나올 확률은?`,
      visual: `<div class="dice">${[1, 2, 3, 4, 5, 6].map((v) => `<span class="die">${v}</span>`).join('')}</div>`,
      hintVisual: `<div class="dice">${[1, 2, 3, 4, 5, 6].map((v) => `<span class="die${set.includes(v) ? ' on' : ''}">${v}</span>`).join('')}</div>`,
      options: fOpts(ans, [`1/${set.length}`, simp(6 - set.length, 6), `${set.length}/${6 - set.length}`, '1/6'].filter((v) => v !== ans)),
      hint: `${name.slice(0, -1)}인 눈을 모두 찾아.`,
      hint3: `${set.join(', ')} → ${set.length}가지, 전체 6가지`,
      sentence: `${set.length}/6${ans !== `${set.length}/6` ? ` = ${ans}` : ''}`,
      sentenceSay: `6가지 중에 ${set.length}가지. 확률은 ${ans.includes('/') ? `${ans.split('/')[1]}분의 ${ans.split('/')[0]}` : ans}!`
    });
  }
  if (type === 'countCases') {
    const [name, n, rows] = pick([
      ['동전 2개', 4, [['', '앞', '뒤'], ['앞', '앞앞', '앞뒤'], ['뒤', '뒤앞', '뒤뒤']]],
      ['동전 1개와 주사위 1개', 12, [['', 1, 2, 3, '…', 6], ['앞', '앞1', '앞2', '앞3', '…', '앞6'], ['뒤', '뒤1', '뒤2', '뒤3', '…', '뒤6']]],
      ['동전 3개', 8, [['첫째', '앞', '앞', '앞', '앞', '뒤', '…'], ['둘째', '앞', '앞', '뒤', '뒤', '앞', '…'], ['셋째', '앞', '뒤', '앞', '뒤', '앞', '…']]],
      ['주사위 2개', 36, [['', 1, 2, '…', 6], [1, '(1,1)', '(1,2)', '…', '(1,6)'], ['…', '…', '…', '…', '…'], [6, '(6,1)', '(6,2)', '…', '(6,6)']]]
    ]);
    return mc({
      type, desc: `countCases:${name}`, answer: n,
      text: `<span class="em">${name}</span>를 던질 때 나올 수 있는 경우는 모두 몇 가지?`,
      visual: table(rows),
      options: nOpts(n, [n / 2, n + 2, n - 1, n === 4 ? 3 : n * 2], { min: 2, max: 72 }),
      hint: '빠짐없이, 겹치지 않게 표로 세어 봐.',
      hint3: '각각의 경우의 수를 곱하면 돼.',
      sentence: `${name}: ${n}가지`,
      sentenceSay: `모두 ${n}가지! 동시에 일어나는 경우는 곱하기.`
    });
  }

  const T3 = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]];
  if (type === 'pythC') {
    const [a, bb, c] = pick(T3);
    const u = a > 6 ? 14 : 30;
    return mc({
      type, desc: `pythC:${a},${bb}`, answer: c,
      text: `직각삼각형의 두 변이 <span class="em">${a}</span>, <span class="em">${bb}</span>. 빗변은?`,
      visual: rightTri(bb, a, { la: bb, lb: a, unit: u }),
      options: nOpts(c, [a + bb, c + 1, c - 1, Math.round(Math.sqrt(a * a + bb * bb) * 1.2)], { min: 1, max: 40 }),
      hint: '세 변 위에 정사각형을 그리면, 작은 두 넓이의 합 = 큰 넓이.',
      hint3: `${a}² + ${bb}² = ${a * a} + ${bb * bb} = ${c * c}`,
      sentence: `${a}² + ${bb}² = ${c}²`,
      sentenceSay: `${a}의 제곱 더하기 ${bb}의 제곱은 ${c}의 제곱. 빗변은 ${c}!`
    });
  }
  if (type === 'pythLeg') {
    const [a, bb, c] = pick(T3);
    const u = a > 6 ? 14 : 30;
    return mc({
      type, desc: `pythLeg:${a},${c}`, answer: bb,
      text: `직각삼각형의 빗변이 <span class="em">${c}</span>, 한 변이 <span class="em">${a}</span>. 나머지 변은?`,
      visual: rightTri(bb, a, { la: '?', lb: a, lc: c, unit: u }),
      options: nOpts(bb, [c - a, c + a, bb + 1], { min: 1, max: 40 }),
      hint: '빗변의 제곱에서 아는 변의 제곱을 빼.',
      hint3: `${c}² − ${a}² = ${c * c} − ${a * a} = ${bb * bb}`,
      sentence: `${c}² − ${a}² = ${bb}²`,
      sentenceSay: `${c}의 제곱 빼기 ${a}의 제곱은 ${bb}의 제곱. 답은 ${bb}!`
    });
  }
  // isRight
  const good = pick(T3);
  const ans = good.join(',');
  const bads = [[4, 5, 6], [5, 6, 7], [3, 5, 7], [6, 7, 9], [4, 6, 8], [5, 7, 9]].map((t) => t.join(','));
  return mc({
    type: 'isRight', desc: `isRight:${ans}`, answer: ans,
    text: '세 변의 길이가 다음과 같을 때 <span class="em">직각삼각형</span>인 것은?',
    visual: rightTri(4, 3, { la: 'a', lb: 'b', lc: 'c', unit: 30 }),
    options: opts(ans, bads),
    hint: '작은 두 변의 제곱의 합이 가장 긴 변의 제곱과 같은지 봐.',
    hint3: `${good[0]}² + ${good[1]}² = ${good[0] ** 2 + good[1] ** 2}, ${good[2]}² = ${good[2] ** 2}`,
    sentence: `${good[0]}² + ${good[1]}² = ${good[2]}²`,
    sentenceSay: `${good.join(', ')}. 제곱의 합이 딱 맞으면 직각삼각형!`
  });
}
