// 효과음(Web Audio)과 음성(브라우저 TTS). 소리는 모두 이 파일에서만 낸다.
let ctx = null;
let enabled = true;
let voice = null;

export const NUM_WORDS = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];

export function unlock() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { ctx = null; }
  // iOS: 첫 터치 안에서 한 번 말해야 이후 음성이 나온다
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    window.speechSynthesis.speak(u);
  }
}

export function setEnabled(v) { enabled = !!v; if (!enabled) stopSpeak(); }
export function isEnabled() { return enabled; }

function tone(freq, dur, type = 'sine', vol = 0.15, delay = 0) {
  if (!enabled || !ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  pop() { tone(660, 0.09, 'triangle'); tone(990, 0.08, 'triangle', 0.1, 0.05); },
  ding() { [784, 988, 1319].forEach((f, i) => tone(f, 0.2, 'sine', 0.14, i * 0.09)); },
  soft() { tone(392, 0.16, 'sine', 0.1); tone(330, 0.2, 'sine', 0.08, 0.12); },
  sparkle() { [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.15, 'triangle', 0.08, i * 0.07)); },
  tap() { tone(520, 0.05, 'square', 0.05); },
  crack() { tone(180, 0.12, 'sawtooth', 0.08); tone(140, 0.12, 'sawtooth', 0.06, 0.1); }
};

function pickVoice() {
  if (!('speechSynthesis' in window)) return;
  const vs = window.speechSynthesis.getVoices();
  voice = vs.find((v) => v.lang === 'ko-KR') || vs.find((v) => v.lang && v.lang.startsWith('ko')) || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  window.speechSynthesis.onvoiceschanged = pickVoice;
}

export function canSpeak() { return 'speechSynthesis' in window; }

export function speak(text, { rate = 0.95, onend } = {}) {
  if (!enabled || !canSpeak() || !text) { if (onend) onend(); return; }
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  if (voice) u.voice = voice;
  u.rate = rate;
  u.pitch = 1.15;
  if (onend) u.onend = onend;
  s.speak(u);
}

export function stopSpeak() {
  if (canSpeak()) window.speechSynthesis.cancel();
}

// "하나, 둘, 셋" 처럼 차례로 센다
export function countAloud(from, to) {
  const words = [];
  for (let i = from; i <= to; i++) words.push(NUM_WORDS[i] || String(i));
  speak(words.join(', '), { rate: 0.85 });
}
