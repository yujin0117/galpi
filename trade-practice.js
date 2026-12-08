(function (g) {
  'use strict';
  const E = typeof module === 'object' ? require('./trade-engine.js') : g.GalpiTradeEngine;
  const D = typeof module === 'object' ? require('./trade-data.js') : g.GalpiTradeData;
  const { countries, goods } = D;
  const names = ['최대 생산량과 절대 우위', '최대 생산량과 기회비용', '노동시간과 비교 우위',
    '필요한 노동자 수와 특화', '기회비용 자료 해석', '특화와 교역 후 소비', '내신 대비 종합 분석'];
  const quantity = '갑국과 을국은 X재와 Y재만 생산한다. 두 나라가 사용할 수 있는 생산 요소의 양은 동일하며, 재화별 단위당 생산에 필요한 생산 요소의 양은 일정하다. 표는 각국이 모든 생산 요소를 한 재화에 투입했을 때의 최대 생산량이다.';
  const wage = '갑국과 을국은 노동만을 사용해 X재와 Y재를 생산한다.';
  const caption = { quantity: '최대 생산량', hours: '재화 1개 생산에 필요한 노동시간', people: '재화 1개 생산에 필요한 노동자 수', direct: '재화 1개의 기회비용' };
  const units = { quantity: '개', hours: '시간', people: '명', direct: '개' };
  const ratios = [[2, 1], [3, 2], [3, 1], [4, 3]];
  let sequence = 0;
  const frac = (n, d) => E.text(E.F(n, d));
  const oc = (row, good, kind) => frac(...D.terms(row, good, kind));
  const amount = (value, good) => goods[good] + ' ' + value + '개';
  const combination = row => amount(row[0], 0) + '와 ' + amount(row[1], 1);
  const matrix = (level, sample) => {
    const scale = 1 + sample % 4;
    const flip = sample % 3 === 1;
    const [num, denom] = ratios[sample % ratios.length];
    const factor = level === 4 ? 2 : 1;
    let rows;
    if (level === 1) rows = [[40, 60], [30, 20]].map(row => row.map(v => v + 5 * (scale - 1)));
    else if (level === 2) return [[20 * denom * scale, 20 * num * scale]];
    else if (level >= 6) rows = [[60, 120], [40, 30]].map(row => row.map(v => v * scale));
    else rows = [[num * factor, denom * factor], [3 * factor, 4 * factor]];
    return flip ? rows.reverse() : rows;
  };

  function question(level, sample = 0) {
    const rows = matrix(level, sample);
    const kind = level <= 2 || level >= 6 ? 'quantity' : level === 3 ? 'hours' : level === 4 ? 'people' : 'direct';
    let conditions = kind === 'quantity' ? quantity : kind === 'hours' ?
      wage + ' 재화별 단위당 노동시간은 일정하다.' : kind === 'people' ?
        wage + ' 두 나라의 생산 기간과 노동자 수 이외의 생산 조건은 같으며, 재화별 단위당 필요한 노동자 수는 일정하다.' :
        '갑국과 을국은 X재와 Y재만 생산한다. 표는 각국이 재화 1개를 생산할 때 포기하는 다른 재화의 양이다.';
    if (level === 2) conditions = '갑국은 X재와 Y재만 생산한다. 표는 갑국이 모든 생산 요소를 한 재화에 투입했을 때의 최대 생산량이다. 재화 1개에 필요한 생산 요소의 양은 일정하다.';

    const marked = [];
    const choice = (text, correct = false) => marked.push({ text, correct });
    const step = [];
    let prompt, trade, statements;
    const basis = kind === 'quantity' ? 'quantity' : 'cost';
    const compare = good => D.comparative(rows, good, basis);
    const calc = (i, good) => {
      const [n, d] = D.terms(rows[i], good, basis);
      step.push(countries[i] + ' ' + goods[good] + ' 1개 → ' + n + ' ÷ ' + d + ' = ' + amount(frac(n, d), 1 - good));
    };
    const direction = x => countries[x] + ' ' + goods[0] + ', ' + countries[1 - x] + ' ' + goods[1];
    if (level === 1) {
      const winner = D.advantage(rows, 0, kind);
      prompt = 'X재와 Y재 생산에 모두 절대 우위를 갖는 국가는?';
      choice('갑국', winner === 0);
      choice('을국', winner === 1);
      choice('두 나라 모두', false);
      choice('어느 나라도 없음', false);
      const [x, y] = rows[winner];
      step.push(countries[winner] + '이 같은 양의 생산 요소로 X재와 Y재 모두 더 많이 생산한다. X재는 ' + x + '개 > ' + rows[1 - winner][0] + '개, Y재는 ' + y + '개 > ' + rows[1 - winner][1] + '개이다.');
    } else if (level === 2) {
      prompt = '갑국의 X재 1개 생산에 따른 기회비용은?';
      const [n, d] = D.terms(rows[0], 0, kind);
      choice(amount(frac(n, d), 1), true);
      choice(amount(frac(d, n), 1));
      choice(amount(frac(n + d, d), 1));
      choice(amount(frac(n, d), 0));
      calc(0, 0);
      step.push('같은 생산 요소로 만들 수 있는 두 재화의 총량을 비교해 X재 1개당 포기량을 구한다.');
    } else if (level === 3) {
      const winner = compare(0);
      prompt = 'X재 생산에 비교 우위를 갖는 국가는?';
      choice('갑국', winner === 0);
      choice('을국', winner === 1);
      choice('두 나라 모두');
      choice('어느 나라도 없음');
      calc(0, 0);
      calc(1, 0);
      step.push('X재 1개를 생산할 때 포기하는 Y재가 더 적은 ' + countries[winner] + '이 X재에 비교 우위를 갖는다.');
    } else if (level === 4) {
      const winner = compare(0);
      prompt = '비교 우위에 따른 각국의 특화 방향으로 옳은 것은?';
      choice(direction(winner), true);
      choice(direction(1 - winner));
      choice('갑국 X재, 을국 X재');
      choice('갑국 Y재, 을국 Y재');
      [0, 1].forEach(good => { calc(0, good); calc(1, good); });
      step.push('같은 재화끼리 비교하면 ' + direction(winner) + '에 각각 특화한다.');
    } else if (level === 5) {
      const winner = compare(0);
      prompt = '주어진 자료로 판단할 수 있는 내용으로 옳은 것은?';
      choice(countries[winner] + '은 X재 생산에 비교 우위를 갖는다.', true);
      choice(countries[1 - winner] + '은 X재 생산에 비교 우위를 갖는다.');
      choice(countries[winner] + '은 두 재화 생산에 모두 절대 우위를 갖는다.');
      choice(countries[winner] + '은 Y재 생산에 비교 우위를 갖는다.');
      step.push('X재 1개를 만들 때 포기하는 Y재의 양은 갑국 ' + oc(rows[0], 0, basis) + '개, 을국 ' + oc(rows[1], 0, basis) + '개이다.');
      step.push('기회비용으로 비교 우위를 판단할 수 있다. 절대 우위를 판단하려면 비교 가능한 생산량이나 단위당 자원 투입량 등이 더 필요하다.');
    } else {
      trade = D.allocation(rows, 20 * (1 + sample % 4));
      const { exporter, amount: exchange, consumption, production } = trade;
      conditions += ' 두 나라는 비교 우위에 따라 완전히 특화한다. X재 1개와 Y재 1개의 비율로 교역하며, X재 수출국은 X재 ' + exchange + '개를 수출한다. 교역 비용은 없으며 생산된 재화는 모두 소비한다.';
      calc(0, 0);
      calc(1, 0);
      step.push(direction(exporter) + '에 특화한다. ' + countries[exporter] + '은 X재 ' + exchange + '개를 수출하고 Y재 ' + exchange + '개를 수입한다.');
      if (level === 6) {
        prompt = '특화와 교역에 대한 설명으로 옳은 것은?';
        choice(countries[1 - exporter] + '은 X재 생산에 특화한다.');
        choice(countries[exporter] + '은 Y재 생산에 특화한다.');
        choice('교역 후 ' + countries[1 - exporter] + '은 Y재 ' + production[1 - exporter][1] + '개를 소비한다.');
        choice('교역 후 ' + countries[exporter] + '은 X재 ' + production[exporter][0] + '개를 소비한다.');
        choice('교역 후 ' + countries[0] + '은 ' + combination(consumption[0]) + '를 소비한다.', true);
      } else {
        prompt = '다음 설명 중 옳은 것만을 있는 대로 고른 것은?';
        const faster = D.advantage(rows, 0, basis);
        statements = [
          countries[faster] + '은 두 재화 생산에 모두 절대 우위를 갖는다.',
          countries[exporter] + '의 X재 1개 생산에 따른 기회비용은 Y재 ' + oc(rows[1 - exporter], 0, basis) + '개이다.',
          countries[1 - exporter] + '은 Y재 생산에 특화한다.',
          '교역 후 ' + countries[exporter] + '은 X재 ' + production[exporter][0] + '개를 소비한다.'
        ];
        choice('ㄱ, ㄴ');
        choice('ㄱ, ㄷ', true);
        choice('ㄴ, ㄹ');
        choice('ㄱ, ㄷ, ㄹ');
        choice('ㄴ, ㄷ, ㄹ');
        step.push('ㄱ은 최대 생산량을 비교하면 옳다. ㄴ은 다른 나라의 기회비용을 제시했다. ㄷ은 특화 방향과 일치한다. ㄹ은 수출한 수량을 빼지 않았다.');
      }
      step.push('교역 후 갑국은 ' + combination(consumption[0]) + ', 을국은 ' + combination(consumption[1]) + '를 소비한다.');
    }
    const displayRows = kind === 'direct' ? rows.map(row => [0, 1].map(good => amount(oc(row, good, basis), 1 - good))) : rows;
    const order = sample === 0 ? marked : [...marked.slice(sample % marked.length), ...marked.slice(0, sample % marked.length)];
    return {
      id: 'trade-4-' + (++sequence), level, kind, topic: names[level - 1], conditions, prompt, statements,
      table: { title: caption[kind], unit: units[kind], headers: goods, rows: displayRows.map((row, i) => [countries[i], ...row]) },
      options: order.map(o => o.text), correct: order.findIndex(o => o.correct), explanation: step.join(' '), steps: step, trade
    };
  }

  function generate(rng = Math.random) {
    return names.map((_, i) => question(i + 1, Math.floor(rng() * 96)));
  }

  const api = { generate, question };
  if (typeof module === 'object' && module.exports) module.exports = api; else g.GalpiTradePractice = api;
})(typeof window === 'undefined' ? globalThis : window);
