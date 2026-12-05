// 초1: 백 칸 판(100까지, 오른쪽 +1·아래 +10) · 거꾸로 생각(더하기와 빼기는 한 가족)
import { mc, nOpts, randInt, pick, sino, balance, COL } from './kit2.js';
import { bundleHTML } from './kit.js';

// 1~100 판. hl: 강조할 수, goal: 물음표 칸
function hundred({ hl = [], q = null, path = [] } = {}) {
  const c = 40;
  let s = '';
  for (let i = 0; i < 100; i++) {
    const n = i + 1, x = (i % 10) * c + 4, y = Math.floor(i / 10) * c + 4;
    const on = hl.includes(n), isQ = n === q, onPath = path.includes(n);
    s += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${isQ ? COL.SUN : on ? COL.BERRY : onPath ? '#D7ECFF' : '#fff'}" stroke="${COL.INK}" stroke-width="1.2"/>`;
    s += `<text x="${x + c / 2}" y="${y + 27}" text-anchor="middle" font-family="NanumSquareRound, sans-serif" font-size="17" fill="${COL.INK}">${isQ ? '?' : n}</text>`;
  }
  return `<svg class="viz hundred" viewBox="0 0 408 408" width="408" height="408" aria-hidden="true">${s}</svg>`;
}

export function gen(type) {
  if (type === 'hundredMove') {
    const r = randInt(0, 1) ? 10 : 1;
    const steps = randInt(1, 3), dir = randInt(0, 3) ? 1 : -1;
    // 1씩 갈 때는 같은 줄 안에서만(끝자리 4~7에서 3칸 이내)
    const start = r === 10 ? randInt(dir > 0 ? 2 : 35, dir > 0 ? 65 : 99) : randInt(1, 8) * 10 + randInt(4, 7);
    const ans = start + dir * r * steps;
    const k = steps;
    const path = []; for (let i = 1; i < k; i++) path.push(start + dir * r * i);
    const where = r === 10 ? (dir > 0 ? '아래로' : '위로') : (dir > 0 ? '오른쪽으로' : '왼쪽으로');
    return mc({
      type, desc: `hundredMove:${start}${dir > 0 ? '+' : '-'}${r}x${k}`, answer: ans,
      text: `<span class="em">${start}</span>에서 ${where} <span class="em">${k}칸</span> 가면?`,
      say: `${start}에서 ${where} ${k}칸 가면 몇일까?`,
      visual: hundred({ hl: [start], q: ans }),
      options: nOpts(ans, [start + dir * r * k * (r === 10 ? 0.1 : 10), start + dir * k * (r === 10 ? 1 : 10)].map(Math.round), { min: 1, max: 100 }),
      hint: r === 10 ? '한 칸 아래로 가면 10이 커져. 위로 가면 10이 작아져.' : '오른쪽으로 한 칸 가면 1이 커져.',
      hint3: `${start}${dir > 0 ? '에서' : '에서'} ${r}씩 ${k}번 ${dir > 0 ? '더해' : '빼'} 봐.`,
      hint3Visual: hundred({ hl: [start], q: ans, path }),
      reveal: () => hundred({ hl: [start, ans], path }),
      sentence: `${start} ${dir > 0 ? '+' : '−'} ${r * k} = ${ans}`,
      sentenceSay: `${start} ${dir > 0 ? '더하기' : '빼기'} ${r * k}는 ${ans}!`
    });
  }

  if (type === 'tensOnes') {
    const t = randInt(2, 9), o = randInt(0, 9), n = t * 10 + o;
    return mc({
      type, desc: `tensOnes:${n}`, answer: n,
      text: `열 상자 <span class="em">${t}개</span>, 낱개 <span class="em">${o}개</span>. 모두 몇 개?`,
      say: `열 상자가 ${t}개, 낱개가 ${o}개 있어. 모두 몇 개일까?`,
      visual: bundleHTML(n),
      options: nOpts(n, [o * 10 + t, t + o, t * 10 + o + 10].filter((v) => v !== n), { min: 0, max: 100 }),
      hint: '열 상자 하나는 10이야. 십, 이십, 삼십… 상자부터 세어 봐.',
      hint3: `상자가 ${t}개면 ${t * 10}, 거기에 낱개 ${o}개를 더해.`,
      sentence: `10이 ${t}개, 1이 ${o}개 → ${n}`,
      sentenceSay: `십이 ${t}개, 일이 ${o}개면 ${n}!`
    });
  }

  if (type === 'missingAdd') {
    const total = randInt(11, 18), a = randInt(total - 9, 9), b = total - a;
    return mc({
      type, desc: `missingAdd:${a}+?=${total}`, answer: b,
      text: `<span class="em">${a} + □ = ${total}</span>. □는?`,
      say: `${sino(a)} 더하기 네모는 ${sino(total)}. 네모는 얼마일까?`,
      visual: balance(`${a} + □`, `${total}`),
      options: nOpts(b, [total + a, total - a + 1, total - 10], { min: 0, max: 20 }),
      hint: `${a}에서 ${total}까지 몇 칸 가야 할까? 먼저 10까지!`,
      hint3: `${a} + ${10 - a} = 10, 10 + ${total - 10} = ${total}. 그러니까 ${10 - a} + ${total - 10}.`,
      sentence: `${a} + ${b} = ${total}, 그래서 ${total} − ${a} = ${b}`,
      sentenceSay: `${sino(a)} 더하기 ${sino(b)}는 ${sino(total)}. 그러니까 ${sino(total)} 빼기 ${sino(a)}는 ${sino(b)}!`
    });
  }

  if (type === 'factFamily') {
    const a = randInt(3, 9), b = randInt(3, 9), s = a + b;
    const askB = randInt(0, 1);
    const ans = askB ? b : a;
    return mc({
      type, desc: `factFamily:${a}+${b}`, answer: ans,
      text: `<span class="em">${a} + ${b} = ${s}</span> 이면, <span class="em">${s} − ${askB ? a : b}</span> = ?`,
      say: `${sino(a)} 더하기 ${sino(b)}는 ${sino(s)}. 그러면 ${sino(s)} 빼기 ${sino(askB ? a : b)}는?`,
      visual: `<div class="family"><span>${a}</span><span>${b}</span><b>${s}</b></div>`,
      options: nOpts(ans, [s, s - ans + 1, ans + 1], { min: 0, max: 20 }),
      hint: '세 수는 한 가족이야. 작은 둘을 더하면 큰 수, 큰 수에서 하나를 빼면 다른 하나.',
      hint3: `${s}는 ${a}와 ${b}로 갈라져. ${askB ? a : b}을 빼면 남는 건?`,
      sentence: `${a} + ${b} = ${s} ↔ ${s} − ${askB ? a : b} = ${ans}`,
      sentenceSay: `더하기와 빼기는 한 가족! ${sino(s)} 빼기 ${sino(askB ? a : b)}는 ${sino(ans)}.`
    });
  }

  // backFind: □ − k = r
  const k = randInt(2, 8), r = randInt(3, 11), ans = k + r;
  return mc({
    type: 'backFind', desc: `backFind:?-${k}=${r}`, answer: ans,
    text: `<span class="em">□ − ${k} = ${r}</span>. 처음에 몇 개였을까?`,
    say: `네모에서 ${sino(k)}를 뺐더니 ${sino(r)}가 남았어. 처음엔 몇 개였을까?`,
    visual: balance(`□ − ${k}`, `${r}`),
    options: nOpts(ans, [r - k, r, ans + 2], { min: 0, max: 20 }),
    hint: '뺀 것을 다시 돌려놓으면 처음이 돼. 거꾸로 생각해!',
    hint3: `${r}에 ${k}를 다시 더해 봐.`,
    sentence: `${ans} − ${k} = ${r}, 거꾸로 ${r} + ${k} = ${ans}`,
    sentenceSay: `빼기를 거꾸로 하면 더하기! ${sino(r)} 더하기 ${sino(k)}는 ${sino(ans)}.`
  });
}
