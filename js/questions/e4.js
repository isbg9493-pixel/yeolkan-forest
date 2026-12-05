// 초4: 큰 수와 10배(수 감각) · 각도(도형) · 꺾은선 그래프 — 가파를수록 빨리 변해(변화, 미분의 씨앗)
import { mc, nOpts, opts, randInt, pick, angleSVG, triAngles, lineChart, table } from './kit2.js';

const fmt = (n) => n.toLocaleString('ko-KR');

export function gen(type) {
  if (type === 'times10') {
    const n = randInt(12, 98), k = pick([10, 100, 1000]), ans = n * k;
    return mc({
      type, desc: `times10:${n}x${k}`, answer: ans,
      text: `<span class="em">${n}</span>의 <span class="em">${fmt(k)}배</span>는?`,
      say: `${n}의 ${k}배는 얼마일까?`,
      visual: table([['', '천', '백', '십', '일'], ['처음', ...String(n).padStart(4, ' ').split('').map((c) => (c === ' ' ? '' : c))], [`${fmt(k)}배`, '?', '?', '?', '?']]),
      options: opts(ans, [n * k * 10, n * (k / 10), n + k, Number(`${n}${k}`)].filter((v) => v !== ans), (v) => fmt(v)),
      hint: '10배 하면 모든 숫자가 한 자리씩 왼쪽으로 가.',
      hint3: `${fmt(k)}배는 0을 ${String(k).length - 1}개 붙인 것과 같아.`,
      sentence: `${n} × ${fmt(k)} = ${fmt(ans)}`,
      sentenceSay: `${n}의 ${k}배는 ${ans}. 자리가 ${String(k).length - 1}칸 올라가!`
    });
  }
  if (type === 'placeValue') {
    const man = randInt(1, 9), cheon = randInt(0, 9), baek = randInt(0, 9), n = man * 10000 + cheon * 1000 + baek * 100;
    const word = `${man}만${cheon ? ` ${cheon}천` : ''}${baek ? ` ${baek}백` : ''}`;
    return mc({
      type, desc: `placeValue:${n}`, answer: n,
      text: `<span class="em">${word}</span>을 숫자로 쓰면?`,
      say: `${word}을 숫자로 쓰면 어떻게 될까?`,
      visual: table([['만', '천', '백', '십', '일'], [man, '?', '?', '?', '?']]),
      options: opts(n, [man * 1000 + cheon * 100 + baek * 10, man * 100000 + cheon * 1000 + baek * 100, Number(`${man}${cheon}${baek}`)], (v) => fmt(v)),
      hint: '만은 0이 네 개, 10000이야.',
      hint3: `만 ${man}, 천 ${cheon}, 백 ${baek}, 십 0, 일 0`,
      sentence: `${word} = ${fmt(n)}`,
      sentenceSay: `${word}은 ${n}!`
    });
  }
  if (type === 'roundTo') {
    const n = randInt(1001, 9899), ans = Math.round(n / 100) * 100;
    return mc({
      type, desc: `roundTo:${n}`, answer: ans,
      text: `<span class="em">${fmt(n)}</span>을 백의 자리까지 어림하면(반올림)?`,
      say: `${n}을 백의 자리까지 반올림하면 얼마일까?`,
      visual: `<div class="bigtext">${fmt(n)}</div>`,
      options: opts(ans, [Math.floor(n / 100) * 100, Math.ceil(n / 100) * 100 + 100, Math.round(n / 1000) * 1000, Math.floor(n / 100) * 100 + 100].filter((v) => v !== ans), (v) => fmt(v)),
      hint: '십의 자리 숫자를 봐. 5 이상이면 올리고, 4 이하면 버려.',
      hint3: `십의 자리는 ${Math.floor(n / 10) % 10}이야.`,
      sentence: `${fmt(n)} → ${fmt(ans)}`,
      sentenceSay: `${n}을 반올림하면 ${ans}!`
    });
  }

  if (type === 'angleEst') {
    const deg = pick([30, 45, 60, 90, 120, 150]);
    return mc({
      type, desc: `angleEst:${deg}`, answer: deg,
      text: '이 각은 몇 도쯤일까?',
      visual: angleSVG(deg),
      options: opts(deg, [30, 45, 60, 90, 120, 150, 180], (v) => `${v}°`),
      hint: '직각(네모 모서리)은 90도야. 그보다 작은지, 큰지 봐.',
      hint3: deg < 90 ? '직각보다 작아.' : deg === 90 ? '딱 네모 모서리 모양이야.' : '직각보다 커.',
      sentence: `${deg}°`,
      sentenceSay: `${deg}도야!`
    });
  }
  if (type === 'triAngle') {
    const A = randInt(30, 80), B = randInt(30, 150 - A - 10), C = 180 - A - B;
    return mc({
      type, desc: `triAngle:${A},${B}`, answer: C,
      text: `삼각형의 두 각이 <span class="em">${A}°</span>, <span class="em">${B}°</span>. 나머지 각은?`,
      say: `삼각형의 두 각이 ${A}도와 ${B}도야. 나머지 한 각은 몇 도일까?`,
      visual: triAngles(A, B),
      options: opts(C, [360 - A - B, 90 - A, C + 10, A + B], (v) => `${v}°`),
      hint: '삼각형 세 각을 잘라서 모으면 일직선이 돼. 일직선은 180도!',
      hint3: `180 − ${A} − ${B} = ?`,
      sentence: `180 − ${A} − ${B} = ${C}°`,
      sentenceSay: `세 각을 모으면 180도. 그래서 ${C}도!`
    });
  }
  if (type === 'straightAngle') {
    const a = pick([35, 50, 65, 70, 110, 125, 140]), ans = 180 - a;
    return mc({
      type, desc: `straightAngle:${a}`, answer: ans,
      text: `일직선에서 한쪽이 <span class="em">${a}°</span>면 다른 쪽은?`,
      say: `일직선을 두 각으로 나눴어. 한쪽이 ${a}도면 다른 쪽은 몇 도일까?`,
      visual: angleSVG(a, { label: `${a}°` }),
      options: opts(ans, [360 - a, 90 - a > 0 ? 90 - a : a - 90, ans + 10, a], (v) => `${v}°`),
      hint: '일직선은 180도야.',
      hint3: `180 − ${a} = ?`,
      sentence: `180 − ${a} = ${ans}°`,
      sentenceSay: `일직선은 180도, 그래서 ${ans}도!`
    });
  }

  // 꺾은선: 키 자라기·온도
  const labels = ['1시', '2시', '3시', '4시', '5시', '6시'];
  const vals = [randInt(4, 10)];
  for (let i = 1; i < 6; i++) vals.push(vals[i - 1] + pick([0, 2, 4, 6, 8, 12]));
  if (type === 'chartRead') {
    const i = randInt(1, 5);
    return mc({
      type, desc: `chartRead:${vals.join(',')}@${i}`, answer: vals[i],
      text: `해바라기 키 그래프야. <span class="em">${labels[i]}</span>의 키는 몇 cm?`,
      say: `해바라기 키를 그래프로 그렸어. ${labels[i]}의 키는 몇 센티미터일까?`,
      visual: lineChart(vals, labels, { unit: 'cm' }),
      options: nOpts(vals[i], [vals[i - 1], vals[i] + 2, vals[i] - 2], { min: 0, max: 200 }),
      hint: `${labels[i]} 아래에서 위로 올라가 점을 찾아.`,
      hint3: '점에서 왼쪽으로 가서 눈금을 읽어.',
      sentence: `${labels[i]}: ${vals[i]}cm`,
      sentenceSay: `${labels[i]}에는 ${vals[i]}센티미터!`
    });
  }
  const diffs = vals.slice(1).map((v, i) => v - vals[i]);
  if (type === 'chartSteep') {
    let best = 0; diffs.forEach((d, i) => { if (d > diffs[best]) best = i; });
    if (diffs.filter((d) => d === diffs[best]).length > 1) { vals[best + 1] += 3; for (let k = best + 2; k < 6; k++) vals[k] += 3; diffs[best] += 3; }
    const ans = `${labels[best]}~${labels[best + 1]}`;
    return mc({
      type, desc: `chartSteep:${vals.join(',')}`, answer: ans,
      text: '언제 가장 <span class="em">빨리</span> 자랐을까?',
      say: '해바라기가 언제 가장 빨리 자랐을까? 선이 가장 가파른 곳을 찾아봐.',
      visual: lineChart(vals, labels, { unit: 'cm' }),
      options: opts(ans, diffs.map((d, i) => `${labels[i]}~${labels[i + 1]}`)),
      hint: '선이 가장 가파르게 올라간 곳을 찾아.',
      hint3: `한 시간마다 늘어난 키: ${diffs.join(', ')}`,
      reveal: () => lineChart(vals, labels, { unit: 'cm', hl: best + 1 }),
      sentence: `${ans}: ${diffs[best]}cm. 가파를수록 빨리 변해요!`,
      sentenceSay: `${ans}에 ${diffs[best]}센티미터나 자랐어. 선이 가파를수록 빨리 변하는 거야!`
    });
  }
  // chartChange
  const i = randInt(0, 3), j = i + randInt(1, 2), ans = vals[j] - vals[i];
  return mc({
    type: 'chartChange', desc: `chartChange:${vals.join(',')}@${i}-${j}`, answer: ans,
    text: `<span class="em">${labels[i]}</span>부터 <span class="em">${labels[j]}</span>까지 몇 cm 자랐을까?`,
    visual: lineChart(vals, labels, { unit: 'cm' }),
    options: nOpts(ans, [vals[j], vals[i], ans + 2], { min: 0, max: 200 }),
    hint: '두 점의 높이를 읽고 차이를 구해.',
    hint3: `${vals[j]} − ${vals[i]} = ?`,
    sentence: `${vals[j]} − ${vals[i]} = ${ans}cm`,
    sentenceSay: `${vals[j]} 빼기 ${vals[i]}는 ${ans}. 변한 양은 나중 빼기 처음!`
  });
}
