import test from 'node:test';
import assert from 'node:assert/strict';
import { ProjectCatalog, ExplorerState } from '../src/domain.js';
import { ExplorerController } from '../src/controller.js';
import { projectRecords } from '../src/projects.js';

function setup() {
  const catalog = new ProjectCatalog(projectRecords);
  const state = new ExplorerState(catalog);
  const view = {
    bindings: 0, frames: [],
    bind(handlers) { this.bindings++; this.handlers = handlers; },
    render(frame) { this.frames.push(frame); }
  };
  const controller = new ExplorerController(catalog, state, view);
  controller.start();
  return { catalog, state, view, controller };
}
const ids = projects => projects.map(project => project.id);

test('real content: combined input reaches a single Policy Pass card through collaborators', () => {
  const { view } = setup();
  view.handlers.change({ query: 'AWS 백엔드', category: 'rag', tag: 'FAISS' });
  assert.deepEqual(ids(view.frames.at(-1).projects), ['policy-pass']);
  assert.deepEqual(view.frames.at(-1).projects[0].toJSON(), projectRecords[1]);
  assert.equal(view.frames.at(-1).total, 4);
  assert.equal(view.frames.at(-1).error, '');
});

test('controller rejects a mixed valid/invalid patch and renders the entire prior state', () => {
  const { view, state, controller } = setup();
  controller.change({ query: '문서', tag: 'Chroma', sort: 'title-desc' });
  const prior = state.snapshot();
  const previousRecords = view.frames.at(-1).projects.map(project => project.toJSON());
  assert.equal(controller.change({ query: 'changed', category: 'unknown' }), false);
  assert.deepEqual(state.snapshot(), prior);
  assert.deepEqual(view.frames.at(-1).state, prior);
  assert.deepEqual(view.frames.at(-1).projects.map(project => project.toJSON()), previousRecords);
  assert.match(view.frames.at(-1).error, /분류/);
});

test('empty result is valid, reset clears every condition and the old error', () => {
  const { view, controller } = setup();
  controller.change({ sort: 'title-asc', category: 'matching', tag: 'Pinecone', query: '없는검색어' });
  assert.deepEqual(view.frames.at(-1).projects, []);
  assert.equal(view.frames.at(-1).error, '');
  controller.change({ sort: 'unknown' });
  assert.notEqual(view.frames.at(-1).error, '');
  view.handlers.reset();
  assert.deepEqual(view.frames.at(-1).state, { query: '', category: 'all', tag: 'all', sort: 'featured' });
  assert.deepEqual(view.frames.at(-1).projects.map(project => project.toJSON()), projectRecords);
  assert.equal(view.frames.at(-1).error, '');
});

test('controller starts once and two explorers keep independent conditions', () => {
  const first = setup();
  const second = setup();
  first.controller.start();
  first.view.handlers.change({ category: 'matching' });
  assert.equal(first.view.bindings, 1);
  assert.equal(first.view.frames.length, 2);
  assert.deepEqual(ids(first.view.frames.at(-1).projects), ['hufs-lost-found']);
  assert.deepEqual(second.state.snapshot(), { query: '', category: 'all', tag: 'all', sort: 'featured' });
  assert.deepEqual(ids(second.view.frames.at(-1).projects), projectRecords.map(project => project.id));
});

test('added fixture is included in controller totals, tags, query and reset without controller changes', () => {
  const { catalog, view, controller } = setup();
  const extra = { ...projectRecords[0], id: 'test-extension', title: 'Test extension', tags: ['TestTag'], detailUrl: 'projects/test-extension.html', codeUrl: null };
  catalog.add(extra);
  controller.change({ tag: 'TestTag' });
  assert.deepEqual(view.frames.at(-1).projects.map(project => project.toJSON()), [extra]);
  assert.equal(view.frames.at(-1).total, 5);
  assert.ok(view.frames.at(-1).tags.includes('TestTag'));
  controller.reset();
  assert.deepEqual(view.frames.at(-1).projects.map(project => project.toJSON()), [...projectRecords, extra]);
});
