// 초1~중3 문제 재료: 보기 만들기(mc), 선택지, 그림(격자·분수 막대·원·좌표·저울·표)
// 그림 안 색은 SVG 예외 규칙에 따라 여기서만 쓴다.
import { shuffle, randInt } from '../ui.js';
import { sino } from './kit.js';

export { shuffle, randInt, sino };

const INK = '#4A3B32', SOFT = '#E3D5C2', BERRY = '#FF7A8A', SKY = '#4D9BE8', SUN = '#FFD45C', LEAF = '#8FD694', GRAPE = '#C9A7FF';
export const COL = { INK, SOFT, BERRY, SKY, SUN, LEAF, GRAPE };

export const pick = (a) => a[randInt(0, a.length - 1)];
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

// ---- 선택지 ----
// answer + 흔한 실수(distractors) 중에서 서로 다른 것 3개까지 골라 섞는다
export function opts(answer, distractors, fmt = (v) => String(v)) {
  const seen = new Set([String(answer)]);
  const others = [];
  shuffle(distractors).forEach((d) => { const k = String(d); if (!seen.has(k) && others.length < 3) { seen.add(k); others.push(d); } });
  const list = shuffle([answer, ...others]).map((v) => ({ v, t: fmt(v) }));
  // 하나라도 길면 모두 같은 크기로(글자 크기가 들쭉날쭉하지 않게)
  const wide = list.some(({ t }) => t.replace(/<[^>]+>/g, '').length > 3);
  return list.map(({ v, t }) => ({ v: String(v), html: `<span class="numcard${wide ? ' wide' : ''}">${t}</span>`, label: String(v) }));
}

// 숫자 선택지: 답 주변 + 흔한 실수
export function nOpts(answer, extra = [], { min = -999, max = 99999 } = {}) {
  const pool = [...extra, answer + 1, answer - 1, answer + 2, answer - 2, answer + 10, answer - 10].filter((v) => v >= min && v <= max && Number.isFinite(v));
  return opts(answer, pool);
}

// 분수 글자: '3/4' → 세로 분수
export function fracHTML(s) {
  const m = String(s).match(/^(-?)(\d+)\/(\d+)$/);
  if (!m) return String(s);
  return `${m[1] ? '−' : ''}<span class="frac"><b>${m[2]}</b><i>${m[3]}</i></span>`;
}
export const fOpts = (answer, distractors) => opts(answer, distractors, fracHTML);

// 수를 읽는 말(TTS용): 음수·소수·분수
export function readNum(v) {
  const s = String(v);
  if (/^-?\d+\/\d+$/.test(s)) { const [n, d] = s.replace('-', '').split('/'); return `${s[0] === '-' ? '마이너스 ' : ''}${d}분의 ${n}`; }
  if (s[0] === '-') return `마이너스 ${s.slice(1)}`;
  return s;
}

// ---- 문제 한 개 ----
// hint / hint3: 문장(그림 아래 쪽지로 보이고 읽어 줌). hint2Fn/hint3Fn 으로 직접 정해도 된다.
export function mc(q) {
  const note = (x, t) => {
    const v = x.root.querySelector('.q-visual');
    if (!v) return;
    v.querySelectorAll('.hint-note').forEach((n) => n.remove());
    v.insertAdjacentHTML('beforeend', `<p class="hint-note">${t}</p>`);
  };
  return {
    type: q.type, desc: q.desc, text: q.text, say: q.say || q.text.replace(/<[^>]+>/g, ''),
    answer: q.answer, visual: q.visual, options: q.options,
    hint2: q.hint2Fn || ((x) => { if (q.hintVisual) x.setVisual(q.hintVisual); note(x, q.hint); x.speak(q.hintSay || q.hint.replace(/<[^>]+>/g, '')); }),
    hint3: q.hint3Fn || ((x) => { if (q.hint3Visual) x.setVisual(q.hint3Visual); note(x, q.hint3); x.speak(q.hint3Say || q.hint3.replace(/<[^>]+>/g, '')); }),
    reveal: q.reveal,
    sentence: q.sentence, sentenceSay: q.sentenceSay || q.sentence
  };
}

// ---- 그림 ----
const svg = (w, h, inner, cls = '') => `<svg class="viz ${cls}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const T = (x, y, t, { size = 22, color = INK, anchor = 'middle', weight = '' } = {}) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="NanumSquareRound, sans-serif" font-size="${size}" fill="${color}" ${weight}>${t}</text>`;
export { T as svgText };

// 칸 격자: fillFn(x,y) → 색 또는 null
export function grid(cols, rows, { cell = 34, fillFn = () => LEAF, labels = false } = {}) {
  let s = '';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const f = fillFn(x, y);
    s += `<rect x="${x * cell + 4}" y="${y * cell + 4}" width="${cell}" height="${cell}" fill="${f || '#fff'}" stroke="${INK}" stroke-width="1.6"/>`;
  }
  if (labels) s += T(cols * cell / 2 + 4, rows * cell + 32, `${cols}칸`) + T(cols * cell + 30, rows * cell / 2 + 10, `${rows}줄`);
  return svg(cols * cell + (labels ? 70 : 8), rows * cell + (labels ? 44 : 8), s, 'grid');
}

// 분수 막대: d칸 중 n칸 칠함
export function fracBar(n, d, { w = 520, h = 64, color = BERRY, label = '' } = {}) {
  const cw = w / d;
  let s = '';
  for (let i = 0; i < d; i++) s += `<rect x="${4 + i * cw}" y="4" width="${cw}" height="${h}" fill="${i < n ? color : '#fff'}" stroke="${INK}" stroke-width="2.5"/>`;
  if (label) s += T(w / 2 + 4, h + 36, label, { size: 24 });
  return svg(w + 8, h + (label ? 46 : 8), s, 'fracbar');
}

// 원 분수: d조각 중 n조각
export function fracPie(n, d, { r = 90, color = SUN } = {}) {
  const c = r + 6;
  let s = '';
  for (let i = 0; i < d; i++) {
    const a0 = (i / d) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / d) * Math.PI * 2 - Math.PI / 2;
    const p = `M${c} ${c} L${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}Z`;
    s += `<path d="${p}" fill="${i < n ? color : '#fff'}" stroke="${INK}" stroke-width="2.5"/>`;
  }
  return svg(c * 2, c * 2, s, 'pie');
}

// 좌표 평면: xr, yr 범위, fns [{f,color,dash}], points [[x,y,label,color]], segs [[x1,y1,x2,y2,color,dash]], rects [[x,y,w,h,color]]
export function plot({ xr = [-5, 5], yr = [-5, 5], fns = [], points = [], segs = [], rects = [], polys = [], w = 460, h = 380, step = 1, labelStep = 1, ystep = step, yLabelStep = labelStep, xLabel = 'x', yLabel = 'y', noNeg = false } = {}) {
  const pad = 30;
  const X = (v) => pad + ((v - xr[0]) / (xr[1] - xr[0])) * (w - pad * 2);
  const Y = (v) => h - pad - ((v - yr[0]) / (yr[1] - yr[0])) * (h - pad * 2);
  let s = `<rect x="0" y="0" width="${w}" height="${h}" rx="18" fill="#fff"/>`;
  for (let v = Math.ceil(xr[0] / step) * step; v <= xr[1] + 1e-9; v += step) s += `<line x1="${X(v)}" y1="${Y(yr[0])}" x2="${X(v)}" y2="${Y(yr[1])}" stroke="${SOFT}" stroke-width="1.2"/>`;
  for (let v = Math.ceil(yr[0] / ystep) * ystep; v <= yr[1] + 1e-9; v += ystep) s += `<line x1="${X(xr[0])}" y1="${Y(v)}" x2="${X(xr[1])}" y2="${Y(v)}" stroke="${SOFT}" stroke-width="1.2"/>`;
  rects.forEach(([x, y, ww, hh, c]) => { s += `<rect x="${X(x)}" y="${Y(y + hh)}" width="${X(x + ww) - X(x)}" height="${Y(y) - Y(y + hh)}" fill="${c || SUN}" fill-opacity=".75" stroke="${INK}" stroke-width="1.5"/>`; });
  polys.forEach(([pts, c]) => { s += `<polygon points="${pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(' ')}" fill="${c || SUN}" fill-opacity=".6" stroke="${INK}" stroke-width="1.5"/>`; });
  const x0 = Math.min(Math.max(0, xr[0]), xr[1]), y0 = Math.min(Math.max(0, yr[0]), yr[1]);
  s += `<line x1="${X(xr[0])}" y1="${Y(y0)}" x2="${X(xr[1])}" y2="${Y(y0)}" stroke="${INK}" stroke-width="2.5"/><line x1="${X(x0)}" y1="${Y(yr[0])}" x2="${X(x0)}" y2="${Y(yr[1])}" stroke="${INK}" stroke-width="2.5"/>`;
  for (let v = Math.ceil(xr[0] / labelStep) * labelStep; v <= xr[1] + 1e-9; v += labelStep) if (v !== 0 || noNeg) s += T(X(v), Y(y0) + 22, v, { size: 16 });
  for (let v = Math.ceil(yr[0] / yLabelStep) * yLabelStep; v <= yr[1] + 1e-9; v += yLabelStep) if (v !== 0) s += T(X(x0) - 8, Y(v) + 6, v, { size: 16, anchor: 'end' });
  s += T(X(xr[1]) - 6, Y(y0) - 8, xLabel, { size: 18, anchor: 'end' }) + T(X(x0) + 10, Y(yr[1]) + 16, yLabel, { size: 18, anchor: 'start' });
  fns.forEach(({ f, color = SKY, dash = '', from = xr[0], to = xr[1] }) => {
    let d = '';
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const xv = from + ((to - from) * i) / n, yv = f(xv);
      if (yv < yr[0] - 2 || yv > yr[1] + 2) continue;
      d += `${d ? 'L' : 'M'}${X(xv).toFixed(1)} ${Y(Math.max(yr[0] - 0.5, Math.min(yr[1] + 0.5, yv))).toFixed(1)} `;
    }
    s += `<path d="${d}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
  });
  segs.forEach(([a, b, c, d, col = BERRY, dash = '']) => { s += `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" stroke="${col}" stroke-width="3.5" stroke-linecap="round" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`; });
  points.forEach(([a, b, label, col = BERRY]) => { s += `<circle cx="${X(a)}" cy="${Y(b)}" r="8" fill="${col}" stroke="${INK}" stroke-width="2.5"/>${label ? T(X(a) + 12, Y(b) - 12, label, { size: 18, anchor: 'start' }) : ''}`; });
  return svg(w, h, `<clipPath id="pc"><rect width="${w}" height="${h}" rx="18"/></clipPath><g clip-path="url(#pc)">${s}</g>`, 'plot');
}

// 꺾은선 그래프
export function lineChart(vals, labels, { yMax, unit = '', w = 520, h = 320, hl = -1 } = {}) {
  const top = yMax || Math.ceil(Math.max(...vals) / 10) * 10 + 10;
  const pad = 46, cw = (w - pad - 20) / (vals.length - 1);
  const X = (i) => pad + i * cw, Y = (v) => h - 44 - (v / top) * (h - 70);
  let s = `<rect width="${w}" height="${h}" rx="18" fill="#fff"/>`;
  for (let v = 0; v <= top; v += top / 5) s += `<line x1="${pad}" y1="${Y(v)}" x2="${w - 16}" y2="${Y(v)}" stroke="${SOFT}"/>${T(pad - 8, Y(v) + 6, Math.round(v), { size: 15, anchor: 'end' })}`;
  for (let i = 1; i < vals.length; i++) s += `<line x1="${X(i - 1)}" y1="${Y(vals[i - 1])}" x2="${X(i)}" y2="${Y(vals[i])}" stroke="${i === hl ? BERRY : SKY}" stroke-width="${i === hl ? 7 : 4}" stroke-linecap="round"/>`;
  vals.forEach((v, i) => { s += `<circle cx="${X(i)}" cy="${Y(v)}" r="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${T(X(i), h - 18, labels[i], { size: 16 })}`; });
  if (unit) s += T(pad - 4, 20, unit, { size: 15, anchor: 'start' });
  return svg(w, h, s, 'chart');
}

// 저울: 왼쪽·오른쪽에 글자(식)
export function balance(left, right, { tilt = 0 } = {}) {
  const a = tilt * 6;
  return svg(520, 230, `<g transform="rotate(${a} 260 70)"><line x1="70" y1="70" x2="450" y2="70" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
  <line x1="110" y1="70" x2="110" y2="110" stroke="${INK}" stroke-width="3"/><line x1="410" y1="70" x2="410" y2="110" stroke="${INK}" stroke-width="3"/>
  <rect x="30" y="110" width="160" height="62" rx="16" fill="${LEAF}" stroke="${INK}" stroke-width="3"/>${T(110, 152, left, { size: 30 })}
  <rect x="330" y="110" width="160" height="62" rx="16" fill="${SUN}" stroke="${INK}" stroke-width="3"/>${T(410, 152, right, { size: 30 })}</g>
  <path d="M260 70 L230 215 H290 Z" fill="#C99A6B" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`, 'balance');
}

// 표: rows = [[머리, ...], [..]]
export function table(rows, { hl = null } = {}) {
  return `<table class="qtable">${rows.map((r, i) => `<tr>${r.map((c, j) => `<${j === 0 ? 'th' : 'td'} class="${hl && hl[0] === i && hl[1] === j ? 'hl' : ''}">${c}</${j === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table>`;
}

// 원을 k조각으로 잘라 위아래 번갈아 늘어놓기 → 직사각형에 가까워진다
export function circleCut(k, { r = 70 } = {}) {
  const pie = [];
  for (let i = 0; i < k; i++) {
    const a0 = (i / k) * Math.PI * 2, a1 = ((i + 1) / k) * Math.PI * 2;
    pie.push(`<path d="M${r + 6} ${r + 6} L${r + 6 + r * Math.cos(a0)} ${r + 6 + r * Math.sin(a0)} A${r} ${r} 0 0 1 ${r + 6 + r * Math.cos(a1)} ${r + 6 + r * Math.sin(a1)}Z" fill="${i % 2 ? SUN : BERRY}" stroke="${INK}" stroke-width="1.5"/>`);
  }
  const arc = (Math.PI * r) / (k / 2); // 조각 밑변 길이
  const half = Math.sin(Math.PI / k) * r;
  let band = '';
  const ox = 2 * r + 40, oy = 20;
  for (let i = 0; i < k; i++) {
    const up = i % 2 === 0;
    const cx = ox + (i / 2) * arc + half;
    const tip = up ? oy : oy + r;
    const b = up ? oy + r : oy;
    band += `<path d="M${cx} ${tip} L${cx - half} ${b} L${cx + half} ${b}Z" fill="${up ? BERRY : SUN}" stroke="${INK}" stroke-width="1.5"/>`;
  }
  const bw = ox + (k / 2) * arc + 2 * half + 10;
  return svg(Math.max(bw, 2 * r + 40 + Math.PI * r + 40), 2 * r + 30, pie.join('') + `<g>${band}</g>`, 'circlecut');
}

// 직각삼각형 a(밑), b(높이), c(빗변)과 글자
export function rightTri(a, b, { la = a, lb = b, lc = '?', unit = 30 } = {}) {
  const W = a * unit, H = b * unit, ox = 40, oy = 20;
  return svg(W + 120, H + 70, `<polygon points="${ox},${oy + H} ${ox + W},${oy + H} ${ox},${oy}" fill="${LEAF}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
  <rect x="${ox}" y="${oy + H - 18}" width="18" height="18" fill="none" stroke="${INK}" stroke-width="2"/>
  ${T(ox + W / 2, oy + H + 34, la, { size: 26 })}${T(ox - 12, oy + H / 2 + 8, lb, { size: 26, anchor: 'end' })}${T(ox + W / 2 + 26, oy + H / 2 - 6, lc, { size: 28, color: '#d4536a' })}`, 'tri');
}

// 각도: deg 만큼 벌어진 두 선
export function angleSVG(deg, { label = '?' } = {}) {
  const r = 150, cx = 40, cy = 190, a = (deg * Math.PI) / 180;
  const ax = cx + r * Math.cos(-a), ay = cy + r * Math.sin(-a);
  const ar = 46, px = cx + ar * Math.cos(-a), py = cy + ar * Math.sin(-a);
  return svg(260, 220, `<line x1="${cx}" y1="${cy}" x2="${cx + r + 40}" y2="${cy}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <line x1="${cx}" y1="${cy}" x2="${ax}" y2="${ay}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <path d="M${cx + ar} ${cy} A${ar} ${ar} 0 ${deg > 180 ? 1 : 0} 0 ${px} ${py}" fill="none" stroke="#d4536a" stroke-width="4"/>
  ${T(cx + 70, cy - 22, label, { size: 26, color: '#d4536a', anchor: 'start' })}`, 'angle');
}

// 삼각형 안 각 두 개를 보여 주고 나머지 하나 묻기
export function triAngles(A, B) {
  return svg(420, 260, `<polygon points="40,220 380,220 150,30" fill="${GRAPE}" fill-opacity=".55" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  ${T(84, 206, `${A}°`, { size: 26 })}${T(336, 206, `${B}°`, { size: 26 })}${T(152, 84, '?', { size: 32, color: '#d4536a' })}`, 'triang');
}

// 평행사변형/삼각형/직사각형 (밑변·높이 표시)
export function shape2(kind, base, height, { unit = 26 } = {}) {
  const W = base * unit, H = height * unit, ox = 30, oy = 16, sk = kind === 'para' ? 3 * unit : 0;
  let poly;
  if (kind === 'rect') poly = `${ox},${oy} ${ox + W},${oy} ${ox + W},${oy + H} ${ox},${oy + H}`;
  else if (kind === 'para') poly = `${ox + sk},${oy} ${ox + sk + W},${oy} ${ox + W},${oy + H} ${ox},${oy + H}`;
  else poly = `${ox + W * 0.35},${oy} ${ox + W},${oy + H} ${ox},${oy + H}`;
  const hx = kind === 'tri' ? ox + W * 0.35 : ox + sk;
  return svg(W + sk + 90, H + 66, `<polygon points="${poly}" fill="${SUN}" fill-opacity=".7" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
  ${kind !== 'rect' ? `<line x1="${hx}" y1="${oy}" x2="${hx}" y2="${oy + H}" stroke="#d4536a" stroke-width="3" stroke-dasharray="7 6"/>` : ''}
  ${T(ox + W / 2, oy + H + 36, `${base}`, { size: 26 })}${T((kind === 'rect' ? ox + W : hx) + 14, oy + H / 2 + 8, `${height}`, { size: 26, color: '#d4536a', anchor: 'start' })}`, 'shape2');
}

// 공 주머니(확률): 색 → 개수
export function bag(counts) {
  const cols = { 빨강: BERRY, 파랑: SKY, 노랑: SUN, 초록: LEAF };
  let balls = [];
  Object.entries(counts).forEach(([k, n]) => { for (let i = 0; i < n; i++) balls.push(cols[k]); });
  balls = shuffle(balls);
  let s = `<path d="M40 70 Q30 230 170 236 Q310 230 300 70 Z" fill="#E8C9A4" stroke="${INK}" stroke-width="4"/><path d="M60 70 Q170 40 280 70" fill="none" stroke="${INK}" stroke-width="4"/>`;
  balls.forEach((c, i) => { const col = i % 5, row = Math.floor(i / 5); s += `<circle cx="${86 + col * 42}" cy="${110 + row * 40}" r="17" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`; });
  return svg(340, 250, s, 'bag');
}

// 큰 정사각형(넓이) 한 변 ?: 제곱근
export function squareArea(area, { side = '?' } = {}) {
  return svg(260, 240, `<rect x="30" y="20" width="180" height="180" fill="${LEAF}" stroke="${INK}" stroke-width="4" rx="4"/>${T(120, 122, `넓이 ${area}`, { size: 30 })}${T(120, 232, side, { size: 28, color: '#d4536a' })}`, 'sq');
}
