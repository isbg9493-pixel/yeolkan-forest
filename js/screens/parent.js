// 부모 화면: PIN(처음 0000) → 소리·하루 한도·PIN 바꾸기·기록 요약·계정 연결·초기화
import { el, esc, homeButton, wireGo, toast } from '../ui.js';
import { store, update, daily, resetAll } from '../store.js';
import { DATA } from '../data.js';
import { setEnabled, sfx } from '../sound.js';
import { go } from '../router.js';

export function render(root) {
  let entered = '';
  let resetArmed = false;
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
    const rows = DATA.unit1.stages.map((st, i) => {
      const a = att.filter((x) => x.stage === `u1${st.id}`);
      const first = a.filter((x) => x.ok && x.hint === 0).length;
      const p = (store.state.progress.u1 || {})[st.id] || {};
      const rate = a.length ? Math.round((first / a.length) * 100) : null;
      return `<tr><td>1-${i + 1} ${esc(st.name)}</td><td class="num">${p.tries || 0}</td><td class="num">${a.length}</td><td class="num">${rate === null ? '-' : rate + '%'}</td><td class="num">${'★'.repeat(p.stars || 0) || '-'}</td></tr>`;
    }).join('');
    const wrongs = att.filter((x) => !x.ok || x.hint > 0).slice(-6).reverse().map((x) => {
      const [type, n] = String(x.q).split(':');
      const label = { fill: `둥지 ${n}개 → 10 채우기`, pair: `${n}의 짝꿍`, flash: `${n}개 보고 빈칸 수`, zeroOne: `${n === '0' ? '0' : '1'} 둥지 고르기` }[type] || x.q;
      const d = new Date(x.at);
      return `<li>${esc(label)} <span class="muted">· 힌트 ${x.hint}단계 · ${d.getMonth() + 1}/${d.getDate()}</span></li>`;
    }).join('');
    return `<table class="stats"><thead><tr><th>스테이지</th><th>판</th><th>문제</th><th>바로 정답</th><th>별</th></tr></thead><tbody>${rows}</tbody></table>
      <h3>최근에 어려워한 문제</h3>${wrongs ? `<ul class="wrongs">${wrongs}</ul>` : '<p class="muted">아직 없어요</p>'}`;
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
        <label class="set-row"><span>하루 한도 켜기</span><input type="checkbox" id="limitOn" ${st.limitOn ? 'checked' : ''}></label>
        <div class="set-row"><span>하루 공부 시간</span><span class="stepper"><button class="btn small-btn" data-step="playMin:-5">-</button><b>${st.playMin}분</b><button class="btn small-btn" data-step="playMin:5">+</button></span></div>
        <div class="set-row"><span>하루 알 뽑기</span><span class="stepper"><button class="btn small-btn" data-step="drawMax:-1">-</button><b>${st.drawMax}번</b><button class="btn small-btn" data-step="drawMax:1">+</button></span></div>
        <p class="muted">오늘: 공부 ${Math.round(d.playMs / 60000)}분 · 알 뽑기 ${d.draws}번 (한도는 꺼져 있으면 적용 안 돼요)</p>
        <div class="set-row"><span>새 비밀번호</span><span class="row"><input id="newPin" inputmode="numeric" maxlength="4" pattern="[0-9]*" placeholder="4자리"><button class="btn small-btn" id="savePin">바꾸기</button></span></div>
        <h2>계정</h2>${acct}
        <button class="btn" id="reset">기록 모두 지우기</button>
      </div>
      <div class="card"><h2>학습 기록</h2>${statsHTML()}</div>
    </div>`;
    body.querySelector('#sound').addEventListener('change', (e) => { update({ 'settings/sound': e.target.checked }); setEnabled(e.target.checked); });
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
