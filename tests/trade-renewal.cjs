'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const E = require('../trade-engine.js');
const D = require('../trade-data.js');
const P = require('../trade-practice.js');

const [a, b] = D.countries;
const amount = (n, good) => D.goods[good] + ' ' + n + '개';
const quotient = (row, good, quantity) => quantity ? row[1-good] / row[good] : row[good] / row[1-good];
const winner = (rows, good, quantity) => quotient(rows[0],good,quantity) < quotient(rows[1],good,quantity) ? 0 : 1;
const rational = text => {
  const [n,d=1] = text.match(/\d+(?:\/\d+)?(?=개)/)[0].split('/').map(Number);
  return n / d;
};

test('both example datasets give identical exact opportunity costs and opposite specializations', () => {
  for (const [kind, rows] of [['quantity',D.amounts],['cost',D.costs]]) {
    const costs = rows.map(row => [0,1].map(good => E.text(E.F(...D.terms(row,good,kind)))));
    assert.deepEqual(costs,[['2','1/2'],['3/4','4/3']]);
    assert.deepEqual([0,1].map(good => D.advantage(rows,good,kind)),[0,0]);
    assert.deepEqual([0,1].map(good => D.comparative(rows,good,kind)),[1,0]);
  }
});

test('the before-trade benchmark is feasible and both keep X while consuming more Y', () => {
  const { maximum,before,amount,ratio } = D.specialization;
  const result = D.allocation(maximum,amount,ratio);
  assert.deepEqual(result.consumption,[[20,100],[20,20]]);
  before.forEach((row,i) => {
    assert.equal(row[0] * maximum[i][1] + row[1] * maximum[i][0], maximum[i][0] * maximum[i][1]);
    assert.equal(result.consumption[i][0],row[0]);
    assert.ok(result.consumption[i][1] > row[1]);
  });
  assert.throws(() => D.allocation(maximum, 41));
  assert.throws(() => D.allocation([[2,4],[3,6]], 1));
});

function checkQuestion(q) {
  const rows = q.table.rows.map(row => row.slice(1));
  const key = q.options[q.correct];
  const { level } = q;
  assert.ok(q.conditions && q.table.title && q.table.unit && q.topic && q.steps.length);
  assert.equal(new Set(q.options).size,q.options.length);
  assert.ok(key);
  assert.doesNotMatch(JSON.stringify(q), /(?:생산 예산|손익 0|양의 이익|같은 묶음|가상 공통 비용)/);
  switch (level) {
    case 1: {
      const winners = rows[0].map((v, i) => v > rows[1][i] ? a : b);
      assert.deepEqual(winners,[key,key]);
      break;
    }
    case 2: {
      assert.equal(rational(key),quotient(rows[0],0,true));
      const choices = q.options.map(value => [value[0],rational(value)].join(':'));
      assert.equal(new Set(choices).size,4);
      assert.match(key,/^Y재 /);
      break;
    }
    case 3:
    case 4: {
      const x = winner(rows,0,false), y = winner(rows,1,false);
      assert.notEqual(quotient(rows[0],0,false),quotient(rows[1],0,false));
      assert.notEqual(x,y);
      assert.equal(key,level === 3 ? D.countries[x] : D.countries[x] + ' X재, ' + D.countries[y] + ' Y재');
      break;
    }
    case 5: {
      const x = rational(rows[0][0]) < rational(rows[1][0]) ? 0 : 1;
      assert.ok(key.startsWith(D.countries[x]) && key.includes('X재 생산에 비교 우위'));
      assert.ok(q.steps.some(line => line.includes('절대 우위를 판단하려면')));
      break;
    }
    default: {
      const x = winner(rows,0,true), y = 1-x;
      const quantity = +q.conditions.match(/X재 (\d+)개를 수출한다/)[1];
      assert.equal(q.trade.exporter,x);
      assert.equal(q.trade.amount,quantity);
      assert.equal(q.trade.receive,quantity);
      assert.ok(quantity <= rows[x][0] && quantity <= rows[y][1]);
      assert.deepEqual(q.trade.production[x],[rows[x][0],0]);
      assert.deepEqual(q.trade.production[y],[0,rows[y][1]]);
      assert.deepEqual(q.trade.consumption[x],[rows[x][0]-quantity,quantity]);
      assert.deepEqual(q.trade.consumption[y],[quantity,rows[y][1]-quantity]);
      assert.ok(q.trade.consumption.flat().every(n => n >= 0));
      [0,1].forEach(j => assert.equal(q.trade.production[0][j]+q.trade.production[1][j], q.trade.consumption[0][j]+q.trade.consumption[1][j]));
      if (level === 6) {
        const [xQty,yQty] = q.trade.consumption[0];
        assert.ok(key.includes(a) && key.includes(amount(xQty,0)) && key.includes(amount(yQty,1)));
      } else {
        assert.equal(key,'ㄱ, ㄷ');
        assert.ok(q.statements[0].includes(rows[0][0] > rows[1][0] ? a : b));
        assert.notEqual(rational(q.statements[1]),quotient(rows[x],0,true));
        assert.ok(q.statements[2].includes(D.countries[y]));
        assert.notEqual(rational(q.statements[3]),q.trade.consumption[x][0]);
      }
    }
  }
  assert.equal(q.options.filter(v => v === key).length,1);
}

test('all 96 variants per slot and 1,000 randomized seven-question sets agree with independent calculations', () => {
  for (let sample = 0; sample < 96; sample++) {
    for (let level = 1; level <= 7; level++) checkQuestion(P.question(level,sample));
  }
  let seed = 731;
  const rng = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32);
  const unique = new Set();
  for (let i = 0; i < 1000; i++) {
    const set = P.generate(rng);
    assert.deepEqual(set.map(q => q.level),[1,2,3,4,5,6,7]);
    set.forEach(checkQuestion);
    set.forEach(q => unique.add(q.id));
  }
  assert.equal(unique.size,7000);
});
