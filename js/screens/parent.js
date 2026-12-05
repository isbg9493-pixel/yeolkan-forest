// 부모 화면: PIN(처음 0000) → 학년(나이)·단원 열기·소리·하루 한도·PIN 바꾸기·기록 요약·계정 연결·초기화
import { el, esc, homeButton, wireGo, toast } from '../ui.js';
import { store, update, daily, resetAll, currentLevel } from '../store.js';
import { unitById, levels, levelOfUnit, stageNo, splitStageKey } from '../data.js';
import { setEnabled, sfx, speak, koreanVoices, setVoicePrefs, currentVoiceName } from '../sound.js';
import { go } from '../router.js';

export function render(root) {
  let entered = '';
  let resetArmed = false;
  let statUnit = currentLevel().units.includes(store.state.lastUnit) ? store.state.lastUnit : currentLevel().units[0];
  const s = el(`<section class="screen parent">
<header class="topbar">${homeButton()}<h1>부모 화면</h1><span></span></header>
<div id="body"></div>
</section>`);
  root.appendChild(s);
  wireGo(s, go);
  const body = s.querySelector('#body');

  function pinView() {
    const dots = [0, 1, 2, 3].map((i) => `<span class="pin-dot${i < entered.length ? ' on' : ''}"></span>`).join('');
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '←'].map((k) => k === '' ? '<span></span>' : `<button class="btn pin-key" data-k="${k}">${k}</button>`).join('');
    body.innerHTML = `<div class="card pin-box"><p>어른용 비밀번호 4자리</p><div class="pin-dots">${dots}</div><div class="pin-pad">${keys}</div><p class="muted">처음 비밀번호는 0000이에요. 들어가서 꼭 바꿔 주세요.</p></div>`;
  }

  function statsHTML() {
    const att = store.state.attempts || [];
    const unit = unitById(statUnit);
    const tabs = currentLevel().units.map((id, i) => `<button class="btn small-btn${id === statUnit ? ' btn-sun' : ''}" data-stat="${id}">${i + 1}</button>`).join('');
    const rows = unit.stages.map((st, i) => {
      const a = att.filter((x) => x.stage === `${unit.id}${st.id}`);
      const first = a.filter((x) => x.ok && x.hint === 0).length;
      const p = (store.state.progress[unit.id] || {})[st.id] || {};
      const rate = a.length ? Math.round((first / a.length) * 100) : null;
      return `<tr><td>${stageNo(unit.id, st.id)} ${esc(st.name)}</td><td class="num">${p.tries || 0}</td><td class="num">${a.length}</td><td class="num">${rate === null ? '-' : rate + '%'}</td><td class="num">${'★'.repeat(p.stars || 0) || '-'}</td></tr>`;
    }).join('');
    const wrongs = att.filter((x) => !x.ok || x.hint > 0).slice(-8).reverse().map((x) => {
      const d = new Date(x.at);
      const k = splitStageKey(x.stage);
      const u = unitById(k.unitId);
      const st = u.stages.find((y) => y.id === k.stageId);
      return `<li>${esc(levelOfUnit(u.id).name)} ${esc(u.title)} · ${esc(st ? st.name : x.stage)} <span class="muted">(${esc(x.q)}) · 힌트 ${x.hint}단계 · ${d.getMonth() + 1}/${d.getDate()}</span></li>`;
    }).join('');
    return `<div class="row stat-tabs">${tabs}<b>${esc(unit.title)}</b></div>
      <table class="stats"><thead><tr><th>스테이지</th><th>판</th><th>문제</th><th>바로 정답</th><th>별</th></tr></thead><tbody>${rows}</tbody></table>
      <h3>최근에 어려워한 문제</h3>${wrongs ? `<ul class="wrongs">${wrongs}</ul>` : '<p class="muted">아직 없어요</p>'}`;
  }

  function unitsHTML() {
    const u = store.state.settings.units || {};
    const lv = currentLevel();
    return lv.units.map((id, i) => {
      const unit = unitById(id), first = i === 0;
      return `<label class="set-row unit-row"><span><b>${i + 1}. ${esc(unit.title)}</b> <small class="muted">${esc(unit.line)} · ${esc(unit.seed || '')}</small></span>
      <input type="checkbox" data-unit="${id}" ${first || u[id] ? 'checked' : ''} ${first ? 'disabled' : ''}></label>`;
    }).join('');
  }

  function levelHTML() {
    const cur = currentLevel().id;
    return `<div class="level-pick">${levels().map((l) => `<button class="btn small-btn${l.id === cur ? ' btn-sun' : ''}" data-level="${l.id}">${esc(l.name)}</button>`).join('')}</div>`;
  }

  function mainView() {
    const st = store.state.settings;
    const d = daily();
    const fb = store.fb;
    const acct = !fb
      ? '<p class="muted">지금은 이 기기에만 저장돼요. Firebase를 연결하면 다른 기기에서도 이어 할 수 있어요(README 참고).</p>'
      : fb.isAnonymous()
        ? '<p class="muted">익명 계정이라 브라우저 데이터를 지우면 기록이 사라져요.</p><button class="btn" id="link">Google 계정에 연결하기</button>'
        : '<p>Google 계정에 연결돼 있어요.</p>';
    body.innerHTML = `<div class="parent-grid">
      <div class="card stack">
        <h2>설정</h2>
        <label class="set-row"><span>소리</span><input type="checkbox" id="sound" ${st.sound !== false ? 'checked' : ''}></label>
        <div class="set-row"><span>목소리</span><span class="row"><select id="voice" class="voice-select"></select><button class="btn small-btn" id="tryVoice">들어 보기</button></span></div>
        <div class="set-row"><span>말 빠르기</span><span class="stepper"><button class="btn small-btn" data-rate="-0.1">-</button><b>${Math.round((st.rate || 1) * 100)}%</b><button class="btn small-btn" data-rate="0.1">+</button></span></div>
        <p class="muted small-note">목소리가 기계 같으면 기기에 더 좋은 한국어 목소리를 받아 주세요. 아이패드·아이폰: 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성 → 한국어 → '유나'의 향상된(또는 프리미엄) 음성 받기. 맥: 시스템 설정 → 손쉬운 사용 → 읽기 및 말하기 → 시스템 음성에서 한국어 음성 추가. 받은 뒤 앱을 다시 열고 위에서 고르면 돼요.</p>
        <label class="set-row"><span>3D 숲섬<br><small class="muted">기기가 느리면 끄세요. 끄면 2D 그림으로 보여요</small></span><input type="checkbox" id="use3d" ${st.use3d !== false ? 'checked' : ''}></label>
        <label class="set-row"><span>하루 한도 켜기</span><input type="checkbox" id="limitOn" ${st.limitOn ? 'checked' : ''}></label>
        <div class="set-row"><span>하루 공부 시간</span><span class="stepper"><button class="btn small-btn" data-step="playMin:-5">-</button><b>${st.playMin}분</b><button class="btn small-btn" data-step="playMin:5">+</button></span></div>
        <div class="set-row"><span>하루 알 뽑기</span><span class="stepper"><button class="btn small-btn" data-step="drawMax:-1">-</button><b>${st.drawMax}번</b><button class="btn small-btn" data-step="drawMax:1">+</button></span></div>
        <p class="muted">오늘: 공부 ${Math.round(d.playMs / 60000)}분 · 알 뽑기 ${d.draws}번 (한도는 꺼져 있으면 적용 안 돼요)</p>
        <div class="set-row"><span>새 비밀번호</span><span class="row"><input id="newPin" inputmode="numeric" maxlength="4" pattern="[0-9]*" placeholder="4자리"><button class="btn small-btn" id="savePin">바꾸기</button></span></div>
        <h2>학년(나이)</h2>
        <p class="muted">고른 학년의 단원이 공부 숲길에 나와요. 6세부터 중3까지, 노선(수 감각·변화·넓이·관계·도형·확률)이 이어져 미적분까지 닿아요.</p>
        ${levelHTML()}
        <h2>단원 열기 <small class="muted">${esc(currentLevel().name)}</small></h2>
        <p class="muted">켠 단원만 아이의 공부 숲길에 열려요. 학년마다 첫 단원은 항상 열려 있어요.</p>
        ${unitsHTML()}
        <button class="btn small-btn" id="openLevel">이 학년 단원 모두 열기</button>
        <label class="set-row"><span>모든 스테이지 바로 열기<br><small class="muted">끄면 앞 스테이지에서 별을 받아야 다음이 열려요</small></span><input type="checkbox" id="openStages" ${st.openStages ? 'checked' : ''}></label>
        <h2>계정</h2>${acct}
        <button class="btn" id="reset">기록 모두 지우기</button>
      </div>
      <div class="card" id="statCard"><h2>학습 기록</h2><div id="stats">${statsHTML()}</div></div>
    </div>`;
    const vs = koreanVoices();
    const sel = body.querySelector('#voice');
    const curName = st.voice || currentVoiceName();
    sel.innerHTML = vs.length
      ? `<option value="">자동(가장 좋은 목소리)</option>${vs.map((v) => `<option value="${esc(v.name)}" ${v.name === st.voice ? 'selected' : ''}>${esc(v.name)}${v.localService === false ? ' (온라인)' : ''}</option>`).join('')}`
      : '<option value="">한국어 목소리가 없어요</option>';
    if (!st.voice) sel.value = '';
    sel.addEventListener('change', () => { update({ 'settings/voice': sel.value }); setVoicePrefs({ name: sel.value, rate: store.state.settings.rate }); speak('안녕! 나는 열칸숲 친구야. 같이 10을 만들어 볼까?'); });
    body.querySelector('#tryVoice').addEventListener('click', () => speak(`안녕! 나는 열칸숲 친구야. 7 더하기 3은 10! 지금 목소리는 ${currentVoiceName() || curName || '기본 목소리'}야.`));
    body.querySelectorAll('[data-rate]').forEach((b) => b.addEventListener('click', () => {
      const r = Math.round(Math.max(0.7, Math.min(1.3, (store.state.settings.rate || 1) + Number(b.dataset.rate))) * 10) / 10;
      update({ 'settings/rate': r });
      setVoicePrefs({ name: store.state.settings.voice, rate: r });
      mainView();
      speak('이 빠르기는 어때?');
    }));
    body.querySelector('#use3d').addEventListener('change', (e) => { update({ 'settings/use3d': e.target.checked }); toast(e.target.checked ? '3D를 켰어요' : '3D를 껐어요(2D 그림)'); });
    body.querySelector('#sound').addEventListener('change', (e) => { update({ 'settings/sound': e.target.checked }); setEnabled(e.target.checked); });
    body.querySelectorAll('[data-unit]').forEach((c) => c.addEventListener('change', () => { update({ [`settings/units/${c.dataset.unit}`]: c.checked }); toast(c.checked ? '단원을 열었어요' : '단원을 닫았어요'); }));
    body.querySelectorAll('[data-level]').forEach((b) => b.addEventListener('click', () => {
      update({ 'settings/level': b.dataset.level });
      const lv = currentLevel();
      statUnit = lv.units[0];
      toast(`${lv.name} 과정으로 바꿨어요`);
      mainView();
    }));
    body.querySelector('#openLevel').addEventListener('click', () => {
      const p = {};
      currentLevel().units.forEach((id) => { p[`settings/units/${id}`] = true; });
      update(p); toast('이 학년 단원을 모두 열었어요'); mainView();
    });
    body.querySelector('#openStages').addEventListener('change', (e) => update({ 'settings/openStages': e.target.checked }));
    body.querySelector('#statCard').addEventListener('click', (e) => { const b = e.target.closest('[data-stat]'); if (b) { statUnit = b.dataset.stat; body.querySelector('#stats').innerHTML = statsHTML(); } });
    body.querySelector('#limitOn').addEventListener('change', (e) => update({ 'settings/limitOn': e.target.checked }));
    body.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
      const [k, dv] = b.dataset.step.split(':');
      const min = k === 'playMin' ? 5 : 1, max = k === 'playMin' ? 120 : 20;
      const v = Math.max(min, Math.min(max, (store.state.settings[k] || 0) + Number(dv)));
      update({ [`settings/${k}`]: v });
      mainView();
    }));
    body.querySelector('#savePin').addEventListener('click', () => {
      const v = body.querySelector('#newPin').value.trim();
      if (!/^\d{4}$/.test(v)) { toast('숫자 4자리로 적어 주세요'); return; }
      update({ 'settings/pin': v });
      toast('비밀번호를 바꿨어요');
      body.querySelector('#newPin').value = '';
    });
    const link = body.querySelector('#link');
    if (link) link.addEventListener('click', async () => {
      try { await fb.linkGoogle(); toast('연결됐어요'); mainView(); }
      catch (e) { toast('연결하지 못했어요'); console.warn(e); }
    });
    body.querySelector('#reset').addEventListener('click', (e) => {
      if (!resetArmed) { resetArmed = true; e.target.textContent = '한 번 더 누르면 정말 지워져요'; e.target.classList.add('btn-primary'); return; }
      resetAll();
      toast('기록을 지웠어요');
      go('village');
    });
  }

  body.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]');
    if (!k) return;
    sfx.tap();
    if (k.dataset.k === '←') entered = entered.slice(0, -1);
    else if (entered.length < 4) entered += k.dataset.k;
    if (entered.length === 4) {
      if (entered === String(store.state.settings.pin || '0000')) { mainView(); return; }
      entered = '';
      toast('비밀번호가 달라요');
    }
    pinView();
  });

  pinView();
}
