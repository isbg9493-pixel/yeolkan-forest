// 7단원 모양과 칸: 넓이 = 칸 수. 모양이 달라도, 옮겨도 칸 수는 그대로(위치 무시).
import { sino, randInt, numOpts, shapeHTML, randomShape, pairBox, sideOpts } from './kit.js';

function moved(cells) {
  // 한 칸을 떼어 다른 자리에 붙인다(연결 유지 대충)
  const out = cells.map((c) => c.slice());
  const has = (x, y) => out.some(([a, b]) => a === x && b === y);
  for (let t = 0; t < 40; t++) {
    const i = randInt(0, out.length - 1);
    const [bx, by] = out[(i + 1) % out.length];
    const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][randInt(0, 3)];
    const nx = bx + dx, ny = by + dy;
    if (nx >= 0 && ny >= 0 && nx < 5 && ny < 4 && !has(nx, ny)) { out[i] = [nx, ny]; return out; }
  }
  return out;
}

export function gen(type) {
  if (type === 'countSquares') {
    const n = randInt(3, 8), cells = randomShape(n);
    return {
      type, desc: `countSquares:${cells.length}`, answer: cells.length,
      text: '보라색 칸은 몇 개일까?', say: '보라색 칸은 모두 몇 개일까?',
      visual: shapeHTML(cells, { cell: 56 }),
      options: numOpts(cells.length, [1, 2], { min: 1, max: 20 }),
      hint2: (x) => x.speak('위 줄부터 한 칸씩 세어 봐.'),
      hint3: (x) => x.countAloud(1, cells.length),
      sentence: `칸 ${cells.length}개! 넓이는 칸의 개수.`,
      sentenceSay: `칸이 ${sino(cells.length)}개! 넓이는 칸이 몇 개인지야.`
    };
  }

  if (type === 'sameArea') {
    const a = randInt(4, 7), b = Math.random() < 0.35 ? a : a + (Math.random() < 0.5 ? 1 : -1);
    const ca = randomShape(a), cb = randomShape(b);
    const ans = ca.length === cb.length ? 'S' : ca.length > cb.length ? 'L' : 'R';
    return {
      type, desc: `sameArea:${ca.length}vs${cb.length}`, answer: ans,
      text: '칸이 더 많은 쪽은? 똑같을 수도 있어.', say: '칸이 더 많은 쪽은 어디일까? 똑같을 수도 있어.',
      visual: pairBox(shapeHTML(ca, { cell: 38 }), shapeHTML(cb, { cell: 38, color: '#9CCBFF' })),
      options: sideOpts(true),
      hint2: (x) => x.speak('모양은 잊고, 칸만 세 보자.'),
      hint3: (x) => x.speak(`왼쪽은 ${sino(ca.length)}칸, 오른쪽은?`),
      sentence: ans === 'S' ? `둘 다 ${ca.length}칸! 모양이 달라도 넓이는 같아.` : `왼쪽 ${ca.length}칸, 오른쪽 ${cb.length}칸`,
      sentenceSay: ans === 'S' ? `둘 다 ${sino(ca.length)}칸! 모양이 달라도 넓이는 같아.` : `왼쪽은 ${sino(ca.length)}칸, 오른쪽은 ${sino(cb.length)}칸.`
    };
  }

  if (type === 'slide') {
    const n = randInt(4, 7), ca = randomShape(n);
    const add = Math.random() < 0.3;
    let cb = moved(ca);
    if (add) cb = cb.concat([[0, 0]].filter(([x, y]) => !cb.some(([a, b]) => a === x && b === y)));
    const ans = cb.length === ca.length ? 'S' : 'D';
    return {
      type, desc: `slide:${ca.length}->${cb.length}`, answer: ans,
      text: '한 칸을 옮겼어. 칸 수가 똑같을까?', say: '왼쪽 모양에서 한 칸을 떼어 옮겼어. 칸 수가 똑같을까, 달라졌을까?',
      visual: pairBox(shapeHTML(ca, { cell: 38 }), shapeHTML(cb, { cell: 38 })),
      options: [{ v: 'S', html: '<span class="side-opt">똑같아</span>', label: '똑같아' }, { v: 'D', html: '<span class="side-opt">달라</span>', label: '달라' }],
      hint2: (x) => x.speak('옮기기만 하면 칸이 사라질까?'),
      hint3: (x) => x.speak(`왼쪽 ${sino(ca.length)}칸, 오른쪽 ${sino(cb.length)}칸.`),
      sentence: ans === 'S' ? '옮겨도 칸 수는 그대로!' : `${cb.length - ca.length}칸이 늘었어`,
      sentenceSay: ans === 'S' ? '자리를 옮겨도 칸 수는 그대로야!' : '오른쪽에는 칸이 하나 더 생겼어.'
    };
  }

  // rectCount: 네모 r×c, 줄로 세기
  const r = randInt(2, 3), c = randInt(2, 5), cells = [];
  for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) cells.push([x, y]);
  const ans = r * c;
  return {
    type: 'rectCount', desc: `rectCount:${r}x${c}`, answer: ans,
    text: `네모 칸은 모두 몇 개? 한 줄에 ${c}칸씩.`, say: `한 줄에 ${c}칸씩 ${r}줄이야. 칸은 모두 몇 개일까?`,
    visual: shapeHTML(cells, { w: 5, h: 3, cell: 56, color: '#FFD45C' }),
    options: numOpts(ans, [c, 1], { min: 1, max: 20 }),
    hint2: (x) => x.speak(`한 줄에 ${sino(c)}칸. 줄로 세자.`),
    hint3: (x) => { const s = []; for (let i = 1; i <= r; i++) s.push(sino(c * i)); x.speak(s.join(', ')); },
    sentence: `${c}칸씩 ${r}줄 = ${ans}칸`,
    sentenceSay: `${sino(c)}칸씩 ${r}줄이면 ${sino(ans)}칸!`
  };
}
