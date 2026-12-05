// 여러 화면이 같이 쓰는 작은 조각들 (아이콘, 상단바, 배경, 토스트)
import { berry, store } from './store.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function $(root, sel) { return root.querySelector(sel); }
export function $$(root, sel) { return Array.from(root.querySelectorAll(sel)); }

export const icon = {
  home: '<svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#4A3B32" stroke-width="2.6" stroke-linejoin="round"><path d="M4 14L15 5l11 9v12H4z"/><path d="M12 26v-7h6v7"/></svg>',
  star: (s = 30, fill = '#FFD45C') => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 30 30"><path d="M15 3l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L15 21.6 7.8 25.4l1.4-8.1-5.9-5.7 8.1-1.2z" fill="${fill}" stroke="#4A3B32" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  berry: (s = 30) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 30 30"><path d="M15 6 q2-4 6-3" stroke="#5FB36A" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="15" cy="18" r="10" fill="#FF7A8A" stroke="#4A3B32" stroke-width="1.6"/><circle cx="11" cy="15" r="2.5" fill="#fff" opacity=".8"/></svg>`,
  berryEmpty: (s = 30) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 30 30"><circle cx="15" cy="18" r="10" fill="none" stroke="#C99A6B" stroke-width="1.8" stroke-dasharray="4 3"/></svg>`,
  speaker: '<svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#4A3B32" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12v6h5l6 5V7l-6 5z" fill="#FFD45C"/><path d="M20 11q3 4 0 8M23 8q6 7 0 14"/></svg>',
  bulb: '<svg aria-hidden="true" width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="13" r="9" fill="#FFD45C" stroke="#4A3B32" stroke-width="2.2"/><path d="M11 25h8" stroke="#4A3B32" stroke-width="2.4" stroke-linecap="round"/></svg>',
  key: '<svg aria-hidden="true" width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#4A3B32" stroke-width="2.4" stroke-linecap="round"><circle cx="9" cy="14" r="5"/><path d="M14 14h11M21 14v4M25 14v3"/></svg>',
  egg: (s = 70, fill = '#FF9EAD') => `<svg aria-hidden="true" width="${s}" height="${Math.round(s * 8 / 7)}" viewBox="0 0 70 80"><path d="M35 6c17 0 28 26 28 44 0 15-12 24-28 24S7 65 7 50C7 32 18 6 35 6z" fill="${fill}" stroke="#4A3B32" stroke-width="3"/><ellipse cx="24" cy="30" rx="5" ry="9" fill="#fff" opacity=".7"/></svg>`,
  eggGhost: (s = 70) => `<svg aria-hidden="true" width="${s}" height="${Math.round(s * 8 / 7)}" viewBox="0 0 70 80"><path d="M35 6c17 0 28 26 28 44 0 15-12 24-28 24S7 65 7 50C7 32 18 6 35 6z" fill="none" stroke="#C99A6B" stroke-width="3" stroke-dasharray="7 6"/></svg>`
};

export function homeButton() {
  return `<button class="iconbtn" data-go="village" aria-label="마을로">${icon.home}</button>`;
}

export function walletPill() {
  return `<span class="pill" aria-label="열매 ${berry()}개">${icon.berry()}<span data-berry>${berry()}</span></span>`;
}

export function starTotal() {
  let n = 0;
  for (const u of Object.values(store.state.progress || {})) for (const s of Object.values(u || {})) n += s.stars || 0;
  return n;
}

export function hillsSVG(kind = 'village') {
  if (kind === 'sky') {
    return `<svg class="scene" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice">
<path d="M0 660 Q300 610 620 660 T1180 650 V820 H0Z" fill="#A9E0AC"/>
<path d="M0 740 Q420 700 820 740 T1180 730 V820 H0Z" fill="#8FD694"/>
<g fill="#fff" opacity=".85"><ellipse cx="160" cy="150" rx="56" ry="20"/><ellipse cx="1010" cy="190" rx="64" ry="22"/></g></svg>`;
  }
  const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><path d="M0 0v18" stroke="#5FB36A" stroke-width="3"/><g fill="${c}"><circle cx="0" cy="-6" r="5"/><circle cx="6" cy="0" r="5"/><circle cx="0" cy="6" r="5"/><circle cx="-6" cy="0" r="5"/></g><circle r="3.5" fill="#FFD45C"/></g>`;
  const tuft = (x, y) => `<path d="M${x} ${y}q4-14 6 0q3-12 6 0q4-10 6 0" fill="none" stroke="#5FB36A" stroke-width="3" stroke-linecap="round"/>`;
  const house = (x, y, roof, wall) => `<g transform="translate(${x} ${y})"><rect x="0" y="22" width="60" height="44" rx="6" fill="${wall}" stroke="#4A3B32" stroke-width="3"/><path d="M-8 26L30 -4L68 26z" fill="${roof}" stroke="#4A3B32" stroke-width="3" stroke-linejoin="round"/><rect x="22" y="40" width="16" height="26" rx="4" fill="#C99A6B" stroke="#4A3B32" stroke-width="2.5"/><circle cx="12" cy="38" r="6" fill="#BDE4FF" stroke="#4A3B32" stroke-width="2.5"/></g>`;
  return `<svg class="scene" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice">
<defs><radialGradient id="sunG"><stop offset="0" stop-color="#FFF3B0"/><stop offset=".6" stop-color="#FFD45C"/><stop offset="1" stop-color="#FFD45C" stop-opacity="0"/></radialGradient>
<linearGradient id="hill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BDEBC0"/><stop offset="1" stop-color="#A9E0AC"/></linearGradient>
<linearGradient id="hill2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FDDA4"/><stop offset="1" stop-color="#8FD694"/></linearGradient></defs>
<circle class="sun" cx="1010" cy="130" r="110" fill="url(#sunG)"/><circle cx="1010" cy="130" r="54" fill="#FFD45C"/>
<g class="drift" fill="#fff" opacity=".92"><ellipse cx="220" cy="150" rx="70" ry="26"/><ellipse cx="270" cy="134" rx="44" ry="30"/></g>
<g class="drift slow" fill="#fff" opacity=".85"><ellipse cx="640" cy="106" rx="60" ry="20"/><ellipse cx="680" cy="94" rx="36" ry="24"/></g>
<path d="M0 470 Q260 360 560 450 T1180 420 V820 H0Z" fill="url(#hill1)"/>
${house(300, 372, '#FF7A8A', '#FFF8EC')}${house(820, 356, '#4D9BE8', '#FFF8EC')}
<path d="M0 560 Q300 480 640 560 T1180 540 V820 H0Z" fill="url(#hill2)"/>
<path d="M0 690 Q400 640 760 690 T1180 680 V820 H0Z" fill="#7CC783"/>
<g><rect x="118" y="400" width="14" height="70" rx="6" fill="#C99A6B"/><circle cx="125" cy="380" r="46" fill="#5FB36A"/><circle cx="104" cy="366" r="18" fill="#7CC783"/><circle cx="140" cy="392" r="6" fill="#FF7A8A"/><circle cx="110" cy="396" r="6" fill="#FF7A8A"/></g>
<g><rect x="1052" y="420" width="14" height="70" rx="6" fill="#C99A6B"/><circle cx="1059" cy="400" r="42" fill="#5FB36A"/><circle cx="1040" cy="386" r="16" fill="#7CC783"/></g>
${flower(220, 610, '#FF9EAD')}${flower(250, 624, '#FFFFFF')}${flower(930, 600, '#C9A7FF')}${flower(960, 616, '#FF9EAD')}${flower(560, 720, '#9CCBFF')}
${tuft(120, 640)}${tuft(420, 590)}${tuft(700, 610)}${tuft(1040, 650)}${tuft(330, 730)}${tuft(860, 740)}
</svg>`;
}

// data-go="화면" 버튼을 한 번에 연결
export function wireGo(root, go) {
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-go]');
    if (b && root.contains(b)) go(b.dataset.go);
  });
}

let toastTimer = null;
export function toast(text, ms = 1800) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const t = el(`<div class="toast" role="status">${esc(text)}</div>`);
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), ms);
}

export function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function randInt(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }

let dataCache = {};
export async function loadJSON(path) {
  if (!dataCache[path]) dataCache[path] = fetch(path).then((r) => { if (!r.ok) throw new Error(path); return r.json(); });
  return dataCache[path];
}
