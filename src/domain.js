export const CATEGORY_LABELS = Object.freeze({
  all: '전체',
  rag: 'RAG·검색',
  matching: 'AI 매칭',
});

export const SORT_LABELS = Object.freeze({
  featured: '기본 순서',
  'title-asc': '제목 오름차순',
  'title-desc': '제목 내림차순',
});

const DEFAULT_CRITERIA = Object.freeze({ query: '', category: 'all', tag: 'all', sort: 'featured' });
const CRITERIA_KEYS = Object.keys(DEFAULT_CRITERIA);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const GITHUB_REPOSITORY = /^https:\/\/github\.com\/[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\/[A-Za-z0-9_.-]+\/?$/;
const owns = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const normalizeSearch = (value) => value.normalize('NFKC').toLowerCase();

function assertRecord(value, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError(`${label}은 객체여야 합니다.`);
  }
}

function text(value, label, maximum = Infinity) {
  if (typeof value !== 'string') throw new TypeError(`${label}은 문자열이어야 합니다.`);
  const result = value.normalize('NFKC').trim();
  if (!result) throw new RangeError(`${label}을 입력해 주십시오.`);
  if (result.length > maximum) throw new RangeError(`${label}은 ${maximum}자 이하여야 합니다.`);
  return result;
}

function validateCriteria(patch, catalogTags, current = DEFAULT_CRITERIA) {
  assertRecord(patch, '탐색 조건');
  for (const key of Reflect.ownKeys(patch)) {
    if (!CRITERIA_KEYS.includes(key)) throw new RangeError(`알 수 없는 탐색 조건입니다: ${String(key)}`);
    if (typeof patch[key] !== 'string') throw new TypeError(`${key} 조건은 문자열이어야 합니다.`);
  }
  const candidate = { ...current, ...patch };
  if (candidate.query.length > 120) throw new RangeError('검색어는 120자 이하여야 합니다.');
  if (!owns(CATEGORY_LABELS, candidate.category)) throw new RangeError('지원하지 않는 프로젝트 분류입니다.');
  if (!owns(SORT_LABELS, candidate.sort)) throw new RangeError('지원하지 않는 정렬 방식입니다.');
  if (candidate.tag !== 'all' && !catalogTags.includes(candidate.tag)) {
    throw new RangeError('카탈로그에 없는 기술 태그입니다.');
  }
  return Object.freeze(candidate);
}

/** A validated project value; callers cannot mutate its private record or tags. */
export class Project {
  #record;

  constructor(record) {
    assertRecord(record, '프로젝트');
    const id = text(record.id, 'id');
    if (!SLUG.test(id)) throw new RangeError('id는 소문자·숫자·단어 사이 하이픈으로 작성해 주십시오.');
    const title = text(record.title, 'title', 120);
    const role = text(record.role, 'role');
    const summary = text(record.summary, 'summary');
    if (record.category !== 'rag' && record.category !== 'matching') {
      throw new RangeError('프로젝트 분류는 rag 또는 matching이어야 합니다.');
    }
    if (!Array.isArray(record.tags) || record.tags.length === 0) {
      throw new TypeError('tags는 하나 이상의 기술을 포함하는 배열이어야 합니다.');
    }
    const tags = Array.from(record.tags, (tag) => text(tag, 'tag'));
    if (tags.includes(DEFAULT_CRITERIA.tag)) throw new RangeError('all은 전체 선택을 위한 예약어이므로 기술 태그로 사용할 수 없습니다.');
    if (new Set(tags).size !== tags.length) throw new RangeError('중복된 기술 태그는 사용할 수 없습니다.');
    if (record.detailUrl !== `projects/${id}.html`) {
      throw new RangeError('detailUrl은 해당 id의 안전한 로컬 프로젝트 경로여야 합니다.');
    }
    let codeUrl = null;
    if (record.codeUrl !== undefined && record.codeUrl !== null) {
      codeUrl = text(record.codeUrl, 'codeUrl');
      if (!GITHUB_REPOSITORY.test(codeUrl)) throw new RangeError('codeUrl은 HTTPS GitHub 리포지토리 주소여야 합니다.');
      const url = new URL(codeUrl);
      if (url.pathname.split('/').filter(Boolean).length !== 2) {
        throw new RangeError('codeUrl에는 소유자와 리포지토리 이름이 필요합니다.');
      }
      codeUrl = codeUrl.replace(/\/$/, '');
    }
    this.#record = Object.freeze({
      id, title, category: record.category, role, summary,
      tags: Object.freeze(tags), detailUrl: record.detailUrl, codeUrl,
    });
    Object.freeze(this);
  }

  get id() { return this.#record.id; }
  get title() { return this.#record.title; }
  get category() { return this.#record.category; }
  get role() { return this.#record.role; }
  get summary() { return this.#record.summary; }
  get tags() { return [...this.#record.tags]; }
  get detailUrl() { return this.#record.detailUrl; }
  get codeUrl() { return this.#record.codeUrl; }

  toJSON() {
    return { ...this.#record, tags: this.tags };
  }
}

/** Owns projects in insertion order; querying always works on a fresh array. */
export class ProjectCatalog {
  #projects;

  constructor(records = []) {
    if (!Array.isArray(records)) throw new TypeError('프로젝트 목록은 배열이어야 합니다.');
    const projects = new Map();
    for (const record of records) {
      const project = record instanceof Project ? record : new Project(record);
      if (projects.has(project.id)) throw new RangeError(`이미 등록된 프로젝트 id입니다: ${project.id}`);
      projects.set(project.id, project);
    }
    this.#projects = projects;
    Object.freeze(this);
  }

  add(recordOrProject) {
    const project = recordOrProject instanceof Project ? recordOrProject : new Project(recordOrProject);
    if (this.#projects.has(project.id)) throw new RangeError(`이미 등록된 프로젝트 id입니다: ${project.id}`);
    this.#projects.set(project.id, project);
    return project;
  }

  all() {
    return [...this.#projects.values()];
  }

  tags() {
    return [...new Set(this.all().flatMap((project) => project.tags))]
      .sort((left, right) => left.localeCompare(right, 'en'));
  }

  query(criteria = {}) {
    const validated = validateCriteria(criteria, this.tags());
    const tokens = normalizeSearch(validated.query).trim().split(/\s+/u).filter(Boolean);
    const results = this.all().filter((project) => {
      if (validated.category !== 'all' && project.category !== validated.category) return false;
      if (validated.tag !== 'all' && !project.tags.includes(validated.tag)) return false;
      const searchable = normalizeSearch([
        project.title, project.role, project.summary, ...project.tags, project.category,
      ].join(' '));
      return tokens.every((token) => searchable.includes(token));
    });
    if (validated.sort !== 'featured') {
      const direction = validated.sort === 'title-asc' ? 1 : -1;
      results.sort((left, right) => direction * left.title.localeCompare(right.title, 'en', { sensitivity: 'base' }));
    }
    return results;
  }
}

/** Validates the complete next state before committing any of its fields. */
export class ExplorerState {
  #catalog;
  #criteria = DEFAULT_CRITERIA;

  constructor(catalog) {
    if (!(catalog instanceof ProjectCatalog)) throw new TypeError('ProjectCatalog가 필요합니다.');
    this.#catalog = catalog;
    Object.freeze(this);
  }

  update(patch) {
    const candidate = validateCriteria(patch, this.#catalog.tags(), this.#criteria);
    this.#criteria = candidate;
    return this.snapshot();
  }

  reset() {
    this.#criteria = DEFAULT_CRITERIA;
    return this.snapshot();
  }

  snapshot() {
    return Object.freeze({ ...this.#criteria });
  }
}
