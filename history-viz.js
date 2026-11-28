(() => {
  'use strict';
  function icon(key, label = '') { return window.GalpiLearningArt.scene(key, label); }
  function source(item) { return `<figcaption class="hl-source">${item.label}${item.note ? `<details><summary>자료 기준과 확인 범위</summary><p>${item.note}</p></details>` : ''}</figcaption>`; }
  function industry(rows, item, selected = []) {
    return `<figure class="hl-chart"><div class="studio-industry-key"><span>${icon('factory')}중화학 공업</span><span>${icon('shirt')}경공업</span></div><div class="hl-legend"><span><i class="hl-heavy"></i>중화학 공업</span><span><i class="hl-light"></i>경공업</span><span>단위: % · 합계 100%</span></div>${rows.map(([year, heavy, light]) => `<div class="hl-stack-row ${selected.includes(year)?'hl-selected-year':''}"><strong>${year}${selected.includes(year)?'<small>비교</small>':''}</strong><div class="hl-stack" role="img" aria-label="${year}년 중화학 공업 ${heavy.toFixed(1)}%, 경공업 ${light.toFixed(1)}%"><span class="hl-heavy" style="width:${heavy}%">${heavy.toFixed(1)}</span><span class="hl-light" style="width:${light}%">${light.toFixed(1)}</span></div></div>`).join('')}${source(item)}<details><summary>수치 표로 확인하기</summary><div class="ex-table"><table><caption>산업 구조 비중 · %</caption><thead><tr><th>연도</th><th>중화학</th><th>경공업</th></tr></thead><tbody>${rows.map(row => `<tr>${row.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details></figure>`;
  }
  const industryValue = value => value.toFixed(1);
  function industryLegend() {
    return '<div class="hl-industry-legend"><span><i aria-hidden="true"></i>중화학 공업</span><span><i aria-hidden="true"></i>경공업</span><span>단위 % · 합계 100%</span></div>';
  }
  function industryDonuts(rows) {
    return `<div class="hl-donut-pair">${rows.map(([year, heavy, light]) => `<div class="hl-donut">
      <strong>${year}년</strong>
      <div class="hl-donut-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="48" class="hl-donut-track"/>
          <circle cx="60" cy="60" r="48" pathLength="100" stroke-dasharray="${heavy} ${light}" transform="rotate(-90 60 60)" class="hl-donut-heavy"/>
        </svg>
        <span><b>${industryValue(heavy)}%</b><small>중화학 공업</small></span>
      </div>
      <span class="hl-donut-light">경공업 <strong>${industryValue(light)}%</strong></span>
    </div>`).join('')}</div>`;
  }
  function industryBars(rows, selected) {
    return `<div class="hl-industry-bars">${rows.map(([year, heavy, light]) => `<div class="hl-stack-row${selected.includes(year) ? ' hl-selected-year' : ''}">
      <strong>${year}</strong><div class="hl-stack" role="img" aria-label="${year}년 중화학 공업 ${industryValue(heavy)}%, 경공업 ${industryValue(light)}%">
      <span class="hl-heavy" style="width:${heavy}%">${industryValue(heavy)}</span><span class="hl-light" style="width:${light}%">${industryValue(light)}</span></div></div>`).join('')}</div>`;
  }
  function industryLine(rows, selected) {
    const start = rows[0][0], end = rows[rows.length - 1][0];
    const points = rows.map(([year, heavy]) => ({ year, heavy, x: (year - start) / (end - start) * 100, y: 100 - heavy }));
    const ticks = [100, 75, 50, 25, 0];
    const coordinates = points.map(({x, y}) => `${x},${y}`).join(' ');
    return `<div class="hl-industry-line" role="img" aria-label="중화학 공업 비중 추이. ${points.map(({year, heavy}) => `${year}년 ${industryValue(heavy)}%`).join(', ')}">
      <div class="hl-line-y">중화학 공업 비중 (%)</div>
      <div class="hl-line-plot" aria-hidden="true">
        ${ticks.map(tick => `<span class="hl-line-grid" style="top:${100 - tick}%"><span>${tick}</span></span>`).join('')}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${coordinates}" vector-effect="non-scaling-stroke"/></svg>
        ${points.map(({year, heavy, x, y}, i) => `<span class="hl-line-point${selected.includes(year) ? ' hl-line-selected' : ''}" style="left:${x}%;top:${y}%"><b>${industryValue(heavy)}</b></span>
          <span class="hl-line-year${i % 2 ? ' hl-line-year-lower' : ''}" style="left:${x}%">${year}</span>`).join('')}
      </div><div class="hl-line-x">연도</div>
    </div>`;
  }
  function industryStudy(rows, item, pair, type) {
    const selected = pair.map(row => row[0]);
    let graphic;
    if (type === 'donut') graphic = industryDonuts(pair);
    else if (type === 'bars') graphic = industryBars(rows, selected);
    else graphic = industryLine(rows, selected);
    return `<figure class="hl-industry-figure" id="hl-industry-figure" data-board-anchor="industry-figure">
      ${graphic}${type !== 'line' ? industryLegend() : ''}${source(item)}
    </figure><details class="hl-industry-data"><summary>수치 표로 확인하기</summary><div class="ex-table"><table>
      <caption>공업 구조의 비중 (%)</caption><thead><tr><th scope="col">연도</th><th scope="col">중화학 공업</th><th scope="col">경공업</th></tr></thead>
      <tbody>${rows.map(([year, heavy, light]) => `<tr><th scope="row">${year}</th><td>${industryValue(heavy)}</td><td>${industryValue(light)}</td></tr>`).join('')}</tbody>
    </table></div></details>`;
  }
  function diverging(rows, title, unit, sourceItem, limit, balance = false) {
    const signs = balance ? ['적자', '흑자'] : ['음수', '양수'];
    return `<figure class="hl-chart${balance ? ' hl-trade-chart' : ''}"><h3>${title}</h3><div class="hl-legend"><span>← ${signs[0]}</span><span>0</span><span>${signs[1]} →</span><span>단위: ${unit}</span></div>${rows.map(([year, value]) => `<div class="hl-diverge-row"><strong>${year}</strong><div class="hl-diverge" role="img" aria-label="${year}년 ${signs[value < 0 ? 0 : 1]} ${value} ${unit}"><i class="hl-zero"></i><span class="${value < 0 ? 'hl-negative' : 'hl-positive'}" style="width:${Math.abs(value) / limit * 50}%;${value < 0 ? 'right' : 'left'}:50%"></span></div><span class="hl-number">${value > 0 ? '+' : ''}${unit === '억 달러' ? value.toFixed(2) : value.toFixed(1)}${balance ? `<small>${signs[value < 0 ? 0 : 1]}</small>` : ''}</span></div>`).join('')}${source(sourceItem)}</figure>`;
  }
  function amounts(rows, title, unit, sourceItem, limit) {
    return `<figure class="hl-chart"><h3>${title} · ${unit}</h3>${rows.map(([year, value]) => `<div class="hl-diverge-row"><strong>${year}</strong><div class="hl-amount" role="img" aria-label="${year}년 ${value} ${unit}"><span style="width:${value / limit * 100}%"></span></div><span class="hl-number">${value.toLocaleString('ko-KR')}</span></div>`).join('')}${source(sourceItem)}</figure>`;
  }
  window.GalpiHistoryViz = { icon, source, industry, industryStudy, diverging, amounts };
})();
