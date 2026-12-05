// 초2: 곱셈은 직사각형(넓이 노선) · 규칙 따라 늘어나요(변화 노선, 나중에 일차함수)
import { mc, nOpts, opts, randInt, sino, grid, table, COL, svgText } from './kit2.js';

function stairs(counts, { q = -1 } = {}) {
  const c = 22, gap = 26;
  let x = 10, s = '';
  const H = Math.max(...counts) * c + 50;
  counts.forEach((n, i) => {
    for (let k = 0; k < n; k++) s += `<rect x="${x}" y="${H - 40 - (k + 1) * c}" width="${c}" height="${c}" fill="${i === q ? '#fff' : COL.SUN}" stroke="${COL.INK}" stroke-width="1.5" ${i === q ? 'stroke-dasharray="4 3"' : ''}/>`;
    s += svgText(x + c / 2, H - 14, i === q ? '?' : `${i + 1}째`, { size: 16 });
    x += c + gap;
  });
  return `<svg class="viz stairs" viewBox="0 0 ${x} ${H}" width="${x}" height="${H}" aria-hidden="true">${s}</svg>`;
}

export function gen(type) {
  if (type === 'arrayMul') {
    const r = randInt(2, 6), c = randInt(3, 9), n = r * c;
    return mc({
      type, desc: `arrayMul:${r}x${c}`, answer: n,
      text: `<span class="em">${c}칸씩 ${r}줄</span>. 모두 몇 칸?`,
      say: `${c}칸씩 ${r}줄이야. 모두 몇 칸일까?`,
      visual: grid(c, r, { labels: true }),
      options: nOpts(n, [r + c, n + c, n - r, (r + 1) * c], { min: 1, max: 99 }),
      hint: `한 줄에 ${c}칸. ${c}씩 뛰어 세 봐.`,
      hint3: Array.from({ length: r }, (_, i) => (i + 1) * c).join(', '),
      hint3Say: `${Array.from({ length: r }, (_, i) => (i + 1) * c).join(', ')}`,
      sentence: `${c} × ${r} = ${n}. 곱셈은 직사각형의 넓이!`,
      sentenceSay: `${c} 곱하기 ${r}는 ${n}. 곱셈은 직사각형의 넓이야!`
    });
  }

  if (type === 'areaGrow') {
    const r = randInt(2, 5), c = randInt(3, 8);
    return mc({
      type, desc: `areaGrow:${r}x${c}+1row`, answer: c,
      text: `<span class="em">${c} × ${r}</span> 직사각형에 한 줄을 더 붙였어. 몇 칸 늘었을까?`,
      say: `${c} 곱하기 ${r} 직사각형에 한 줄을 더 붙였어. 몇 칸이 늘었을까?`,
      visual: grid(c, r + 1, { fillFn: (x, y) => (y === r ? COL.BERRY : COL.LEAF), labels: true }),
      options: nOpts(c, [r, c * (r + 1), r + 1], { min: 1, max: 60 }),
      hint: '분홍 줄만 세면 돼.',
      hint3: `한 줄은 ${c}칸이야. ${c} × ${r + 1}은 ${c} × ${r}보다 ${c}만큼 커.`,
      sentence: `${c} × ${r + 1} = ${c} × ${r} + ${c}`,
      sentenceSay: `한 줄 늘면 ${c}칸 늘어. ${c} 곱하기 ${r + 1}은 ${c} 곱하기 ${r} 더하기 ${c}!`
    });
  }

  if (type === 'commute') {
    const r = randInt(2, 5), c = randInt(r + 1, 9);
    return mc({
      type, desc: `commute:${c}x${r}`, answer: `${r}×${c}`,
      text: `<span class="em">${c} × ${r}</span>를 돌려 놓으면 어떤 곱셈과 같을까?`,
      say: `${c} 곱하기 ${r} 직사각형을 옆으로 돌리면 어떤 곱셈이 될까?`,
      visual: `<div class="row center">${grid(c, r, { cell: 26 })}<span class="arrow-r">↻</span>${grid(r, c, { cell: 26, fillFn: () => COL.SKY })}</div>`,
      options: opts(`${r}×${c}`, [`${r}+${c}`, `${c}×${r + 1}`, `${r}×${c - 1}`]),
      hint: '돌려도 칸 수는 그대로야.',
      hint3: `가로 ${c}칸, 세로 ${r}줄을 돌리면 가로 ${r}칸, 세로 ${c}줄.`,
      sentence: `${c} × ${r} = ${r} × ${c} = ${c * r}`,
      sentenceSay: `${c} 곱하기 ${r}와 ${r} 곱하기 ${c}는 같아. 돌려도 넓이는 그대로!`
    });
  }

  const a = randInt(1, 5), d = randInt(2, 5);
  const seq = [0, 1, 2, 3].map((i) => a + d * i);

  if (type === 'nextInPattern') {
    const ans = a + d * 4;
    return mc({
      type, desc: `nextInPattern:${a}+${d}n`, answer: ans,
      text: `<span class="em">${seq.join(', ')}, □</span>. 다음 수는?`,
      say: `${seq.join(', ')}, 다음 수는 무엇일까?`,
      visual: stairs([...seq, ans], { q: 4 }),
      options: nOpts(ans, [ans + d, seq[3] + 1, ans - 1]),
      hint: '옆 칸과 몇 개씩 차이 나는지 봐.',
      hint3: `계속 ${d}씩 늘어. ${seq[3]} + ${d}는?`,
      sentence: `${d}씩 커져요: ${seq[3]} + ${d} = ${ans}`,
      sentenceSay: `${d}씩 똑같이 커져. ${seq[3]} 더하기 ${d}는 ${ans}!`
    });
  }

  if (type === 'growBy') {
    return mc({
      type, desc: `growBy:${a}+${d}n`, answer: d,
      text: '한 계단 갈 때마다 몇 개씩 늘어날까?',
      visual: stairs(seq),
      options: nOpts(d, [a, d + 1, seq[1]], { min: 1, max: 20 }),
      hint: '1째와 2째를 비교해 봐.',
      hint3: `${seq[1]} − ${seq[0]} = ${d}, ${seq[2]} − ${seq[1]} = ${d}`,
      sentence: `늘어나는 양은 늘 ${d}. 똑같이 변해요!`,
      sentenceSay: `한 계단마다 ${d}개씩, 늘 똑같이 변해!`
    });
  }

  // nthTerm: 10째에는?
  const n = 10, ans = a + d * (n - 1);
  return mc({
    type: 'nthTerm', desc: `nthTerm:${a}+${d}n@10`, answer: ans,
    text: `1째 ${seq[0]}, 2째 ${seq[1]}, 3째 ${seq[2]}… <span class="em">10째</span>는?`,
    say: `1째는 ${seq[0]}, 2째는 ${seq[1]}, 3째는 ${seq[2]}. 10째는 몇 개일까?`,
    visual: table([['째', 1, 2, 3, 4, '…', 10], ['개수', ...seq, '…', '?']]),
    options: nOpts(ans, [a + d * n, d * n, ans + 1, seq[3] + d]),
    hint: `1째에서 10째까지는 ${d}씩 9번 늘어.`,
    hint3: `${a} + ${d} × 9 = ?`,
    sentence: `${a} + ${d} × 9 = ${ans}`,
    sentenceSay: `${a}에 ${d}씩 아홉 번 더하면 ${ans}! 규칙을 알면 멀리 있는 것도 알 수 있어.`
  });
}
