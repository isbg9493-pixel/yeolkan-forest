// 수 친구 그리기. 머리 위 잎 개수 = 자기 수. 합이 10인 짝꿍은 같은 색 계열.
// id 규칙: n{수}{변형} (예: n3a 기본, n3b 반짝, n3c 눈꽃) / 합체 친구: c1~c5
const PAIR_COLORS = [
  { body: '#FFB3C1', leaf: '#FF7A8A', light: '#FFD9DE' }, // 1·9
  { body: '#FFE08A', leaf: '#F2B705', light: '#FFF1C4' }, // 2·8
  { body: '#8FD694', leaf: '#5FB36A', light: '#D6F0B4' }, // 3·7
  { body: '#9CCBFF', leaf: '#4D9BE8', light: '#D6EBFF' }, // 4·6
  { body: '#C9A7FF', leaf: '#9B6BE8', light: '#E9DDFF' }  // 5·5
];

export function pairIndex(n) {
  n = Number(n);
  if (n === 5) return 4;
  return n < 5 ? n - 1 : 9 - n;
}

export function parseId(id) {
  if (!id) return null;
  if (id[0] === 'c') return { combo: true, idx: Number(id.slice(1)) - 1 };
  return { num: Number(id[1]), variant: id[2] || 'a' };
}

export function friendName(id, data) {
  const p = parseId(id);
  if (!p) return '';
  if (p.combo) return data.combos[p.idx]?.name || '합체 친구';
  const base = data.names[String(p.num)] || `${p.num}번 친구`;
  const v = data.variants.find((x) => x.id === p.variant);
  return v && v.label ? `${v.label} ${base}` : base;
}

function leaves(n, color, stroke) {
  // 머리 위 둥근 호를 따라 잎 n장
  const out = [];
  const cx = 95, cy = 64, r = 36 + n * 2;
  const span = n === 1 ? 0 : Math.min(170, 40 + n * 15);
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? -90 : -90 - span / 2 + (span * i) / (n - 1);
    const rad = (a * Math.PI) / 180;
    const x = cx + Math.cos(rad) * r;
    const y = cy + Math.sin(rad) * r;
    out.push(`<line x1="95" y1="62" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${stroke}" stroke-width="2.5"/>`);
    out.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="12" ry="7.5" transform="rotate(${(a + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${color}" stroke="${stroke}" stroke-width="2.4"/>`);
  }
  return out.join('');
}

let gid = 0;
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + (amt > 0 ? (255 - v) * amt : v * amt))));
  const r = c(n >> 16), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// live: 눈 깜빡임·잎 흔들림·숨쉬기 애니메이션 / mood: happy | sleep
export function friendSVG(id, { size = 160, label = '', mood = 'happy', ghost = false, live = false } = {}) {
  const p = parseId(id);
  if (!p) return '';
  const ink = '#4A3B32';
  const g = `f${++gid}`;
  const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  const cls = `friend${live ? ' live' : ''}`;
  if (ghost) {
    return `<svg class="${cls}" ${aria} width="${size}" height="${size}" viewBox="0 0 190 190"><path d="M95 60c42 0 64 30 64 62 0 34-26 52-64 52s-64-18-64-52c0-32 22-62 64-62z" fill="#EFE6DA" stroke="#C9B9A6" stroke-width="3" stroke-dasharray="8 7"/><text x="95" y="134" text-anchor="middle" font-family="NanumSquareRound, sans-serif" font-size="46" fill="#B8A898">?</text></svg>`;
  }
  const defs = (base) => `<defs>
<radialGradient id="${g}b" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${shade(base, 0.55)}"/><stop offset=".55" stop-color="${base}"/><stop offset="1" stop-color="${shade(base, -0.18)}"/></radialGradient>
<radialGradient id="${g}s" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${ink}" stop-opacity=".28"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient>
</defs>`;
  const eyes = mood === 'sleep'
    ? `<path d="M68 118q8 6 16 0M106 118q8 6 16 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<g class="eyes"><ellipse cx="76" cy="118" rx="8.5" ry="9.5" fill="${ink}"/><ellipse cx="114" cy="118" rx="8.5" ry="9.5" fill="${ink}"/><circle cx="79.5" cy="114" r="3.2" fill="#fff"/><circle cx="117.5" cy="114" r="3.2" fill="#fff"/><circle cx="73.5" cy="122" r="1.6" fill="#fff" opacity=".8"/><circle cx="111.5" cy="122" r="1.6" fill="#fff" opacity=".8"/></g>`;
  const mouth = mood === 'sleep'
    ? `<ellipse cx="95" cy="140" rx="5" ry="4" fill="${ink}"/>`
    : `<path d="M85 135q10 11 20 0" stroke="${ink}" stroke-width="3.2" fill="#FF9EAD" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cheeks = `<ellipse cx="62" cy="136" rx="10" ry="6.5" fill="#FF7A8A" opacity=".45"/><ellipse cx="128" cy="136" rx="10" ry="6.5" fill="#FF7A8A" opacity=".45"/>`;

  if (p.combo) {
    const c = PAIR_COLORS[p.idx] || PAIR_COLORS[0];
    return `<svg class="${cls}" ${aria} width="${size}" height="${size}" viewBox="0 0 190 190">${defs(c.body)}
<ellipse cx="95" cy="180" rx="66" ry="9" fill="url(#${g}s)"/>
<g class="body">
<path d="M60 44l14 14 21-26 21 26 14-14-6 30H66z" fill="#FFD45C" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
<circle cx="95" cy="36" r="5" fill="#FF7A8A" stroke="${ink}" stroke-width="2"/>
<path d="M95 62c46 0 70 32 70 64 0 36-28 54-70 54s-70-18-70-54c0-32 24-64 70-64z" fill="url(#${g}b)" stroke="${ink}" stroke-width="3.5"/>
<path d="M55 98c8-16 22-26 38-28" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".75"/>
${eyes}${cheeks}${mouth}
<text x="95" y="171" text-anchor="middle" font-family="NanumSquareRound, sans-serif" font-size="20" fill="${ink}">10</text></g></svg>`;
  }

  const c = PAIR_COLORS[pairIndex(p.num)];
  const body = p.variant === 'b' ? c.light : c.body;
  const sparkles = p.variant === 'b'
    ? `<g class="twinkle" fill="#FFD45C" stroke="${ink}" stroke-width="1.5"><path d="M24 70l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><path d="M164 96l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/><path d="M150 40l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></g>`
    : '';
  const scarf = p.variant === 'c'
    ? `<path d="M44 150q51 22 102 0l-4 14q-47 18-94 0z" fill="#E8453C" stroke="${ink}" stroke-width="2.5"/><path d="M50 156q45 16 90 0" stroke="#fff" stroke-width="3" stroke-dasharray="6 6" fill="none" opacity=".8"/><path d="M120 158l8 26-14-2z" fill="#E8453C" stroke="${ink}" stroke-width="2.5"/><g fill="#fff"><circle cx="40" cy="44" r="3"/><circle cx="160" cy="60" r="4"/><circle cx="26" cy="110" r="3"/></g>`
    : '';
  return `<svg class="${cls}" ${aria} width="${size}" height="${size}" viewBox="0 0 190 190">${defs(body)}
<ellipse cx="95" cy="180" rx="60" ry="8.5" fill="url(#${g}s)"/>
${sparkles}
<g class="body">
<g class="leaves">${leaves(p.num, c.leaf, ink)}</g>
<path d="M95 60c42 0 64 30 64 62 0 34-26 52-64 52s-64-18-64-52c0-32 22-62 64-62z" fill="url(#${g}b)" stroke="${ink}" stroke-width="3"/>
<path d="M150 128c-4 22-24 38-55 38" stroke="${shade(body, -0.25)}" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35"/>
<path d="M58 96c6-14 18-22 30-24" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/>
<circle cx="104" cy="74" r="4" fill="#fff" opacity=".7"/>
${eyes}${cheeks}${mouth}
${scarf}</g>
</svg>`;
}

export function allFriendIds(data) {
  const ids = [];
  for (let n = 1; n <= 9; n++) for (const v of data.variants) ids.push(`n${n}${v.id}`);
  return ids;
}

export function levelOf(exp) { return Math.min(9, 1 + Math.floor((exp || 0) / 30)); }
export function expInLevel(exp) { return (exp || 0) % 30; }
