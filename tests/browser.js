import { Project, ProjectCatalog, ExplorerState } from '../src/domain.js';
import { projectRecords } from '../src/projects.js';
import { ProjectView } from '../src/view.js';
import { ExplorerController } from '../src/controller.js';

// Test data is local to this harness. It never modifies production projectRecords.
const ORIGINAL = ['multilingual-rag', 'policy-pass', 'dot-ai', 'hufs-lost-found'];
const DEFAULT = { query: '', category: 'all', tag: 'all', sort: 'featured' };
const host = document.querySelector('#fixture-host');
const template = document.querySelector('#explorer-fixture');
const runButton = document.querySelector('#run-tests');
const summary = document.querySelector('#test-summary');
const resultsBody = document.querySelector('#test-results');

host.addEventListener('click', event => {
  if (event.target.closest('a')) event.preventDefault();
});

function createFixture() {
  host.replaceChildren(template.content.cloneNode(true));
  const root = host.querySelector('.fixture-explorer');
  const catalog = new ProjectCatalog(projectRecords);
  const state = new ExplorerState(catalog);
  const view = new ProjectView(root);
  const controller = new ExplorerController(catalog, state, view);
  controller.start();
  return { root, catalog, state, view, controller };
}

function ids(fixture) {
  return Array.from(fixture.root.querySelectorAll('.work-card'), card => card.dataset.projectId);
}

function controls(fixture) {
  const root = fixture.root;
  return {
    query: root.querySelector('[name=query]').value,
    category: root.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter ?? null,
    tag: root.querySelector('[name=tag]').value,
    sort: root.querySelector('[name=sort]').value,
  };
}

function input(fixture, value, composing = false) {
  const element = fixture.root.querySelector('[name=query]');
  element.value = value;
  element.dispatchEvent(new InputEvent('input', { bubbles: true, isComposing: composing }));
}

function category(fixture, value) {
  fixture.root.querySelector(`[data-filter="${value}"]`).click();
}

function select(fixture, name, value) {
  const element = fixture.root.querySelector(`[name="${name}"]`);
  element.value = value;
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

function reset(fixture, fromEmpty = false) {
  fixture.root.querySelector(`${fromEmpty ? '.explorer-empty' : '.explorer-controls'} [data-reset-projects]`).click();
}

function errorVisible(fixture) {
  const element = fixture.root.querySelector('.explorer-error');
  return !element.hidden && element.textContent.trim().length > 0;
}

function fakeProject(overrides = {}) {
  return {
    id: 'fixture-only', title: '테스트용 가상 프로젝트', category: 'rag',
    role: '검증 전용 · 실제 경력 아님', summary: '확장 가능성을 확인하기 위한 가상 자료입니다.',
    tags: ['FixtureOnly'], detailUrl: 'projects/fixture-only.html', codeUrl: null,
    ...overrides,
  };
}

const cases = [
  {
    id: 'initial', name: '01 · 초기 객체 협력',
    input: '실제 데이터 4개로 Catalog, State, View, Controller를 생성하고 start()',
    expected: { ids: ORIGINAL, state: DEFAULT, controls: DEFAULT, status: '전체 · 전체 4개 중 4개', emptyHidden: true, errorVisible: false, genericCards: 4 },
    run(f) {
      return {
        ids: ids(f), state: f.state.snapshot(), controls: controls(f),
        status: f.root.querySelector('.explorer-status').textContent,
        emptyHidden: f.root.querySelector('.explorer-empty').hidden,
        errorVisible: errorVisible(f),
        genericCards: f.root.querySelectorAll('.work-card:not(:has(.project-visual))').length,
      };
    },
  },
  {
    id: 'combined', name: '02 · 검색 + 분류 + 기술',
    input: '검색 “policy 백엔드” → RAG·검색 클릭 → FastAPI 선택 → AI 매칭 클릭',
    expected: {
      matching: ['policy-pass'], state: { query: 'policy 백엔드', category: 'rag', tag: 'FastAPI', sort: 'featured' },
      controls: { query: 'policy 백엔드', category: 'rag', tag: 'FastAPI', sort: 'featured' },
      conflictingCategory: [], emptyVisible: true,
    },
    run(f) {
      input(f, 'policy 백엔드'); category(f, 'rag'); select(f, 'tag', 'FastAPI');
      const matching = ids(f), state = f.state.snapshot(), displayed = controls(f);
      category(f, 'matching');
      return { matching, state, controls: displayed, conflictingCategory: ids(f), emptyVisible: !f.root.querySelector('.explorer-empty').hidden };
    },
  },
  {
    id: 'composition', name: '03 · 조합 입력과 검색 정규화',
    input: '전각 “ＰＹＴＨＯＮ　다국어”를 isComposing=true로 입력 → compositionend',
    expected: { duringComposition: ORIGINAL, queryDuringComposition: '', afterComposition: ['multilingual-rag'], storedQuery: 'ＰＹＴＨＯＮ　다국어' },
    run(f) {
      input(f, 'ＰＹＴＨＯＮ　다국어', true);
      const duringComposition = ids(f), queryDuringComposition = f.state.snapshot().query;
      f.root.querySelector('[name=query]').dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '다국어' }));
      return { duringComposition, queryDuringComposition, afterComposition: ids(f), storedQuery: f.state.snapshot().query };
    },
  },
  {
    id: 'empty-reset', name: '04 · 빈 결과와 초기화 초점',
    input: '없는 검색어 + AI 매칭 + Pinecone + 제목 내림차순 → 빈 결과의 “모든 프로젝트 보기” 클릭',
    expected: { before: { ids: [], emptyVisible: true, errorVisible: false }, after: { ids: ORIGINAL, state: DEFAULT, controls: DEFAULT, emptyHidden: true, focusedQuery: true } },
    run(f) {
      input(f, '존재하지않는검색어'); category(f, 'matching'); select(f, 'tag', 'Pinecone'); select(f, 'sort', 'title-desc');
      const before = { ids: ids(f), emptyVisible: !f.root.querySelector('.explorer-empty').hidden, errorVisible: errorVisible(f) };
      reset(f, true);
      return { before, after: { ids: ids(f), state: f.state.snapshot(), controls: controls(f), emptyHidden: f.root.querySelector('.explorer-empty').hidden, focusedQuery: document.activeElement === f.root.querySelector('[name=query]') } };
    },
  },
  {
    id: 'sort-reset', name: '05 · 정렬과 원래 순서 복원',
    input: '제목 오름차순 → 제목 내림차순 → 조건 초기화',
    expected: {
      ascending: ['dot-ai', 'hufs-lost-found', 'multilingual-rag', 'policy-pass'],
      descending: ['policy-pass', 'multilingual-rag', 'hufs-lost-found', 'dot-ai'],
      catalogueAfterSort: ORIGINAL, resetOrder: ORIGINAL, resetState: DEFAULT,
    },
    run(f) {
      select(f, 'sort', 'title-asc'); const ascending = ids(f);
      select(f, 'sort', 'title-desc'); const descending = ids(f), catalogueAfterSort = f.catalog.all().map(project => project.id);
      reset(f);
      return { ascending, descending, catalogueAfterSort, resetOrder: ids(f), resetState: f.state.snapshot() };
    },
  },
  {
    id: 'invalid-patch', name: '06 · 잘못된 변경의 원자적 거부',
    input: '검색 “policy” → controller.change({ query: “Dot”, category: “invalid” }) → 검색 “Dot”',
    expected: {
      accepted: false, retainedState: { query: 'policy', category: 'all', tag: 'all', sort: 'featured' },
      retainedControls: { query: 'policy', category: 'all', tag: 'all', sort: 'featured' },
      retainedCards: ['policy-pass'], errorShown: true, recoveredCards: ['dot-ai'], recoveredError: false,
    },
    run(f) {
      input(f, 'policy');
      const accepted = f.controller.change({ query: 'Dot', category: 'invalid' });
      const retainedState = f.state.snapshot(), retainedControls = controls(f), retainedCards = ids(f), errorShown = errorVisible(f);
      input(f, 'Dot');
      return { accepted, retainedState, retainedControls, retainedCards, errorShown, recoveredCards: ids(f), recoveredError: errorVisible(f) };
    },
  },
  {
    id: 'extension', name: '07 · 다섯 번째 가상 객체 확장',
    input: 'catalog.add(new Project(가상 자료)) → 초기화 → 새 FixtureOnly 태그 선택 → 초기화',
    expected: {
      total: 5, tagAppears: true, cardTitle: '테스트용 가상 프로젝트', cardHasArtwork: false,
      cardDetail: 'projects/fixture-only.html', filtered: ['fixture-only'],
      afterReset: [...ORIGINAL, 'fixture-only'], resetState: DEFAULT, productionRecords: 4,
    },
    run(f) {
      f.catalog.add(new Project(fakeProject())); reset(f);
      const card = f.root.querySelector('[data-project-id="fixture-only"]');
      const total = f.catalog.all().length;
      const tagAppears = Array.from(f.root.querySelector('[name=tag]').options).some(option => option.value === 'FixtureOnly');
      const cardTitle = card?.querySelector('h3').textContent ?? null;
      const cardHasArtwork = Boolean(card?.querySelector('.project-visual'));
      const cardDetail = card?.querySelector('.project-actions a').getAttribute('href') ?? null;
      select(f, 'tag', 'FixtureOnly'); const filtered = ids(f); reset(f);
      return { total, tagAppears, cardTitle, cardHasArtwork, cardDetail, filtered, afterReset: ids(f), resetState: f.state.snapshot(), productionRecords: projectRecords.length };
    },
  },
  {
    id: 'literal-text', name: '08 · HTML 모양 문자열의 문자 출력',
    input: '가상 프로젝트의 제목에 <img>, 설명에 <svg>, 기술에 <b> 문자열을 넣고 렌더링·태그 선택',
    expected: {
      title: '<img src="x" data-injection-probe="title">',
      summary: '<svg data-injection-probe="summary"></svg>',
      tag: '<b data-injection-probe="tag">가상 태그</b>',
      optionText: '<b data-injection-probe="tag">가상 태그</b>',
      injectedElementCount: 0, filtered: ['literal-fixture'],
    },
    run(f) {
      const record = fakeProject({
        id: 'literal-fixture', detailUrl: 'projects/literal-fixture.html',
        title: '<img src="x" data-injection-probe="title">',
        summary: '<svg data-injection-probe="summary"></svg>',
        tags: ['<b data-injection-probe="tag">가상 태그</b>'],
      });
      f.catalog.add(record); reset(f);
      const card = f.root.querySelector('[data-project-id="literal-fixture"]');
      const title = card.querySelector('h3').textContent;
      const description = card.querySelector('.work-content > p:not(.project-context)').textContent;
      const tag = card.querySelector('.tech-list li').textContent;
      const optionText = Array.from(f.root.querySelector('[name=tag]').options).find(option => option.value === record.tags[0])?.text ?? null;
      const injectedElementCount = f.root.querySelectorAll('[data-injection-probe]').length;
      select(f, 'tag', record.tags[0]);
      return { title, summary: description, tag, optionText, injectedElementCount, filtered: ids(f) };
    },
  },
  {
    id: 'idempotent-start', name: '09 · start 재호출과 이벤트 중복 방지',
    input: '이미 시작한 controller.start() 재호출 → 검색 입력 이벤트 1회; 실제 grid 교체 횟수 관찰',
    expected: { gridChanges: 1, ids: ['dot-ai'], query: 'Dot', errorVisible: false },
    async run(f) {
      const grid = f.root.querySelector('.work-grid');
      const mutations = [];
      const observer = new MutationObserver(records => mutations.push(...records));
      observer.observe(grid, { childList: true });
      try {
        f.controller.start(); input(f, 'Dot');
        await Promise.resolve();
        mutations.push(...observer.takeRecords());
        return { gridChanges: mutations.filter(record => record.target === grid).length, ids: ids(f), query: f.state.snapshot().query, errorVisible: errorVisible(f) };
      } finally {
        observer.disconnect();
      }
    },
  },
  {
    id: 'query-boundary', name: '10 · 120자 경계와 복구',
    input: '프로그램으로 검색 120자 입력 → 121자 입력 이벤트(HTML maxlength 우회) → 초기화',
    expected: {
      atLimit: { stateLength: 120, inputLength: 120, errorVisible: false },
      beyondLimit: { stateLength: 120, inputLength: 120, errorVisible: true, ids: [] },
      reset: { ids: ORIGINAL, state: DEFAULT, errorVisible: false },
    },
    run(f) {
      input(f, 'x'.repeat(120));
      const atLimit = { stateLength: f.state.snapshot().query.length, inputLength: controls(f).query.length, errorVisible: errorVisible(f) };
      input(f, 'x'.repeat(121));
      const beyondLimit = { stateLength: f.state.snapshot().query.length, inputLength: controls(f).query.length, errorVisible: errorVisible(f), ids: ids(f) };
      reset(f);
      return { atLimit, beyondLimit, reset: { ids: ids(f), state: f.state.snapshot(), errorVisible: errorVisible(f) } };
    },
  },
];

function appendTextCell(row, value, preformatted = false) {
  const cell = document.createElement('td');
  const content = preformatted ? document.createElement('pre') : cell;
  content.textContent = preformatted ? JSON.stringify(value, null, 2) : value;
  if (preformatted) cell.append(content);
  row.append(cell);
  return cell;
}

async function runCases() {
  runButton.disabled = true;
  summary.dataset.complete = 'false';
  summary.className = '';
  resultsBody.replaceChildren();
  let passed = 0;
  for (const testCase of cases) {
    summary.textContent = `${testCase.name} 실행 중…`;
    // Give each result row a chance to paint; domain and DOM events remain synchronous.
    await new Promise(resolve => requestAnimationFrame(resolve));
    let actual;
    try {
      actual = await testCase.run(createFixture());
    } catch (error) {
      actual = { exception: `${error.name}: ${error.message}` };
    }
    const pass = JSON.stringify(actual) === JSON.stringify(testCase.expected);
    if (pass) passed += 1;
    const row = document.createElement('tr');
    row.dataset.case = testCase.id;
    row.dataset.result = pass ? 'pass' : 'fail';
    appendTextCell(row, testCase.name).className = 'case-name';
    appendTextCell(row, testCase.input);
    appendTextCell(row, testCase.expected, true);
    appendTextCell(row, actual, true);
    appendTextCell(row, pass ? '통과' : '실패').className = pass ? 'passed' : 'failed';
    resultsBody.append(row);
  }
  const failed = cases.length - passed;
  summary.textContent = `${cases.length}개 실행 · ${passed}개 통과 · ${failed}개 실패. 아래 기대값과 실제값을 확인하세요.`;
  summary.className = failed ? 'failed' : 'passed';
  summary.dataset.pass = String(passed);
  summary.dataset.fail = String(failed);
  summary.dataset.total = String(cases.length);
  summary.dataset.complete = 'true';
  runButton.disabled = false;
}

runButton.addEventListener('click', () => {
  runCases().catch(error => {
    summary.textContent = `검증 실행 중단: ${error.name}: ${error.message}`;
    summary.className = 'failed';
    summary.dataset.complete = 'false';
    runButton.disabled = false;
  });
});
