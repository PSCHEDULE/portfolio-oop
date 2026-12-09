import test from 'node:test';
import assert from 'node:assert/strict';
import { Project, ProjectCatalog, ExplorerState, CATEGORY_LABELS, SORT_LABELS } from '../src/domain.js';

// Synthetic fixtures describe test inputs, not additional portfolio achievements.
const fixture = (id, title, category, tags) => ({
  id, title, category, role: '테스트 담당', summary: '검색 조건 검사용 가상 데이터',
  tags, detailUrl: `projects/${id}.html`, codeUrl: null,
});
const records = () => [
  fixture('multilingual', 'Multilingual', 'rag', ['Python', 'FastAPI']),
  fixture('policy', 'Policy', 'rag', ['Python', 'FastAPI']),
  fixture('dot', 'Dot', 'rag', ['Python', 'Streamlit']),
  fixture('matching', 'Matching', 'matching', ['Pinecone']),
];
const payloads = (projects) => projects.map((project) => project.toJSON());
const defaults = { query: '', category: 'all', tag: 'all', sort: 'featured' };

test('combined query, category and exact tag use AND and retain complete records', () => {
  const data = records();
  const catalog = new ProjectCatalog(data);
  assert.deepEqual(payloads(catalog.query({ query: 'Python', category: 'rag', tag: 'FastAPI' })), data.slice(0, 2));
  assert.deepEqual(payloads(catalog.query({ query: 'ＰＹＴＨＯＮ multilingual' })), [data[0]]);
  assert.deepEqual(payloads(catalog.query({ query: '테스트 가상 rag', tag: 'Streamlit' })), [data[2]]);
  assert.deepEqual(catalog.query({ query: 'Python Pinecone' }), []);
  assert.deepEqual(catalog.query({ category: 'matching', tag: 'FastAPI' }), []);
});

test('sorting returns new arrays and never changes the original insertion order', () => {
  const data = records();
  const catalog = new ProjectCatalog(data);
  assert.deepEqual(payloads(catalog.query({ sort: 'title-asc' })), [data[2], data[3], data[0], data[1]]);
  assert.deepEqual(payloads(catalog.query({ sort: 'title-desc' })), [data[1], data[0], data[3], data[2]]);
  assert.deepEqual(payloads(catalog.query()), data);
  assert.deepEqual(payloads(catalog.all()), data);
});

test('reset restores every condition and the featured insertion order', () => {
  const data = records();
  const catalog = new ProjectCatalog(data);
  const state = new ExplorerState(catalog);
  const changed = { query: 'Python', category: 'rag', tag: 'FastAPI', sort: 'title-desc' };
  assert.deepEqual(state.update(changed), changed);
  assert.deepEqual(payloads(catalog.query(state.snapshot())), [data[1], data[0]]);
  assert.deepEqual(state.reset(), defaults);
  assert.deepEqual(payloads(catalog.query(state.snapshot())), data);
});

test('invalid updates preserve the entire previous state atomically', () => {
  const state = new ExplorerState(new ProjectCatalog(records()));
  const previous = state.update({ query: 'Python', category: 'rag', tag: 'FastAPI', sort: 'title-desc' });
  for (const invalid of [
    { query: 'changed', category: 'unknown' }, { query: 'changed', sort: 'unknown' },
    { category: 'matching', tag: 'fastapi' }, { query: 'x'.repeat(121) },
    { tag: 'FastAPI', extra: 'unknown' }, { query: 1 }, { tag: null }, [], null, undefined,
  ]) {
    assert.throws(() => state.update(invalid));
    assert.deepEqual(state.snapshot(), previous);
  }
  const snapshot = state.snapshot();
  assert.ok(Object.isFrozen(snapshot));
  assert.notEqual(snapshot, state.snapshot());
  assert.throws(() => { snapshot.query = 'tampered'; }, TypeError);
});

test('catalog queries validate the same criteria as state updates', () => {
  const catalog = new ProjectCatalog(records());
  const before = payloads(catalog.all());
  for (const criteria of [{ category: 'toString' }, { sort: 'constructor' }, { tag: 'missing' }, { unknown: '' }, { query: false }, { query: 'x'.repeat(121) }, null]) {
    assert.throws(() => catalog.query(criteria));
    assert.deepEqual(payloads(catalog.all()), before);
  }
});

test('Project rejects malformed required fields and unsafe links', () => {
  const valid = records()[0];
  const invalidFields = [
    { id: 'Bad_Id' }, { title: '   ' }, { title: 'x'.repeat(121) }, { title: 12 },
    { role: '' }, { summary: '\t' }, { category: 'all' }, { tags: [] },
    { tags: ['Python', ' Python '] }, { tags: ['Python', 'Ｐｙｔｈｏｎ'] }, { tags: [''] }, { tags: [1] }, { tags: Array(1) },
    { detailUrl: '../multilingual.html' }, { detailUrl: 'projects/other.html' },
    { detailUrl: 'https://example.com/project.html' }, { codeUrl: 'javascript:alert(1)' },
    { codeUrl: 'http://github.com/example/repo' }, { codeUrl: 'https://github.com.evil.test/example/repo' },
    { codeUrl: 'https://github.com/example/repo?token=test' }, { codeUrl: 'https://github.com/example/repo#readme' },
    { codeUrl: 'https://github.com/example/repo/blob/main/code.js' }, { codeUrl: 'https://github.com/example/..' },
  ];
  for (const fields of invalidFields) assert.throws(() => new Project({ ...valid, ...fields }));
  for (const input of [null, undefined, []]) assert.throws(() => new Project(input));
});

test('Project canonicalizes text while keeping input, getters and JSON defensive', () => {
  const input = { ...records()[0], title: ' Multilingual ', tags: [' Ｐｙｔｈｏｎ ', 'FastAPI'], codeUrl: 'https://github.com/example/test-repo/' };
  const expected = { ...records()[0], codeUrl: 'https://github.com/example/test-repo' };
  const project = new Project(input);
  input.tags.push('Mutated');
  project.tags.push('Mutated');
  const json = project.toJSON();
  json.tags.splice(0);
  json.title = 'Mutated';
  assert.deepEqual(project.toJSON(), expected);
  assert.deepEqual([project.id, project.title, project.category, project.role, project.summary, project.tags, project.detailUrl, project.codeUrl],
    [expected.id, expected.title, expected.category, expected.role, expected.summary, expected.tags, expected.detailUrl, expected.codeUrl]);
  assert.ok(Object.isFrozen(project));
  assert.throws(() => { project.title = 'Mutated'; }, TypeError);
  assert.equal(new Project({ ...records()[0], codeUrl: undefined }).codeUrl, null);
});

test('catalog arrays, tag lists and original inputs cannot mutate its contents', () => {
  const input = records();
  const expected = records();
  const catalog = new ProjectCatalog(input);
  input[0].title = 'Mutated';
  input[0].tags.push('Mutated');
  input.pop();
  catalog.all().pop();
  catalog.query().reverse();
  catalog.tags().push('Mutated');
  assert.deepEqual(payloads(catalog.all()), expected);
  assert.deepEqual(catalog.tags(), ['FastAPI', 'Pinecone', 'Python', 'Streamlit']);
  assert.notEqual(catalog.all(), catalog.all());
  assert.ok(Object.isFrozen(CATEGORY_LABELS));
  assert.ok(Object.isFrozen(SORT_LABELS));
});

test('duplicate or invalid additions leave the catalog unchanged', () => {
  const data = records();
  const catalog = new ProjectCatalog(data);
  assert.throws(() => catalog.add({ ...data[0], title: 'Duplicate fixture' }));
  assert.throws(() => catalog.add({ ...data[0], id: 'fifth', title: '' }));
  assert.deepEqual(payloads(catalog.all()), data);
  assert.throws(() => new ProjectCatalog([data[0], data[0]]));
  assert.throws(() => new ProjectCatalog([data[0], { ...data[1], tags: [] }]));
});

test('the normalized all sentinel cannot become a project tag or mutate the catalog', () => {
  const data = records();
  const catalog = new ProjectCatalog(data);
  for (const tag of ['all', ' all ', 'ａｌｌ']) {
    const reserved = fixture('reserved-fixture', 'Reserved fixture', 'rag', ['Python', tag]);
    assert.throws(() => new Project(reserved), /예약어/);
    assert.throws(() => catalog.add(reserved), /예약어/);
    assert.deepEqual(payloads(catalog.all()), data);
  }
  assert.deepEqual(payloads(catalog.query({ tag: 'all' })), data);
  assert.deepEqual(catalog.tags(), ['FastAPI', 'Pinecone', 'Python', 'Streamlit']);
});

test('a valid fifth fixture joins filtering, state tag validation and featured order', () => {
  const data = records();
  const catalog = new ProjectCatalog(data);
  const state = new ExplorerState(catalog);
  const fifth = fixture('fifth-fixture', 'Fifth fixture', 'rag', ['Python', 'FastAPI', 'TestTag']);
  const project = new Project(fifth);
  assert.equal(catalog.add(project), project);
  assert.deepEqual(payloads(catalog.all()), [...data, fifth]);
  assert.deepEqual(payloads(catalog.query({ query: 'Python', category: 'rag', tag: 'FastAPI' })), [data[0], data[1], fifth]);
  state.update({ tag: 'TestTag' });
  assert.deepEqual(payloads(catalog.query(state.snapshot())), [fifth]);
});

test('empty catalogs retain defaults, accept a later raw record and reject malformed containers', () => {
  const catalog = new ProjectCatalog();
  const state = new ExplorerState(catalog);
  assert.deepEqual(catalog.all(), []);
  assert.deepEqual(catalog.tags(), []);
  assert.deepEqual(catalog.query({ sort: 'title-desc' }), []);
  assert.deepEqual(state.snapshot(), defaults);
  assert.throws(() => state.update({ tag: 'Python' }));
  const record = records()[0];
  assert.deepEqual(catalog.add(record).toJSON(), record);
  assert.deepEqual(payloads(catalog.query()), [record]);
  assert.throws(() => new ProjectCatalog({}));
  assert.throws(() => new ExplorerState({}));
});
