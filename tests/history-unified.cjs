const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const data = require('../history-data.js');

function lesson() {
  const events = new Map();
  const root = { innerHTML: '', focus() {}, querySelector() { return null; } };
  const location = { hash: '' };
  const document = {
    body: { classList: { remove() {} } },
    addEventListener(type, handler) { events.set(type, handler); },
    querySelector(selector) { return selector === '#content' ? root : null; }
  };
  const changeHash = (_, __, hash) => { location.hash = hash; };
  const window = {
    GalpiHistoryData: data,
    GalpiLearningArt: { scene: () => '<svg></svg>' },
    GalpiCurriculum: { teacher: () => '', header: () => '' },
    GalpiLabUI: { mount() {} },
    GalpiLearningRecord: require('../learning-record.js'),
    history: { pushState: changeHash, replaceState: changeHash },
    scrollTo() {}
  };
  const context = vm.createContext({ window, document, location, setNav() {} });
  for (const file of ['history-viz.js', 'history.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context, { filename: file });
  }
  function click(hl, data = {}) {
    return events.get('click')({ target: { closest: () => ({ dataset: { hl, ...data }, closest: () => null }) } });
  }
  function edit(type, selector, dataset, value, checked) {
    return events.get(type)({ target: {
      closest: () => root,
      matches: query => query.split(', ').includes(selector),
      dataset, value, checked
    } });
  }
  return { ...window.GalpiHistory, click, edit, location, root };
}

test('legacy links resolve to the same four topics with no prerequisites', async () => {
  const app = lesson();
  for (const [i, key] of data.keys.entries()) {
    for (const [mode, scene] of [['basic', 'concept'], ['research', 'data']]) {
      assert.equal(app.openRoute('#history-' + mode + '/' + key), true);
      assert.equal(app.location.hash, '#history/' + key + '/' + scene);
      assert.equal(app.snapshot().topic, i);
      assert.equal(app.snapshot().topics[i].scene, scene);
      assert.match(app.root.innerHTML, /<details class="hl-practice" data-hl-practice>/);
    }
    await app.click('scene', { value: 'summary' });
    assert.match(app.root.innerHTML, /꼭 기억할 내용/);
    await app.click('scene', { value: 'practice' });
    assert.match(app.root.innerHTML, new RegExp('data-board-question="b-' + i + '-0"'));
  }
  assert.equal(app.openRoute('#capitalism'), false);
});

test('moving between scenes preserves graph selections, drafts, and answers', async () => {
  const app = lesson();
  app.openRoute('#history/industry/data');
  app.edit('change', '[data-hl-select]', {hlSelect: 'second'}, '5');
  for (const [value, css] of [['bars','hl-industry-bars'], ['line','hl-industry-line'], ['donut','hl-donut-pair']]) {
    await app.click('industry-graph', {value});
    assert.match(app.root.innerHTML, new RegExp(css));
    assert.match(app.root.innerHTML, /\+44\.5<span>%p/);
  }
  await app.click('scene', {value: 'practice'});
  await app.click('answer', {key: 'b-0-0', value: '0'});
  await app.click('check', {key: 'b-0-0'});
  assert.match(app.root.innerHTML, /정답입니다/);
  assert.equal(app.snapshot().topics[0].questions[0].correct, true);

  app.openRoute('#history/judgment/data');
  for (const item of data.archive) assert.ok(app.root.innerHTML.includes(item.id+' · '+item.title));
  assert.doesNotMatch(app.root.innerHTML, /data-hl-evidence=/);
  await app.click('scene', {value: 'writing'});
  app.edit('input', '[data-hl-draft]', {hlDraft: 'initial'}, '남겨 둔 최초 의견');
  app.edit('change', '[data-hl-evidence]', {hlEvidence: 'D'}, '', true);
  app.edit('input', '[data-hl-sentence]', {hlSentence: '0'}, '남겨 둔 짧은 문장');
  app.openRoute('#history/crisis/data');
  await app.click('metric', {value: 'rate'});
  await app.click('crisis-year', {value: '1999'});
  assert.match(app.root.innerHTML, /1999년의 경제와 삶[\s\S]*1,374천 명[\s\S]*실업률 6\.3%[\s\S]*경제 성장률 11\.6%/);
  app.openRoute('#history/judgment/writing');
  assert.match(app.root.innerHTML, /남겨 둔 최초 의견/);
  assert.match(app.root.innerHTML, /data-hl-evidence="D" checked/);
  await app.click('results');
  assert.match(app.root.innerHTML, /개념 확인 1\/12문항 · 자료 해석 0\/3문항/);
  assert.match(app.root.innerHTML, /남겨 둔 짧은 문장/);
  await app.click('resume');
  assert.match(app.root.innerHTML, /data-board-screen="judgment-writing"/);
  app.openRoute('#history/industry/practice');
  assert.match(app.root.innerHTML, /정답입니다/);
  app.openRoute('#history/industry/data');
  assert.match(app.root.innerHTML, /\+44\.5<span>%p/);
});

test('all original questions are selectable and teacher answers remain concealed', async () => {
  const app = lesson();
  for (const [i, topic] of data.topics.entries()) {
    app.open(i, 'practice');
    for (const [j, item] of topic.questions.entries()) {
      await app.click('question', { value: String(j) });
      assert.ok(app.root.innerHTML.includes(item.prompt));
    }
    if (i < 3) {
      await app.click('question', { value: '3' });
      assert.match(app.root.innerHTML, new RegExp('data-board-question="r-' + i + '"'));
      assert.doesNotMatch(app.root.innerHTML, /정확한 관계 확인하기/);
    }
  }
  app.open(0, 'practice');
  await app.click('question', {value: '0'});
  app.edit('change', '[data-hl-teacher]', {}, '', true);
  await app.click('answer', {key: 'b-0-0', value: '0'});
  await app.click('check', {key: 'b-0-0'});
  assert.match(app.root.innerHTML, /교사 공개 대기/);
  assert.doesNotMatch(app.root.innerHTML, /정답입니다|정확한 관계 확인하기/);
  await app.click('reveal');
  assert.match(app.root.innerHTML, /정답입니다/);
  await app.click('scene', {value: 'concept'});
  assert.match(app.root.innerHTML, /섬유·의류·가발·신발/);
});

test('international scenes and the crisis chain keep distinct board identities', () => {
  const app = lesson();
  const paths = ['#history/international/concept','#history/international/lows','#history/international/data','#history/crisis/concept'];
  for (const fragment of paths) {
    assert.equal(app.openRoute(fragment), true);
    const tag = fragment.split('/').slice(1).join('-');
    assert.ok(app.root.innerHTML.includes('data-board-screen="' + tag + '"'));
  }
  assert.equal((app.root.innerHTML.match(/class="hl-flow-index"/g) || []).length, 5);
  assert.match(app.root.innerHTML, /한국 정부의 IMF 제출 의향서/);
});
