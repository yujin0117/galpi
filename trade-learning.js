(() => {
  'use strict';
  const E = window.GalpiTradeEngine;
  const D = window.GalpiTradeData;
  const { countries, goods } = D;
  const titles = ['절대 우위와 비교 우위', '생산량으로 계산', '생산비로 계산', '두 유형 핵심 정리'];
  const exact = (n, d) => E.text(E.F(n, d));
  const fraction = text => String(text).replace(/(\d+)\/(\d+)/g, (_, n, d) =>
    `<span class="tr-fraction" role="math" aria-label="${d}분의 ${n}"><span aria-hidden="true">${n}</span><span aria-hidden="true">${d}</span></span>`);
  const button = (label, event, attrs = '') => `<button type="button" class="tr-control" data-tl="${event}" ${attrs}>${label}</button>`;
  const country = (i, text = countries[i]) => `<span class="tr-country" data-country="${i}">${text}</span>`;
  const good = (i, text = goods[i]) => `<span class="tr-good" data-good="${i}">${text}</span>`;
  const dataRows = rows => rows.map((row, i) => [countries[i], ...row]);

  function table({title, unit, headers = goods, rows}, {selection, items = true} = {}) {
    return `<div class="tr-table"><table><caption><strong>${title}</strong>${unit ? `<small>단위 ${unit}</small>` : ''}</caption><thead><tr><th scope="col">구분</th>${headers.map((h, i) => `<th scope="col">${items ? good(i, h) : h}</th>`).join('')}</tr></thead><tbody>${rows.map(([label, ...values], i) =>
      `<tr${selection?.country === i ? ' class="tr-selected-row"' : ''}><th scope="row">${items ? country(i, label) : label}</th>${values.map((value, j) =>
        `<td${selection?.country === i && selection.focusGood === j ? ' class="tr-selected-cell" aria-current="true"' : ''}>${fraction(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function intro() {
    function bars(title, rows, unit) {
      const max = Math.max(...rows.flat());
      return `<figure class="tr-mini-chart"><figcaption><strong>${title}</strong><small>단위 ${unit}</small></figcaption>${goods.map((label, j) =>
        `<div class="tr-chart-group">${good(j, label)}${rows.map((row, i) =>
          `<div class="tr-chart-row" data-country="${i}">${country(i)}<span class="tr-chart-track" data-good="${j}" aria-hidden="true"><i style="--length:${row[j] / max * 100}%"></i></span><b>${row[j]}</b></div>`).join('')}</div>`).join('')}</figure>`;
    }
    return `<header class="tr-heading"><h2 id="tr-lesson-title">더 잘 만드는 것과<br class="tr-small-break"> 더 적게 포기하는 것은 어떻게 다를까요?</h2><p>두 나라의 생산 자료를 볼 때는 무엇을 비교하는지 먼저 살펴봐요.</p></header>
      <div class="tr-grid"><article class="tr-concept" data-tone="blue"><h3>절대 우위</h3><p>같은 생산 요소로 <strong>더 많이</strong> 만들거나, 같은 양을 <strong>더 적은 생산 요소나 생산비</strong>로 만들 수 있을 때 갖는 우위예요.</p><p class="tr-rule">판단 기준 <strong>생산 효율</strong></p></article>
      <article class="tr-concept" data-tone="lavender"><h3>비교 우위</h3><p>같은 재화를 만들 때 다른 나라보다 <strong>기회비용이 더 적을</strong> 때 갖는 우위예요. X재를 만들 때라면 포기하는 Y재가 얼마나 되는지 봐요.</p><p class="tr-rule">판단 기준 <strong>포기하는 다른 재화의 양</strong></p></article></div>
      <div class="tr-grid tr-spaced">${bars('같은 생산 요소로 만든 최대 생산량', D.amounts, '개')}${bars('재화 1개당 생산비', D.costs, '달러')}</div>
      <p class="tr-takeaway"><strong>두 자료 모두 갑국이 X재와 Y재에 절대 우위를 가져요.</strong> 그래도 X재를 만들 때 더 적게 포기하는 나라는 을국이에요. 다음 장면에서 두 자료로 각각 계산해 봐요.</p>`;
  }

  function calculation(m, kind) {
    const isQuantity = kind === 'quantity';
    const rows = isQuantity ? D.amounts : D.costs;
    const {country: i, focusGood: j} = m.learning;
    const other = 1 - j;
    const [numerator, denominator] = D.terms(rows[i], j, kind);
    const result = exact(numerator, denominator);
    const available = !m.teacher || m.lessonReveal;
    const max = isQuantity ? null : Math.max(...rows[i]);
    const title = isQuantity ? '재화 1개를 만들려면 얼마나 포기할까요?' : '같은 비용으로 다른 재화를 몇 개 만들까요?';
    const lineLabels = isQuantity ? ['최대 생산량', '최대 생산량'] : ['1개를 만드는 비용', '1개를 만드는 비용'];
    const unit = isQuantity ? '개' : '달러';
    const intro = isQuantity ?
      '두 최대 생산량은 같은 양의 생산 요소로 만들 수 있는 수량이에요. 한 재화의 최대 생산량을 1개로 줄일 때 다른 재화의 포기량도 같은 비율로 줄어요.' :
      '선택한 재화 1개에 드는 비용을 전부 다른 재화에 쓴다면 몇 개를 만들 수 있는지 계산해요.';
    const renderRail = k => {
      const rowValue = rows[i][k];
      const fill = isQuantity ? 100 / rows[i][j] : (k === j ? 100 : 0);
      return `<div class="tr-rail-group" data-good="${k}"><div class="tr-rail-label">${good(k)} <span>${lineLabels[k]}</span> <strong>${rowValue}${unit}</strong></div>
        <div class="tr-rail" aria-hidden="true" style="--rail:${isQuantity ? 100 : rowValue / max * 100}%;--count:${rowValue};--fill:${available ? fill : 0}%"><i></i></div>
        ${available && isQuantity ? `<small>${k === j ? '생산하는' : '포기하는'} ${goods[k]} ${k === j ? '1' : fraction(result)}개에 해당하는 부분</small>` : ''}</div>`;
    };
    const formula = isQuantity ? '포기하는 재화의 최대 생산량 ÷ 생산하는 재화의 최대 생산량' : '생산하는 재화 1개의 비용 ÷ 포기하는 재화 1개의 비용';
    const text = isQuantity ?
      `${countries[i]}은 ${goods[j]} ${rows[i][j]}개를 만들려면 ${goods[other]} ${rows[i][other]}개를 포기해요. ${goods[j]} 1개에 해당하는 몫을 찾으려면 그 포기량을 ${rows[i][j]}로 나눠요.` :
      `${countries[i]}이 ${goods[j]} 1개에 쓰는 ${rows[i][j]}달러로 ${goods[other]}를 만들면, 1개당 ${rows[i][other]}달러이므로 ${numerator} ÷ ${denominator}개를 만들 수 있어요.`;
    return `<header class="tr-heading"><h2 id="tr-lesson-title">${title}</h2><p>${intro}</p></header>
      <div class="tr-grid tr-calculation"><section class="tr-data">
        <p class="tr-conditions">${isQuantity ? D.quantityConditions : '갑국과 을국은 X재와 Y재만 생산하고, 각 재화의 단위당 생산비는 일정해요. 표는 동일한 기준으로 표시한 재화 1개당 생산비예요.'}</p>
        ${table({title:isQuantity ? '재화별 최대 생산량' : '재화 1개당 생산비', unit, rows:dataRows(rows)}, {selection:m.learning})}
        <p class="tr-note">같은 조건에서 ${isQuantity ? '생산량이 더 큰' : '단위당 생산비가 더 낮은'} 갑국이 두 재화에 모두 절대 우위를 가져요.</p>
        <div class="tr-select"><div role="group" aria-label="계산할 국가"><strong>나라</strong>${countries.map((label, k) => button(country(k, label), 'learn-country', `data-i="${k}" aria-pressed="${k === i}"`)).join('')}</div>
        <div role="group" aria-label="계산할 재화"><strong>만들 재화</strong>${goods.map((label, k) => button(good(k, label), 'learn-good', `data-i="${k}" aria-pressed="${k === j}"`)).join('')}</div></div>
      </section>
      <section class="tr-calc-visual" aria-label="기회비용 계산"><h3>${countries[i]}의 ${goods[j]} 1개</h3>${renderRail(j)}${renderRail(other)}
        ${available ? `${!isQuantity ? `<div class="tr-exchange-block" data-good="${other}"><span>같은 돈으로 만들 수 있는 ${goods[other]}</span><strong>${fraction(result)}개</strong><div class="tr-rail" aria-hidden="true" style="--rail:100%;--count:${Math.max(1, Math.ceil(numerator / denominator))};--fill:${numerator / denominator / Math.ceil(numerator / denominator) * 100}%"><i></i></div><small>색이 채워진 한 칸은 ${goods[other]} 1개예요.</small></div>` : ''}
        <div class="tr-formula"><p>${formula}</p><p>${numerator} ÷ ${denominator} = <strong>${goods[other]} ${fraction(result)}개</strong></p></div><p>${text}</p>
        ${isQuantity ? '' : '<p class="tr-note">재화를 분수 단위로 나눌 수 있다고 가정해요.</p>'}` : '<p class="tr-takeaway">포기하는 재화의 양을 먼저 예측해 보세요.</p>'}
      </section></div>`;
  }

  function summary(m) {
    const typeRows = [
      ['최대 생산량', '생산량형'], ['동일한 시간에 생산할 수 있는 재화의 양', '생산량형'],
      ['일정한 노동자 수로 생산할 수 있는 재화의 양', '생산량형'], ['재화 1개당 생산비', '생산비형'],
      ['재화 1개당 필요한 노동시간', '생산비형'], ['동일한 기간에 재화 1개 생산에 필요한 노동자 수', '생산비형'],
      ['재화별 기회비용', '직접 비교']
    ];
    const formulas = [['생산량형', '포기하는 Y재 최대 생산량', '생산하는 X재 최대 생산량', '24 ÷ 12', 'blue'],
      ['생산비형', '생산하는 X재 1개의 비용', '포기하는 Y재 1개의 비용', '2 ÷ 1', 'lavender']];
    return `<header class="tr-heading"><h2 id="tr-lesson-title">같은 포기량, 다른 계산 방향</h2><p>두 자료 모두 X재 1개를 생산하려면 Y재를 몇 개 포기해야 하는지 알려 줘요.</p></header>
      <div class="tr-grid">${formulas.map(([title, top, bottom, example, tone]) => `<article class="tr-concept" data-tone="${tone}"><h3>${title}</h3><div class="tr-word-fraction"><span>${top}</span><span>${bottom}</span></div><p>갑국의 X재 1개 기회비용 <strong>${example} = Y재 2개</strong></p></article>`).join('')}</div>
      <div class="tr-grid tr-spaced"><section><h3>자료의 의미와 단위부터 확인해요</h3>
        ${table({title:'시험에서 만나는 자료', headers:['계산 유형'], rows:typeRows}, {items:false})}
        <p class="tr-note">‘노동시간’이나 ‘노동자 수’가 있어도, 주어진 양으로 몇 개를 만드는지 묻는지 아니면 1개를 만드는 데 얼마나 필요한지 확인해요.</p></section>
      <section><h3>같은 재화의 기회비용끼리 비교해요</h3>
        ${table({title:'생산비 자료로 계산한 기회비용', headers:['X재 1개', 'Y재 1개'], rows:dataRows(D.costs.map(row => goods.map((_, j) => `${goods[1-j]} ${exact(...D.terms(row, j, 'cost'))}개`)))})}
        <div class="tr-destinations"><p>${good(0)} Y재 ${fraction('3/4')}개 &lt; Y재 2개 → <b>을국</b>이 특화</p><p>${good(1)} X재 ${fraction('1/2')}개 &lt; X재 ${fraction('4/3')}개 → <b>갑국</b>이 특화</p></div>
        <p class="tr-note">기회비용이 더 작은 나라가 비교 우위를 가져요. 기회비용만으로 절대 우위를 판단할 수는 없어요. 생산량은 같은 양의 생산 요소로, 단위당 투입량은 같은 기준과 단위로 비교해요.</p>${check(m, 0)}</section></div>`;
  }

  function check(m, i) {
    const items = [
      ['기회비용만 주어졌다면 어떤 우위를 판단할 수 있을까요?', ['비교 우위', '절대 우위'], 0, '같은 재화의 기회비용을 나라별로 비교하면 비교 우위를 판단할 수 있어요.'],
      ['무역은 두 나라가 생산한 재화의 총량을 바꿀까요?', ['교환하면 총량이 바뀌어요', '재화의 주인이 달라져요'], 1, '교역은 생산된 재화를 서로 바꾸는 일이에요. 생산 단계에서 특화가 총생산량을 바꿀 수 있어요.']
    ];
    const [prompt, options, answer, explain] = items[i];
    const selected = m.learning.checks[i];
    return `<details class="tr-optional" ${selected != null ? 'open' : ''}><summary>선택 활동 · 개념 확인</summary><p>${prompt}</p><div class="tr-check-buttons">${options.map((label, k) => button(label, 'learn-check', `data-check="${i}" data-i="${k}" aria-pressed="${k === selected}"`)).join('')}</div>
      ${selected != null ? `<p class="tr-takeaway" role="status"><strong>${selected === answer ? '맞아요.' : '다시 생각해 봐요.'}</strong> ${explain}</p>` : ''}</details>`;
  }

  function compare(m) {
    const scene = m.learning.scene;
    return `<section class="tr-lesson" data-board-screen="trade:compare:${scene}">
      <nav class="tr-scene-nav" aria-label="생산 조건 학습 장면">${titles.map((title, i) => button(title, 'learn-scene', `data-i="${i}"${i === scene ? ' aria-current="step"' : ''}`)).join('')}</nav>
      ${[intro, () => calculation(m, 'quantity'), () => calculation(m, 'cost'), () => summary(m)][scene]()}
      <nav class="tr-pager" aria-label="학습 장면 이동">${scene > 0 ? button('← 이전 장면', 'learn-scene', `data-i="${scene-1}" data-jump`) : '<span></span>'}
        ${scene < 3 ? button('다음 장면 →', 'learn-scene', `data-i="${scene+1}" data-jump`) : button('특화와 무역 →', 'tab', 'data-i="1" data-jump')}</nav></section>`;
  }

  function tradeFlow(result, animate = false) {
    const {exporter, amount, receive} = result;
    return `<figure class="tr-transfer${animate ? ' tr-moving' : ''}"><figcaption>${country(0)} <span>수출과 수입</span> ${country(1)}</figcaption>
      <div class="tr-route" data-good="0"><span>${exporter === 0 ? '수출' : '수입'}</span><strong>${good(0, 'X재 ' + amount + '개')} ${exporter === 0 ? '→' : '←'}</strong><span>${exporter === 1 ? '수출' : '수입'}</span></div>
      <div class="tr-route" data-good="1"><span>${exporter === 1 ? '수출' : '수입'}</span><strong>${good(1, 'Y재 ' + receive + '개')} ${exporter === 1 ? '→' : '←'}</strong><span>${exporter === 0 ? '수출' : '수입'}</span></div></figure>`;
  }

  function book(m) {
    const {maximum, before, amount, ratio} = D.specialization;
    const result = D.allocation(maximum, amount, ratio);
    const {production, consumption} = result;
    const visible = !m.teacher || m.lessonReveal;
    return `<section class="tr-lesson" data-board-screen="trade-specialization"><header class="tr-heading">
      <h2>갑국이 두 재화 모두 더 적은 비용으로 생산할 수 있는데 왜 을국과 무역할까요?</h2>
      <p><strong>특화</strong>는 비교 우위가 있는 재화 생산에 집중하는 일이에요. 나라들이 서로 다른 재화를 맡아 생산하면 <strong>국제 분업</strong>이 이루어지고, <strong>무역</strong>으로 필요한 재화를 주고받을 수 있어요.</p></header>
      <ol class="tr-chain" aria-label="특화와 무역의 흐름"><li>같은 재화의 기회비용 비교</li><li>비교 우위에 따라 특화</li><li>서로 수출·수입</li><li>교역 후 소비 조합 비교</li></ol>
      <div class="tr-grid tr-spaced"><section><h3>특화하기 전과 후의 생산량</h3><p class="tr-conditions">${D.quantityConditions} 교역 비용은 없고 생산된 재화는 모두 소비한다고 가정해요.</p>
        ${table({title:'각국이 한 재화에 집중할 때의 최대 생산량', unit:'개', rows:dataRows(maximum)})}
        ${visible ? `<div class="tr-destinations"><p>${country(0)} X재 1개의 기회비용 Y재 2개 → ${good(1, 'Y재에 특화')}</p><p>${country(1)} X재 1개의 기회비용 Y재 ${fraction('3/4')}개 → ${good(0, 'X재에 특화')}</p></div>
        ${table({title:'특화 이전의 생산량 = 교역 이전 소비 기준',unit:'개',rows:dataRows(before)})}
        ${table({title:'완전히 특화한 뒤의 생산량',unit:'개',rows:dataRows(production)})}` : '<p class="tr-takeaway">어느 나라가 어느 재화 생산에 특화할지 예측해 보세요.</p>'}</section>
      <section><h3>교역 이후에 소비하는 수량</h3><p>X재와 Y재를 1:1로 바꾸고, X재 수출국은 X재 20개를 보내요.</p>
      ${visible ? `${tradeFlow(result)}${button('두 재화가 이동하는 모습 보기', 'book-exchange')}
      ${table({title:'교역 이후의 소비량',unit:'개',rows:dataRows(consumption)})}
      <p class="tr-takeaway"><strong>교역 전과 X재 소비량은 같고, Y재는 갑국이 20개, 을국이 5개 더 소비할 수 있어요.</strong> 위의 교역 이전 소비 조합과 비교한 결과예요. 교환 비율이나 비교 기준이 달라지면 결과도 달라질 수 있어요.</p>${check(m, 1)}` : ''}</section></div>
      ${visible ? `<details class="tr-optional"><summary>수업 자료 속 1:1 교역과 생산비</summary><p>갑국은 Y재 2개를 2달러에, 을국은 X재 2개를 6달러에 생산해요. 각자 1개씩 교환하면 두 나라 모두 X재와 Y재를 1개씩 소비할 수 있어요. 직접 두 재화를 1개씩 만들 때의 생산비인 갑국 3달러, 을국 7달러보다 각각 1달러 적어요.</p><p class="tr-note">통합사회2 수업 자료 9~10쪽 · 교역 비용은 고려하지 않아요.</p></details>` : ''}
      <nav class="tr-pager" aria-label="다음 학습 메뉴">${button('← 생산 조건 비교', 'tab', 'data-i="0" data-jump')}${button('자유 무역 실험 →', 'tab', 'data-i="2" data-jump')}</nav></section>`;
  }

  function handle(m, action, b) {
    const s = m.learning;
    const i = Number(b.dataset.i);
    switch (action) {
      case 'learn-scene': s.scene = i; m.lessonReveal = false; break;
      case 'learn-country': s.country = i; break;
      case 'learn-good': s.focusGood = i; break;
      case 'learn-check': s.checks[Number(b.dataset.check)] = i; break;
      case 'lesson-reveal': m.lessonReveal = !m.lessonReveal; break;
      case 'book-exchange': {
        const figure = b.parentElement.querySelector('.tr-transfer');
        figure?.classList.remove('tr-moving');
        if (figure) requestAnimationFrame(() => requestAnimationFrame(() => figure.classList.add('tr-moving')));
        return {handled:true, render:false};
      }
      default: return {handled:false};
    }
    const focus = b.hasAttribute('data-jump') ? `[data-tl="learn-scene"][data-i="${i}"]:not([data-jump])` :
      `[data-tl="${action}"]${b.dataset.i === undefined ? '' : `[data-i="${i}"]`}`;
    return {handled:true, focus};
  }

  window.GalpiTradeLearning = {
    initial: () => ({scene:0, country:0, focusGood:0, checks:[null,null]}),
    compare, book, handle, table, tradeFlow, fraction, dataRows, country, good, button
  };
})();
