// 1단원 10 만들기: 0과 1, 10칸 채우기, 짝꿍, 반짝 3초
import { W, rang, randInt, shuffle, numOpts, frame, miniFrame } from './kit.js';
import { mountFill } from '../parts/tenframe.js';

export function gen(type, st) {
  const min = st.min ?? 1, max = st.max ?? 9;

  if (type === 'fill') {
    const n = randInt(Math.max(1, min), Math.min(9, max));
    return {
      type, desc: `fill:${n}`, answer: 10 - n,
      text: `둥지에 알이 <span class="em">${n}개</span> 있어. 빈칸을 눌러 꽉 채워 봐!`,
      say: `둥지에 알이 ${n}개 있어. 몇 개 더 있으면 꽉 찰까? 빈칸을 눌러 채워 봐.`,
      mount: (el) => {
        const c = mountFill(el, n);
        return { value: () => c.added, blink: () => c.blinkEmpty(), solve: () => c.fillAll() };
      },
      hint2: (x) => { x.ctl.blink(); x.speak('반짝이는 빈칸을 봐!'); },
      hint3: (x) => { x.ctl.blink(); x.countAloud(1, 10 - n); },
      sentence: `${n}${rang(n)} ${10 - n}${rang(10 - n) === '이랑' ? '이' : '가'} 만나면 10!`,
      sentenceSay: `${W[n]}${rang(n)} ${W[10 - n]}, 만나면 열!`
    };
  }

  if (type === 'pair') {
    const k = randInt(1, 9), ans = 10 - k;
    const others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== ans && x !== k)).slice(0, 2);
    return {
      type, desc: `pair:${k}`, answer: ans,
      text: `<span class="em">${k}</span>${rang(k)} 만나면 10이 되는 짝꿍은?`,
      say: `${W[k]}${rang(k)} 만나면 열이 되는 짝꿍은 누구일까?`,
      visual: `<div class="pair-wrap"><div class="numcard big">${k}</div>${miniFrame(k)}</div>`,
      options: shuffle([ans, ...others]).map((v) => ({ v, html: `<span class="numcard">${v}</span>`, label: String(v) })),
      hint2: (x) => { x.blink('.tf-cell:not(.full)'); x.speak('빈칸만큼이 짝꿍이야.'); },
      hint3: (x) => { x.blink('.tf-cell:not(.full)'); x.countAloud(1, ans); },
      sentence: `${k}${rang(k)} ${ans}, 만나면 10!`,
      sentenceSay: `${W[k]}${rang(k)} ${W[ans]}, 만나면 열!`
    };
  }

  if (type === 'flash') {
    const n = randInt(Math.max(1, min), Math.min(9, max)), ans = 10 - n;
    return {
      type, desc: `flash:${n}`, answer: ans,
      text: '잘 봐! 금방 사라져.', say: '잘 봐! 금방 사라져.',
      visual: frame(n),
      timed: { showMs: st.showMs || 3000, ask: '빈칸은 몇 개였을까?', askSay: '빈칸은 몇 개였을까? 세지 말고 떠올려 봐.' },
      options: numOpts(ans, [1, 2], { min: 0, max: 9 }),
      hint2: (x) => { x.setVisual(frame(n)); x.speak('한 번 더 볼까?'); },
      hint3: (x) => { x.setVisual(frame(n)); x.blink('.tf-cell:not(.full)'); x.countAloud(1, ans); },
      reveal: () => frame(n, ans),
      sentence: `빈칸 ${ans}개! ${n}${rang(n)} ${ans}${rang(ans) === '이랑' ? '이' : '가'} 만나면 10.`,
      sentenceSay: `빈칸 ${W[ans]} 개! ${W[n]}${rang(n)} ${W[ans]}, 만나면 열.`
    };
  }

  // zeroOne
  const target = Math.random() < 0.5 ? 0 : 1;
  return {
    type: 'zeroOne', desc: `zeroOne:${target}`, answer: target,
    text: target === 0 ? '알이 <span class="em">하나도 없는</span> 둥지는?' : '알이 <span class="em">딱 하나</span> 있는 둥지는?',
    say: target === 0 ? '알이 하나도 없는 둥지를 골라 봐.' : '알이 딱 하나 있는 둥지를 골라 봐.',
    options: shuffle([0, 1, 2]).map((v) => ({ v, html: miniFrame(v), label: `알 ${v}개 둥지` })),
    hint2: (x) => x.speak('알을 하나씩 세어 봐.'),
    hint3: (x) => x.speak(target === 0 ? '영은 아무것도 없는 거야.' : '일은 딱 하나야.'),
    sentence: target === 0 ? '하나도 없으면 0!' : '딱 하나면 1!',
    sentenceSay: target === 0 ? '하나도 없으면 영!' : '딱 하나면 일!'
  };
}
