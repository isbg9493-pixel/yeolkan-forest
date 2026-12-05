// 효과음과 음성(브라우저 TTS). 소리는 모두 이 파일에서만 낸다.
// 효과음: assets/sfx/*.mp3 (Kenney, CC0 — assets/LICENSES.md). 못 불러오면 Web Audio 합성음으로 대신한다.
let ctx = null;
let enabled = true;
let voice = null; // 고른 한국어 목소리

export const NUM_WORDS = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열'];

const SFX_FILES = ['tap', 'pop', 'ding', 'soft', 'sparkle', 'fanfare', 'knock', 'crack'];
const VOL = { tap: 0.5, pop: 0.7, ding: 0.7, soft: 0.45, sparkle: 0.7, fanfare: 0.6, knock: 0.8, crack: 0.7 };
const buffers = {};
let loading = false;
function loadSfx() {
  if (loading || !ctx) return;
  loading = true;
  SFX_FILES.forEach((name) => {
    fetch(`assets/sfx/${name}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(name))))
      .then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej))) // 옛 Safari는 콜백 방식만 된다
      .then((buf) => { buffers[name] = buf; })
      .catch(() => {}); // 없으면 합성음
  });
}
function play(name) {
  if (!enabled || !ctx || !buffers[name]) return false;
  const src = ctx.createBufferSource();
  const g = ctx.createGain();
  src.buffer = buffers[name];
  g.gain.value = VOL[name] ?? 0.7;
  src.connect(g).connect(ctx.destination);
  src.start();
  return true;
}

export function unlock() {
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    loadSfx();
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

// 파일 소리가 있으면 그것, 없으면 합성음
export const sfx = {
  pop() { if (!play('pop')) { tone(660, 0.09, 'triangle'); tone(990, 0.08, 'triangle', 0.1, 0.05); } },
  ding() { if (!play('ding')) [784, 988, 1319].forEach((f, i) => tone(f, 0.2, 'sine', 0.14, i * 0.09)); },
  soft() { if (!play('soft')) { tone(392, 0.16, 'sine', 0.1); tone(330, 0.2, 'sine', 0.08, 0.12); } },
  sparkle() { if (!play('sparkle')) [1319, 1568, 2093, 2637].forEach((f, i) => tone(f, 0.15, 'triangle', 0.08, i * 0.07)); },
  fanfare() { if (!play('fanfare')) [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.12)); },
  tap() { if (!play('tap')) tone(520, 0.05, 'square', 0.05); },
  knock() { if (!play('knock')) tone(240, 0.08, 'triangle', 0.12); },
  crack() { if (!play('crack')) { tone(180, 0.12, 'sawtooth', 0.08); tone(140, 0.12, 'sawtooth', 0.06, 0.1); } }
};

// ---------- 음성 ----------
// 브라우저에 깔린 한국어 목소리 중 가장 자연스러운 것을 고른다.
// 순서: 프리미엄 > 향상된 > 온라인(Natural) > 유나 > 구글 > 아무 한국어. 부모가 고른 목소리가 있으면 그것.
let wantName = '';
let baseRate = 1;
const RANK = [/premium|프리미엄/i, /enhanced|향상/i, /natural|online/i, /yuna|유나/i, /google/i, /sunhi|injoon|heami|ko/i];

export function koreanVoices() {
  if (!canSpeak()) return [];
  return window.speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('ko'));
}
function score(v) {
  const i = RANK.findIndex((r) => r.test(v.name));
  return (i < 0 ? 99 : i) - (v.localService === false ? 0.5 : 0);
}
function pickVoice() {
  const ko = koreanVoices();
  voice = (wantName && ko.find((v) => v.name === wantName)) || ko.sort((a, b) => score(a) - score(b))[0] || null;
}
if ('speechSynthesis' in window) {
  pickVoice();
  window.speechSynthesis.addEventListener ? window.speechSynthesis.addEventListener('voiceschanged', pickVoice) : (window.speechSynthesis.onvoiceschanged = pickVoice);
}
// 부모 화면에서 정한 목소리·빠르기
export function setVoicePrefs({ name = '', rate = 1 } = {}) {
  wantName = name || '';
  baseRate = Math.max(0.7, Math.min(1.3, Number(rate) || 1));
  pickVoice();
}
export function currentVoiceName() { return voice ? voice.name : ''; }

export function canSpeak() { return 'speechSynthesis' in window; }

// 기호·숫자식을 말로 바꾼다(그대로 두면 '엑스', '마이너스 기호' 처럼 어색하게 읽음)
export function toSpeech(text) {
  return String(text)
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/(\d)\s*cm²/g, '$1 제곱센티미터').replace(/(\d)\s*cm/g, '$1 센티미터')
    .replace(/(\d+(?:\.\d+)?)\s*km\/시/g, '시속 $1 킬로미터').replace(/(\d)\s*km/g, '$1 킬로미터').replace(/(\d+(?:\.\d+)?)\s*m\/초/g, '초속 $1 미터').replace(/(\d)\s*m\b/g, '$1 미터')
    .replace(/(\d)\s*°C/g, '$1 도').replace(/(\d)\s*°/g, '$1 도')
    .replace(/√\s*(\d+)/g, '루트 $1')
    .replace(/(\w)²/g, '$1 제곱')
    .replace(/(\d+)\/(\d+)/g, '$2분의 $1')
    .replace(/\s*×\s*/g, ' 곱하기 ').replace(/\s*÷\s*/g, ' 나누기 ')
    .replace(/([\d)□xy])\s*[−-]\s*/g, '$1 빼기 ').replace(/[−-]\s*(?=\d)/g, '마이너스 ')
    .replace(/\s*\+\s*/g, ' 더하기 ')
    .replace(/\s*=\s*/g, ' 는 ')
    .replace(/□/g, '네모').replace(/(\d)x\b/g, '$1 엑스').replace(/\bx\b/g, '엑스').replace(/\by\b/g, '와이')
    .replace(/[→↔]/g, ', ').replace(/~/g, '부터 ').replace(/[<>()]/g, ' ')
    .replace(/[·…]/g, ', ').replace(/\s+/g, ' ').trim();
}

// 긴 말은 문장마다 끊어 읽는다(한 번에 길게 읽으면 억양이 무너지고, 크롬은 15초쯤에서 끊긴다)
export function speak(text, { rate = 1, onend } = {}) {
  if (!enabled || !canSpeak() || !text) { if (onend) onend(); return; }
  const s = window.speechSynthesis;
  s.cancel();
  const parts = toSpeech(text).split(/(?<=[.!?])\s+/).filter(Boolean);
  if (!parts.length) { if (onend) onend(); return; }
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p);
    u.lang = 'ko-KR';
    if (voice) u.voice = voice;
    u.rate = Math.max(0.6, Math.min(1.4, baseRate * rate));
    u.pitch = 1.03; // 너무 높이면 기계처럼 들린다
    if (onend && i === parts.length - 1) u.onend = onend;
    s.speak(u);
  });
}

export function stopSpeak() {
  if (canSpeak()) window.speechSynthesis.cancel();
}

// "하나, 둘, 셋" 처럼 차례로 센다
export function countAloud(from, to) {
  const words = [];
  for (let i = from; i <= to; i++) words.push(NUM_WORDS[i] || String(i));
  speak(words.join(', '), { rate: 0.9 });
}
