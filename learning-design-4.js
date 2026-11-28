/* Student and classroom layouts for the GALPI learning activities. */
(() => {
  'use strict';
  const host = document.querySelector('#content');
  Promise.all([500,600,700].map(w => document.fonts.load(w+' 18px "GALPI Pretendard"'))).then(() => { document.documentElement.dataset.ld4FontReady = String([500,600,700].every(w => document.fonts.check(w+' 18px "GALPI Pretendard"'))); });
  const titles = {a:'산업 구조 연구', b:'경제 위기와 자본주의', c:'아르바이트와 영화 관람', d:'짜장면과 짬뽕'};
  let active = '', view = new URLSearchParams(location.search).get('view')==='classroom'?'classroom':'student', scene = 0;
  const savedScenes = ['산업의 의미','비중의 변화','개념 확인'];
  const esc = x => String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${{screen:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',book:'<path d="M12 5c-3-2-6-2-10-1v15c4-1 7-1 10 1 3-2 6-2 10-1V4c-4-1-7-1-10 1Zm0 0v15"/>',arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',back:'<path d="M19 12H5m6-6-6 6 6 6"/>'}[name]}</svg>`;
  function frame(content, type, panel, screen) {
    const i='abcd'.indexOf(active), subject=active==='a'?'한국사2 · 경제 변화와 국민의 삶':active==='b'?'통합사회2 · 자본주의의 발달':'통합사회2 · 합리적 선택';
    host.innerHTML=`<section class="learning-v2 ld4 ${type}" data-representative="${active}">
      <header class="l4-chapter"><div><p>${subject}</p><h1>${titles[active]}</h1></div><div class="l4-view" role="group" aria-label="화면 보기 방식"><button type="button" data-l4-view="student" aria-pressed="${view==='student'}">${icon('book')}<span>학생 보기</span></button><button type="button" data-l4-view="classroom" aria-pressed="${view==='classroom'}">${icon('screen')}<span>수업 집중</span></button></div></header>
      <nav class="l4-review-nav" aria-label="학습 활동">${Object.entries(titles).map(([id,t])=>`<a href="#design-4/${id}" ${id===active?'aria-current="page"':''}>${t}</a>`).join('')}</nav>
      <div id="${panel}" role="tabpanel" aria-label="${titles[active]}" data-board-screen="${screen}">${content}</div>
      <footer class="l4-class-nav"><a href="#design-4/${'abcd'[(i+3)%4]}" aria-label="이전 학습 활동">${icon('back')}<span>이전 화면</span></a><span>${i+1} / 4 <b>${titles[active]}</b></span><button type="button" data-l4-view="${view==='student'?'classroom':'student'}" class="l4-view-switch">${icon(view==='student'?'screen':'book')}<span>${view==='student'?'수업 집중':'학생 보기'}</span></button><a href="#design-4/${'abcd'[(i+1)%4]}" aria-label="다음 학습 활동"><span>다음 화면</span>${icon('arrow')}</a></footer>
    </section>`;
    setView(view);
  }
  function setView(value) {
    view=value;
    document.body.dataset.ld4View=value;
    host.querySelectorAll('.l4-view button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l4View===value)));
    const b=host.querySelector('.l4-view-switch');
    if(b){b.dataset.l4View=value==='student'?'classroom':'student';b.innerHTML=icon(value==='student'?'screen':'book')+`<span>${value==='student'?'수업 집중':'학생 보기'}</span>`;}
  }
  function heading(kicker,title,description='') {return `<header class="l4-lesson-heading"><p class="l4-eyebrow">${kicker}</p><h2>${title}</h2>${description?`<p>${description}</p>`:''}</header>`;}
  const source = () => `<p class="l4-source">${window.GalpiHistoryData.sources.industry.label}</p><details class="l4-source-note"><summary>자료의 범위와 출처 확인</summary><p>${window.GalpiHistoryData.sources.industry.note}</p><p>제시된 두 공업의 비중 자료입니다. 전체 경제의 산업별 비중이나 절대 생산량을 뜻하지 않아요.</p></details>`;
  function industryArt(kind){return kind==='light'?`<svg viewBox="0 0 320 104" aria-hidden="true"><path d="m90 16 35-10 25 18 25-18 35 10 32 27-23 25-18-13v43H100V55L82 68 59 43Z" fill="#DFE9F5" stroke="#45554D" stroke-width="2"/><path d="M125 6q25 35 50 0M150 27v71M107 69h31m24 0h31" fill="none" stroke="#45554D" stroke-width="2"/><path d="M32 88h26m206 0h26M45 75v26m232-26v26" stroke="#809399"/></svg>`:`<svg viewBox="0 0 320 104" aria-hidden="true"><path d="M34 62h252l-32 34H70Z" fill="#DCE9E2" stroke="#45554D" stroke-width="2"/><path d="M88 38h47v24H88Zm53-17h50v41h-50Zm56 17h31v24h-31Z" fill="#F3E4BF" stroke="#45554D" stroke-width="2"/><path d="M240 62V22h13v40M36 102q18-12 36 0t36 0t36 0t36 0t36 0t36 0t36 0" fill="none" stroke="#45554D" stroke-width="2"/></svg>`;}
  function industry(state,question) {
    const D=window.GalpiHistoryData, a=D.industry[state.first], b=D.industry[state.second], delta=+(b[1]-a[1]).toFixed(1);
    const stepNav=`<nav class="l4-scenes" aria-label="산업 구조 학습 장면">${savedScenes.map((s,i)=>`<button type="button" data-l4-scene="${i}" aria-current="${i===scene?'step':'false'}"><span>0${i+1}</span>${s}</button>`).join('')}</nav>`;
    let body;
    if(scene===0)body=heading('01 · 산업의 의미','옷을 만들던 나라에서, <br>배와 자동차를 만드는 나라로.','무엇을 만드는 산업인지 알면, 산업 구조의 변화도 읽을 수 있어요.')+`<div class="l4-industry-intro">
      <section class="l4-industry-type">${industryArt('light')}<p class="l4-era">1960년대 · 수출을 이끈 산업</p><h3>경공업</h3><p>옷·신발처럼 <strong>생활에 쓰는 소비재</strong>를 만드는 산업이에요.</p><div class="l4-examples"><span>섬유·의류</span><span>신발</span><span>가발</span></div></section>
      <section class="l4-industry-type">${industryArt('heavy')}<p class="l4-era">1970년대 · 집중 육성한 산업</p><h3>중화학 공업</h3><p>철강·배·기계처럼 <strong>큰 설비와 많은 자본</strong>을 활용하는 산업이에요.</p><div class="l4-examples"><span>철강</span><span>조선</span><span>석유 화학</span></div></section></div>
      <p class="l4-takeaway">산업 구조가 달라지면 <strong>만드는 제품과 산업의 비중</strong>도 달라져요. 경공업이 사라졌다는 뜻은 아니에요.</p>`;
    else if(scene===1)body=heading('02 · 자료로 읽는 변화','두 산업이 차지하는 몫은 어떻게 달라졌을까요?')+`<div class="l4-industry-analysis"><figure class="l4-chart" data-board-anchor="industry-comparison"><div class="l4-chart-key"><span><i></i>중화학 공업</span><span><i></i>경공업</span><small>단위 % · 각 연도 합계 100</small></div>${[a,b].map(r=>`<div class="l4-stack-row"><b>${r[0]}<small>년</small></b><div class="l4-stack" role="img" aria-label="${r[0]}년 중화학 공업 ${r[1]}%, 경공업 ${r[2]}%"><span style="width:${r[1]}%">${r[1].toFixed(1)}</span><span style="width:${r[2]}%">${r[2].toFixed(1)}</span></div></div>`).join('')}<figcaption>한 해의 막대 전체를 100으로 놓고, 두 공업의 몫을 비교해요.</figcaption></figure><section class="l4-delta" data-board-anchor="industry-interpretation"><p>중화학 공업 비중</p><div>${a[1].toFixed(1)}<span>→</span>${b[1].toFixed(1)}<small>%</small></div><strong>${delta>0?'+':''}${delta.toFixed(1)}<small>%p</small></strong><p>${delta===0?'두 시점의 비중이 같아요.':`제시된 자료에서 중화학 공업의 몫이 ${Math.abs(delta).toFixed(1)}%p ${delta>0?'커졌어요':'줄었어요'}.`}</p></section></div><p class="l4-takeaway"><b>%p는 두 비율의 차이</b>예요. 비중만으로 실제 생산량이 얼마나 늘었는지까지 알 수는 없어요.</p><details class="l4-explore"><summary>다른 연도도 비교해 볼까요?</summary><div class="l4-year-controls">${['first','second'].map((key,i)=>`<label>${i?'비교할':'시작'} 연도<select data-hl-select="${key}">${D.industry.map((r,j)=>`<option value="${j}" ${state[key]===j?'selected':''}>${r[0]}년</option>`).join('')}</select></label>`).join('')}</div><table><caption>공업별 비중 · %</caption><thead><tr><th>연도</th><th>중화학 공업</th><th>경공업</th></tr></thead><tbody>${D.industry.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></details>${source()}`;
    else body=heading('03 · 개념 확인','비중의 변화를 내 말로 읽어볼까요?','두 연도를 비교할 때는 비율의 차이와 생산량의 차이를 구분해요.')+`<div class="l4-history-check"><figure class="l4-check-data"><p>중화학 공업 비중</p><dl><div><dt>1962년</dt><dd>28.6<small>%</small></dd></div><div><dt>1982년</dt><dd>55.1<small>%</small></dd></div></dl><p>자료의 수치는 공업별 비중이에요.</p></figure>${question}</div>`;
    return `<div class="l4-history-sheet">${stepNav}${body}<div class="l4-scene-actions"><button type="button" data-l4-scene="${Math.max(0,scene-1)}" ${scene===0?'disabled':''}>← 이전 장면</button><span>${scene+1} / 3</span><button type="button" data-l4-scene="${scene===2?0:scene+1}" class="l4-primary">${scene===0?'비중의 변화 살펴보기':scene===1?'개념 확인하기':'처음부터 다시 보기'} →</button></div></div>`;
  }
  function updateHistory(state, question, focus) {
    const opened = [...host.querySelectorAll('.l4-history-sheet details[open]')].map(e=>e.className);
    frame(industry(state,question),'history-lab','hl-panel',`research-0-${scene}`);
    host.querySelectorAll('.l4-history-sheet details').forEach(e=>{if(opened.includes(e.className))e.open=true;});
    if(focus)host.querySelector(focus)?.focus({preventScroll:true});
  }
  function daily(q,state,parts) {
    return `<section class="teacher-practice l4-daily" aria-label="선생님 제공 연습문제"><article class="tp-sheet l4-story" data-board-screen="${q.id}" data-tp-id="${q.id}">
      ${heading('LIFE & CHOICE · 수인 선생님 제공 문항','돈을 벌까, <br>좋아하는 사람과 시간을 보낼까?','토요일 오후, 나에게 주어진 시간은 3시간. 두 활동 중 하나만 할 수 있어요.')}
      <div class="l4-story-columns"><section class="l4-choice-story"><div class="l4-day-note"><span>SATURDAY</span><b>나의 오후 3시간</b><span>한 가지 선택</span></div>${parts.alternatives}<p class="l4-condition">아르바이트에 드는 별도 비용은 없어요.</p><p class="l4-neutral">선택 자체에는 정답이 없어요. <b>선택하면 포기하는 가치</b>를 찾아보세요.</p></section><section class="l4-calculation">${state.choice===null?`<div class="l4-choice-invitation"><span>YOUR CHOICE</span><h3>어떤 오후를<br>보내고 싶나요?</h3><p>활동을 하나 골라보세요.<br>그다음, 그 선택의 비용을 함께 계산해요.</p><span class="l4-pencil-line" aria-hidden="true"></span></div>`:parts.answer}</section></div>
      <footer class="tp-footer"><p>문제 제공: ${q.provider} · GALPI 학습용 재구성</p></footer></article></section>`;
  }
  function frontier(q,state,{combinations,delta,x,y}) {
    return `<figure class="tp-graph l4-frontier" data-board-anchor="frontier"><div class="l4-chart-heading"><h3 data-tp-calc>같은 예산, 달라지는 메뉴</h3><span>생산가능곡선</span></div><svg viewBox="0 0 600 340" role="group" aria-label="짜장면과 짬뽕의 생산가능곡선. 그래프의 점 또는 슬라이더로 생산 조합을 바꿀 수 있어요.">
      ${combinations.map(([a,b])=>`<path class="tp-grid-line" d="M64 ${y(b)}H544 M${x(a)} 45V275"/><text x="${x(a)}" y="300" text-anchor="middle">${a}</text>${b?`<text x="48" y="${y(b)+6}" text-anchor="end">${b}</text>`:''}`).join('')}
      <path class="tp-axis" d="M64 36V275H556"/><text x="16" y="22">짬뽕 (그릇)</text><text x="552" y="333" text-anchor="end">짜장면 (그릇)</text>
      <line class="tp-frontier" x1="${x(0)}" y1="${y(5)}" x2="${x(10)}" y2="${y(0)}"/><path class="tp-change" data-tp-change d="${delta.path}"/>
      ${combinations.map(([a,b],i)=>`<g data-tp-point="${i}" role="button" tabindex="0" aria-label="짜장면 ${a}그릇 · 짬뽕 ${b}그릇" aria-pressed="${i===state.combo}"><circle class="tp-hit" cx="${x(a)}" cy="${y(b)}" r="22"/><circle class="tp-dot" cx="${x(a)}" cy="${y(b)}" r="6"/></g>`).join('')}
      </svg><label class="tp-range">짬뽕 생산량 <input type="range" data-tp-slider min="0" max="5" step="1" value="${state.combo}" aria-valuetext="짜장면 ${combinations[state.combo][0]}그릇 · 짬뽕 ${state.combo}그릇"></label><figcaption><output data-tp-combo aria-live="polite">짜장면 ${combinations[state.combo][0]}그릇 · 짬뽕 ${state.combo}그릇</output><span data-tp-delta>${delta.text}</span></figcaption></figure>`;
  }
  function noodles(q,state,parts){return `<section class="teacher-practice l4-noodles" aria-label="선생님 제공 연습문제"><article class="tp-sheet" data-board-screen="${q.id}" data-tp-id="${q.id}">
    ${heading('PRODUCTION NOTE · 수인 선생님 제공 문항','오늘의 메뉴, 얼마나 만들 수 있을까?','예산은 정해져 있어요. 한 메뉴를 더 만들면 다른 메뉴는 얼마나 줄어들까요?')}
    <dl class="tp-budget"><div><dt>오늘의 생산 예산</dt><dd>50,000<small>원</small></dd></div><div><dt>짜장면 1그릇 생산비</dt><dd>5,000<small>원</small></dd></div><div><dt>짬뽕 1그릇 생산비</dt><dd>10,000<small>원</small></dd></div></dl>
    <div class="l4-production-layout">${parts.graph}<section class="l4-production-check"><p class="l4-eyebrow">생산량을 바꾸고, 포기량 찾기</p><h3>한 그릇 더 만들려면?</h3><p>점을 옮겨 두 메뉴의 생산 조합을 바꿔보세요.</p>${parts.form}<p class="l4-condition">생산비는 일정하고 예산을 모두 사용해요.<br>입력은 0.5 또는 1/2처럼 해도 좋아요.</p></section></div>
    ${parts.solution?parts.solution:''}
    <details class="l4-explore"><summary>한 메뉴만 만들 때의 최대 생산량 확인하기</summary>${parts.maximum}</details><footer class="tp-footer"><p>문제 제공: ${q.provider} · GALPI 학습용 재구성</p></footer></article></section>`;}
  function open(){
    const match=location.hash.match(/^#design-4\/([abcd])$/);
    active = match?.[1] || 'a';
    if(active==='a')window.GalpiHistory.design4();
    else if(active==='b')frame(window.GalpiExamPractice.design4(),'l4-exam','cp-panel','capitalism-exam');
    else frame(window.GalpiTeacherPractice.design4(active==='c'?0:2),'l4-practice','moduleBody',active==='c'?'suin-cost-movie':'suin-cost-noodles');
    scrollTo({top:0,behavior:"instant"});
  }
  window.GalpiDesign4={get active(){return active;},updateHistory,daily,noodles,frontier};
  document.addEventListener('click',e=>{
    const mode=e.target.closest('[data-l4-view]');if(mode){setView(mode.dataset.l4View);scrollTo({top:0,behavior:"instant"});return;}
    const s=e.target.closest('[data-l4-scene]');if(s){scene=+s.dataset.l4Scene;window.GalpiHistory.design4();host.querySelector('.l4-scenes [aria-current=step]')?.focus({preventScroll:true});scrollTo({top:0,behavior:"instant"});}
  });
  window.addEventListener('hashchange',open);
  document.querySelector('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    host.focus();
  });
  open();
})();
