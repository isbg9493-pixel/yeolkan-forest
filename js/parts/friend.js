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

export function friendSVG(id, { size = 160, label = '', mood = 'happy', ghost = false } = {}) {
  const p = parseId(id);
  if (!p) return '';
  const ink = '#4A3B32';
  const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  if (ghost) {
    return `<svg ${aria} width="${size}" height="${size}" viewBox="0 0 190 190"><path d="M95 60c42 0 64 30 64 62 0 34-26 52-64 52s-64-18-64-52c0-32 22-62 64-62z" fill="#EFE6DA" stroke="#C9B9A6" stroke-width="3" stroke-dasharray="8 7"/><text x="95" y="134" text-anchor="middle" font-family="Jua, sans-serif" font-size="46" fill="#B8A898">?</text></svg>`;
  }

  if (p.combo) {
    const c = PAIR_COLORS[p.idx] || PAIR_COLORS[0];
    return `<svg ${aria} width="${size}" height="${size}" viewBox="0 0 190 190">
<ellipse cx="95" cy="180" rx="62" ry="8" fill="${ink}" opacity=".15"/>
<path d="M60 44l14 14 21-26 21 26 14-14-6 30H66z" fill="#FFD45C" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
<path d="M95 62c46 0 70 32 70 64 0 36-28 54-70 54s-70-18-70-54c0-32 24-64 70-64z" fill="${c.body}" stroke="${ink}" stroke-width="3.5"/>
<path d="M95 66v112" stroke="${c.light}" stroke-width="10" opacity=".6"/>
<circle cx="74" cy="120" r="9" fill="${ink}"/><circle cx="116" cy="120" r="9" fill="${ink}"/><circle cx="77" cy="117" r="3" fill="#fff"/><circle cx="119" cy="117" r="3" fill="#fff"/>
<ellipse cx="60" cy="140" rx="10" ry="6" fill="#FF7A8A" opacity=".55"/><ellipse cx="130" cy="140" rx="10" ry="6" fill="#FF7A8A" opacity=".55"/>
<path d="M82 140q13 14 26 0" stroke="${ink}" stroke-width="3.5" fill="#FF9EAD" stroke-linecap="round"/>
<text x="95" y="172" text-anchor="middle" font-family="Jua, sans-serif" font-size="20" fill="${ink}">10</text></svg>`;
  }

  const c = PAIR_COLORS[pairIndex(p.num)];
  const body = p.variant === 'b' ? c.light : c.body;
  const sparkles = p.variant === 'b'
    ? `<g fill="#FFD45C" stroke="${ink}" stroke-width="1.5"><path d="M24 70l4 8 8 4-8 4-4 8-4-8-8-4 8-4z"/><path d="M164 96l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/><path d="M150 40l3 6 6 3-6 3-3 6-3-6-6-3 6-3z"/></g>`
    : '';
  const scarf = p.variant === 'c'
    ? `<path d="M44 150q51 22 102 0l-4 14q-47 18-94 0z" fill="#E8453C" stroke="${ink}" stroke-width="2.5"/><path d="M120 158l8 26-14-2z" fill="#E8453C" stroke="${ink}" stroke-width="2.5"/><g fill="#fff"><circle cx="40" cy="44" r="3"/><circle cx="160" cy="60" r="4"/><circle cx="26" cy="110" r="3"/></g>`
    : '';
  const eyes = mood === 'sleep'
    ? `<path d="M68 118q8 6 16 0M106 118q8 6 16 0" stroke="${ink}" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : `<circle cx="76" cy="118" r="8" fill="${ink}"/><circle cx="114" cy="118" r="8" fill="${ink}"/><circle cx="79" cy="115" r="2.6" fill="#fff"/><circle cx="117" cy="115" r="2.6" fill="#fff"/>`;
  const mouth = mood === 'sleep'
    ? `<ellipse cx="95" cy="140" rx="5" ry="4" fill="${ink}"/>`
    : `<path d="M86 136q9 9 18 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;

  return `<svg ${aria} width="${size}" height="${size}" viewBox="0 0 190 190">
<ellipse cx="95" cy="180" rx="58" ry="8" fill="${ink}" opacity=".15"/>
${sparkles}
${leaves(p.num, c.leaf, ink)}
<path d="M95 60c42 0 64 30 64 62 0 34-26 52-64 52s-64-18-64-52c0-32 22-62 64-62z" fill="${body}" stroke="${ink}" stroke-width="3"/>
<path d="M58 96c6-14 18-22 30-24" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>
${eyes}
<ellipse cx="64" cy="136" rx="9" ry="6" fill="#FF7A8A" opacity=".55"/><ellipse cx="126" cy="136" rx="9" ry="6" fill="#FF7A8A" opacity=".55"/>
${mouth}
${scarf}
</svg>`;
}

export function allFriendIds(data) {
  const ids = [];
  for (let n = 1; n <= 9; n++) for (const v of data.variants) ids.push(`n${n}${v.id}`);
  return ids;
}

export function levelOf(exp) { return Math.min(9, 1 + Math.floor((exp || 0) / 30)); }
export function expInLevel(exp) { return (exp || 0) % 30; }
