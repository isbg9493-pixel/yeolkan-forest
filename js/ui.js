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
  return `<svg class="scene" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice">
<circle cx="1010" cy="130" r="58" fill="#FFD45C"/><circle cx="1010" cy="130" r="82" fill="#FFD45C" opacity=".25"/>
<g fill="#fff" opacity=".9"><ellipse cx="220" cy="150" rx="70" ry="26"/><ellipse cx="270" cy="134" rx="44" ry="30"/><ellipse cx="640" cy="106" rx="60" ry="20"/><ellipse cx="680" cy="94" rx="36" ry="24"/></g>
<path d="M0 470 Q260 360 560 450 T1180 420 V820 H0Z" fill="#A9E0AC"/>
<path d="M0 560 Q300 480 640 560 T1180 540 V820 H0Z" fill="#8FD694"/>
<path d="M0 690 Q400 640 760 690 T1180 680 V820 H0Z" fill="#7CC783"/>
<g><rect x="118" y="400" width="14" height="70" rx="6" fill="#C99A6B"/><circle cx="125" cy="380" r="46" fill="#5FB36A"/><circle cx="104" cy="368" r="18" fill="#7CC783"/></g>
<g><rect x="1052" y="420" width="14" height="70" rx="6" fill="#C99A6B"/><circle cx="1059" cy="400" r="42" fill="#5FB36A"/><circle cx="1040" cy="388" r="16" fill="#7CC783"/></g>
<g fill="#FF7A8A"><circle cx="300" cy="640" r="7"/><circle cx="316" cy="648" r="7"/><circle cx="880" cy="720" r="7"/><circle cx="896" cy="712" r="7"/><circle cx="600" cy="760" r="7"/></g></svg>`;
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
