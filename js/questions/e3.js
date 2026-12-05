// 초3: 곱셈·나눗셈은 짝(관계) · 분수는 나눈 조각(수 감각) · 1분에 얼마씩(변화: 빠르기)
import { mc, nOpts, fOpts, opts, randInt, pick, grid, fracBar, fracPie, table, COL } from './kit2.js';

export function gen(type) {
  if (type === 'divShare') {
    const p = randInt(2, 6), each = randInt(2, 8), n = p * each;
    return mc({
      type, desc: `divShare:${n}/${p}`, answer: each,
      text: `열매 <span class="em">${n}개</span>를 <span class="em">${p}명</span>이 똑같이 나누면 한 명에 몇 개?`,
      say: `열매 ${n}개를 ${p}명이 똑같이 나누면 한 명에 몇 개씩일까?`,
      visual: grid(each, p, { fillFn: (x, y) => [COL.BERRY, COL.SUN, COL.LEAF, COL.SKY, COL.GRAPE, '#FFB38A'][y], cell: 32 }),
      options: nOpts(each, [n - p, p, each + 2], { min: 1, max: 30 }),
      hint: `한 줄이 한 명 몫이야. ${p}줄로 나눠 놨어.`,
      hint3: `${p} × □ = ${n}. □를 찾으면 돼.`,
      sentence: `${n} ÷ ${p} = ${each}, ${p} × ${each} = ${n}`,
      sentenceSay: `${n} 나누기 ${p}는 ${each}. ${p} 곱하기 ${each}가 ${n}이니까!`
    });
  }
  if (type === 'divGroups') {
    const g = randInt(2, 9), size = randInt(2, 6), n = g * size;
    return mc({
      type, desc: `divGroups:${n}/${size}`, answer: g,
      text: `<span class="em">${n}개</span>를 <span class="em">${size}개씩</span> 묶으면 몇 묶음?`,
      say: `${n}개를 ${size}개씩 묶으면 몇 묶음이 될까?`,
      visual: grid(size, g, { cell: 30, fillFn: (x, y) => (y % 2 ? COL.SUN : COL.LEAF) }),
      options: nOpts(g, [size, n - size, g + 1], { min: 1, max: 30 }),
      hint: `${size}개씩 한 줄이 한 묶음이야.`,
      hint3: `${size}씩 뛰어 세면 몇 번 만에 ${n}이 될까?`,
      sentence: `${n} ÷ ${size} = ${g}`,
      sentenceSay: `${n} 나누기 ${size}는 ${g}. ${size}씩 ${g}번이면 ${n}!`
    });
  }
  if (type === 'mulDivPair') {
    const a = randInt(3, 9), b = randInt(3, 9), n = a * b;
    return mc({
      type, desc: `mulDivPair:${a}x${b}`, answer: b,
      text: `<span class="em">${a} × ${b} = ${n}</span> 이면 <span class="em">${n} ÷ ${a}</span> = ?`,
      say: `${a} 곱하기 ${b}는 ${n}. 그러면 ${n} 나누기 ${a}는?`,
      visual: grid(b, a, { cell: 26 }),
      options: nOpts(b, [a, n - a, b + 1], { min: 1, max: 30 }),
      hint: '곱셈과 나눗셈은 짝이야. 직사각형 하나로 둘 다 읽을 수 있어.',
      hint3: `${a}줄로 나누면 한 줄은 몇 칸?`,
      sentence: `${a} × ${b} = ${n} ↔ ${n} ÷ ${a} = ${b}`,
      sentenceSay: `${n} 나누기 ${a}는 ${b}. 곱셈을 거꾸로 하면 나눗셈!`
    });
  }

  if (type === 'fracName') {
    const d = randInt(2, 8), n = randInt(1, d - 1);
    const ans = `${n}/${d}`;
    return mc({
      type, desc: `fracName:${ans}`, answer: ans,
      text: '칠한 부분은 전체의 얼마일까?',
      visual: randInt(0, 1) ? fracBar(n, d) : fracPie(n, d),
      options: fOpts(ans, [`${d}/${n}`, `${n}/${d + 1}`, `${d - n}/${d}`, `${n + 1}/${d}`]),
      hint: `전체가 똑같이 ${d}조각이야.`,
      hint3: `${d}조각 중에 ${n}조각 → ${d}분의 ${n}`,
      sentence: `${d}조각 중 ${n}조각 = ${n}/${d}`,
      sentenceSay: `똑같이 ${d}조각으로 나눈 것 중 ${n}조각, ${d}분의 ${n}!`
    });
  }
  if (type === 'fracOfSet') {
    const d = pick([2, 3, 4, 5, 6]), each = randInt(2, 5), n = d * each, k = randInt(1, d - 1), ans = each * k;
    return mc({
      type, desc: `fracOfSet:${k}/${d}of${n}`, answer: ans,
      text: `<span class="em">${n}개</span>의 <span class="em">${d}분의 ${k}</span>은 몇 개?`,
      say: `${n}개의 ${d}분의 ${k}는 몇 개일까?`,
      visual: grid(each, d, { cell: 30, fillFn: (x, y) => (y < k ? COL.BERRY : '#fff') }),
      options: nOpts(ans, [each, n - ans, n / k, k * d].map(Math.round), { min: 1, max: 40 }),
      hint: `${n}개를 똑같이 ${d}줄로 나눴어. 한 줄은 ${each}개.`,
      hint3: `${k}줄을 모으면 ${each} × ${k}`,
      sentence: `${n}의 ${k}/${d} = ${ans}`,
      sentenceSay: `${n}을 ${d}로 나누면 ${each}, 그걸 ${k}개 모으면 ${ans}!`
    });
  }
  if (type === 'fracCompare') {
    const a = randInt(2, 5), b = randInt(a + 1, 9);
    return mc({
      type, desc: `fracCompare:1/${a}vs1/${b}`, answer: `1/${a}`,
      text: `<span class="em">${a}분의 1</span>과 <span class="em">${b}분의 1</span>. 어느 쪽이 더 클까?`,
      visual: `<div class="stack center">${fracBar(1, a, { w: 440, h: 50 })}${fracBar(1, b, { w: 440, h: 50, color: COL.SKY })}</div>`,
      options: fOpts(`1/${a}`, [`1/${b}`]),
      hint: '똑같은 막대를 더 많이 나누면 한 조각은 어떻게 될까?',
      hint3: `${b}조각으로 나누면 ${a}조각보다 한 조각이 더 작아.`,
      sentence: `1/${a} > 1/${b}`,
      sentenceSay: `${a}분의 1이 더 커. 많이 나눌수록 한 조각은 작아져!`
    });
  }

  // 1분에 얼마씩: 빠르기
  const v = pick([20, 30, 40, 50, 60, 80]);
  if (type === 'rateTable') {
    const t = randInt(3, 6), ans = v * t;
    return mc({
      type, desc: `rateTable:${v}x${t}`, answer: ans,
      text: `달팽이 기차는 <span class="em">1분에 ${v}m</span>씩 가. <span class="em">${t}분</span>이면?`,
      say: `달팽이 기차는 1분에 ${v}미터씩 가. ${t}분 동안 가면 몇 미터일까?`,
      visual: table([['분', 1, 2, 3, '…', t], ['m', v, v * 2, '?', '…', '?']]),
      options: nOpts(ans, [v + t, v * (t + 1), ans - v / 2].map(Math.round), { min: 1, max: 9999 }),
      hint: `1분마다 ${v}m씩 똑같이 늘어.`,
      hint3: `${v} × ${t} = ?`,
      sentence: `${v} × ${t} = ${ans}m. 빠르기 × 시간 = 거리`,
      sentenceSay: `1분에 ${v}미터씩 ${t}분이면 ${ans}미터. 빠르기 곱하기 시간은 거리!`
    });
  }
  if (type === 'rateFind') {
    const t = randInt(2, 6), d = v * t;
    return mc({
      type, desc: `rateFind:${d}/${t}`, answer: v,
      text: `<span class="em">${t}분</span>에 <span class="em">${d}m</span>를 똑같이 갔어. 1분에 몇 m?`,
      say: `${t}분 동안 ${d}미터를 똑같은 빠르기로 갔어. 1분에 몇 미터씩 갔을까?`,
      visual: fracBar(t, t, { w: 480, h: 50, color: COL.SKY, label: `${d}m를 ${t}칸으로` }),
      options: nOpts(v, [d - t, v * 2, v + 10], { min: 1, max: 9999 }),
      hint: `${d}m를 ${t}칸으로 똑같이 나눠.`,
      hint3: `${d} ÷ ${t} = ?`,
      sentence: `${d} ÷ ${t} = ${v}m. 1분에 가는 거리가 빠르기!`,
      sentenceSay: `${d} 나누기 ${t}는 ${v}. 1분에 ${v}미터, 그게 빠르기야!`
    });
  }
  // rateTime
  const t = randInt(2, 8), d = v * t;
  return mc({
    type: 'rateTime', desc: `rateTime:${d}/${v}`, answer: t,
    text: `1분에 <span class="em">${v}m</span>씩 가면, <span class="em">${d}m</span>는 몇 분 걸릴까?`,
    say: `1분에 ${v}미터씩 가면 ${d}미터 가는 데 몇 분 걸릴까?`,
    visual: table([['분', 1, 2, 3, '…'], ['m', v, v * 2, v * 3, '…']]),
    options: nOpts(t, [t + 1, t - 1, Math.round(d / 10)], { min: 1, max: 99 }),
    hint: `${v}씩 뛰어 세서 ${d}까지 몇 번?`,
    hint3: `${d} ÷ ${v} = ?`,
    sentence: `${d} ÷ ${v} = ${t}분`,
    sentenceSay: `${d} 나누기 ${v}는 ${t}. ${t}분 걸려!`
  });
}
