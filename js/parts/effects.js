// 반짝 효과: 정답·보상 때 별가루가 톡 터진다. 움직임 줄이기 설정이면 생략.
const COLORS = ['#FFD45C', '#FF7A8A', '#8FD694', '#9CCBFF', '#C9A7FF'];

export function burst(target, count = 16) {
  if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = target.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const layer = document.createElement('div');
  layer.className = 'fx-layer';
  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    const star = i % 3 === 0;
    p.className = star ? 'fx-star' : 'fx-dot';
    const ang = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const dist = 70 + Math.random() * 110;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.setProperty('--dx', `${Math.cos(ang) * dist}px`);
    p.style.setProperty('--dy', `${Math.sin(ang) * dist - 30}px`);
    p.style.setProperty('--c', COLORS[i % COLORS.length]);
    p.style.animationDelay = `${Math.random() * 0.08}s`;
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1100);
}

// 빛줄기(알이 깨질 때)
export function raysHTML() {
  let h = '<svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true">';
  for (let i = 0; i < 12; i++) {
    const a = (i * 30 * Math.PI) / 180, b = ((i * 30 + 12) * Math.PI) / 180;
    h += `<path d="M0 0 L${Math.cos(a) * 100} ${Math.sin(a) * 100} L${Math.cos(b) * 100} ${Math.sin(b) * 100}Z" fill="#FFE9A8" opacity="${i % 2 ? 0.55 : 0.9}"/>`;
  }
  return h + '</svg>';
}
