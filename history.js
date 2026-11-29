(() => {
  'use strict';
  const D = window.GalpiHistoryData, V = window.GalpiHistoryViz;
  const host = () => document.querySelector('#content');
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const btn = (text, action, attrs = '') => `<button type="button" class="btn" data-hl="${action}" ${attrs}>${text}</button>`;
  const qs = rotation => ({ order: [0, 1, 2].map(i => (i + rotation) % 3), selected: null, attempts: 0, resolved: false, correct: false, missed: false, message: '' });
  const scenes = [
    [['concept', '개념과 자료'], ['data', '자료 탐구'], ['summary', '핵심 정리'], ['practice', '문제 풀기']],
    [['concept', '석유 파동'], ['lows', '3저 호황'], ['data', '무역 수지'], ['summary', '핵심 정리'], ['practice', '문제 풀기']],
    [['concept', '위기의 원인'], ['data', '경제와 일자리'], ['summary', '핵심 정리'], ['practice', '문제 풀기']],
    [['concept', '성과와 한계'], ['data', '역사 자료 탐구'], ['summary', '핵심 정리'], ['practice', '문제 풀기'], ['writing', '의견 작성']]
  ];
  const tones = ['blue', 'gold', 'lav', 'rose'];
  const draft = () => ({ initial: '', evidence: [], reason: '', counter: '', final: '', checks: [] });
  const topicState = (topic, i) => ({
    scene: 'concept',
    prediction: null,
    hide: false,
    questionIndex: 0,
    practiceOpen: false,
    questions: topic.questions.map((_, index) => qs((i + index) % 3)),
    dataQuestion: i < 3 ? qs([1, 2, 1][i]) : null
  });
  const m = {
    resultSession: {},
    topic: 0,
    teacher: false,
    reveal: false,
    results: false,
    copy: '',
    topics: D.topics.map(topicState),
    industry: { first: 1, second: 3, graph: 'donut' },
    crisis: { metric: 'growth', year: 1998 },
    growth: { theme: 0, judgments: [draft(), draft()], sentences: ['', '', ''], completed: false }
  };
  const currentTopic = () => m.topics[m.topic];
  const canReveal = () => !m.teacher || m.reveal;
  function sourceLinks(keys) { return `<details class="hl-sources"><summary>역사 설명의 출처 보기</summary>${keys.map(key => { const s = D.sources[key]; return `<a href="${s.url}" target="_blank" rel="noopener">${s.label} ↗</a>`; }).join('')}<p>설명·도식은 학습을 위해 새로 작성한 요약입니다. 원문 사료의 직접 인용이나 실제 자금 규모를 나타내지 않습니다.</p></details>`; }
  function qMarkup(q, state, key) {
    const parts = key.split('-'), basicQuestion = parts[0] === 'b';
    const label = basicQuestion ? `개념 확인 ${+parts[2] + 1} / 3` : '자료 해석 · 개념 확인';
    const status = !state.message ? '' : !canReveal() ? 'waiting' : state.correct ? 'correct' : 'retry';
    return `<section class="hl-question" data-board-question="${key}" data-feedback="${status}"><p class="hl-question-label">${label}</p><h3 tabindex="-1" id="hl-question-title">${q.prompt}</h3><p class="hl-answer-instruction">답을 하나 고른 뒤 선택을 확인하세요.</p><div class="hl-answer-grid">${state.order.map((index, option) => btn(`<span class="hl-choice-number" aria-hidden="true">${option + 1}</span><span>${q.options[index]}</span>`, 'answer', `data-key="${key}" data-value="${option}" aria-pressed="${state.selected === option}" ${state.resolved ? 'disabled' : ''}`)).join('')}</div>${!state.resolved ? btn('선택 확인하기', 'check', `data-key="${key}"`) : btn('같은 개념 다시 확인하기', 'retry', `data-key="${key}"`)}${state.message ? `<div class="hl-feedback" role="status"><strong>${status === 'waiting' ? '교사 공개 대기' : status === 'correct' ? '✓ 정답입니다' : '↻ 다시 생각해 보세요'}</strong><p>${!canReveal() ? '확인한 결과를 교사가 공개합니다.' : esc(state.message)}</p></div>` : ''}${state.resolved && canReveal() ? `<details ${state.correct ? '' : 'open'}><summary>정확한 관계 확인하기</summary><p>${q.explain}</p></details>` : ''}</section>`;
  }
  function currentQuestion(key) {
    const [mode, topic, index] = key.split('-');
    if (mode === 'b') return [D.topics[+topic].questions[+index], m.topics[+topic].questions[+index]];
    const questions = [
      { prompt: '1962년과 1982년 중화학 공업 비중의 차이는?', options: ['26.5%p 증가', '26.5% 감소', '절대 생산량이 반드시 26.5배 증가'], correct: 0, hint: '55.1에서 28.6을 빼세요. 비중의 차이는 퍼센트포인트(%p)입니다.', explain: '55.1% − 28.6% = 26.5%p입니다. 비중 증가만으로 절대 생산량의 증가 폭을 알 수는 없습니다.' },
      { prompt: '제공된 무역 수지 자료에서 적자에서 흑자로 바뀐 첫해는?', options: ['1986년', '1983년', '1990년'], correct: 0, hint: '0보다 작은 값에서 0보다 큰 값으로 바뀐 곳을 찾아보세요.', explain: '1985년 −8.52억 달러에서 1986년 +31.30억 달러로 전환됩니다. 이 계열은 경상 수지가 아닌 무역 수지입니다.' },
      { prompt: '1996년 대비 1998년 실업자 수의 변화는?', options: ['1,055천 명 증가', '1,055% 증가', '성장률과 실업자 수의 단위가 같음'], correct: 0, hint: '1,490에서 435를 빼고 표의 단위인 천 명을 붙이세요.', explain: '1,490 − 435 = 1,055천 명, 즉 105만 5천 명 증가입니다. 성장률(%)과 인원(천 명)은 별개의 지표입니다.' }
    ];
    return [questions[+topic], m.topics[+topic].dataQuestion];
  }
  function sceneHeading(kicker, title) {
    const active = currentTopic().scene;
    const controls = scenes[m.topic].filter(([key]) => key !== 'writing' && key !== 'practice' && (m.topic !== 0 || key !== 'data'));
    const activeTab = m.topic === 0 && active === 'data' ? 'concept' : active;
    return `<header class="hl-lesson-heading" data-history-tone="${tones[m.topic]}">
      <div><p class="hl-lesson-kicker">${kicker}</p><h2 id="hl-scene-title" tabindex="-1">${title}</h2></div>
      <nav class="hl-graph-controls" aria-label="학습 장면">${controls.map(([key, label]) => btn(label, 'scene', `data-value="${key}" aria-current="${activeTab === key ? 'page' : 'false'}"`)).join('')}</nav>
    </header>`;
  }
  function historicalPhoto(file, alt, label, url) {
    return `<figure class="hl-archive-photo">
      <button type="button" class="hl-photo-zoom" data-hl="material" data-src="assets/history/${file}" data-title="${esc(label)}" data-alt="${esc(alt)}" aria-label="${esc(alt)} · 사진 크게 보기">
        <img src="assets/history/${file}" alt="" decoding="async">
      </button>
      <figcaption><a href="${url}" target="_blank" rel="noopener">${label} ↗</a></figcaption>
    </figure>`;
  }
  function oilOverview() {
    return `<section class="hl-lesson-scene hl-oil-scene" data-board-anchor="oil-shocks">
      ${sceneHeading('02 국제 경제', '1970년대, 석유가 경제를 흔들다')}
      <div class="hl-spread hl-oil-spread">
        ${historicalPhoto('portland-1973.jpg', '미국 주유소에 휘발유 부족을 알리는 안내판이 걸려 있다', '1973년 미국 오리건주 주유소 · David Falconer, 미국 국립문서기록관리청', 'https://commons.wikimedia.org/wiki/File:GASOLINE_SHORTAGE_-_NARA_-_548053.jpg')}
        <div class="hl-oil-years">
          <section data-history-tone="gold"><strong class="hl-era-year">1973</strong><div><h3>제1차 석유 파동</h3><p>제4차 중동 전쟁과 산유국의 석유 공급 제한으로 국제 유가가 급등했어요.</p></div></section>
          <section data-history-tone="rose"><strong class="hl-era-year">1979</strong><div><h3>제2차 석유 파동</h3><p>이란 혁명 등으로 석유 공급이 불안해지면서 국제 유가가 다시 급등했어요.</p></div></section>
        </div>
      </div>
      <div class="hl-scene-takeaway">
        <ol class="hl-oil-chain" aria-label="유가 상승이 물가에 미치는 경로">
          ${['유가 상승', '수입 에너지 비용 증가', '생산비 부담 증가', '물가 상승 압력'].map((label, i) => `<li data-history-tone="${i < 2 ? 'gold' : 'rose'}"><span>${label}</span></li>`).join('')}
        </ol>
        <p>석유를 수입하던 한국은 에너지 비용 상승과 세계 경기 침체의 영향을 받았어요. 1970년대 말에는 국내 중화학 공업의 과잉·중복 투자도 부담을 키웠어요.</p>
      </div>
    </section>`;
  }
  function lowsOverview() {
    return `<section class="hl-lesson-scene hl-lows-scene" data-board-anchor="three-lows">
      ${sceneHeading('02 국제 경제', '1980년대, 위기에서 기회로')}
      <div class="hl-three-lows">${D.lows.map((low, i) => `<article data-history-tone="${['gold', 'blue', 'lav'][i]}">
        <h3>${low.title}</h3>
        <p>${low.change}</p>
        <p class="hl-low-effect"><span aria-hidden="true">↓</span> <strong>${low.effect}</strong></p>
        <p>${low.context}</p>
      </article>`).join('')}</div>
      <div class="hl-scene-takeaway">
        <h3>수출 확대와 경제 성장</h3>
        <p>3저와 함께 국내 경제 안정화 정책, 수출 산업의 성장, 해외 수요가 작용했어요.</p>
      </div>
    </section>`;
  }
  function prediction(topic, state) {
    return `<details class="hl-scene-prediction"${state.prediction === null ? '' : ' open'}>
      <summary>생각 열기 · ${topic.intro}</summary>
      <div class="hl-answer-grid">${topic.predictions.map((text, option) => btn(text, 'predict', `data-value="${option}" aria-pressed="${state.prediction === option}"`)).join('')}</div>
    </details>`;
  }
  function crisisOverview(explanations = true) {
    const labels = ['해외 자금 차입', '기업 부실과 금융 불안', '해외 자금 회수', '당장 갚을 외화 부족', 'IMF 금융 지원 요청'];
    const replies = [
      '기업과 금융기관이 외화를 빌렸어요. 만기가 짧은 빚은 빨리 갚거나 다시 빌려야 했어요.',
      '빚이 많은 기업들이 잇따라 부도나자, 돈을 빌려준 금융기관도 흔들렸어요.',
      '아시아 금융위기가 퍼지자 해외 금융기관이 돈을 회수하고 만기 연장을 꺼렸어요.',
      '갚을 날짜가 다가오는 외채에 비해, 바로 쓸 수 있는 외화를 구하기 어려웠어요.',
      '정부가 IMF에 자금 지원을 요청했어요. 지원 합의에는 금융·기업의 구조 조정이 포함됐어요.'
    ];
    const phases = ['blue', 'gold', 'lav', 'rose', 'green'];
    return `<section class="hl-lesson-scene hl-crisis-scene" data-board-anchor="crisis-overview">
      ${sceneHeading('03 외환위기', '왜 한국은 IMF에 도움을 요청했을까?')}
      <ol class="hl-crisis-chain" aria-label="외환위기로 이어진 다섯 단계">
        ${D.crisisFlow.map((phase, index) => `<li data-history-tone="${phases[index]}">
          <span class="hl-flow-index">0${index + 1}</span>
          <h3>${labels[index]}</h3>
          ${explanations ? `<p>${replies[index]}</p><details><summary aria-label="${phase.title} 자세히 보기">한 단계 더 보기</summary><p>${phase.text}</p></details>` : ''}
        </li>`).join('')}
      </ol>
      <div class="hl-crisis-evidence">
        <section class="hl-crisis-terms" aria-labelledby="hl-crisis-terms">
          <h3 id="hl-crisis-terms">핵심 용어</h3>
          <dl><div><dt>외채</dt><dd>해외에 갚아야 할 빚. 여기서는 특히 외화로 갚아야 하는 빚이 중요해요.</dd></div>
          <div><dt>외환 보유액</dt><dd>중앙은행 등 통화 당국이 대외 지급에 쓸 수 있도록 보유한 준비 자산.</dd></div>
          <div><dt>IMF</dt><dd>국제 통화 기금. 외화 지급에 어려움을 겪는 회원국에 자금 등을 지원해요.</dd></div></dl>
        </section>
        <aside class="hl-crisis-record" aria-labelledby="hl-crisis-record">
          <p class="hl-lesson-kicker">1997년 12월 3일 · 실제 사료</p>
          <h3 id="hl-crisis-record">한국 정부의 IMF 제출 의향서</h3>
          <p>정부와 한국은행이 IMF에 전달한 문서예요. 외환 보유액 확충과 금융 부문 개혁 등 위기 대응 계획을 담았어요.</p>
          <a href="https://contents.history.go.kr/front/hm/view.do?levelId=hm_156_0040" target="_blank" rel="noopener">국사편찬위원회 한국어 사료 ↗</a>
          <a href="https://www.imf.org/external/np/loi/120397.htm" target="_blank" rel="noopener">IMF 원문 ↗</a>
        </aside>
      </div>
    </section>`;
  }
  function industryComparison(explanations = true) {
    return `<section class="hl-lesson-scene hl-industry-scene" data-board-anchor="industry-history">
      ${sceneHeading('01 산업화', '옷을 만들던 나라에서, 배를 만드는 나라로')}
      <div class="hl-spread hl-industry-compare">
        <article data-history-tone="blue">
          ${historicalPhoto('textile-1976.jpg', '방적공장의 기계와 생산 라인', '방적공장, 1976 · e영상역사관', 'https://www.ehistory.go.kr/view/photo?mediadtl=3369&mediaid=18&mediasrcgbn=BK')}
          <div><p class="hl-lesson-kicker">1960년대</p><h3>경공업 중심 수출</h3>
          ${explanations ? '<p>섬유·의류·가발·신발 등 소비재를 만들어 수출했어요.</p><div class="hl-tags"><span>노동 집약적</span><span>소비재</span></div><p class="hl-small">사진은 1976년 경공업 참고 사례예요.</p>' : ''}</div>
        </article>
        <article data-history-tone="green">
          ${historicalPhoto('ulsan-1975.jpg', '울산 현대조선소에서 촬영한 23만 톤급 유조선', '울산 현대조선소, 1975 · e영상역사관', 'https://www.ehistory.go.kr/view/photo?mediadtl=3310&mediaid=18&mediasrcgbn=BK')}
          <div><p class="hl-lesson-kicker">1970년대</p><h3>중화학 공업 육성</h3>
          ${explanations ? '<p>철강·조선·기계 등 큰 설비와 자본이 필요한 산업을 키웠어요.</p><div class="hl-tags"><span>자본·기술</span><span>산업 기반</span></div>' : ''}</div>
        </article>
      </div>
    </section>`;
  }
  function yearOptions(rows, selected) { return rows.map((r, i) => `<option value="${i}" ${selected === i ? 'selected' : ''}>${r[0]}년</option>`).join(''); }
  function industryControls(state) {
    const formats = [['donut', '두 연도 비교'], ['bars', '누적 막대'], ['line', '변화 추이']];
    return `<div class="hl-graph-controls" role="group" aria-label="그래프 유형">${formats.map(([type, label]) =>
      btn(label, 'industry-graph', `data-value="${type}" aria-controls="hl-industry-figure" aria-pressed="${state.graph === type}"`)
    ).join('')}</div>`;
  }
  function industryData() {
    const s = m.industry, first = D.industry[s.first], second = D.industry[s.second];
    const delta = Math.round((second[1] - first[1]) * 10) / 10;
    return `<section class="hl-section" id="hl-industry-data" data-board-anchor="industry-data">
    <h3 tabindex="-1">실제 공업 비중은 얼마나 달라졌을까요?</h3>
    <div class="hl-chart-layout">
      <section class="hl-industry-material" aria-label="산업 구조 그래프">
        <div class="hl-industry-controls">
          ${industryControls(s)}
          <div class="hl-select-row"><label class="ex-field">첫 시점<select data-hl-select="first">${yearOptions(D.industry, s.first)}</select></label><label class="ex-field">두 번째 시점<select data-hl-select="second">${yearOptions(D.industry, s.second)}</select></label></div>
        </div>
        ${V.industryStudy(D.industry, D.sources.industry, [first, second], s.graph)}
      </section>
      <aside class="hl-insight" data-history-tone="blue" aria-label="그래프 해석">
        <div class="hl-industry-result" role="status" aria-atomic="true" data-board-anchor="industry-summary">
          <p class="hl-small">중화학 공업 비중 변화 · ${first[0]} → ${second[0]}</p>
          <strong>${delta > 0 ? '+' : delta < 0 ? '−' : ''}${Math.abs(delta).toFixed(1)}<span>%p</span></strong>
          <p>${second[1].toFixed(1)}% − ${first[1].toFixed(1)}%</p>
        </div>
        <p class="hl-small">%는 전체에서 차지하는 몫이고, %p는 두 비중의 차이예요. 생산량의 변화는 별도 자료가 필요해요.</p>
      </aside>
    </div></section>`;
  }
  function tradeData() {
    const peak = D.trade.reduce((max, row) => row[1] > max[1] ? row : max);
    return `${sceneHeading('02 국제 경제', '수출과 수입의 차이를 읽어보자')}
      <div class="hl-chart-layout">
        <div>${V.metricStudy(D.trade, '무역 수지', '억 달러', D.sources.trade, ['연도', '무역 수지(억 달러)'], D.trade, 2)}</div>
        <aside class="hl-insight" data-history-tone="gold"><h3>무역 수지</h3><p>상품 수출액 − 상품 수입액</p>
          <strong class="hl-big">+${peak[1].toFixed(2)}</strong>
          <p>${peak[0]}년 무역 수지 (억 달러)</p><p class="hl-small">양수는 흑자, 음수는 적자예요. 무역 수지와 경상 수지는 서로 다른 지표입니다.</p>
        </aside>
      </div><p>1980년대 중반에 흑자를 기록한 뒤, 1989~1990년에는 어떻게 달라졌는지 비교해 보세요.</p>
      ${sourceLinks(['oil', 'lows'])}`;
  }
  const crisisMetrics = [
    ['growth', '경제 성장률', 1, '%'], ['rate', '실업률', 2, '%'], ['count', '실업자 수', 3, '천 명']
  ];
  function crisisData() {
    const state = m.crisis, selected = D.crisis.find(row => row[0] === state.year);
    const [, title, index, unit] = crisisMetrics.find(metric => metric[0] === state.metric);
    const rows = D.crisis.map(row => [row[0], row[index]]);
    return `${sceneHeading('03 외환위기', '위기 이후 경제와 일자리는 어떻게 달라졌을까?')}
      <div class="hl-chart-layout">
        <div class="hl-crisis-research-data">
          <div class="hl-graph-controls" role="group" aria-label="지표 선택">${crisisMetrics.map(([key, name]) => btn(name, 'metric', `data-value="${key}" aria-pressed="${key === state.metric}"`)).join('')}</div>
          ${V.metricStudy(rows, title, unit, D.sources.crisis, ['연도', '성장률(%)', '실업률(%)', '실업자(천 명)'], D.crisis, unit === '%' ? 1 : 0, selected[0])}
        </div>
        <aside class="hl-insight" data-history-tone="rose">
          <div class="hl-graph-controls" role="group" aria-label="연도 선택">${D.crisis.map(([year]) => btn(year + '년', 'crisis-year', `data-value="${year}" aria-pressed="${year === state.year}"`)).join('')}</div>
          <div class="hl-crisis-reading" role="status" aria-atomic="true"><h3>${selected[0]}년의 경제와 삶</h3><strong class="hl-big">${selected[3].toLocaleString('ko-KR')}천 명</strong>
          <p>실업자 수 · 실업률 ${selected[2].toFixed(1)}%</p><p>경제 성장률 ${selected[1].toFixed(1)}%</p></div>
        </aside>
      </div>
      <details><summary>위기 극복과 사회의 변화</summary><p>IMF 지원과 경제 구조 조정, 정부와 국민의 대응, 금 모으기 운동 등 여러 노력이 이루어졌습니다. IMF 차입금은 2001년에 조기 상환했지만 회복 과정의 실업과 노동시장 변화도 함께 검토해야 합니다. 금 모으기 운동만으로 모든 외환 문제를 해결한 것은 아닙니다.</p></details>
      ${sourceLinks(['imf', 'repayment'])}`;
  }
  function archiveCards(selected) {
    return `<div class="hl-archive">${D.archive.map((item, i) => `<article data-history-tone="${['blue', 'green', 'gold', 'rose', 'lav', 'rose', 'lav'][i]}">
      ${selected ? `<label class="hl-evidence-label"><input type="checkbox" data-hl-evidence="${item.id}" ${selected.includes(item.id) ? 'checked' : ''}><span>${item.id} · ${item.title}</span></label>` : `<h3>${item.id} · ${item.title}</h3>`}
      <p>${item.text}</p><small>관련 교과서 ${item.pages} · ${item.lens}</small>
      ${item.record ? `<details class="hl-record"><summary>${item.record.title}</summary><p>${item.record.date} · ${item.record.text}</p><a href="${D.sources[item.record.source].url}" target="_blank" rel="noopener">${D.sources[item.record.source].label} 원문 ↗</a><p>${item.record.question}</p></details>` : ''}
      <details><summary>관련 역사 설명의 출처</summary><a href="${D.sources[item.source].url}" target="_blank" rel="noopener">${D.sources[item.source].label} ↗</a></details>
    </article>`).join('')}</div>`;
  }
  function growthConcept() {
    return `<section class="hl-lesson-scene" data-board-anchor="growth-overview">
      ${sceneHeading('04 성장과 삶', '경제가 성장하면 모두의 삶이 나아질까?')}
      <div class="hl-spread">
        <section class="hl-comparison hl-growth-side" data-history-tone="blue"><p class="hl-lesson-kicker">성장의 빛</p><h3>산업과 생활의 발전</h3>
          <dl>
          <div><dt>산업과 수출</dt><dd>산업 구조 발전과 수출 증가</dd></div>
          <div><dt>사회 기반 시설</dt><dd>교통·전력 등 사회 간접 자본 확충</dd></div>
          <div><dt>국민 생활</dt><dd>생활 수준 향상</dd></div>
        </dl></section>
        <section class="hl-comparison hl-growth-side" data-history-tone="rose"><p class="hl-lesson-kicker">성장의 그림자</p><h3>성장 과정의 사회적 부담</h3>
          <dl>
          <div><dt>노동과 권리</dt><dd>저임금과 열악한 노동 환경</dd></div>
          <div><dt>경제력 집중</dt><dd>정경 유착과 독과점 문제</dd></div>
          <div><dt>지역과 환경</dt><dd>농촌·도시 격차와 환경 오염</dd></div>
        </dl></section>
      </div>
      <div class="hl-scene-takeaway"><h3>성장의 이익과 부담은 누구에게 돌아갔을까?</h3><p>성장이 생활을 바꾼 모습과 그 과정에서 나타난 문제를 자료에서 함께 살펴보세요.</p></div>
      <div class="hl-spread hl-growth-photos">
        <div>
          ${historicalPhoto('gyeongbu-1970.jpg', '경부고속도로에서 교통량을 조사하는 사람', '경부고속도로 교통량 조사 · 1970년 7월 19일 · e영상역사관', 'https://www.ehistory.go.kr/view/photo?mediadtl=2719&mediaid=16&mediasrcgbn=BK')}
          <p class="hl-small">개통 직후 고속도로 교통량을 조사하는 장면이에요. 당시 교통 기반 시설이 어떻게 확충됐는지 살펴볼 수 있어요.</p>
        </div>
        <div>
          ${historicalPhoto('cheonggyecheon-clearance.jpg', '서울 청계천 복개공사로 판자촌이 철거되는 모습', '청계천 복개공사와 판자촌 철거 · 1960년 10월 29일 · e영상역사관', 'https://www.ehistory.go.kr/view/photo?mediadtl=1046&mediaid=10&mediasrcgbn=BK')}
          <p class="hl-small">사진은 복개 과정의 철거 장면을 보여 줍니다. 이 장면을 바탕으로 당시 거주 환경과 도시 개발의 영향을 함께 살펴볼 수 있어요.</p>
        </div>
      </div>
      ${sourceLinks(['policy', 'labor'])}
    </section>`;
  }
  function growthData() {
    return `${sceneHeading('04 성장과 삶', '성장의 성과와 한계를 자료로 살펴보자')}
      <p class="ex-caption">각 자료는 학습용 요약입니다. 관련 출처에서 원문을 확인할 수 있습니다.</p>
      ${archiveCards()}
      ${btn('선택 활동 · 자료를 바탕으로 의견 작성', 'scene', 'data-value="writing"')}`;
  }
  const draftThemes = ['국가 주도 경제 개발', '외환위기 극복'];
  const sentencePrompts = ['대한민국 경제 성장의 성과는', '경제 성장 과정에서 발생한 문제는', '두 가지를 함께 고려하면'];
  const draftFields = [
    ['initial', '나의 최초 의견', 800],
    ['reason', '선택한 자료가 내 주장을 뒷받침하는 이유', 1000],
    ['counter', '다른 관점이나 모둠 토론에서 확인한 점', 800],
    ['final', '나의 최종 판단', 1000]
  ];
  function judgmentActivity() {
    const r = m.growth, state = r.judgments[r.theme];
    const field = ([key, label, max]) => `<label class="ex-field">${label}
      <textarea data-hl-draft="${key}" maxlength="${max}">${esc(state[key])}</textarea></label>`;
    return `${sceneHeading('성장과 삶 · 선택 활동', '자료를 바탕으로 내 생각 정리하기')}
      <details><summary>성과와 한계를 세 문장으로 쓰기</summary>
        ${sentencePrompts.map((label, i) => `<label class="ex-field">${label}<textarea data-hl-sentence="${i}" maxlength="400">${esc(r.sentences[i])}</textarea></label>`).join('')}
      </details>
      <div class="ex-options" role="group" aria-label="의견 작성 주제">${draftThemes.map((title, i) => btn(title, 'theme', `data-value="${i}" aria-pressed="${r.theme === i}"`)).join('')}</div>
      ${field(draftFields[0])}
      <details class="hl-evidence-choice"${state.evidence.length ? ' open' : ''}><summary>근거가 되는 자료 선택하기</summary>${archiveCards(state.evidence)}</details>
      ${draftFields.slice(1).map(field).join('')}
      <div class="hl-two-cards"><section><h3>최초 의견</h3><p class="hl-user-copy" data-hl-preview="initial">${esc(state.initial || '아직 작성하지 않았습니다.')}</p></section>
        <section><h3>최종 판단</h3><p class="hl-user-copy" data-hl-preview="final">${esc(state.final || '아직 작성하지 않았습니다.')}</p></section></div>
      <fieldset class="hl-selfcheck"><legend>나의 논증 점검</legend>
        ${['역사적 사실과 의견을 구분했다', '자료의 단위와 시점을 확인했다', '자료가 주장을 지지하는 이유를 설명했다', '다른 주체·관점을 고려했다'].map((label, i) => `<label><input type="checkbox" data-hl-selfcheck="${i}" ${state.checks.includes(i) ? 'checked' : ''}>${label}</label>`).join('')}
      </fieldset>
      <details><summary>두 경제위기 비교</summary><div class="hl-two-cards">
        <section><h3>석유 파동</h3><p>국제 에너지 공급 충격과 생산비·물가 부담. 국내 산업 구조와 투자 상황도 살펴봐요.</p></section>
        <section><h3>1997 외환위기</h3><p>국제 자금 흐름의 변화와 기업·금융 취약성, 외화 부족. 위기 대응과 국민 생활의 영향도 살펴봐요.</p></section>
      </div></details>
      ${btn(r.completed ? '작성 완료 ✓ · 결과 확인' : '작성 마치고 결과 보기', 'complete-writing')}`;
  }
  const summaryPoints = [
    ['1960년대에는 섬유·의류 등 경공업 중심으로 수출이 성장했어요.', '1970년대에는 철강·조선·기계 등 중화학 공업을 집중 육성했어요.', '공업에서 차지하는 비중의 변화는 %p로 비교해요. 절대 생산량의 변화는 별도 자료가 필요해요.'],
    ['1970년대 두 차례 석유 파동은 에너지 비용과 생산비를 높였어요.', '1980년대 중반의 3저는 저유가·저달러·저금리를 말해요.', '무역 수지는 상품 수출액과 수입액의 차이예요. 당시 호황에는 국내 정책과 해외 수요도 영향을 주었어요.'],
    ['기업과 금융기관의 취약성에 국제 자금 회수가 겹치면서 외화가 부족해졌어요.', '정부는 위기에 대응해 IMF에 지원을 요청했어요.', '성장률·실업률은 %, 실업자 수는 사람 수예요. 서로 다른 단위와 시점을 확인하며 비교해요.'],
    ['경제 성장으로 산업과 수출이 발전했고 사회 기반 시설과 생활 수준이 개선됐어요.', '노동, 지역 격차, 환경, 경제력 집중 문제도 나타났어요.', '성장의 성과와 한계를 판단할 때에는 누가 이익을 얻고 누가 부담을 겪었는지 함께 살펴봐요.']
  ];
  function summaryScene() {
    return `${sceneHeading(D.titles[m.topic] + ' · 핵심 정리', '꼭 기억할 내용')}
      <ul class="hl-topic-summary">${summaryPoints[m.topic].map(point => `<li>${point}</li>`).join('')}</ul>
      ${m.topic === 3 ? `<div class="hl-timeline">${['산업화', '석유 파동', '3저 호황', '외환위기'].map(label => `<span>${label}</span>`).join('<span aria-hidden="true">→</span>')}</div><p class="ex-caption">시간의 순서를 보여 줍니다. 앞 사건이 다음 사건의 유일한 원인이라는 뜻은 아닙니다.</p>` : ''}`;
  }
  function questionKeys(topic) {
    const keys = D.topics[topic].questions.map((_, index) => `b-${topic}-${index}`);
    if (m.topics[topic].dataQuestion) keys.push(`r-${topic}`);
    return keys;
  }
  function practiceScene(standalone = true) {
    const state = currentTopic(), keys = questionKeys(m.topic);
    const key = keys[state.questionIndex], [question, answer] = currentQuestion(key);
    return `${standalone ? sceneHeading(D.titles[m.topic] + ' · 선택 활동', '문제 풀기') : ''}
      ${prediction(D.topics[m.topic], state)}
      <div class="hl-graph-controls" role="group" aria-label="문항 선택">
        ${keys.map((id, i) => btn(id.startsWith('r') ? '자료 해석' : `개념 ${i + 1}`, 'question', `data-value="${i}" aria-pressed="${i === state.questionIndex}"`)).join('')}
      </div>
      ${qMarkup(question, answer, key)}`;
  }
  function conceptScene() {
    const state = currentTopic(), show = !state.hide;
    const content = [() => industryComparison(show), oilOverview, () => crisisOverview(show), growthConcept][m.topic]();
    const hide = [0, 2].includes(m.topic)
      ? btn(state.hide ? '설명 다시 보기' : '설명 가리기', 'hide-explanation', `aria-pressed="${state.hide}"`) : '';
    const sources = [['policy', 'industrialPolicy'], ['oil', 'lows'], ['imf', 'repayment']];
    if (m.topic === 0) return content;
    return content + (hide ? `<div class="hl-actions">${hide}</div>` : '') + (sources[m.topic] ? sourceLinks(sources[m.topic]) : '');
  }
  function resultsText() {
    const lines = ['갈피 · 대한민국 경제 변화 연구소'];
    D.titles.forEach((title, i) => {
      const questions = questionKeys(i).map(currentQuestion);
      const solved = questions.filter(([, answer]) => answer.resolved).length;
      const correct = questions.filter(([, answer]) => answer.correct).length;
      lines.push(`${title} · 풀이 ${solved}/${questions.length} · 정답 ${correct}`);
      const missed = questions.filter(([, answer]) => answer.missed).map(([question]) => question.prompt);
      if (missed.length) lines.push(`다시 확인 · ${missed.join(' / ')}`);
    });
    m.growth.sentences.forEach((value, i) => {
      if (value.trim()) lines.push(`${sentencePrompts[i]} ${value}`);
    });
    m.growth.judgments.forEach((state, i) => {
      if (state.evidence.length || draftFields.some(([key]) => state[key].trim())) {
        lines.push(draftThemes[i]);
        if (state.evidence.length) lines.push(`선택 자료 · ${D.archive.filter(x => state.evidence.includes(x.id)).map(x => x.id + ' ' + x.title).join(', ')}`);
        draftFields.forEach(([key, label]) => {
          if (state[key].trim()) lines.push(`${label} · ${state[key]}`);
        });
      }
    });
    return lines.join('\n');
  }
  function results() {
    const items = m.topics.flatMap((state, i) => state.questions.map((q,j) => ({...q, label: i * 3 + j + 1, detail: D.titles[i]})));
    const correct = items.filter(q => q.correct).length;
    const checked = items.filter(q => q.resolved).length;
    const dataAnswers = m.topics.map(state => state.dataQuestion).filter(Boolean);
    const record = window.GalpiLearningRecord.render({session: m.resultSession, title: '대한민국 경제 변화 연구소',
      subject: '한국사2', kind: '개념 확인', teacher: m.teacher, score: correct, total: items.length,
      complete: checked === items.length, items, rewardEligible: items.every(q => !q.missed),
      caption: '현재 풀이 기준 · 재도전 기록을 포함해요',
      good: D.titles.filter((_, i) => m.topics[i].questions.every(q => q.correct)).join(' · '),
      weak: D.titles.filter((_, i) => m.topics[i].questions.some(q => !q.correct || q.missed)).join(' · ')
    });
    return `${record}<h2>학습 결과</h2>
      <p>개념 확인 ${checked}/${items.length}문항 · 자료 해석 ${dataAnswers.filter(q => q.resolved).length}/${dataAnswers.length}문항</p>
      ${m.growth.completed ? '<p>성장과 삶 · 의견 작성 활동 완료</p>' : ''}
      <p class="ex-caption">의견의 방향에는 점수를 매기지 않습니다.</p>
      <textarea id="hl-copy" class="hl-result-copy" readonly aria-label="텍스트로 가져갈 학습 결과">${esc(resultsText())}</textarea>
      <div class="hl-actions">${btn('결과 텍스트 복사', 'copy')}${btn('학습으로 돌아가기', 'resume')}</div>
      ${m.copy ? `<p role="status">${esc(m.copy)}</p>` : ''}`;
  }
  function renderScene() {
    const scene = currentTopic().scene;
    if (m.topic === 0 && (scene === 'concept' || scene === 'data')) return conceptScene() + industryData();
    if (scene === 'concept') return conceptScene();
    if (scene === 'lows') return lowsOverview();
    if (scene === 'data') return [industryData, tradeData, crisisData, growthData][m.topic]();
    if (scene === 'summary') return summaryScene();
    if (scene === 'practice') return practiceScene();
    return judgmentActivity();
  }
  const formatHash = (topic, scene) => `#history/${D.keys[topic]}/${scene}`;
  function parseHash(hash) {
    const match = hash.match(/^#history(?:-(basic|research))?(?:\/([^/]+))?(?:\/([^/]+))?$/);
    if (!match) return null;
    const [, legacy, key, section] = match;
    const topic = Math.max(0, D.keys.indexOf(key));
    const requested = section || (legacy === 'research' ? 'data' : 'concept');
    const scene = scenes[topic].some(([id]) => id === requested) ? requested : 'concept';
    return {topic, scene};
  }
  function render(focus) {
    const topic = m.topic, state = currentTopic();
    const boardId = topic === 0 && state.scene === 'data' ? 'concept' : state.scene;
    const board = m.results ? 'results' : `${D.keys[topic]}-${boardId}`;
    const sequence = scenes.flatMap((entries, index) => entries.filter(([key]) => key !== 'practice' && key !== 'writing' && (index !== 0 || key !== 'data')).map(([key, label]) => ({ key, label, topic: index })));
    const sceneIndex = sequence.findIndex(entry => entry.topic === topic && entry.key === boardId);
    const previous = sequence[sceneIndex - 1], next = sequence[sceneIndex + 1];
    const forward = (entry, label) => btn(label, 'adjacent', entry ? `data-value="${entry.topic}/${entry.key}"` : 'disabled');
    host().innerHTML = `<section class="history-lab history-unified learning-v2" data-history-unified data-topic="${topic}">
      <header class="hl-masthead">
        <div><span class="hl-brand">GALPI · 갈피</span><p class="hl-lesson-kicker">한국사2 / 대한민국의 발전</p>
        <h1>대한민국 경제 변화 연구소</h1></div>
        <div class="hl-top-controls">
          <button type="button" class="btn" data-action="goHome">← 전체 콘텐츠</button>
          ${btn('학습 결과', 'results')}${window.GalpiCurriculum.teacher('history', 'data-hl-teacher', m.teacher)}
          ${m.teacher && !m.results ? btn(m.reveal ? '정답 다시 가리기' : '정답·해설 공개', 'reveal') : ''}
        </div>
      </header>
      <div class="hl-topic-tabs" role="tablist" aria-label="한국사 학습 주제">
        ${D.titles.map((title, i) => `<button type="button" id="hl-tab-${i}" role="tab" class="btn" data-history-tone="${tones[i]}" data-hl="topic" data-value="${i}" aria-controls="hl-panel" aria-selected="${topic === i}" tabindex="${topic === i ? '0' : '-1'}"><b>0${i + 1}</b>${title}</button>`).join('')}
      </div>
      <div id="hl-panel" role="tabpanel" aria-labelledby="hl-tab-${topic}" data-board-screen="${board}">
        ${m.results ? results() : `${renderScene()}
        ${topic === 0 && (boardId === 'concept' || boardId === 'summary') ? `<details><summary>두 산업의 생산 방식과 대표 지역</summary><p>섬유·의류 등 경공업은 사람의 손이 많이 필요한 경우가 많았어요. 중화학 공업의 대표 사례로는 포항의 철강, 울산과 거제의 조선이 있어요.</p></details>${sourceLinks(['policy', 'industrialPolicy'])}` : ''}
        ${state.scene !== 'practice' && state.scene !== 'writing' ? `<details class="hl-practice" data-hl-practice${state.practiceOpen ? ' open' : ''}>
          <summary>선택 활동 · 개념 확인 문제 풀기</summary>${practiceScene(false)}
        </details>` : ''}
        `}
        <nav class="hl-scene-footer" aria-label="장면 이동">
          ${forward(previous, '← 이전 장면')}
          <span class="hl-lesson-tools" data-classroom-slot></span>
          ${forward(next, '다음 장면 →')}
        </nav>
      </div>
      <p class="hl-footnote">답안과 초안은 현재 탭에 임시로 남습니다. 이름과 학번은 쓰지 마세요.</p>
    </section>`;
    window.GalpiLabUI.mount(host());
    const target = focus && host().querySelector(focus);
    if (target) target.focus({ preventScroll: true });
  }
  function open(topic = m.topic, scene = m.topics[topic].scene, fromLink = false) {
    m.topic = topic;
    currentTopic().scene = scene;
    m.results = false;
    m.reveal = false;
    m.copy = '';
    document.body.classList.remove('teacher-mode');
    setNav('history');
    const hash = formatHash(topic, scene);
    if (location.hash !== hash) window.history[fromLink ? 'replaceState' : 'pushState'](null, '', hash);
    render();
    host().focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (topic === 0 && scene === 'data') host().querySelector('#hl-industry-data')?.scrollIntoView({ block: 'start' });
  }
  function openRoute(hash) {
    const route = parseHash(hash);
    if (!route) return false;
    open(route.topic, route.scene, true);
    return true;
  }
  function answerCheck(key) {
    const [q, s] = currentQuestion(key);
    if (s.selected === null) { s.message = '먼저 답을 선택해 주세요.'; return; }
    s.attempts++;
    const correct = s.order[s.selected] === q.correct;
    if (correct) { s.resolved = true; s.correct = true; s.message = '맞았습니다. 관계를 자신의 말로 설명해 보세요.'; }
    else { s.missed = true; s.correct = false; s.message = s.attempts === 1 ? `힌트: ${q.hint} 선택을 바꿔 다시 확인할 수 있습니다.` : `정확한 관계: ${q.explain}`; s.resolved = s.attempts >= 2; }
  }
  document.addEventListener('click', async event => {
    const button = event.target.closest('.history-lab [data-hl]');
    if (!button) return;
    const {hl: action, value, key} = button.dataset;
    const state = currentTopic();
    m.copy = '';
    if (action === 'material') { window.GalpiExamPractice.openMaterial(button); return; }
    if (button.closest('[data-hl-practice]')) state.practiceOpen = true;
    if (action === 'adjacent') {
      if (value) {
        const [index, scene] = value.split('/');
        open(+index, scene);
        host().querySelector('#hl-scene-title')?.focus({preventScroll: true});
      }
      return;
    }
    if (action === 'topic') {
      open(+value);
      host().querySelector(`#hl-tab-${value}`)?.focus({preventScroll: true});
      return;
    }
    if (action === 'scene') {
      if (value !== state.scene) {
        open(m.topic, value);
        host().querySelector('#hl-scene-title')?.focus({preventScroll: true});
      }
      return;
    }
    if (action === 'predict') state.prediction = +value;
    else if (action === 'hide-explanation') state.hide = !state.hide;
    else if (action === 'industry-graph') m.industry.graph = value;
    else if (action === 'metric') m.crisis.metric = value;
    else if (action === 'crisis-year') m.crisis.year = +value;
    else if (action === 'theme') m.growth.theme = +value;
    else if (action === 'question') { state.questionIndex = +value; m.reveal = false; }
    else if (action === 'answer') {
      const [, answer] = currentQuestion(key);
      if (!answer.resolved) { answer.selected = +value; answer.message = ''; }
    } else if (action === 'check') answerCheck(key);
    else if (action === 'retry') {
      const [, answer] = currentQuestion(key);
      Object.assign(answer, {selected: null, attempts: 0, resolved: false, correct: false, message: ''});
      m.reveal = false;
    } else if (action === 'complete-writing') { m.growth.completed = true; m.results = true; }
    else if (action === 'results') m.results = true;
    else if (action === 'resume') m.results = false;
    else if (action === 'reveal') m.reveal = !m.reveal;
    else if (action === 'copy') {
      try { await navigator.clipboard.writeText(resultsText()); m.copy = '결과 텍스트를 복사했습니다.'; }
      catch (_) {
        const field = host().querySelector('#hl-copy');
        field.focus();
        field.select();
        const message = document.createElement('p');
        message.setAttribute('role', 'status');
        message.textContent = '텍스트를 선택했습니다. 기기의 복사 기능으로 가져올 수 있습니다.';
        field.nextElementSibling.after(message);
        return;
      }
    }
    const focus = action === 'check' ? '#hl-question-title' : `[data-hl="${action}"]${value !== undefined ? `[data-value="${value}"]` : ''}`;
    render(focus);
  });
  document.addEventListener('toggle', event => {
    if (event.target.matches?.('[data-hl-practice]') && event.target.isConnected) currentTopic().practiceOpen = event.target.open;
  }, true);
  document.addEventListener('input', event => {
    const field = event.target;
    if (!field.closest('.history-lab')) return;
    if (field.matches('[data-hl-sentence]')) m.growth.sentences[+field.dataset.hlSentence] = field.value;
    if (field.matches('[data-hl-draft]')) {
      const key = field.dataset.hlDraft;
      m.growth.judgments[m.growth.theme][key] = field.value;
      const preview = host().querySelector(`[data-hl-preview="${key}"]`);
      if (preview) preview.textContent = field.value || '아직 작성하지 않았습니다.';
    }
    if (field.matches('[data-hl-sentence], [data-hl-draft]')) m.growth.completed = false;
  });
  document.addEventListener('change', event => {
    const field = event.target;
    if (!field.closest('.history-lab')) return;
    if (field.matches('[data-hl-teacher]')) { m.teacher = field.checked; m.reveal = false; render('[data-hl-teacher]'); }
    if (field.matches('[data-hl-select]')) {
      const key = field.dataset.hlSelect;
      m.industry[key] = +field.value;
      render(`[data-hl-select="${key}"]`);
    }
    const state = m.growth.judgments[m.growth.theme];
    if (field.matches('[data-hl-evidence]')) {
      const id = field.dataset.hlEvidence;
      state.evidence = field.checked ? [...new Set([...state.evidence, id])] : state.evidence.filter(x => x !== id);
      m.growth.completed = false;
    }
    if (field.matches('[data-hl-selfcheck]')) {
      const index = +field.dataset.hlSelfcheck;
      state.checks = field.checked ? [...new Set([...state.checks, index])] : state.checks.filter(x => x !== index);
      m.growth.completed = false;
    }
  });
  document.addEventListener('keydown', event => {
    const t = event.target.closest('.history-lab [role="tab"]'); if (!t || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault(); const i = event.key === 'Home' ? 0 : event.key === 'End' ? 3 : (+t.dataset.value + (event.key === 'ArrowRight' ? 1 : 3)) % 4;
    open(i); document.querySelector(`#hl-tab-${i}`)?.focus({ preventScroll: true });
  });
  window.GalpiHistory = { open, openRoute, snapshot: () => JSON.parse(JSON.stringify(m)) };
})();
