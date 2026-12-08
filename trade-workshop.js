(() => {
  'use strict';
  const D = window.GalpiTradeData;
  const L = window.GalpiTradeLearning;
  const { countries } = D;
  const { button, country } = L;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));

  function free(m, field, exchangeControls, analysis) {
    const s = m.free;
    return `<section class="tr-lesson"><header class="tr-heading"><h2>생산 조건을 바꾸면 무역 결과는 어떻게 달라질까요?</h2><p>재화 1개에 필요한 노동시간과 총 노동시간을 정해요. 배분을 바꾸면 기회비용과 생산 가능 그래프를 함께 확인할 수 있어요.</p></header>
      <div class="tr-scene-nav tl-presets" role="group" aria-label="실험 예시 선택">${D.presets.map((p, i) => button(p.title,'preset',`data-i="${i}" aria-pressed="${s.preset===i}"`)).join('')}</div>
      <p class="tr-note tg-presets-note">${s.preset === null ? '직접 바꾼 조건으로 실험하고 있어요.' : D.presets[s.preset].description}</p>
      <div class="tr-workbench">
        <section class="tr-work-controls"><h3>노동시간과 생산 배분</h3><div class="tr-grid tr-input-pair">
          ${s.costs.map((row, i) => `<fieldset data-country="${i}"><legend>${country(i)}</legend>
            ${field('X재 1개 (시간)',`free.costs.${i}.0`,row[0],1,12)}
            ${field('Y재 1개 (시간)',`free.costs.${i}.1`,row[1],1,12)}
            ${field('총 노동시간',`free.hours.${i}`,s.hours[i],1,240)}
            ${field('X재에 쓸 노동 (%)',`free.share.${i}`,s.share[i],0,100,5)}
            <label class="tr-input"><span class="sr-only">${countries[i]} X재에 쓸 노동 비중</span><input type="range" data-tl-input="free.share.${i}" min="0" max="100" step="5" value="${s.share[i]}"></label></fieldset>`).join('')}</div>
          <p class="tr-note">나머지 노동시간은 Y재를 만드는 데 사용해요.</p>
          <h3 class="tr-subsection">교역 조건</h3>
          <fieldset class="tr-radios"><legend>X재를 수출할 나라</legend>${countries.map((label, i) =>
            `<label><input type="radio" name="trade-exporter" data-tl-exporter value="${i}" ${s.exporter === i ? 'checked' : ''}> ${country(i, label)}</label>`).join('')}</fieldset>
          ${exchangeControls(s)}</section>
        <section class="tr-work-results" aria-label="계산 결과"><h3>기회비용과 비교 우위</h3>
          <div id="tl-opportunity">${analysis.opportunity}</div><h3 class="tr-subsection">생산과 교역 후 소비</h3>
          <div id="tl-production">${analysis.production}</div><div id="tl-output" tabindex="-1">${analysis.outcome}</div></section>
      </div><p class="tr-note">재화는 나눌 수 있고 교역 비용은 없다고 가정해요. 교역을 확인한 뒤 입력을 바꾸면 결과가 바로 갱신돼요.</p>
    </section>`;
  }

  const judgments = ['그렇다', '아니다', '추가 정보가 필요하다'];
  const takeaways = [
    '최종 판매 가격과 농가에 돌아가는 몫은 달라요. 경제적 이익과 함께 거래 조건, 노동 환경, 재배의 환경 영향도 살펴봐요.',
    '운송 거리만으로 환경 부담을 판단하기는 어려워요. 생산 방식, 운송 수단, 보관, 폐기까지 같은 범위와 단위로 비교해요.',
    '여러 나라가 생산에 참여할 때 연결된 생산 단계와 함께 소득, 노동 환경, 환경 영향이 어떻게 달라지는지 확인해요.'
  ];
  function cases(m, cases) {
    const c = cases[m.case], s = m.cases[m.case];
    return `<section class="tr-lesson" data-board-screen="trade:sustainability:${m.case}"><header class="tr-heading"><h2>무역은 사람과 환경에 어떤 영향을 줄까요?</h2>
      <p>무역으로 얻는 경제적 이익과 함께 생산자에게 돌아가는 대가, 노동 조건, 환경 부담도 살펴봐요.</p></header>
      <div class="tr-grid"><article class="tr-concept" data-tone="blue"><h3>무역이 넓히는 기회</h3><p>상품 선택의 폭이 넓어지고 경제 성장의 계기가 될 수 있어요. 생산 규모가 커지면서 단위당 평균 생산비가 낮아지는 현상을 <strong>규모의 경제</strong>라고 해요.</p></article>
      <article class="tr-concept" data-tone="lavender"><h3>지속가능발전과 공정 무역</h3><p>무역은 불평등, 자원 고갈, 환경 파괴를 심화시킬 수도 있어요. <strong>공정 무역</strong>은 불공정한 거래 관행을 개선해 노동 인권과 환경을 보호하려는 움직임이에요.</p></article></div>
      
      <div class="tr-scene-nav tr-spaced" role="group" aria-label="사례 선택">${cases.map((item, i) => button(item.title, 'case', `data-i="${i}" aria-pressed="${i===m.case}"`)).join('')}</div>
      <h3 class="tr-subsection">${c.title}</h3><p>${c.question}</p>
      <ol class="tr-case-chain">${c.steps.map(([title, body], i) => `<li data-tone="${['blue','yellow','sage'][i]}"><h4><span>${i + 1}</span> ${title}</h4><p>${body}</p></li>`).join('')}</ol>
      <p class="tr-takeaway">${takeaways[m.case]}</p>
      <details class="tr-optional"><summary>자료 출처 보기</summary><ul>${c.sources.map(([name, url]) => `<li><a href="${url}" target="_blank" rel="noopener">${name}</a></li>`).join('')}</ul></details>
      <details class="tr-optional" ${s.initial || s.final || s.evidence.length || s.reason ? 'open' : ''}><summary>선택 활동 · 의견과 근거 정리</summary>
      <div class="tr-grid">${['initial','final'].map((key, i) => `<label class="tr-input">${i === 0 ? '자료를 보기 전의 생각' : '자료를 본 뒤의 판단'}<select data-tl-case-select="${key}"><option value="">선택해 보세요</option>${judgments.map(value => `<option ${s[key] === value ? 'selected' : ''}>${value}</option>`).join('')}</select></label>`).join('')}</div>
      <fieldset class="tr-evidence"><legend>판단에 필요한 자료</legend>${c.evidence.map(value =>
        `<label><input type="checkbox" data-tl-evidence="${value}" ${s.evidence.includes(value) ? 'checked' : ''}> ${value}</label>`).join('')}</fieldset>
      <label class="tr-input">판단의 근거<textarea data-tl-reason maxlength="600" placeholder="고려한 자료와 판단 이유를 써 보세요.">${esc(s.reason)}</textarea></label>
      ${s.initial && s.final ? `<p role="status">처음 ${s.initial} → 자료 확인 후 ${s.final}</p>` : ''}</details>
      <nav class="tr-pager" aria-label="다음 학습 메뉴">${button('← 자유 무역 실험', 'tab', 'data-i="2" data-jump')}${button('문제 연습 →', 'tab', 'data-i="4" data-jump')}</nav></section>`;
  }
  window.GalpiTradeWorkshop = { free, cases };
})();
