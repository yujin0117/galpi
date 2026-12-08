(function (g) {
  'use strict';
  const freeze = value => {
    Object.values(value).forEach(child => { if (child && typeof child === 'object') freeze(child); });
    return Object.freeze(value);
  };
  const quantityConditions = '갑국과 을국은 X재와 Y재만 생산해요. 두 나라가 사용할 수 있는 생산 요소의 양은 같아요. 표는 각국이 모든 생산 요소를 한 재화에 투입했을 때의 최대 생산량이에요. 재화 1개에 필요한 생산 요소의 양은 일정해요.';
  const costs = [[2, 1], [3, 4]];
  const amounts = [[12, 24], [8, 6]];
  const countries = ['갑국', '을국'];
  const goods = ['X재', 'Y재'];

  function terms(row, good, kind) {
    return kind === 'quantity' ? [row[1 - good], row[good]] : [row[good], row[1 - good]];
  }

  function advantage(rows, good, kind) {
    const [first, second] = rows.map(row => row[good]);
    if (first === second) return null;
    return (kind === 'quantity' ? first > second : first < second) ? 0 : 1;
  }

  function comparative(rows, good, kind) {
    const [[an, ad], [bn, bd]] = rows.map(row => terms(row, good, kind));
    const difference = an * bd - bn * ad;
    return difference === 0 ? null : difference < 0 ? 0 : 1;
  }

  function allocation(rows, amount, ratio = 1) {
    const exporter = comparative(rows, 0, 'quantity');
    if (exporter === null) throw new RangeError('특화 방향이 정해져야 합니다.');
    const other = 1 - exporter;
    const receive = amount * ratio;
    if (amount < 0 || ratio <= 0 || amount > rows[exporter][0] || receive > rows[other][1]) {
      throw new RangeError('생산량 안에서 거래해야 합니다.');
    }
    const production = rows.map((row, i) => i === exporter ? [row[0], 0] : [0, row[1]]);
    const consumption = production.map((row, i) =>
      i === exporter ? [row[0] - amount, receive] : [amount, row[1] - receive]);
    return { exporter, amount, receive, production, consumption };
  }

  const data = freeze({
    amounts, costs, countries, goods, quantityConditions, terms, advantage, comparative, allocation,
    specialization: { maximum: [[60, 120], [40, 30]], before: [[20, 80], [20, 15]], amount: 20, ratio: 1 },
    presets: [
      { costs, share: [0, 100], exporter: 1, ratio: 1, title: '갑국이 둘 다 더 빨라요', description: '갑국이 두 재화를 모두 더 적은 시간에 만들어요. 두 나라가 같은 재화에 특화할까요?' },
      { costs: [[1, 4], [3, 2]], share: [100, 0], exporter: 0, ratio: 1, title: '더 빠른 재화가 달라요', description: '갑국은 X재, 을국은 Y재를 더 빨리 만들어요.' },
      { costs: [[2, 1], [4, 2]], share: [0, 100], exporter: 1, ratio: 2, title: '기회비용이 같아요', description: '두 나라의 생산 속도는 달라도 X재 1개를 만들 때 포기하는 Y재의 양은 같아요.' },
      { costs, share: [0, 100], exporter: 1, ratio: 3, title: '교환 비율을 바꿔요', description: 'X재 1개를 Y재 3개와 바꾸면 소비 조합은 어떻게 달라질까요?' }
    ]
  });
  if (typeof module === 'object' && module.exports) module.exports = data; else g.GalpiTradeData = data;
})(typeof window === 'undefined' ? globalThis : window);
