// 학습 한 판(모든 단원 공용 엔진): 문제 5개. 보기 → 해 보기 → 말하기.
// 틀리면 힌트 사다리: 1 다시 듣기 → 2 단원별 반짝 힌트 → 3 같이 세기 → 4 정답 보여 주기
import { el, icon, esc, shuffle, toast, $$ } from '../ui.js';
import { friendSVG } from '../parts/friend.js';
import { store, addAttempt, addPlayMs } from '../store.js';
import { DATA, unitById, stageNo as stageNoOf, levelOfUnit } from '../data.js';
import { speak, sfx, countAloud } from '../sound.js';
import { go } from '../router.js';
import { makeQuestions, makeQuestion } from '../questions/index.js';
import { burst } from '../parts/effects.js';

const MAX_HINT = 4;
const SPEED = () => (window.__yeolkanFast ? 0.08 : 1); // 자동 점검 때만 빠르게

export function render(root, { unitId = 'u1', stageId = 's1' } = {}) {
  const unit = unitById(unitId);
  const stage = unit.stages.find((x) => x.id === stageId) || unit.stages[0];
  const stageNo = `${levelOfUnit(unitId).name} ${stageNoOf(unitId, stage.id)}`;
  const scored = DATA.units.questionsPerStage || 5;
  const qs = makeQuestions(unitId, stage, scored);
  const results = [];
  const enteredAt = Date.now();
  let qi = 0, hint = 0, tStart = 0, locked = false, repeated = false;
  let lastWrongAt = 0;
  let ctl = null;
  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms * SPEED()); timers.push(t); return t; };
  const partner = store.state.partner && store.state.partner[0] === 'n' ? store.state.partner : 'n7a';

  const s = el(`<section class="screen play enter">
<svg class="scene" aria-hidden="true" viewBox="0 0 1180 820" preserveAspectRatio="xMidYMax slice"><path d="M0 680 Q300 630 620 680 T1180 670 V820 H0Z" fill="#A9E0AC"/><path d="M0 750 Q420 710 820 750 T1180 740 V820 H0Z" fill="#8FD694"/><g class="drift" fill="#fff" opacity=".85"><ellipse cx="160" cy="150" rx="56" ry="20"/><ellipse cx="1010" cy="190" rx="64" ry="22"/></g></svg>
<header class="topbar">
  <button class="iconbtn" id="homeBtn" aria-label="마을로">${icon.home}</button>
  <div class="pill dots" id="dots"></div>
  <button class="iconbtn" id="replay" aria-label="다시 듣기">${icon.speaker}</button>
</header>
<div class="q-head"><div class="q-friend" id="qFriend">${friendSVG(partner, { size: 96, live: true })}</div><div class="bubble q-prompt" id="prompt"></div></div>
<div class="q-body" id="body"><div class="q-visual" id="visual"></div><div id="opts"></div></div>
<div class="q-actions" id="actions"></div>
</section>`);
  root.appendChild(s);
  const $ = (id) => s.querySelector(id);

  function drawDots() {
    const total = Math.max(qs.length, scored);
    let h = `<span class="stage-tag">${stageNo} ${esc(stage.name)}</span>`;
    for (let i = 0; i < total; i++) {
      const r = results[i];
      const cls = i === qi ? 'now' : r ? (r.ok && r.hint === 0 ? 'good' : 'done') : i >= scored ? 'extra' : '';
      h += `<span class="dot ${cls}"></span>`;
    }
    $('#dots').innerHTML = h;
  }

  function setPrompt(html, say) {
    $('#prompt').innerHTML = html;
    $('#prompt').dataset.say = say;
    speak(say);
  }

  const x = {
    get root() { return $('#body'); },
    speak: (t) => speak(t),
    countAloud,
    blink(sel) { $$($('#body'), sel).forEach((n) => { n.classList.remove('blink'); void n.offsetWidth; n.classList.add('blink'); }); },
    setVisual(html) { $('#visual').innerHTML = html; },
    get ctl() { return ctl; }
  };

  function show() {
    const q = qs[qi];
    hint = 0; locked = false; ctl = null;
    tStart = Date.now();
    drawDots();
    window.__yeolkanQ = q; // 자동 점검용
    $('#visual').innerHTML = ''; $('#opts').innerHTML = ''; $('#actions').innerHTML = '';
    $('#body').classList.remove('swap'); void $('#body').offsetWidth; $('#body').classList.add('swap');
    setPrompt(q.text, q.say);

    if (q.mount) {
      ctl = q.mount($('#visual'));
      $('#actions').innerHTML = `<button class="btn" id="hintBtn">${icon.bulb}도와줘</button><button class="btn btn-primary" id="doneBtn">다 했어!</button>`;
      $('#doneBtn').addEventListener('click', () => { if (!locked) { if (ctl.value() === q.answer) correct(); else wrong(); } });
    } else {
      if (q.visualMount) q.visualMount($('#visual'));
      else if (q.visual) $('#visual').innerHTML = q.visual;
      const showOptions = () => {
        $('#opts').innerHTML = `<div class="choices">${q.options.map((o) => `<button class="choice" data-v="${esc(o.v)}" aria-label="${esc(o.label || o.v)}">${o.html}</button>`).join('')}</div>`;
        $('#actions').innerHTML = `<button class="btn" id="hintBtn">${icon.bulb}도와줘</button>`;
        bindChoices(q); bindHint();
      };
      if (q.timed) {
        locked = true;
        later(() => {
          $('#visual').innerHTML = '<div class="tenframe covered"><div class="cover">?</div></div>';
          sfx.pop(); locked = false; tStart = Date.now();
          setPrompt(q.timed.ask, q.timed.askSay);
          showOptions();
        }, q.timed.showMs);
      } else showOptions();
    }
    bindHint();
  }

  function bindChoices(q) {
    $$(s, '.choice').forEach((b) => b.addEventListener('click', () => {
      if (locked) return;
      const v = b.dataset.v;
      if (String(q.answer) === v) { b.classList.add('right'); correct(b); return; }
      b.classList.add('wiggle');
      later(() => b.classList.remove('wiggle'), 400);
      const now = Date.now();
      if (now - lastWrongAt < 1000) {
        toast('천천히 보자!');
        const wrap = b.parentElement;
        shuffle(Array.from(wrap.children)).forEach((c) => wrap.appendChild(c));
      }
      lastWrongAt = now;
      wrong();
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
    if (hint === 2) { if (q.hint2) q.hint2(x); else x.blink('.q-visual > *'); return; }
    if (hint === 3) { if (q.hint3) q.hint3(x); return; }
    reveal();
  }

  function reveal() {
    const q = qs[qi];
    locked = true;
    if (ctl && ctl.solve) ctl.solve();
    if (q.reveal) x.setVisual(q.reveal());
    $$(s, '.choice').forEach((b) => { if (b.dataset.v === String(q.answer)) b.classList.add('right'); });
    $('#prompt').innerHTML = esc(q.sentence);
    speak(`${q.sentenceSay} 다음엔 혼자 해 보자.`);
    if (!repeated && qi < scored) { repeated = true; qs.push(makeQuestion(unitId, q.type, stage)); }
    finish(false, 3600);
  }

  function correct(btn) {
    const q = qs[qi];
    locked = true;
    sfx.ding();
    if (q.reveal) x.setVisual(q.reveal());
    burst(btn || $('#visual'), hint === 0 ? 18 : 10);
    $('#qFriend').classList.remove('cheer'); void $('#qFriend').offsetWidth; $('#qFriend').classList.add('cheer');
    $('#prompt').innerHTML = `${esc(q.sentence)} <button class="btn small-btn" id="sayAgain">따라 말하기</button>`;
    speak(q.sentenceSay);
    $('#sayAgain').addEventListener('click', (e) => { e.stopPropagation(); sfx.tap(); speak(q.sentenceSay, { rate: 0.8 }); });
    finish(true, 2900);
  }

  function wrong() { sfx.soft(); giveHint(); }

  function finish(ok, delay) {
    const q = qs[qi];
    const ms = Date.now() - tStart;
    if (qi < scored) results[qi] = { ok, hint: ok ? hint : MAX_HINT, ms, type: q.type };
    addAttempt({ stage: `${unitId}${stage.id}`, q: q.desc, ok, ms, hint, type: q.type });
    drawDots();
    later(() => {
      qi += 1;
      if (qi < qs.length) show();
      else go('reward', { unitId, stageId: stage.id, results: results.slice(0, scored), ms: Date.now() - enteredAt });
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
