// 10칸 둥지(10칸 틀). filled개가 처음부터 들어 있고, 아이가 빈칸을 눌러 알을 넣고 뺀다.
import { icon, $$ } from '../ui.js';
import { sfx, NUM_WORDS, speak } from '../sound.js';

export function tenFrameHTML({ filled = 0, mini = false, interactive = false, extra = 0 } = {}) {
  const cells = [];
  for (let i = 0; i < 10; i++) {
    const full = i < filled;
    const added = !full && i < filled + extra;
    const inner = full || added ? icon.egg(mini ? 34 : 70, added ? '#FFD45C' : '#FF9EAD') : icon.eggGhost(mini ? 34 : 70);
    const tag = interactive && !full ? 'button' : 'div';
    const label = interactive && !full ? ` aria-label="${i + 1}번째 칸"` : '';
    cells.push(`<${tag} class="tf-cell${full ? ' full' : ''}${added ? ' added' : ''}" data-i="${i}"${label}>${inner}</${tag}>`);
  }
  return `<div class="tenframe${mini ? ' mini' : ''}"><div class="tf-grid">${cells.join('')}</div></div>`;
}

// 채우기 문제용: 상태와 이벤트를 붙인다
export function mountFill(container, filled, { onChange } = {}) {
  let added = 0;
  const render = () => {
    container.innerHTML = tenFrameHTML({ filled, interactive: true, extra: added });
    $$(container, 'button.tf-cell').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.dataset.i);
        if (i < filled + added) {
          // 새로 넣은 알 중 마지막 것만 뺄 수 있게(앞에서부터 차례로 채움)
          if (added > 0) { added -= 1; sfx.soft(); }
        } else {
          added += 1; sfx.pop();
          speak(NUM_WORDS[filled + added] || String(filled + added), { rate: 1.05 });
        }
        render();
        const cell = container.querySelector(`.tf-cell[data-i="${filled + added - 1}"]`);
        if (cell && i >= filled) cell.classList.add('pop');
        if (onChange) onChange(added);
      });
    });
  };
  render();
  return {
    get added() { return added; },
    blinkEmpty() { $$(container, '.tf-cell:not(.full):not(.added)').forEach((c) => { c.classList.remove('blink'); void c.offsetWidth; c.classList.add('blink'); }); },
    fillAll() { added = 10 - filled; render(); }
  };
}
