(() => {
  'use strict';

  const fixed = value => value.toFixed(1);
  function source(item) {
    return `<figcaption class="hl-source">자료 · ${item.label}${item.note ? `<details><summary>자료 기준과 확인 범위</summary><p>${item.note}</p></details>` : ''}</figcaption>`;
  }
  function table(headers, rows) {
    return `<details class="hl-industry-data"><summary>전체 수치 표 확인</summary><div class="hl-table"><table>
      <thead><tr>${headers.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([key, ...values]) => `<tr><th scope="row">${key}</th>${values.map(value => `<td>${value}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div></details>`;
  }
  function legend() {
    return '<div class="hl-industry-legend"><span><i class="hl-heavy" aria-hidden="true"></i>중화학 공업</span><span><i class="hl-light" aria-hidden="true"></i>경공업</span><span>단위 %</span></div>';
  }
  function arc(x, value, type) {
    const common = `cx="${x}" cy="95" r="70" fill="none" stroke-width="24"`;
    return type === 'heavy'
      ? `<circle ${common} class="hl-donut-heavy" pathLength="100" stroke-dasharray="${value} ${100 - value}" transform="rotate(-90 ${x} 95)"/>`
      : `<circle ${common} class="hl-donut-track"/>`;
  }
  function industryDonuts(pair) {
    return `<svg class="hl-donut-pair" viewBox="0 0 560 225" role="img" aria-label="${pair.map(([year, heavy, light]) => `${year}년 중화학 공업 ${fixed(heavy)}%, 경공업 ${fixed(light)}%`).join(' · ')}">
      ${pair.map(([year, heavy, light], i) => {
        const x = 140 + 280 * i;
        return `${arc(x, light, 'light')}${arc(x, heavy, 'heavy')}
          <text x="${x}" y="91" text-anchor="middle" class="hl-donut-value">${fixed(heavy)}%</text>
          <text x="${x}" y="114" text-anchor="middle" class="hl-donut-caption">중화학 공업</text>
          <text x="${x}" y="192" text-anchor="middle" class="hl-donut-year">${year}년</text>
          <text x="${x}" y="215" text-anchor="middle" class="hl-donut-light">경공업 ${fixed(light)}%</text>`;
      }).join('')}
      <path d="M246 95h68m-9 -8 9 8 -9 8" class="hl-plot-axis" fill="none"/>
    </svg>`;
  }
  function industryBars(rows, selected) {
    return `<svg viewBox="0 0 560 248" class="hl-industry-bars" role="img" aria-label="연도별 산업 비중 누적 막대">
      ${rows.map(([year, heavy, light], i) => {
        const y = 12 + 39 * i, width = heavy * 4.7, marked = selected.includes(year);
        return `<text x="2" y="${y + 20}" class="hl-plot-label${marked ? ' hl-plot-selected' : ''}">${year}</text>
          <rect x="60" y="${y}" width="470" height="30" rx="4" class="hl-light"/>
          <rect x="60" y="${y}" width="${width}" height="30" rx="3" class="hl-heavy"/>
          ${marked ? `<rect x="57" y="${y - 3}" width="476" height="36" rx="5" class="hl-plot-highlight"/>` : ''}
          <text x="${60 + width / 2}" y="${y + 20}" text-anchor="middle" class="hl-bar-heavy-text">${fixed(heavy)}</text>
          <text x="${60 + width + (470 - width) / 2}" y="${y + 20}" text-anchor="middle" class="hl-bar-number">${fixed(light)}</text>`;
      }).join('')}
    </svg>`;
  }
  function industryLine(rows, selected) {
    const first = rows[0][0], last = rows.at(-1)[0], x = year => 46 + (year - first) * 486 / (last - first);
    const y = value => 207 - value * 1.78;
    const ticks = [0, 25, 50, 75, 100];
    return `<svg viewBox="0 0 560 250" class="hl-industry-line" role="img" aria-label="경공업과 중화학 공업의 연도별 비중 변화">
      ${ticks.map(value => `<path d="M46 ${y(value)}H535" class="hl-plot-grid"/><text x="36" y="${y(value) + 4}" text-anchor="end" class="hl-plot-note">${value}</text>`).join('')}
      ${rows.filter(([year]) => selected.includes(year)).map(([year]) => `<path d="M${x(year)} 28V207" class="hl-plot-marker"/>`).join('')}
      ${[1, 2].map(index => {
        const tone = index === 1 ? 'heavy' : 'light';
        return `<polyline points="${rows.map(row => `${x(row[0])},${y(row[index])}`).join(' ')}" class="hl-series hl-series-${tone}"/>
          ${rows.map((row, i) => `<circle cx="${x(row[0])}" cy="${y(row[index])}" r="${selected.includes(row[0]) ? 6 : 4}" class="hl-series-dot hl-series-${tone}"/>
            <text x="${x(row[0])}" y="${y(row[index]) + (index === 1 ? -10 : 18)}" text-anchor="middle" class="hl-plot-number hl-series-label-${tone} ${i === 4 ? 'hl-crowded-label' : ''}">${fixed(row[index])}</text>`).join('')}`;
      }).join('')}
      ${rows.map(([year], i) => `<text x="${x(year)}" y="${i === 5 ? 247 : 228}" text-anchor="middle" class="hl-plot-year${selected.includes(year) ? ' hl-plot-selected' : ''}">${year}</text>`).join('')}
    </svg>`;
  }
  function industryStudy(rows, item, pair, type) {
    const years = pair.map(([year]) => year);
    const graphic = type === 'donut' ? industryDonuts(pair) : type === 'bars' ? industryBars(rows, years) : industryLine(rows, years);
    return `<figure class="hl-industry-figure" id="hl-industry-figure" data-board-anchor="industry-figure">
      ${graphic}${legend()}${source(item)}
    </figure>${table(['연도', '중화학 공업(%)', '경공업(%)'], rows.map(([year, heavy, light]) => [year, fixed(heavy), fixed(light)]))}`;
  }
  function metricStudy(rows, title, unit, item, headers, tableRows, decimals, yearInFocus) {
    const extent = Math.max(1, ...rows.map(([, value]) => Math.abs(value)));
    const withNegative = rows.some(([, value]) => value < 0);
    const zero = withNegative ? 139 : 183;
    const scale = Math.min(110 / extent, withNegative ? 57 / Math.max(1, ...rows.map(([, value]) => -value)) : Infinity);
    const step = 510 / rows.length;
    return `<figure class="hl-metric-figure" data-board-anchor="metric-figure">
      <svg viewBox="0 0 560 240" role="img" aria-label="${title}, 단위 ${unit}">
        <path d="M24 ${zero}H545" class="hl-plot-axis"/>
        <text x="12" y="${zero+4}" class="hl-plot-note">0</text>
        <text x="542" y="15" text-anchor="end" class="hl-plot-note">단위 · ${unit}</text>
        ${rows.map(([year, value], i) => {
          const x = 33 + i * step, width = step * .57, h = Math.abs(value) * scale;
          const top = value < 0 ? zero : zero - h;
          const label = withNegative && value > 0 ? '+' : '';
          const highlight = year === yearInFocus;
          return `<rect x="${x}" y="${top}" width="${width}" height="${h}" rx="3" class="${value < 0 ? 'hl-negative' : 'hl-positive'}"/>
            ${highlight ? `<rect x="${x - 3}" y="${top - 3}" width="${width + 6}" height="${h + 6}" rx="5" class="hl-plot-highlight"/>` : ''}
            <text x="${x+width/2}" y="${value < 0 ? zero+h+17 : top-8}" text-anchor="middle" class="hl-bar-number">${label}${decimals ? value.toFixed(decimals) : value.toLocaleString('ko-KR')}</text>
            <text x="${x+width/2}" y="234" text-anchor="middle" class="hl-plot-year${highlight ? ' hl-plot-selected' : ''}">${year}</text>`;
        }).join('')}
      </svg>${source(item)}
    </figure>${table(headers, tableRows)}`;
  }
  window.GalpiHistoryViz = { industryStudy, metricStudy };
})();
