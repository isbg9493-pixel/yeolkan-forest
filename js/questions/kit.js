// 문제 그림 재료: 알 줄, 열 상자, 수직선, 열매 격자, 칸 모양, 선택지 그림
import { icon, shuffle, randInt } from '../ui.js';
import { tenFrameHTML } from '../parts/tenframe.js';

export { shuffle, randInt };

export const W = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];
// 수 읽기(한자어): 13 → 십삼
const SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
export function sino(n) {
  if (n < 10) return SINO[n];
  const t = Math.floor(n / 10), o = n % 10;
  return `${t === 1 ? '' : SINO[t]}십${o ? SINO[o] : ''}`;
}

// 받침 있으면 '이랑', 없으면 '랑' (숫자 읽기 기준)
export function rang(n) {
  const last = sino(n).slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  return code >= 0 && code % 28 ? '이랑' : '랑';
}

export function eggs(n, { color = '#FF9EAD', size = 40, faded = 0, cls = '' } = {}) {
  let h = '';
  for (let i = 0; i < n; i++) {
    const f = i >= n - faded;
    h += `<span class="egg-i${f ? ' faded' : ''}" data-i="${i}">${icon.egg(size, color)}</span>`;
  }
  return `<div class="egg-row ${cls}">${h}</div>`;
}

export function cartons(k) {
  let h = '';
  for (let i = 0; i < k; i++) h += `<div class="carton" data-c="${i}">${tenFrameHTML({ filled: 10, mini: true })}</div>`;
  return h;
}

export function bundleHTML(n, { cls = '' } = {}) {
  const t = Math.floor(n / 10), o = n % 10;
  return `<div class="bundle ${cls}"><div class="cartons">${cartons(t)}</div>${o ? eggs(o, { size: 34 }) : ''}</div>`;
}

// 수직선: from~to, token 위치, hops 화살표, marks 강조
export function numberLine({ from = 0, to = 20, token = null, hops = [], marks = [], hidden = [] }) {
  const Wd = 1000, H = 170, pad = 40;
  const x = (v) => pad + ((v - from) / (to - from)) * (Wd - pad * 2);
  let s = `<svg class="numline" viewBox="0 0 ${Wd} ${H}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">`;
  s += `<line x1="${pad - 10}" y1="110" x2="${Wd - pad + 10}" y2="110" stroke="#4A3B32" stroke-width="4" stroke-linecap="round"/>`;
  for (let v = from; v <= to; v++) {
    const big = v % 5 === 0;
    s += `<line x1="${x(v)}" y1="${big ? 96 : 102}" x2="${x(v)}" y2="${big ? 124 : 118}" stroke="#4A3B32" stroke-width="${big ? 3.5 : 2.5}"/>`;
    const hl = marks.includes(v);
    if (!hidden.includes(v)) s += `<text x="${x(v)}" y="152" text-anchor="middle" font-family="NanumSquareRound, sans-serif" font-size="${hl ? 30 : 22}" fill="${hl ? '#e0566c' : '#4A3B32'}">${v}</text>`;
  }
  hops.forEach(([a, b], i) => {
    const xa = x(a), xb = x(b), mid = (xa + xb) / 2;
    s += `<path class="hop" style="animation-delay:${i * 0.18}s" d="M${xa} 104 Q${mid} ${50} ${xb} 104" fill="none" stroke="#4D9BE8" stroke-width="4" stroke-linecap="round"/>`;
  });
  marks.forEach((v) => { s += `<circle cx="${x(v)}" cy="110" r="9" fill="#FF7A8A" stroke="#4A3B32" stroke-width="2.5"/>`; });
  if (token !== null) s += `<g transform="translate(${x(token) - 22} 44)"><path d="M22 6c10 0 18 12 18 24 0 10-8 18-18 18S4 40 4 30C4 18 12 6 22 6z" fill="#8FD694" stroke="#4A3B32" stroke-width="3"/><circle cx="16" cy="28" r="3" fill="#4A3B32"/><circle cx="28" cy="28" r="3" fill="#4A3B32"/></g>`;
  return s + '</svg>';
}

// r줄 × c개 열매
export function berryGrid(r, c, { size = 46 } = {}) {
  let h = '';
  for (let i = 0; i < r; i++) {
    h += `<div class="bg-row" data-r="${i}">`;
    for (let j = 0; j < c; j++) h += icon.berry(size);
    h += '</div>';
  }
  return `<div class="berry-grid">${h}</div>`;
}

// 칸 모양: cells = [[x,y],...] 를 w×h 격자에
export function shapeHTML(cells, { w = 5, h = 4, color = '#C9A7FF', cell = 40 } = {}) {
  const set = new Set(cells.map(([a, b]) => `${a},${b}`));
  let s = `<svg class="shape" viewBox="0 0 ${w * cell + 8} ${h * cell + 8}" width="${w * cell + 8}" height="${h * cell + 8}" aria-hidden="true"><g transform="translate(4 4)">`;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const on = set.has(`${x},${y}`);
    s += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${on ? color : 'none'}" stroke="${on ? '#4A3B32' : '#E3D5C2'}" stroke-width="${on ? 2.5 : 1.2}" rx="${on ? 4 : 0}"/>`;
  }
  return s + '</g></svg>';
}

// 연결된 모양 n칸 무작위
export function randomShape(n, w = 5, h = 4) {
  const cells = [[randInt(1, w - 2), randInt(1, h - 2)]];
  const has = (x, y) => cells.some(([a, b]) => a === x && b === y);
  let guard = 0;
  while (cells.length < n && guard++ < 500) {
    const [bx, by] = cells[randInt(0, cells.length - 1)];
    const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][randInt(0, 3)];
    const nx = bx + dx, ny = by + dy;
    if (nx >= 0 && ny >= 0 && nx < w && ny < h && !has(nx, ny)) cells.push([nx, ny]);
  }
  return cells;
}

export function numOpts(answer, spread = [1, 2], { min = 0, max = 99 } = {}) {
  const pool = [];
  spread.forEach((d) => { pool.push(answer + d, answer - d); });
  const others = shuffle(pool.filter((v) => v >= min && v <= max && v !== answer));
  const picked = [...new Set(others)].slice(0, 2);
  return shuffle([answer, ...picked]).map((v) => ({ v, html: `<span class="numcard">${v}</span>`, label: String(v) }));
}

export function sideOpts(withSame = true) {
  const o = [
    { v: 'L', html: '<span class="side-opt">왼쪽</span>', label: '왼쪽' },
    { v: 'R', html: '<span class="side-opt">오른쪽</span>', label: '오른쪽' }
  ];
  if (withSame) o.push({ v: 'S', html: '<span class="side-opt">똑같아</span>', label: '똑같아' });
  return o;
}

export function pairBox(left, right) {
  return `<div class="two-box"><div class="side-box" data-side="L">${left}<b>왼쪽</b></div><div class="side-box" data-side="R">${right}<b>오른쪽</b></div></div>`;
}

export function frame(filled, extra = 0) { return tenFrameHTML({ filled, extra }); }
export function miniFrame(filled) { return tenFrameHTML({ filled, mini: true }); }
