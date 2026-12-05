// 초6: 비와 속력(변화) · 원의 넓이 — 잘게 자르면 직사각형(넓이, 극한의 씨앗) · 정비례 대응(관계, 함수의 씨앗)
import { mc, nOpts, opts, randInt, pick, circleCut, table, plot, COL } from './kit2.js';

const r2 = (v) => Math.round(v * 100) / 100;

export function gen(type) {
  if (type === 'ratioScale') {
    const [a, b] = pick([[1, 3], [2, 5], [3, 4], [2, 3], [1, 4]]), k = randInt(2, 5), ans = a * k;
    return mc({
      type, desc: `ratioScale:${a}:${b}x${k}`, answer: ans,
      text: `레몬즙과 물을 <span class="em">${a} : ${b}</span>로 섞어. 물이 <span class="em">${b * k}컵</span>이면 레몬즙은?`,
      say: `레몬즙과 물을 ${a} 대 ${b}로 섞어. 물이 ${b * k}컵이면 레몬즙은 몇 컵일까?`,
      visual: table([['레몬즙', a, a * 2, '…', '?'], ['물', b, b * 2, '…', b * k]]),
      options: nOpts(ans, [b * k - (b - a), a + k, b * k], { min: 1, max: 60 }),
      hint: `물이 ${b}에서 ${b * k}로 몇 배가 됐는지 봐.`,
      hint3: `물이 ${k}배니까 레몬즙도 ${k}배: ${a} × ${k}`,
      sentence: `${a} : ${b} = ${ans} : ${b * k}`,
      sentenceSay: `${a} 대 ${b}는 ${ans} 대 ${b * k}. 맛은 그대로!`
    });
  }
  if (type === 'speedCalc') {
    const v = pick([40, 50, 60, 70, 80, 90]), t = randInt(2, 5), d = v * t;
    return mc({
      type, desc: `speedCalc:${d}/${t}`, answer: v,
      text: `자동차가 <span class="em">${t}시간</span>에 <span class="em">${d}km</span>를 갔어. 한 시간에 몇 km?`,
      say: `자동차가 ${t}시간 동안 ${d}킬로미터를 갔어. 한 시간에 몇 킬로미터를 간 셈일까?`,
      visual: plot({ xr: [0, t + 1], yr: [0, d + v], step: 1, labelStep: 1, ystep: v, yLabelStep: v, w: 440, h: 320, fns: [{ f: (x) => v * x, from: 0, to: t }], points: [[t, d, `${d}km`]], xLabel: '시간', yLabel: 'km', noNeg: true }),
      options: nOpts(v, [d - t, v * 2, v + 10], { min: 1, max: 999 }),
      hint: '속력은 한 시간 동안 간 거리야.',
      hint3: `${d} ÷ ${t} = ?`,
      sentence: `${d} ÷ ${t} = ${v}km/시`,
      sentenceSay: `${d} 나누기 ${t}는 ${v}. 시속 ${v}킬로미터! 그래프에서는 선의 기울기야.`
    });
  }
  if (type === 'speedCompare') {
    const va = pick([50, 60, 70, 80]), vb = va + pick([-15, -10, 10, 15]);
    const ta = randInt(2, 4), tb = randInt(2, 4);
    const ans = va > vb ? '토끼차' : '거북차';
    return mc({
      type, desc: `speedCompare:${va * ta}/${ta}vs${vb * tb}/${tb}`, answer: ans,
      text: `토끼차는 ${ta}시간에 ${va * ta}km, 거북차는 ${tb}시간에 ${vb * tb}km. 누가 더 빠를까?`,
      say: `토끼차는 ${ta}시간에 ${va * ta}킬로미터, 거북차는 ${tb}시간에 ${vb * tb}킬로미터를 갔어. 누가 더 빠를까?`,
      visual: plot({ xr: [0, 5], yr: [0, Math.max(va * 5, vb * 5)], step: 1, labelStep: 1, ystep: 50, yLabelStep: 100, w: 440, h: 320, fns: [{ f: (x) => va * x, color: COL.BERRY, to: ta }, { f: (x) => vb * x, color: COL.SKY, to: tb }], points: [[ta, va * ta, '토끼', COL.BERRY], [tb, vb * tb, '거북', COL.SKY]], xLabel: '시간', yLabel: 'km', noNeg: true }),
      options: opts(ans, ['토끼차', '거북차']),
      hint: '멀리 간 쪽이 아니라, 한 시간에 많이 간 쪽이 빨라.',
      hint3: `토끼: ${va * ta} ÷ ${ta}, 거북: ${vb * tb} ÷ ${tb}`,
      sentence: `토끼 ${va}km/시, 거북 ${vb}km/시 → ${ans}`,
      sentenceSay: `토끼차는 시속 ${va}, 거북차는 시속 ${vb}. ${ans}가 더 빨라! 그래프가 더 가파른 쪽이야.`
    });
  }

  if (type === 'circleArea') {
    const r = randInt(2, 10), ans = r2(3.14 * r * r);
    return mc({
      type, desc: `circleArea:r${r}`, answer: ans,
      text: `반지름이 <span class="em">${r}cm</span>인 원의 넓이는? (원주율 3.14)`,
      say: `반지름이 ${r}센티미터인 원의 넓이는 얼마일까? 원주율은 3.14로 계산해.`,
      visual: circleCut(16),
      options: opts(ans, [r2(3.14 * r * 2), r2(3.14 * r), r2(3.14 * 2 * r * 2 * r), r2(3.14 * (r + 1) * (r + 1))]),
      hint: '원을 잘게 잘라 붙이면 직사각형. 가로는 원둘레의 반, 세로는 반지름.',
      hint3: `가로 ${r} × 3.14, 세로 ${r} → ${r} × ${r} × 3.14`,
      sentence: `${r} × ${r} × 3.14 = ${ans}cm²`,
      sentenceSay: `반지름 곱하기 반지름 곱하기 3.14, ${ans} 제곱센티미터!`
    });
  }
  if (type === 'circleRect') {
    const r = randInt(3, 9);
    const ans = `${r}`;
    return mc({
      type, desc: `circleRect:r${r}`, answer: ans,
      text: `반지름 <span class="em">${r}</span>인 원을 잘게 잘라 직사각형처럼 붙였어. 세로(높이)는?`,
      say: `반지름이 ${r}인 원을 잘게 잘라서 직사각형처럼 붙였어. 이 직사각형의 세로는 얼마일까?`,
      visual: circleCut(16),
      options: opts(ans, [`${r * 2}`, `${r2(r * 3.14)}`, `${r2(r * 2 * 3.14)}`]),
      hint: '조각 하나는 원의 중심에서 둘레까지 이어져 있어.',
      hint3: '중심에서 둘레까지의 길이 = 반지름',
      sentence: `세로 = 반지름 = ${r}`,
      sentenceSay: `세로는 반지름 ${r}. 가로는 원둘레의 반이야!`
    });
  }
  if (type === 'moreSlices') {
    const k = pick([8, 16, 32]);
    const ans = '직사각형에 더 가까워져';
    return mc({
      type, desc: `moreSlices:${k}`, answer: ans,
      text: `원을 ${k}조각보다 <span class="em">더 잘게</span> 자르면 붙인 모양은?`,
      say: `원을 ${k}조각보다 훨씬 더 잘게 자르면, 붙인 모양은 어떻게 될까?`,
      visual: circleCut(k),
      options: opts(ans, ['삼각형이 돼', '원으로 돌아가', '넓이가 줄어']),
      hint: '조각이 가늘수록 울퉁불퉁한 가장자리가 어떻게 될까?',
      hint3: '끝없이 잘게 자르면 울퉁불퉁함이 사라져.',
      reveal: () => circleCut(32),
      sentence: '잘게 자를수록 직사각형에 가까워져요. (넓이는 그대로!)',
      sentenceSay: '잘게 자를수록 직사각형에 가까워져. 끝없이 가까워지는 생각, 이게 나중에 미적분이 돼!'
    });
  }

  const a = randInt(2, 7);
  if (type === 'propTable') {
    const x = randInt(4, 9), ans = a * x;
    return mc({
      type, desc: `propTable:y=${a}x@${x}`, answer: ans,
      text: `표를 보고 □를 구해. (x가 1 늘면 y는 ${a} 늘어)`,
      say: `표를 보고 네모에 들어갈 수를 구해 봐.`,
      visual: table([['x', 1, 2, 3, x], ['y', a, 2 * a, 3 * a, '□']]),
      options: nOpts(ans, [3 * a + (x - 3), a + x, ans + a], { min: 1, max: 99 }),
      hint: 'y가 x의 몇 배인지 봐.',
      hint3: `y는 항상 x의 ${a}배: ${a} × ${x}`,
      sentence: `y = ${a} × x → ${a} × ${x} = ${ans}`,
      sentenceSay: `y는 x의 ${a}배. ${a} 곱하기 ${x}는 ${ans}!`
    });
  }
  if (type === 'propRule') {
    const ans = `y=${a}×x`;
    return mc({
      type, desc: `propRule:${a}`, answer: ans,
      text: 'x와 y 사이의 규칙은?',
      visual: table([['x', 1, 2, 3, 4], ['y', a, 2 * a, 3 * a, 4 * a]]),
      options: opts(ans, [`y=x+${a}`, `y=${a + 1}×x`, `y=x+${a - 1}`, `x=${a}×y`]),
      hint: '위아래를 나눠 봐. 늘 같은 수가 나와?',
      hint3: `${a} ÷ 1 = ${2 * a} ÷ 2 = ${3 * a} ÷ 3 = ${a}`,
      sentence: `y = ${a} × x (정비례)`,
      sentenceSay: `y는 x의 ${a}배, 정비례야!`
    });
  }
  // propPredict: 그래프에서 10일 때
  const x = pick([10, 12, 20]), ans = a * x;
  return mc({
    type: 'propPredict', desc: `propPredict:y=${a}x@${x}`, answer: ans,
    text: `연필 1자루에 <span class="em">${a}백 원</span>. ${x}자루면 몇 백 원?`,
    say: `연필 한 자루가 ${a}백 원이야. ${x}자루면 몇 백 원일까?`,
    visual: plot({ xr: [0, 6], yr: [0, a * 6], step: 1, labelStep: 1, ystep: a, yLabelStep: a, w: 420, h: 320, fns: [{ f: (t) => a * t, from: 0, to: 6 }], points: [[1, a], [2, 2 * a], [3, 3 * a]], xLabel: '자루', yLabel: '백 원', noNeg: true }),
    options: nOpts(ans, [a + x, ans + a, a * (x - 1)], { min: 1, max: 999 }),
    hint: '한 자루 늘 때마다 똑같이 늘어. 곧은 선이야.',
    hint3: `${a} × ${x} = ?`,
    sentence: `${a} × ${x} = ${ans}(백 원)`,
    sentenceSay: `${a} 곱하기 ${x}는 ${ans}. 정비례 그래프는 0에서 출발하는 곧은 선!`
  });
}
