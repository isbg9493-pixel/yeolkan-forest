// 중3: 제곱근(수 감각) · 이차함수 — 변화가 변한다(변화) · 미적분 다리 — 순간의 기울기와 쌓인 넓이
import { mc, nOpts, opts, randInt, pick, plot, table, squareArea, COL } from './kit2.js';

const r2 = (v) => Math.round(v * 1000) / 1000;

export function gen(type) {
  if (type === 'sqrtSquare') {
    const s = randInt(2, 12), A = s * s;
    return mc({
      type, desc: `sqrtSquare:${A}`, answer: s,
      text: `넓이가 <span class="em">${A}</span>인 정사각형의 한 변은?`,
      visual: squareArea(A),
      options: nOpts(s, [A / 2, A / 4, s + 1].filter(Number.isInteger), { min: 1, max: 99 }),
      hint: '한 변 × 한 변 = 넓이',
      hint3: `□ × □ = ${A}`,
      sentence: `√${A} = ${s}`,
      sentenceSay: `제곱해서 ${A}이 되는 양수, 루트 ${A}는 ${s}!`
    });
  }
  if (type === 'sqrtBetween') {
    let n; do { n = randInt(3, 99); } while (Number.isInteger(Math.sqrt(n)));
    const lo = Math.floor(Math.sqrt(n));
    const ans = `${lo}과 ${lo + 1}`;
    return mc({
      type, desc: `sqrtBetween:${n}`, answer: ans,
      text: `<span class="em">√${n}</span>은 어느 두 수 사이에 있을까?`,
      say: `루트 ${n}은 어느 두 자연수 사이에 있을까?`,
      visual: table([['수', lo - 1 > 0 ? lo - 1 : '', lo, lo + 1, lo + 2], ['제곱', lo - 1 > 0 ? (lo - 1) ** 2 : '', lo * lo, (lo + 1) ** 2, (lo + 2) ** 2]]),
      options: opts(ans, [`${lo - 1}과 ${lo}`, `${lo + 1}과 ${lo + 2}`, `${Math.floor(n / 2)}과 ${Math.floor(n / 2) + 1}`].filter((v) => !v.startsWith('0') && !v.startsWith('-'))),
      hint: `제곱해서 ${n} 근처가 되는 수를 찾아.`,
      hint3: `${lo}² = ${lo * lo} < ${n} < ${(lo + 1) ** 2} = ${lo + 1}²`,
      sentence: `${lo} < √${n} < ${lo + 1}`,
      sentenceSay: `루트 ${n}은 ${lo}과 ${lo + 1} 사이!`
    });
  }
  if (type === 'sqrtTwo') {
    const A = pick([2, 3, 5, 8]);
    const ans = `√${A}`;
    return mc({
      type, desc: `sqrtTwo:${A}`, answer: ans,
      text: `넓이가 <span class="em">${A}</span>인 정사각형의 한 변의 길이는?`,
      visual: squareArea(A),
      options: opts(ans, [`${A / 2}`, `${A * A}`, `${A}`]),
      hint: '정수로는 딱 맞는 수가 없어. 그래도 길이는 분명히 있어!',
      hint3: `제곱해서 ${A}이 되는 수를 √${A}로 써.`,
      sentence: `한 변 = √${A} ≈ ${r2(Math.sqrt(A)).toFixed(3)}`,
      sentenceSay: `루트 ${A}! 끝없이 이어지는 소수야. 약 ${r2(Math.sqrt(A)).toFixed(2)}.`
    });
  }

  if (type === 'quadTable') {
    const k = pick([1, 2]);
    const xs = [0, 1, 2, 3, 4], ys = xs.map((x) => k * x * x);
    const ans = k * 25 - k * 16;
    return mc({
      type, desc: `quadTable:${k}`, answer: ans,
      text: `y = ${k === 1 ? '' : k}x² 에서 x가 4→5로 1 늘면 y는 얼마나 늘까?`,
      say: `와이는 ${k === 1 ? '' : `${k} 곱하기 `}엑스 제곱. 엑스가 4에서 5로 늘면 와이는 얼마나 늘까?`,
      visual: table([['x', ...xs, 5], ['y', ...ys, '?'], ['늘어난 양', '', ...ys.slice(1).map((v, i) => v - ys[i]), '?']]),
      options: nOpts(ans, [k * 2, ys[4] - ys[3], k * 25], { min: 1, max: 99 }),
      hint: '늘어난 양 줄을 봐. 그것도 규칙이 있어!',
      hint3: `늘어난 양이 ${2 * k}씩 커져: ${ys.slice(1).map((v, i) => v - ys[i]).join(', ')}, ?`,
      sentence: `${k * 25} − ${k * 16} = ${ans}. 변화가 점점 커져요!`,
      sentenceSay: `${ans}만큼 늘어. 이차함수는 변화의 양 자체가 일정하게 변해!`
    });
  }
  if (type === 'quadVertex') {
    const p = pick([-3, -2, -1, 1, 2, 3]), q = randInt(-3, 3);
    const ans = `(${p}, ${q})`;
    return mc({
      type, desc: `quadVertex:${p},${q}`, answer: ans,
      text: '이 포물선의 꼭짓점은?',
      visual: plot({ xr: [-6, 6], yr: [-5, 7], fns: [{ f: (x) => (x - p) ** 2 + q }] }),
      options: opts(ans, [`(${-p}, ${q})`, `(${q}, ${p})`, `(${p}, ${-q})`, `(0, ${q})`]),
      hint: '가장 낮은 점을 찾아. 거기서 방향이 바뀌어.',
      hint3: '그 점에서는 잠깐 기울기가 0이야(평평).',
      reveal: () => plot({ xr: [-6, 6], yr: [-5, 7], fns: [{ f: (x) => (x - p) ** 2 + q }], points: [[p, q, ans]], segs: [[p - 2, q, p + 2, q, '#d4536a', '6 5']] }),
      sentence: `꼭짓점 ${ans}`,
      sentenceSay: `꼭짓점은 ${p}, ${q}. 거기서 순간 기울기는 0, 내려가다 올라가는 곳!`
    });
  }
  if (type === 'quadGrowth') {
    const a = randInt(0, 2), b = a + randInt(2, 3);
    const d1 = (a + 1) ** 2 - a ** 2, d2 = (b + 1) ** 2 - b ** 2;
    const ans = `${b}→${b + 1}`;
    return mc({
      type, desc: `quadGrowth:${a},${b}`, answer: ans,
      text: `y = x² 에서 y가 더 많이 늘어나는 곳은? (x가 1씩 늘 때)`,
      say: '와이는 엑스 제곱. 엑스가 1 늘 때, 와이가 더 많이 늘어나는 곳은 어디일까?',
      visual: plot({ xr: [-1, 6], yr: [-1, 30], step: 1, labelStep: 1, ystep: 5, yLabelStep: 5, w: 420, h: 380, fns: [{ f: (x) => x * x }], segs: [[a, a * a, a + 1, (a + 1) ** 2, COL.BERRY], [b, b * b, b + 1, (b + 1) ** 2, COL.SUN]] }),
      options: opts(ans, [`${a}→${a + 1}`, '똑같아']),
      hint: '선이 더 가파른 쪽을 봐.',
      hint3: `${a}→${a + 1}: ${d1} 늘고, ${b}→${b + 1}: ${d2} 늘어.`,
      sentence: `${b}→${b + 1}에서 ${d2}만큼. 곡선은 갈수록 가팔라져요.`,
      sentenceSay: `${b}에서 ${b + 1}로 갈 때 ${d2}만큼 늘어. 곡선은 곳마다 기울기가 달라!`
    });
  }

  // ---- 미적분 다리 ----
  if (type === 'secantSlope') {
    const x1 = randInt(0, 2), x2 = x1 + pick([1, 2]);
    const ans = (x2 * x2 - x1 * x1) / (x2 - x1);
    return mc({
      type, desc: `secantSlope:${x1},${x2}`, answer: ans,
      text: `y = x² 에서 x가 <span class="em">${x1}→${x2}</span>로 갈 때 평균 변화율(두 점을 잇는 선의 기울기)은?`,
      say: `와이는 엑스 제곱. 엑스가 ${x1}에서 ${x2}로 갈 때, 두 점을 이은 선의 기울기는?`,
      visual: plot({ xr: [-1, 5], yr: [-1, 17], step: 1, labelStep: 1, ystep: 2, yLabelStep: 4, w: 420, h: 380, fns: [{ f: (x) => x * x }], points: [[x1, x1 * x1], [x2, x2 * x2]], segs: [[x1 - 0.5, x1 * x1 - ans * 0.5, x2 + 0.5, x2 * x2 + ans * 0.5, COL.BERRY]] }),
      options: nOpts(ans, [x2 * x2 - x1 * x1, x2 + x1 + 1, ans * 2].filter((v) => v !== ans), { min: 0, max: 40 }),
      hint: '세로로 변한 양 ÷ 가로로 변한 양',
      hint3: `(${x2 * x2} − ${x1 * x1}) ÷ (${x2} − ${x1})`,
      sentence: `(${x2 * x2} − ${x1 * x1}) ÷ ${x2 - x1} = ${ans}`,
      sentenceSay: `평균 변화율은 ${ans}. 두 점을 잇는 선의 기울기야!`
    });
  }
  if (type === 'instantSlope') {
    const a = randInt(1, 4), ans = 2 * a;
    const hs = [1, 0.1, 0.01];
    const rates = hs.map((h) => r2(((a + h) ** 2 - a * a) / h));
    return mc({
      type, desc: `instantSlope:${a}`, answer: ans,
      text: `y = x² 에서 두 점 사이를 점점 좁히면, x = <span class="em">${a}</span>에서의 기울기는 어느 수에 가까워질까?`,
      say: `와이는 엑스 제곱. 엑스가 ${a}인 곳에서 두 점 사이를 점점 좁히면 기울기는 어떤 수에 가까워질까?`,
      visual: `<div class="stack center">${table([['두 점 사이', ...hs], ['기울기', ...rates]])}${plot({ xr: [-1, 6], yr: [-2, 30], step: 1, labelStep: 1, ystep: 5, yLabelStep: 10, w: 380, h: 300, fns: [{ f: (x) => x * x }, { f: (x) => ans * (x - a) + a * a, color: COL.BERRY, dash: '8 6' }], points: [[a, a * a]] })}</div>`,
      options: nOpts(ans, [a * a, rates[0], ans + 1, a], { min: 0, max: 40 }),
      hint: '표의 기울기가 어떤 수를 향해 가는지 봐.',
      hint3: `${rates.join(' → ')} → ?`,
      sentence: `x = ${a}에서 순간 기울기 = ${ans}`,
      sentenceSay: `점점 좁히면 기울기는 ${ans}에 끝없이 가까워져. 이게 순간 변화율, 미분이야!`
    });
  }
  if (type === 'accumArea') {
    const linear = randInt(0, 1);
    const t = randInt(2, 6), v = pick([2, 3, 4, 5]);
    const ans = linear ? (t * (v * t)) / 2 : v * t;
    return mc({
      type, desc: `accumArea:${linear ? 'lin' : 'const'}${v},${t}`, answer: ans,
      text: linear
        ? `속력이 <span class="em">v = ${v}t</span>로 점점 빨라져. 0초부터 ${t}초까지 간 거리는? (그래프 아래 넓이)`
        : `속력 <span class="em">${v}m/초</span>로 ${t}초 동안 갔어. 간 거리는? (그래프 아래 넓이)`,
      say: linear
        ? `속력이 ${v} 곱하기 시간으로 점점 빨라져. 0초부터 ${t}초까지 간 거리는 그래프 아래 넓이야. 얼마일까?`
        : `1초에 ${v}미터 속력으로 ${t}초 동안 갔어. 간 거리는 그래프 아래 넓이야. 얼마일까?`,
      visual: plot({ xr: [0, 7], yr: [0, linear ? v * 7 : 7], step: 1, labelStep: 1, ystep: linear ? 5 : 1, yLabelStep: linear ? 5 : 1, w: 420, h: 320, noNeg: true, xLabel: '초', yLabel: '속력', fns: [{ f: (x) => (linear ? v * x : v) }], polys: [[linear ? [[0, 0], [t, v * t], [t, 0]] : [[0, 0], [0, v], [t, v], [t, 0]], COL.SUN]] }),
      options: nOpts(ans, [linear ? t * v * t : v + t, linear ? v * t : v * t * 2, ans + v], { min: 1, max: 200 }),
      hint: linear ? '그래프 아래는 삼각형이야.' : '그래프 아래는 직사각형이야.',
      hint3: linear ? `밑변 ${t}, 높이 ${v * t} → ${t} × ${v * t} ÷ 2` : `${v} × ${t}`,
      sentence: `거리 = 넓이 = ${ans}m`,
      sentenceSay: `간 거리는 ${ans}미터. 속력 그래프 아래 넓이를 쌓으면 거리, 이게 적분이야!`
    });
  }
  // stairArea: 계단으로 곡선 아래 넓이 어림
  const n = pick([2, 4]);
  const w = 2 / n;
  const rects = [];
  let sum = 0;
  for (let i = 0; i < n; i++) { const x = i * w, h = (x + w) ** 2; rects.push([x, 0, w, h, COL.SUN]); sum += w * h; }
  const ans = r2(sum);
  return mc({
    type: 'stairArea', desc: `stairArea:${n}`, answer: ans,
    text: `y = x² 아래(0~2)를 <span class="em">${n}개 계단</span>으로 덮었어. 계단 넓이의 합은?`,
    say: `와이는 엑스 제곱. 0부터 2까지 곡선 아래를 ${n}개 계단으로 덮었어. 계단 넓이를 모두 더하면?`,
    visual: plot({ xr: [0, 2.2], yr: [0, 4.4], step: 0.5, labelStep: 1, w: 420, h: 360, noNeg: true, fns: [{ f: (x) => x * x }], rects }),
    options: opts(ans, [r2(sum - w), 8, 4, r2(sum + 1)].filter((v) => v > 0)),
    hint: `계단 하나의 가로는 ${w}, 세로는 오른쪽 끝의 높이.`,
    hint3: rects.map(([x, , ww, h]) => `${ww}×${h}`).join(' + '),
    sentence: `계단 합 = ${ans} (진짜 넓이 ≈ 2.667)`,
    sentenceSay: `${ans}. 계단을 더 잘게 나누면 진짜 넓이 약 2.67에 가까워져. 이게 적분의 생각!`
  });
}
