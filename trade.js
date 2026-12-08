(() => {
  'use strict';
  const E = window.GalpiTradeEngine, P = window.GalpiTradePractice, D = window.GalpiTradeData;
  const L = window.GalpiTradeLearning, W = window.GalpiTradeWorkshop, U = window.GalpiLabUI;
  const C = window.GalpiTradeCases;
  const host = () => document.querySelector('#content');
  const { countries, goods } = D;
  const m = {
    tab:0, teacher:false, stage:0, lessonReveal:false, learning:L.initial(),
    free:{preset:0, costs:D.costs.map(row => [...row]), hours:[24,24], share:[0,100], exporter:1, ratio:1, quantity:4, traded:false},
    case:0, cases:C.map(() => ({initial:'',final:'',evidence:[],reason:''})), quiz:null, completed:null, showResults:false
  };
  const { fraction, table, dataRows, country, good } = L;
  const btn = (text, action, extra = '') => `<button class="btn" type="button" data-tl="${action}" ${extra}>${text}</button>`;
  const fmt = value => fraction(E.text(value));
  const revealed = stage => !m.teacher || m.stage >= stage;

  function field(label, key, value, min, max, step = 1) {
    return `<label class="tr-input">${label}<input type="number" data-tl-input="${key}" value="${value ?? ''}" min="${min}" max="${max}" step="${step}" inputmode="${step < 1 ? 'decimal' : 'numeric'}"></label>`;
  }

  function exchangeControls(s) {
    return `<div class="tr-grid tr-input-pair">${field('X재 1개와 바꿀 Y재 수량', 'free.ratio', s.ratio, .25, 4, .01)}
      ${field('보낼 X재 수량', 'free.quantity', s.quantity, 0, 1000, .01)}</div>
      <label class="tr-input">교환 비율 조절<input type="range" data-tl-input="free.ratio" min=".25" max="4" step=".01" value="${s.ratio ?? 1}"></label>
      ${btn('교환 확인', 'free-trade')}`;
  }

  function opportunity(costs) {
    const c = E.conditions(costs);
    if (!revealed(1)) return '<p class="tr-takeaway">기회비용을 먼저 예측해 보세요.</p>';
    const results = c.oc.map(row => row.map((v, j) => `${goods[1-j]} ${E.text(v)}개`));
    return table({title:'나라별 기회비용', headers:['X재 1개', 'Y재 1개'], rows:dataRows(results)}) +
      (revealed(2) ? `<p class="tr-takeaway">${c.comparative[0] === null ?
        '같은 재화의 기회비용이 두 나라에서 같아요.' :
        goods.map((item, i) => `${good(i, item)} ${country(c.comparative[i])}`).join(' · ') + '이 각각 비교 우위를 가져요.'}</p>` : '');
  }

  function ppf(costs, hours, production, after) {
    return `<div class="tr-ppf-grid">${production.map((p, i) => {
      const limits = costs[i].map(cost => E.F(hours[i], cost));
      const axes = limits.map((v, j) => 1.16 * Math.max(E.num(v), after ? E.num(after[i][j]) : 0));
      const x = v => 48 + E.num(v) / axes[0] * 239, y = v => 163 - E.num(v) / axes[1] * 119;
      return `<figure class="tr-ppf"><figcaption>${country(i)} <span>생산 가능 그래프</span></figcaption>
        <svg viewBox="0 0 316 195" role="img" aria-label="${countries[i]} 생산 가능선과 생산점${after ? ', 교역 후 소비점' : ''}">
        <path d="M48 30V163H294" fill="none" stroke="#71847b"/>
        <path d="M48 ${y(limits[1])}L${x(limits[0])} 163" fill="none" stroke="#31577a" stroke-width="2.5"/>
        <text x="5" y="19">Y재</text><text x="282" y="187">X재</text><text x="34" y="183">0</text>
        <circle cx="${x(p[0])}" cy="${y(p[1])}" r="5" fill="#31577a" stroke="white"/>
        ${after ? `<path d="M${x(after[i][0])} ${y(after[i][1])-7}l7 7-7 7-7-7z" fill="#77551F" stroke="white"/>` : ''}
        </svg><p class="tr-note">최대 X재 ${fmt(limits[0])}개, Y재 ${fmt(limits[1])}개<br>● 생산량 X재 ${fmt(p[0])}개, Y재 ${fmt(p[1])}개
        ${after ? `<br>◆ 교역 후 소비량 X재 ${fmt(after[i][0])}개, Y재 ${fmt(after[i][1])}개` : ''}</p></figure>`;
    }).join('')}</div>`;
  }

  function outcome(s, p, r) {
    if (!s.traded) return '<p class="tr-note">교환을 확인하면 그래프에 교역 후 소비점이 추가돼요.</p>';
    if (!r.possible) return `<p class="tr-feedback is-wrong" role="status">이 조건으로 교환할 재화가 부족해요. ${countries[s.exporter]}의 X재는 ${fmt(r.maxX)}개, ${countries[1-s.exporter]}의 Y재는 ${fmt(r.maxY)}개까지 보낼 수 있어요.</p>`;
    if (!revealed(3)) return '<p class="tr-takeaway">교역 후 각 나라의 소비량을 예상해 보세요.</p>';
    const show = row => `X재 ${E.text(row[0])}개 · Y재 ${E.text(row[1])}개`;
    return `<p class="tr-takeaway">${countries[s.exporter]} → X재 ${fmt(r.q)}개 → ${countries[1-s.exporter]}<br>
      ${countries[s.exporter]} ← Y재 ${fmt(r.y)}개 ← ${countries[1-s.exporter]}</p>` +
      table({title:'교역 전후 수량', headers:['교역 전 생산·소비량','교역 후 소비량'],
        rows:r.after.map((row, i) => [countries[i], show(p[i]), show(row)])}, {items:false}) +
      `<p class="tr-note">두 나라가 보유한 재화의 총량은 교역 전후에 같아요. 그래프에서 ◆가 생산 가능선 바깥에 있다면 같은 노동시간으로 스스로 만들 수 없었던 수량을 소비하는 경우예요.</p>`;
  }

  function freeAnalysis() {
    const s = m.free;
    let production, oc;
    try {
      oc = opportunity(s.costs);
      production = E.production(s.costs, s.hours, s.share);
    } catch (err) {
      return {opportunity:oc ?? `<p class="tr-feedback is-wrong" role="status">${err.message}</p>`,
        production:oc ? `<p class="tr-feedback is-wrong" role="status">${err.message}</p>` : '', outcome:''};
    }
    try {
      const r = E.exchange(s.costs, production, s.exporter, s.ratio, s.quantity);
      const after = s.traded && r.possible && revealed(3) ? r.after : null;
      return {opportunity:oc, production:ppf(s.costs, s.hours, production, after), outcome:outcome(s, production, r)};
    } catch (err) {
      return {opportunity:oc, production:ppf(s.costs, s.hours, production), outcome:`<p class="tr-feedback is-wrong" role="status">교역 조건을 확인해요. ${err.message}</p>`};
    }
  }

  function explanation(q) {
    const trade = q.trade;
    return `<div class="tr-answer-steps"><h4>풀이 과정</h4><ol>${q.steps.map(line => `<li>${fraction(line.replace(' > ', ' &gt; '))}</li>`).join('')}</ol>
      ${trade ? `<div class="tr-grid">${table({title:'특화 이후 생산량', unit:'개', rows:dataRows(trade.production)})}
        ${table({title:'교역 이후 소비량', unit:'개', rows:dataRows(trade.consumption)})}</div>${L.tradeFlow(trade)}` : ''}</div>`;
  }

  function practiceBase() {
    const qz = m.quiz;
    if (qz && !m.showResults) {
      const q = qz.questions[qz.index], correct = qz.selected === q.correct;
      const choices = q.options.map((x, i) => U.choice({text:fraction(x),index:i,selected:qz.selected === i,
        checked:qz.checked,correct:i === q.correct,attributes:`data-tl="answer" data-i="${i}"`})).join('');
      const boardKey = window.GalpiBoardStore.questionKey(q);
      const feedback = qz.checked ? `<p role="status" class="tr-feedback ${correct ? 'is-correct' : 'is-wrong'}">${correct ? '✓ 맞았어요.' : '× 정답은 ' + (q.correct+1) + '번이에요.'}</p>` : '';
      return `<section class="learning-question-card tr-question" data-board-question="${boardKey}"><header class="learning-question-meta">
        <span>${qz.review ? '오답 다시 풀기' : '기초 연습'} <strong>${qz.index + 1} / ${qz.questions.length}</strong></span><span>${q.topic}</span></header>
        <div class="tr-question-grid">
        <div class="tr-question-data"><p class="tr-conditions">${q.conditions}</p>${table(q.table)}
        ${q.statements ? `<ol class="tr-statements">${q.statements.map((line, i) => `<li><b>${['ㄱ','ㄴ','ㄷ','ㄹ'][i]}.</b> ${fraction(line)}</li>`).join('')}</ol>` : ''}</div>
        <div class="tr-question-answer"><h3 class="tl-question" tabindex="-1">${q.prompt}</h3>
        <div class="learning-choices" role="group" aria-label="답 선택">${choices}</div>
        <div class="tr-actions">${qz.checked ? btn(qz.index + 1 === qz.questions.length ? '학습 결과 보기' : '다음 문제 →','next') :
          btn('정답 확인','grade',qz.selected === null ? 'disabled' : '') + (m.teacher ? L.button(qz.revealed ? '풀이 가리기' : '풀이 공개', 'practice-reveal') : '')}</div>
        ${feedback}</div></div>${qz.checked || (m.teacher && qz.revealed) ? explanation(q) : ''}
        ${m.completed ? `<div class="tr-actions">${L.button('이전 학습 결과 보기','results')}</div>` : ''}</section>`;
    }
    if (m.completed) {
      const r = m.completed;
      const wrong = r.questions.filter((_, i) => !r.answers[i]);
      const weak = [...new Set(wrong.map(q => q.topic))];
      const goodTopics = [...new Set(r.questions.filter((_, i) => r.answers[i]).map(q => q.topic))].filter(t => !weak.includes(t));
      return U.result({record:{session:r,kind:'기초 연습',teacher:m.teacher,retry:!!r.review,complete:true,
        items:r.questions.map((q, i) => ({label:i+1,correct:r.answers[i] === true,detail:q.topic}))},
        title:'무역의 갈피',score:r.answers.filter(Boolean).length,total:r.questions.length,
        good:goodTopics.join(' · ') || '다시 풀며 개념을 확인해 보세요.',
        weak:weak.join(' · ') || '이번 세트에서 틀린 문제가 없습니다.',
        actions:m.showResults && qz ? btn('풀던 문제 이어하기','resume') :
          `${wrong.length ? btn('틀린 문제 다시 풀기','retry') : ''}${btn('새로운 문제 풀기','new')}${btn('자유 무역 실험으로 돌아가기','tab','data-i="2" data-jump')}`});
    }
    return `<section class="tr-lesson"><header class="tr-heading"><h2>자료를 읽고 무역의 원리를 적용해 볼까요?</h2>
      <p>절대 우위부터 특화 이후의 생산량과 교역 후 소비량까지 7문제로 확인해요.</p></header>${btn('7문제 시작하기','new')}</section>`;
  }

  function teacher() {
    let action = '';
    if (m.teacher && (m.tab === 1 || (m.tab === 0 && [1,2].includes(m.learning.scene)))) {
      action = L.button(m.lessonReveal ? '현재 단계 가리기' : '현재 단계 공개','lesson-reveal');
    }
    if (m.teacher && m.tab === 2) {
      action = L.button(['기회비용 공개','비교 우위 공개','무역 결과 공개','다시 가리기'][m.stage],m.stage < 3 ? 'reveal' : 'hide');
    }
    return `<div class="ex-predict">${window.GalpiCurriculum.teacher('trade','data-tl-teacher',m.teacher)}${action}</div>`;
  }

  function scrollActiveTab() {
    const tabs = host().querySelector('.trade .tl-tabs');
    if (!tabs || tabs.scrollWidth <= tabs.clientWidth) return;
    const active = tabs.querySelector('[aria-selected=true]');
    const start = tabs.getBoundingClientRect().left;
    const tab = active.getBoundingClientRect();
    tabs.scrollLeft += tab.left - start - (tabs.clientWidth - tab.width) / 2;
  }

  function render(focus = '') {
    const menuOpen = host().querySelector('.tr-display-tools')?.open || false;
    const openDetails = [...host().querySelectorAll('.tr-optional')].map(el => el.open ? el.querySelector('summary').textContent : '');
    const screen = host().querySelector('.tr-lesson')?.dataset.boardScreen;
    const panels = [
      () => L.compare(m), () => L.book(m), () => W.free(m, field, exchangeControls, freeAnalysis()), () => W.cases(m,C),
      () => window.GalpiExamPractice.wrap('trade', practiceBase(), m.teacher)
    ];
    host().innerHTML = `<section class="trade expansion learning-v2" data-trade-renewal><div class="ex-top"><button class="btn" data-action="goHome">← 전체 콘텐츠</button>${teacher()}</div>
      ${U.header('trade','무역의 갈피','더 잘 만드는 나라가 있는데, 왜 서로 무역할까요?')}
      ${U.navigation('trade',m.tab,m.completed ? [4] : [])}
      <div class="tr-view-tools"><details class="tr-display-tools" ${menuOpen ? 'open' : ''}><summary>화면 도구</summary></details>
      <div class="tr-tool-actions"><div class="tr-mobile-board">${L.button('판서하기','open-board')}</div><div data-classroom-slot></div></div></div>
      <div id="tl-panel" role="tabpanel" aria-labelledby="tl-tab-${m.tab}">${panels[m.tab]()}</div></section>`;
    if (screen && screen === host().querySelector('.tr-lesson')?.dataset.boardScreen) {
      host().querySelectorAll('.tr-optional').forEach(el => {
        if (openDetails.includes(el.querySelector('summary').textContent)) el.open = true;
      });
    }
    U.mount(host());
    scrollActiveTab();
    if (focus) host().querySelector(focus)?.focus({preventScroll:true});
  }

  function open() {
    document.body.classList.remove('teacher-mode');
    setNav('social');
    location.hash = 'trade';
    render();
    host().focus();
    window.scrollTo(0,0);
  }

  function start(questions, review = false) {
    m.quiz = {review,questions,index:0,selected:null,checked:false,revealed:false,answers:[]};
    m.showResults = false;
    render('.tl-question');
  }

  function setTab(i, jump = false) {
    m.tab = i;
    m.lessonReveal = false;
    render(`#tl-tab-${i}`);
    if (jump) document.querySelector('#tl-panel')?.scrollIntoView({block:'start',behavior:'instant'});
  }

  function updateOutput() {
    const current = freeAnalysis();
    for (const [id,key] of [['tl-opportunity','opportunity'],['tl-production','production'],['tl-output','outcome']]) {
      const element = document.getElementById(id);
      if (element) element.innerHTML = current[key];
    }
    const reveal = host().querySelector('[data-tl=hide], [data-tl=reveal]');
    if (reveal && m.stage === 0) {
      reveal.dataset.tl = 'reveal';
      reveal.textContent = '기회비용 공개';
    }
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-trade-renewal] [data-tl]');
    if (!button) return;
    const action = button.dataset.tl, i = Number(button.dataset.i), qz = m.quiz;
    const learning = L.handle(m, action, button);
    if (learning.handled) {
      if (learning.render !== false) render(learning.focus);
      if (button.hasAttribute('data-jump')) host().querySelector('.tr-scene-nav')?.scrollIntoView({block:'start',behavior:'instant'});
      return;
    }
    const selector = `[data-tl="${action}"]${button.dataset.i === undefined ? '' : `[data-i="${i}"]`}`;
    switch (action) {
      case 'tab': setTab(i, button.hasAttribute('data-jump')); return;
      case 'open-board': document.querySelector('.galpi-board [data-board-action="open"]:not([hidden])')?.click();
        document.querySelector('.galpi-board .board-panel:not([hidden]) button')?.focus({preventScroll:true});
        return;
      case 'free-trade':
        m.free.traded = true;
        updateOutput();
        document.querySelector('#tl-output')?.focus({preventScroll:true});
        document.querySelector('#tl-output')?.scrollIntoView({block:'nearest',behavior:'instant'});
        return;
      case 'reveal': m.stage = Math.min(3, m.stage+1); render('[data-tl=reveal], [data-tl=hide]'); return;
      case 'hide': m.stage = 0; render('[data-tl=reveal]'); return;
      case 'preset': {
        const preset = D.presets[i];
        m.free = {preset:i,costs:preset.costs.map(row => [...row]),hours:[24,24],share:[...preset.share],
          exporter:preset.exporter,ratio:preset.ratio,quantity:4,traded:false};
        m.stage = 0;
        break;
      }
      case 'case': m.case = i; break;
      case 'new': start(P.generate()); return;
      case 'retry': start(m.completed.questions.filter((_, j) => !m.completed.answers[j]), true); return;
      case 'answer': if (qz && !qz.checked) qz.selected = i; break;
      case 'practice-reveal': if (qz && m.teacher) qz.revealed = !qz.revealed; break;
      case 'grade':
        if (!qz || qz.selected === null || qz.checked) return;
        qz.checked = true;
        qz.answers[qz.index] = qz.selected === qz.questions[qz.index].correct;
        render('[data-tl=next]');
        return;
      case 'next':
        if (!qz?.checked) return;
        if (++qz.index === qz.questions.length) {
          m.completed = {questions:qz.questions,answers:qz.answers,review:qz.review};
          m.quiz = null;
        } else {
          qz.selected = null;
          qz.checked = false;
          qz.revealed = false;
        }
        render('.tl-question, [data-tl="new"]');
        return;
      case 'results': m.showResults = true; break;
      case 'resume': m.showResults = false; render('.tl-question'); return;
      default: return;
    }
    render(selector);
  });

  function changedFree() {
    m.stage = 0;
    m.free.preset = null;
    host().querySelectorAll('.tl-presets [aria-pressed]').forEach(button => button.setAttribute('aria-pressed','false'));
    const note = host().querySelector('.tg-presets-note');
    if (note) note.textContent = '직접 바꾼 조건으로 실험하고 있어요.';
    updateOutput();
  }

  document.addEventListener('input', event => {
    const input = event.target;
    if (input.matches('[data-tl-input]')) {
      const parts = input.dataset.tlInput.split('.');
      let target = m;
      for (const part of parts.slice(0,-1)) target = target[part];
      target[parts.at(-1)] = input.value === '' ? null : Number(input.value);
      input.setAttribute('aria-invalid',String(input.value === '' || !input.validity.valid));
      host().querySelectorAll(`[data-tl-input="${input.dataset.tlInput}"]`).forEach(peer => {
        if (peer !== input) peer.value = input.value;
      });
      changedFree();
    }
    if (input.matches('[data-tl-reason]')) m.cases[m.case].reason = input.value;
  });

  document.addEventListener('change', event => {
    const input = event.target;
    if (input.matches('[data-tl-teacher]')) {
      m.teacher = input.checked;
      m.stage = 0;
      m.lessonReveal = false;
      render('[data-tl-teacher]');
    }
    if (input.matches('[data-tl-exporter]')) {
      m.free.exporter = Number(input.value);
      changedFree();
    }
    if (input.matches('[data-tl-case-select]')) {
      const key = input.dataset.tlCaseSelect;
      m.cases[m.case][key] = input.value;
      render(`[data-tl-case-select="${key}"]`);
    }
    if (input.matches('[data-tl-evidence]')) {
      const s = m.cases[m.case], value = input.dataset.tlEvidence;
      s.evidence = input.checked ? [...new Set([...s.evidence,value])] : s.evidence.filter(x => x !== value);
    }
  });

  document.addEventListener('keydown', event => {
    const tab = event.target.closest('.trade .tl-tabs [role=tab]');
    if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    event.preventDefault();
    setTab(event.key === 'Home' ? 0 : event.key === 'End' ? 4 : (Number(tab.dataset.i) + (event.key === 'ArrowRight' ? 1 : 4)) % 5);
  });
  document.addEventListener('DOMContentLoaded', () => host().addEventListener('galpi:layoutchange',scrollActiveTab));
  window.addEventListener('resize',scrollActiveTab);
  window.GalpiTrade = {open,snapshot:() => JSON.parse(JSON.stringify(m))};
  document.addEventListener('DOMContentLoaded',() => {if (location.hash === '#trade') open();});
})();
