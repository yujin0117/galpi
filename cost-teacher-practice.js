/* Fixed, attributed practice for the opportunity-cost lab. */
(() => {
  'use strict';

  const provider = '수인 선생님';
  const questions = [
    {
      id: 'suin-cost-movie', provider, topic: '명시적 비용과 암묵적 비용',
      title: '아르바이트와 영화 관람', kind: 'daily', unit: '원',
      prompt: '토요일 오후 3시간 동안 두 활동 중 하나만 선택할 수 있어요. 어떤 활동을 선택하고, 그 선택의 기회비용은 얼마일까요?',
      condition: '아르바이트에 드는 별도 비용은 없다고 가정합니다.',
      alternatives: [
        { name: '아르바이트', rate: '12,000원', detail: '시간당 급여 · 3시간 근무', tone: 'blue', icon: 'work', amounts: [0, 'unknown'],
          steps: ['별도 지출이 없으므로 <b>0원</b>', '영화 관람의 편익 − 관람료 <b>10,000원</b>', '영화 관람의 편익 − <b>10,000원</b>'],
          note: '썸남과 영화를 보며 얻는 만족감의 금전적 가치가 제시되지 않아 정확한 금액을 계산할 수 없어요.' },
        { name: '영화 관람', rate: '10,000원', detail: '내가 내는 관람료 · 썸남과 3시간 관람', tone: 'butter', icon: 'movie', amounts: [10000, 36000, 46000],
          steps: ['내가 내는 관람료 <b>10,000원</b>', '포기한 아르바이트 급여 12,000원 × 3시간 = <b>36,000원</b>', '10,000원 + 36,000원 = <b>46,000원</b>'],
          note: '영화를 보며 얻는 만족감과 기회비용을 비교하면 자신의 선택을 판단할 수 있어요.' }
      ]
    },
    {
      id: 'suin-cost-study', provider, topic: '동일한 기간의 기회비용 비교',
      title: '대학 진학과 취업', kind: 'timeline', unit: '만 원',
      prompt: '고등학교 졸업 후 4년제 대학 진학과 취업 중 하나를 선택한다면, 그 선택의 기회비용은 얼마일까요?',
      condition: '등록금과 급여는 4년 동안 일정하며, 다른 비용과 조건은 고려하지 않습니다.',
      alternatives: [
        { name: '대학 진학', rate: '500만 원', detail: '한 학기 등록금 · 총 8학기', tone: 'lavender', icon: 'certificate', ticks: ['1학년', '2학년', '3학년', '4학년'], total: '누적 등록금 4,000만 원', amounts: [4000, 9600, 13600],
          steps: ['등록금 500만 원 × 8학기 = <b>4,000만 원</b>', '포기한 급여 200만 원 × 48개월 = <b>9,600만 원</b>', '4,000만 원 + 9,600만 원 = <b>1억 3,600만 원</b>'],
          note: '두 선택을 같은 4년으로 맞춰 비교했어요. 진학하면서 실제로 내는 등록금과 포기한 4년치 급여를 함께 고려합니다.' },
        { name: '취업', rate: '200만 원', detail: '한 달 월급 · 총 48개월', tone: 'blue', icon: 'uniform', ticks: ['1년 차', '2년 차', '3년 차', '4년 차'], total: '누적 급여 9,600만 원', amounts: [0, 'unknown'],
          steps: ['별도 지출이 없으므로 <b>0원</b>', '4년간 대학생활에서 얻는 편익 − 등록금(500만 원 × 8학기 = <b>4,000만 원</b>)', '대학생활의 편익 − <b>4,000만 원</b>'],
          note: '대학생활에서 얻는 지식, 경험, 진로 기회 등의 금전적 가치가 제시되지 않아 정확한 금액을 계산할 수 없어요. 두 선택을 같은 4년으로 맞춰 비교합니다.' }
      ]
    },
    {
      id: 'suin-cost-noodles', provider, topic: '생산가능곡선과 상대적 기회비용',
      title: '짜장면과 짬뽕의 생산가능곡선', kind: 'frontier',
      prompt: '중국집 사장님이 짬뽕이나 짜장면을 한 그릇 더 만들 때, 다른 메뉴를 몇 그릇 포기해야 할까요?',
      condition: '생산비는 일정하며 예산을 모두 사용합니다. 다른 생산 조건은 고려하지 않습니다.',
      budget: 50000, costX: 5000, costY: 10000
    }
  ];

  const labels = ['명시적 비용', '암묵적 비용', '기회비용'];
  const costTones = ['rose', 'blue', 'green'];
  const calculationOptions = [['known', '계산할 수 있어요'], ['unknown', '편익의 금액이 제시되지 않았어요']];
  const dailyIcons = {
    work: '<rect x="9" y="15" width="38" height="29" rx="5" fill="#d5e9de"/><path d="M21 15v-4h14v4M9 25c12 7 26 7 38 0M25 29h6v6h-6z"/>',
    movie: '<rect x="8" y="13" width="40" height="30" rx="4" fill="#f9e7db"/><path d="M19 13v30m18-30v30M8 23h11M8 33h11m18-10h11m-11 10h11m-23-11 8 6-8 6z"/>'
  };
  const pictogram = icon => `<span class="tp-pictogram" data-icon="${icon}" aria-hidden="true">${window.GalpiLearningArt.scene(icon)}</span>`;
  function bowl(icon) {
    return `<span class="tp-pictogram tp-bowl" data-icon="${icon}" aria-hidden="true">
      <svg viewBox="0 0 64 48" fill="none" stroke="#355b50" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9 24h46c-2 11-9 17-23 17S11 35 9 24Z" fill="#fff"/>
        <ellipse cx="32" cy="24" rx="23" ry="8" fill="var(--tp-broth)"/>
        <path d="M18 24q5-4 10 0t10 0 8 0" stroke="#f3e4bf"/>
        ${icon === 'jajang' ? '<path d="m29 18 5-3m1 5 6-4" stroke="#b5d1b6"/>' : '<path d="m26 18 2-3m7 5 4-5" stroke="#f9d7bd"/>'}
        <path d="M26 41v2h12v-2M23 10q3-3 1-6m9 6q3-3 1-6" stroke-width="1.5"/>
      </svg></span>`;
  }
  const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const button = (label, action, primary = false) =>
    `<button type="button" class="tp-button${primary ? ' tp-primary' : ''}" data-tp-action="${action}">${label}</button>`;
  const newProgress = () => ({ choice: null, groups: {}, steps: 0, graph: false, combo: 2, previousCombo: null, solution: false, costYear: 4 });
  const student = new Map();
  let presentation = new Map();
  let teacher = false, index = 0;

  function setTeacher(value) {
    if (teacher === value) return;
    teacher = value;
    if (teacher) presentation = new Map();
  }

  function progress() {
    const map = teacher ? presentation : student;
    const id = questions[index].id;
    if (!map.has(id)) map.set(id, newProgress());
    return map.get(id);
  }

  function group(state, name) {
    return state.groups[name] ??= { values: [], checked: null };
  }

  function parseAnswer(value = '') {
    const input = value.trim();
    if (/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(input)) return Number(input.replaceAll(',', ''));
    const fraction = input.match(/^(\d+)\s*\/\s*(\d+)$/);
    if (fraction && Number(fraction[2]) > 0) {
      const numerator = Number(fraction[1]), denominator = Number(fraction[2]);
      if (Number.isSafeInteger(numerator) && Number.isSafeInteger(denominator)) return numerator / denominator;
    }
    return NaN;
  }

  function form(name, title, fields, state, revealLabel) {
    const entry = group(state, name);
    const correct = entry.checked?.every(Boolean);
    const feedback = entry.checked && (correct ? '모두 맞았어요.' : '표시된 답을 다시 확인해 보세요.');
    return `<form class="tp-form" aria-label="${title}" data-tp-form="${name}">
      <div class="tp-fields">${fields.map(([label, unit, expected], i) => {
        const value = entry.values[i] ?? '';
        const invalid = entry.checked?.[i] === false;
        const tone = name === 'cost' ? costTones[i] : i === 0 ? 'blue' : 'rose';
        if (expected === 'unknown') {
          return `<fieldset class="tp-entry tp-calculation-options" data-practice-tone="${tone}">
            <legend>${label}</legend>
            ${calculationOptions.map(([key,text])=>`<label class="tp-radio">
              <input data-tp-field="${i}" type="radio" name="${name}-${i}" value="${key}" required
                ${value===key?'checked':''} ${correct?'disabled':''} aria-invalid="${invalid && value===key}">
              <span>${text}</span>
            </label>`).join('')}
          </fieldset>`;
        }
        return `<label class="tp-entry" data-practice-tone="${tone}">${label}<span class="tp-field">
          <input data-tp-field="${i}" type="text" maxlength="24" ${unit==='그릇'?'':'inputmode="numeric"'} autocomplete="off"
            placeholder="${unit==='그릇'?'수량 입력':'금액 입력'}" required ${correct?'readonly':''} value="${esc(value)}" aria-invalid="${invalid}">
          <span class="tp-unit">${unit}</span>
        </span></label>`;
      }).join('')}</div>
      <div class="tp-actions">
        ${correct ? '' : '<button type="submit" class="tp-button tp-primary">답 확인</button>'}
        ${entry.checked && !correct ? button('틀린 답 다시 풀기', `retry-${name}`) : ''}
        ${revealLabel ? button(revealLabel, `reveal-${name}`) : ''}
      </div>
      ${feedback ? `<p class="tp-feedback" role="status" data-tp-feedback tabindex="-1">${feedback}</p>` : ''}
    </form>`;
  }

  function alternatives(q, state) {
    const chosen = state.choice === null ? null : q.alternatives[state.choice];
    return `<div class="tp-alternatives tp-${q.kind}" role="group" aria-label="대안 선택">
      ${q.alternatives.map((alt, i) => {
        const selected = state.choice===i;
        const role = chosen ? (selected ? '선택한 대안' : '포기한 대안') : '';
        return `<button type="button" data-tp-choice="${i}" data-board-anchor="alternative-${i}" data-practice-tone="${alt.tone}" aria-pressed="${selected}">
          <span class="tp-alt-check" aria-hidden="true">${selected?'✓':''}</span>
          <span class="tp-alt-head">${q.kind === 'daily' ? `<svg class="tp-icon" viewBox="0 0 56 56" aria-hidden="true">${dailyIcons[alt.icon]}</svg>` : pictogram(alt.icon)}<strong>${alt.name}</strong></span>
          <strong class="tp-alt-rate">${alt.rate}</strong>
          <span class="tp-alt-detail">${alt.detail}</span>
          ${alt.ticks ? `<span class="tp-ticks">${alt.ticks.map(tick => `<span>${tick}</span>`).join('')}</span>` : ''}
          <small class="tp-alt-role">${role}</small>
        </button>`;
      }).join('')}
    </div>${q.kind==='timeline' && state.steps===3 ? `<div class="tp-totals">${q.alternatives.map(alt => `<p>${alt.total}</p>`).join('')}</div>` : ''}`;
  }

  function costFields(q, state) {
    const amounts = q.alternatives[state.choice].amounts;
    return amounts.length === 3 ? amounts.map((answer,i) => [labels[i],q.unit,answer])
      : [[labels[0],q.unit,0],['기회비용의 정확한 금액을 구할 수 있나요?','',amounts[1]]];
  }

  function cumulativeRows(year, totals) {
    const costs = totals.map(total => total * year / 4);
    return costs.map((value, i) => `<div class="tp-cumulative-row">
      <span>${['누적 등록금 · 명시적 비용','포기한 급여 · 암묵적 비용','누적 기회비용'][i]}</span>
      <span class="tp-cumulative-track" aria-hidden="true"><i style="width:${value/totals[2]*100}%"></i></span>
      <strong>${value.toLocaleString('ko-KR')}만 원</strong>
    </div>`).join('');
  }
  function cumulative(q, state) {
    return `<section class="tp-cumulative" data-board-anchor="cumulative-cost" aria-label="연도별 누적 비용">
      <h3>대학에 다니는 동안 비용은 어떻게 쌓일까요?</h3>
      <label>누적 비용을 볼 연도 <output data-tp-cost-year>${state.costYear}년 차</output>
        <input type="range" min="1" max="4" step="1" value="${state.costYear}" aria-valuetext="${state.costYear}년 차" data-tp-year></label>
      <div data-tp-cumulative aria-live="polite">${cumulativeRows(state.costYear, q.alternatives[0].amounts)}</div>
      <p class="tp-note">두 대안의 편익도 함께 고려해야 어느 쪽이 더 합리적인지 판단할 수 있어요.</p>
    </section>`;
  }

  function choiceQuestion(q, state) {
    const alt = state.choice === null ? null : q.alternatives[state.choice];
    const checked = state.groups.cost?.checked;
    const canStudy = q.kind === 'timeline' && state.choice === 0 && (checked?.every(Boolean) && !teacher || state.steps === 3);
    return `<div class="tp-choice-layout">
      <div class="tp-choice-source">${alternatives(q,state)}
        <p class="tp-note">어느 대안을 선택해도 좋아요. 비용 계산과 근거만 확인합니다.</p>
      </div>
      <div class="tp-answer" data-board-anchor="answers">
      ${alt ? `
        <h3 tabindex="-1" data-tp-calc>${alt.name}의 기회비용을 구해 보세요</h3>
        ${form('cost','선택한 대안의 비용',costFields(q,state), state, state.steps === 0 && (checked || teacher) ? '풀이 단계 열기' : '')}
        ${state.steps ? `<div class="tp-solution"><ol>${alt.steps.slice(0,state.steps).map((step,i) => `<li tabindex="-1" data-practice-tone="${costTones[i]}" data-board-anchor="step-${i}"><strong>${labels[i]}</strong><span>${step}</span></li>`).join('')}</ol>
          ${state.steps<3 ? button(`${labels[state.steps]} 공개`,'reveal-cost') : `<p>${alt.note}</p>`}
        </div>` : ''}
        ${canStudy ? cumulative(q, state) : ''}
      ` : '<h3>선택의 기회비용은?</h3><p class="tp-note">대안을 고르면 이곳에서 기회비용을 계산할 수 있어요.</p>'}
      </div>
    </div>`;
  }

  const money = amount => amount.toLocaleString('ko-KR') + '원';
  const maxX = q => q.budget / q.costX;
  const maxY = q => q.budget / q.costY;
  const combinations = q => Array.from({length:maxY(q)+1},(_, y) => [(q.budget-y*q.costY)/q.costX, y]);
  const maxFields = q => [['짜장면만 생산','그릇',maxX(q)],['짬뽕만 생산','그릇',maxY(q)]];
  const opportunityFields = q => [['짬뽕 1그릇의 기회비용 · 짜장면','그릇',q.costY/q.costX],['짜장면 1그릇의 기회비용 · 짬뽕','그릇',q.costX/q.costY]];
  const graphX = x => 48 + x * 34;
  const graphY = y => 173 - y * 29;
  const comboLabel = ([x,y]) => `짜장면 ${x}그릇 · 짬뽕 ${y}그릇`;
  function projections([x,y]) { return `M48 ${graphY(y)}H${graphX(x)}V173`; }

  function movement(combos, state) {
    if (state.previousCombo===null) return {path:'', text:'점을 선택하거나 슬라이더를 움직여 보세요.'};
    const [x0,y0] = combos[state.previousCombo], [x1,y1] = combos[state.combo];
    const signed = value => value>0 ? `+${value}` : `−${Math.abs(value)}`;
    return {
      path: `M${graphX(x0)} ${graphY(y0)}H${graphX(x1)}V${graphY(y1)}`,
      text: state.solution ? `이번 이동 · 짜장면 ${signed(x1-x0)}그릇, 짬뽕 ${signed(y1-y0)}그릇`
        : `이전 조합 · ${comboLabel([x0,y0])}`
    };
  }

  function graph(q,state) {
    const combos = combinations(q), delta = movement(combos,state);
    const points = combos.map(([x,y]) => `<path class="tp-grid-line" d="M48 ${graphY(y)}H388 M${graphX(x)} 28V173"/>
      <text x="${graphX(x)}" y="193" text-anchor="middle">${x}</text>
      ${y ? `<text x="36" y="${graphY(y)+5}" text-anchor="end">${y}</text>` : ''}`).join('');
    return `<figure class="tp-graph" data-board-anchor="frontier">
      <h3 tabindex="-1" data-tp-calc>가능한 생산 조합</h3>
      <svg viewBox="0 0 428 216" role="group" aria-label="짜장면과 짬뽕의 생산가능곡선. 조합을 선택하려면 그래프의 점이나 슬라이더를 사용하세요.">
        <path class="tp-feasible" d="M48 173V${graphY(maxY(q))}L${graphX(maxX(q))} 173Z"/>
        ${points}
        <path class="tp-axis" d="M48 22V173H396"/>
        <line class="tp-frontier" x1="${graphX(0)}" y1="${graphY(maxY(q))}" x2="${graphX(maxX(q))}" y2="${graphY(0)}"/>
        <path class="tp-change" data-tp-change d="${delta.path}"/>
        <path class="tp-projections" data-tp-projections d="${projections(combos[state.combo])}"/>
        <text x="12" y="15">짬뽕 (그릇)</text><text x="388" y="211" text-anchor="end">짜장면 (그릇)</text>
        ${combos.map(([x,y],i)=>`<g data-tp-point="${i}" role="button" tabindex="0" aria-label="${comboLabel([x,y])}" aria-pressed="${i===state.combo}">
          <circle class="tp-hit" cx="${graphX(x)}" cy="${graphY(y)}" r="18"/>
          <circle class="tp-dot" cx="${graphX(x)}" cy="${graphY(y)}" r="5"/>
        </g>`).join('')}
      </svg>
      <div class="tp-range-controls">${button('−<span class="tp-visually-hidden"> 짬뽕 한 그릇 줄이기</span>', 'decrease')}
        <label class="tp-range">짬뽕 생산량 조절 <input type="range" data-tp-slider min="0" max="${maxY(q)}" step="1" value="${state.combo}" aria-valuetext="${comboLabel(combos[state.combo])}"></label>
        ${button('+<span class="tp-visually-hidden"> 짬뽕 한 그릇 늘리기</span>', 'increase')}</div>
      <figcaption><output data-tp-combo aria-live="polite">${comboLabel(combos[state.combo])}</output><span data-tp-delta>${delta.text}</span></figcaption>
    </figure>`;
  }

  function frontierQuestion(q,state) {
    return `<div class="tp-frontier-layout ${state.graph?'tp-graph-open':''}">
      <div class="tp-frontier-source">
        <dl class="tp-budget" aria-label="생산 조건" data-board-anchor="production-conditions">
          <div><dt>생산 예산</dt><dd>${money(q.budget)}</dd></div>
          <div data-practice-tone="blue"><dt>${bowl('jajang')}짜장면 1그릇</dt><dd>${money(q.costX)}</dd></div>
          <div data-practice-tone="rose"><dt>${bowl('jjamppong')}짬뽕 1그릇</dt><dd>${money(q.costY)}</dd></div>
        </dl>
        ${state.graph ? graph(q,state) : ''}
      </div>
      <div class="tp-frontier-questions">
        ${!state.graph ? `<div data-board-anchor="maximum"><h3>한 메뉴만 만든다면 최대 몇 그릇일까요?</h3>
          ${form('maximum','최대 생산량',maxFields(q),state,'최대 생산량과 그래프 공개')}</div>`
          : `<div class="tp-max-result" data-board-anchor="maximum">짜장면만 ${money(q.budget)} ÷ ${money(q.costX)} = <b>${maxX(q)}그릇</b><br>짬뽕만 ${money(q.budget)} ÷ ${money(q.costY)} = <b>${maxY(q)}그릇</b></div>
          <div data-board-anchor="relative"><h3>다른 메뉴를 몇 그릇 포기할까요?</h3>
            <p class="tp-note">더 만들 메뉴 1그릇의 생산비를 포기할 메뉴 1그릇의 생산비로 나눠 보세요. 숫자만 입력하고, 분수나 소수도 사용할 수 있어요.</p>
            ${form('relative','상대적 기회비용',opportunityFields(q),state,state.solution ? '' : teacher ? '정답과 해설 공개' : '풀이 보기')}
          </div>`}
        ${state.solution ? `<div class="tp-solution" data-board-anchor="relative-solution">
          <h3 tabindex="-1">같은 예산에서 바꿔 만들 수 있는 양</h3>
          <p>짬뽕 1그릇을 더 만들면 <b>${money(q.costY)} ÷ ${money(q.costX)} = 짜장면 ${q.costY/q.costX}그릇</b>을 포기해요.</p>
          <p>짜장면 1그릇을 더 만들면 <b>${money(q.costX)} ÷ ${money(q.costY)} = 짬뽕 ${q.costX/q.costY}그릇</b>을 포기해요. 입력칸에는 0.5 또는 1/2를 적으면 돼요.</p>
          <p>가로축이 짜장면(x), 세로축이 짬뽕(y)일 때 예산을 모두 쓰는 조합은 x + 2y = 10 위에 있어요. 기울기는 −1/2이며, 생산비가 일정하므로 직선이에요.</p>
          <p>짬뽕 반 그릇은 같은 생산비로 바꿀 수 있는 양을 표현한 값이에요.</p>
          <a href="#trade">비교우위와 무역에서 기회비용이 어떻게 활용되는지 알아보기 → 무역의 갈피</a>
        </div>` : ''}
      </div>
    </div>`;
  }

  function render() {
    const q = questions[index], state = progress();
    return `<section class="teacher-practice" aria-label="선생님 제공 연습문제">
      <nav class="tp-nav" aria-label="문항 선택">${questions.map((item,i)=>`<button type="button" data-tp-index="${i}" ${i===index?'aria-current="step"':''}><span>${i+1}.</span> ${item.title}</button>`).join('')}</nav>
      <article class="tp-sheet" data-board-screen="${q.id}" data-tp-id="${q.id}">
        <header data-board-anchor="prompt">
          <p class="tp-topic">${q.topic}</p><h2 data-tp-heading tabindex="-1">${q.title}</h2>
          <p class="tp-prompt">${q.prompt}</p><p class="tp-note">${q.condition}</p>
        </header>
        ${q.kind==='frontier' ? frontierQuestion(q,state) : choiceQuestion(q,state)}
        <footer class="tp-footer"><p>문제 제공: ${q.provider} · GALPI 학습용 재구성</p>
          <div class="tp-actions">${index>0?button('← 이전 문항','previous'):''}${index+1<questions.length?button('다음 문항 →','next',true):''}</div>
        </footer>
      </article>
    </section>`;
  }

  function replace(host,selector,scroll='nearest') {
    const template = document.createElement('template');
    template.innerHTML = render();
    const next = template.content.firstElementChild;
    host.replaceWith(next);
    const el = next.querySelector(selector);
    el?.focus({preventScroll:true});
    const destination = selector==='.tp-graph h3' ? el?.closest('figure') : el;
    destination?.scrollIntoView({block:scroll,behavior:'instant'});
  }

  function movePoint(host,comboIndex) {
    const q = questions[index], state = progress(), coords = combinations(q);
    if (comboIndex===state.combo || !coords[comboIndex]) return;
    state.previousCombo = state.combo;
    state.combo = comboIndex;
    const delta = movement(coords,state);
    host.querySelectorAll('[data-tp-point]').forEach(dot => dot.setAttribute('aria-pressed',String(Number(dot.dataset.tpPoint)===comboIndex)));
    const slider = host.querySelector('[data-tp-slider]');
    slider.value = String(comboIndex);
    slider.setAttribute('aria-valuetext',comboLabel(coords[comboIndex]));
    host.querySelector('[data-tp-combo]').textContent = comboLabel(coords[comboIndex]);
    host.querySelector('[data-tp-delta]').textContent = delta.text;
    host.querySelector('[data-tp-change]').setAttribute('d',delta.path);
    host.querySelector('[data-tp-projections]').setAttribute('d',projections(coords[state.combo]));
  }

  document.addEventListener('input',event => {
    const target = event.target, host = target.closest('.teacher-practice');
    if (!host) return;
    const formNode = target.closest('[data-tp-form]');
    if (target.matches('[data-tp-slider]')) movePoint(host,Number(target.value));
    else if (target.matches('[data-tp-year]')) {
      const year = Number(target.value), state = progress();
      state.costYear = year;
      target.setAttribute('aria-valuetext',`${year}년 차`);
      host.querySelector('[data-tp-cost-year]').textContent = `${year}년 차`;
      host.querySelector('[data-tp-cumulative]').innerHTML = cumulativeRows(year, questions[index].alternatives[0].amounts);
    }
    else if (formNode && target.matches('[data-tp-field]')) {
      const entry = group(progress(),formNode.dataset.tpForm);
      entry.values[Number(target.dataset.tpField)] = target.value;
      formNode.querySelectorAll(`[data-tp-field="${target.dataset.tpField}"]`).forEach(field=>field.setAttribute('aria-invalid','false'));
    }
  });

  document.addEventListener('submit',event => {
    const formNode = event.target.closest('[data-tp-form]');
    if (!formNode) return;
    event.preventDefault();
    const name = formNode.dataset.tpForm, q = questions[index], state = progress(), entry = group(state,name);
    const fields = name==='maximum' ? maxFields(q) : name==='relative' ? opportunityFields(q) : costFields(q,state);
    entry.checked = fields.map(([, , expected],i) => expected==='unknown' ? entry.values[i]===expected : parseAnswer(entry.values[i])===expected);
    const correct = entry.checked.every(Boolean);
    if (correct && !teacher) {
      if (name==='maximum') state.graph = true;
      if (name==='relative') state.solution = true;
      if (name==='cost') state.steps = Math.max(state.steps,1);
    }
    const destination = name==='maximum' && state.graph ? '.tp-graph h3' : `[data-tp-form="${name}"] [data-tp-feedback]`;
    replace(formNode.closest('.teacher-practice'),destination);
  });

  document.addEventListener('click',event => {
    const target = event.target.closest('[data-tp-index],[data-tp-choice],[data-tp-point],[data-tp-action]');
    const host = target?.closest('.teacher-practice');
    if (!host) return;
    const {tpIndex,tpChoice,tpPoint,tpAction} = target.dataset;
    const state = progress();
    if (tpPoint!==undefined) {movePoint(host,Number(tpPoint));return;}
    if (tpAction==='decrease' || tpAction==='increase') {
      movePoint(host,state.combo+(tpAction==='increase'?1:-1));
      return;
    }
    if (tpIndex!==undefined || tpAction==='next' || tpAction==='previous') {
      index = tpIndex!==undefined ? Number(tpIndex) : index+(tpAction==='next'?1:-1);
      replace(host,'[data-tp-heading]');
    } else if (tpChoice!==undefined) {
      if (state.choice===Number(tpChoice)) return;
      state.choice = Number(tpChoice);
      state.steps = 0;
      delete state.groups.cost;
      replace(host,`[data-tp-choice="${tpChoice}"]`);
    } else if (tpAction.startsWith('retry-')) {
      const name = tpAction.slice(6), entry = group(state,name), firstWrong = entry.checked.indexOf(false);
      entry.values = entry.values.map((value,i) => entry.checked[i] ? value : '');
      entry.checked = null;
      replace(host,`[data-tp-form="${name}"] [data-tp-field="${firstWrong}"]`);
    } else if (tpAction==='reveal-maximum') {
      state.graph = true;
      replace(host,'.tp-graph h3');
    } else if (tpAction==='reveal-relative') {
      state.solution = true;
      replace(host,'[data-board-anchor="relative-solution"] h3');
    } else if (tpAction==='reveal-cost') {
      state.steps = Math.min(3,state.steps+1);
      replace(host,`[data-board-anchor="step-${state.steps-1}"]`);
    }
  });

  document.addEventListener('keydown',event => {
    if (event.target.matches('[data-tp-point]') && (event.key===' ' || event.key==='Enter')) {
      event.preventDefault();
      movePoint(event.target.closest('.teacher-practice'),Number(event.target.dataset.tpPoint));
    }
  });

  window.GalpiTeacherPractice = Object.freeze({render,setTeacher});
})();
