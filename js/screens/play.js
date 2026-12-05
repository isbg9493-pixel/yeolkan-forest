// 학습 한 판: 문제 5개. 보기 → 해 보기 → 말하기. 틀리면 힌트 사다리를 한 칸씩 오른다.
import { el, icon, esc, shuffle, randInt, toast, $$ } from '../ui.js';
import { tenFrameHTML, mountFill } from '../parts/tenframe.js';
import { friendSVG } from '../parts/friend.js';
import { store, addAttempt, addPlayMs } from '../store.js';
import { DATA } from '../data.js';
import { speak, sfx, countAloud, NUM_WORDS } from '../sound.js';
import { go } from '../router.js';

const MAX_HINT = 4;

// ---------- 문제 만들기 ----------
function makeQ(type, st) {
  const min = st.min ?? 1, max = st.max ?? 9;
  if (type === 'fill') {
    const n = randInt(Math.max(1, min), Math.min(9, max));
    return { type, n, answer: 10 - n,
      text: `둥지에 알이 <span class="em">${n}개</span> 있어. 빈칸을 눌러 꽉 채워 봐!`,
      say: `둥지에 알이 ${n}개 있어. 몇 개 더 있으면 꽉 찰까? 빈칸을 눌러 채워 봐.` };
  }
  if (type === 'pair') {
    const k = randInt(1, 9);
    const ans = 10 - k;
    const others = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => x !== ans && x !== k)).slice(0, 2);
    return { type, n: k, answer: ans, options: shuffle([ans, ...others]),
      text: `<span class="em">${k}</span>이랑 만나면 10이 되는 짝꿍은?`,
      say: `${NUM_WORDS[k]}이랑 만나면 열이 되는 짝꿍은 누구일까?` };
  }
  if (type === 'flash') {
    const n = randInt(Math.max(1, min), Math.min(9, max));
    const ans = 10 - n;
    const near = shuffle([ans - 2, ans - 1, ans + 1, ans + 2].filter((x) => x >= 0 && x <= 9)).slice(0, 2);
    return { type, n, answer: ans, options: shuffle([ans, ...near]), showMs: st.showMs || 3000,
      text: '잘 봐! 금방 사라져.', say: '잘 봐! 금방 사라져.',
      ask: '빈칸은 몇 개였을까?', askSay: '빈칸은 몇 개였을까? 세지 말고 떠올려 봐.' };
  }
  // zeroOne
  const target = Math.random() < 0.5 ? 0 : 1;
  return { type: 'zeroOne', n: target, answer: target, options: shuffle([0, 1, 2]),
    text: target === 0 ? '알이 <span class="em">하나도 없는</span> 둥지는?' : '알이 <span class="em">딱 하나</span> 있는 둥지는?',
    say: target === 0 ? '알이 하나도 없는 둥지를 골라 봐.' : '알이 딱 하나 있는 둥지를 골라 봐.' };
}

function makeQuestions(st) {
  const qs = [];
  for (let i = 0; i < st.count; i++) {
    const type = st.type === 'mix' ? st.types[i % st.types.length] : st.type;
    qs.push(makeQ(type, st));
  }
  return st.type === 'mix' ? shuffle(qs) : qs;
}

function sentence(q) {
  if (q.type === 'zeroOne') return q.answer === 0 ? '하나도 없으면 0!' : '딱 하나면 1!';
  const a = q.type === 'pair' ? q.n : 10 - q.answer;
  return `${a}이랑 ${10 - a}이 만나면 10!`;
}
function sentenceSay(q) {
  if (q.type === 'zeroOne') return q.answer === 0 ? '하나도 없으면 영!' : '딱 하나면 일!';
  const a = q.type === 'pair' ? q.n : 10 - q.answer;
  return `${NUM_WORDS[a]}이랑 ${NUM_WORDS[10 - a]}이 만나면 열!`;
}

// ---------- 화면 ----------
export function render(root, { stageId = 's2' } = {}) {
  const stage = DATA.unit1.stages.find((x) => x.id === stageId) || DATA.unit1.stages[0];
  const stageNo = `1-${DATA.unit1.stages.indexOf(stage) + 1}`;
  const qs = makeQuestions(stage);
  const scored = stage.count;
  const results = [];
  const enteredAt = Date.now();
  let qi = 0, hint = 0, tStart = 0, locked = false, repeated = false;
  let lastWrongAt = 0, rapid = 0;
  let fillCtl = null;
  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const partner = store.state.partner && store.state.partner[0] === 'n' ? store.state.partner : 'n7a';

  const s = el(`<section class="screen play">
<svg class="scene" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice"><path d="M0 680 Q300 630 620 680 T1180 670 V820 H0Z" fill="#A9E0AC"/><path d="M0 750 Q420 710 820 750 T1180 740 V820 H0Z" fill="#8FD694"/></svg>
<header class="topbar">
  <button class="iconbtn" id="homeBtn" aria-label="마을로">${icon.home}</button>
  <div class="pill dots" id="dots"></div>
  <button class="iconbtn" id="replay" aria-label="다시 듣기">${icon.speaker}</button>
</header>
<div class="q-head"><div class="q-friend" id="qFriend">${friendSVG(partner, { size: 96 })}</div><div class="bubble q-prompt" id="prompt"></div></div>
<div class="q-body" id="body"></div>
<div class="q-actions" id="actions"></div>
</section>`);
  root.appendChild(s);
  const $ = (id) => s.querySelector(id);

  function drawDots() {
    const total = Math.max(qs.length, scored);
    let h = `<span class="stage-tag">${stageNo} ${esc(stage.name)}</span>`;
    for (let i = 0; i < total; i++) {
      const r = results[i];
      const cls = i === qi ? 'now' : r ? (r.ok && r.hint === 0 ? 'good' : 'done') : '';
      h += `<span class="dot ${cls}"></span>`;
    }
    $('#dots').innerHTML = h;
  }

  function setPrompt(html, say) {
    $('#prompt').innerHTML = html;
    $('#prompt').dataset.say = say;
    speak(say);
  }

  function hintButton() {
    return `<button class="btn" id="hintBtn">${icon.bulb}도와줘</button>`;
  }

  function show() {
    const q = qs[qi];
    hint = 0; locked = false; rapid = 0; fillCtl = null;
    tStart = Date.now();
    drawDots();
    const body = $('#body'), actions = $('#actions');
    body.innerHTML = ''; actions.innerHTML = '';

    if (q.type === 'fill') {
      setPrompt(q.text, q.say);
      body.innerHTML = '<div id="tf"></div>';
      fillCtl = mountFill(body.querySelector('#tf'), q.n);
      actions.innerHTML = `${hintButton()}<button class="btn btn-primary" id="doneBtn">다 채웠어!</button>`;
      $('#doneBtn').addEventListener('click', () => {
        if (locked) return;
        if (fillCtl.added === q.answer) correct(); else wrong();
      });
    } else if (q.type === 'pair') {
      setPrompt(q.text, q.say);
      body.innerHTML = `<div class="pair-wrap"><div class="numcard big">${q.n}</div><div id="tfMini">${tenFrameHTML({ filled: q.n, mini: true })}</div></div>${choices(q.options, (v) => `<span class="numcard">${v}</span>`)}`;
      actions.innerHTML = hintButton();
      bindChoices(q);
    } else if (q.type === 'flash') {
      setPrompt(q.text, q.say);
      body.innerHTML = `<div id="flashBox">${tenFrameHTML({ filled: q.n })}</div>`;
      locked = true;
      later(() => {
        const box = $('#flashBox');
        if (!box) return;
        box.innerHTML = '<div class="tenframe covered"><div class="cover">?</div></div>';
        sfx.pop();
        locked = false;
        tStart = Date.now();
        setPrompt(q.ask, q.askSay);
        body.insertAdjacentHTML('beforeend', choices(q.options, (v) => `<span class="numcard">${v}</span>`));
        actions.innerHTML = hintButton();
        bindChoices(q);
        bindHint();
      }, q.showMs);
    } else {
      setPrompt(q.text, q.say);
      body.innerHTML = choices(q.options, (v) => tenFrameHTML({ filled: v, mini: true }), 'nests');
      actions.innerHTML = hintButton();
      bindChoices(q);
    }
    bindHint();
  }

  function choices(opts, inner, extra = '') {
    return `<div class="choices ${extra}">${opts.map((v) => `<button class="choice" data-v="${v}" aria-label="${v}">${inner(v)}</button>`).join('')}</div>`;
  }

  function bindChoices(q) {
    $$(s, '.choice').forEach((b) => b.addEventListener('click', () => {
      if (locked) return;
      const v = Number(b.dataset.v);
      if (v === q.answer) { b.classList.add('right'); correct(); }
      else {
        b.classList.add('wiggle');
        later(() => b.classList.remove('wiggle'), 400);
        // 1초 안에 연달아 틀리면 "천천히" + 보기 섞기
        const now = Date.now();
        if (now - lastWrongAt < 1000) rapid += 1;
        lastWrongAt = now;
        if (rapid >= 1) {
          rapid = 0;
          toast('천천히 보자!');
          const wrap = b.parentElement;
          shuffle(Array.from(wrap.children)).forEach((c) => wrap.appendChild(c));
        }
        wrong();
      }
    }));
  }

  function bindHint() {
    const hb = $('#hintBtn');
    if (hb && !hb.dataset.bound) {
      hb.dataset.bound = '1';
      hb.addEventListener('click', () => { if (!locked) { sfx.tap(); giveHint(); } });
    }
  }

  function giveHint() {
    const q = qs[qi];
    hint = Math.min(MAX_HINT, hint + 1);
    if (hint === 1) { speak($('#prompt').dataset.say); return; }
    if (hint === 2) {
      if (q.type === 'fill') { fillCtl.blinkEmpty(); speak('반짝이는 빈칸을 봐!'); }
      else if (q.type === 'pair') { $$(s, '#tfMini .tf-cell:not(.full)').forEach((c) => c.classList.add('blink')); speak('빈칸만큼이 짝꿍이야.'); }
      else if (q.type === 'flash') { const box = $('#flashBox'); box.innerHTML = tenFrameHTML({ filled: q.n }); speak('한 번 더 보여 줄게.'); later(() => { if ($('#flashBox')) $('#flashBox').innerHTML = '<div class="tenframe covered"><div class="cover">?</div></div>'; }, q.showMs); }
      else { speak('알을 하나씩 세어 봐.'); }
      return;
    }
    if (hint === 3) {
      if (q.type === 'zeroOne') { speak(q.answer === 0 ? '영은 아무것도 없는 거야.' : '일은 딱 하나야.'); return; }
      const box = q.type === 'flash' ? $('#flashBox') : null;
      if (box) box.innerHTML = tenFrameHTML({ filled: q.n });
      $$(s, '.tf-cell:not(.full)').forEach((c) => c.classList.add('blink'));
      countAloud(1, 10 - q.n);
      return;
    }
    reveal();
  }

  function reveal() {
    const q = qs[qi];
    locked = true;
    if (q.type === 'fill') fillCtl.fillAll();
    else $$(s, '.choice').forEach((b) => { if (Number(b.dataset.v) === q.answer) b.classList.add('right'); });
    if (q.type === 'flash' && $('#flashBox')) $('#flashBox').innerHTML = tenFrameHTML({ filled: q.n, extra: 10 - q.n });
    $('#prompt').innerHTML = esc(sentence(q));
    speak(`${sentenceSay(q)} 다음엔 혼자 해 보자.`);
    // 같은 유형을 판 끝에 한 번 더(한 판에 한 번만)
    if (!repeated && qi < scored) { repeated = true; qs.push(makeQ(q.type, stage)); }
    finish(false, 3200);
  }

  function correct() {
    const q = qs[qi];
    locked = true;
    sfx.ding();
    if (q.type === 'flash' && $('#flashBox')) $('#flashBox').innerHTML = tenFrameHTML({ filled: q.n, extra: 10 - q.n });
    $('#qFriend').classList.add('pop');
    $('#prompt').innerHTML = `${esc(sentence(q))} <button class="btn small-btn" id="sayAgain">따라 말하기</button>`;
    speak(sentenceSay(q));
    $('#sayAgain').addEventListener('click', (e) => { e.stopPropagation(); sfx.tap(); speak(sentenceSay(q), { rate: 0.8 }); });
    finish(true, 2600);
  }

  function wrong() {
    sfx.soft();
    giveHint();
  }

  function finish(ok, delay) {
    const q = qs[qi];
    const ms = Date.now() - tStart;
    if (qi < scored) results[qi] = { ok, hint: ok ? hint : MAX_HINT, ms, type: q.type };
    addAttempt({ stage: `u1${stage.id}`, q: `${q.type}:${q.n}`, ok, ms, hint, type: q.type });
    drawDots();
    later(() => {
      $('#qFriend') && $('#qFriend').classList.remove('pop');
      qi += 1;
      if (qi < qs.length) show();
      else go('reward', { stageId: stage.id, results: results.slice(0, scored), ms: Date.now() - enteredAt });
    }, delay);
  }

  $('#homeBtn').addEventListener('click', () => go('village'));
  $('#replay').addEventListener('click', () => { sfx.tap(); speak($('#prompt').dataset.say); });
  $('#prompt').addEventListener('click', () => speak($('#prompt').dataset.say));
  show();

  return () => {
    timers.forEach(clearTimeout);
    addPlayMs(Date.now() - enteredAt);
  };
}
