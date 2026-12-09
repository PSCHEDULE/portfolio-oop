import { CATEGORY_LABELS, SORT_LABELS } from './domain.js';

/** Owns DOM presentation only; filtering and validation stay in the domain. */
export class ProjectView {
  #root;
  #grid;
  #controls;
  #visuals = new Map();
  #bound = false;
  #document;

  constructor(root) {
    this.#root = root;
    this.#document = root.ownerDocument;
    this.#grid = root.querySelector('.work-grid');
    this.#controls = root.querySelector('.explorer-controls');
    // Keep the existing artwork and editorial lead as optional presentation.
    // A new record without an artwork template still gets a complete card.
    root.querySelectorAll('[data-project-id]').forEach(card => {
      this.#visuals.set(card.dataset.projectId, {
        visual: card.querySelector('.project-visual')?.cloneNode(true),
        lead: card.querySelector('.work-lead')?.cloneNode(true),
        layout: card.classList.contains('work-featured') ? 'work-featured'
          : card.classList.contains('work-wide') ? 'work-wide' : ''
      });
    });
  }

  bind({ change, reset }) {
    if (this.#bound) return;
    this.#bound = true;
    this.#controls.addEventListener('submit', event => event.preventDefault());
    this.#controls.querySelector('[name=query]').addEventListener('input', event => {
      if (!event.isComposing) change({ query: event.target.value });
    });
    this.#controls.querySelector('[name=query]').addEventListener('compositionend', event => {
      change({ query: event.target.value });
    });
    this.#controls.querySelectorAll('[data-filter]').forEach(button => {
      button.addEventListener('click', () => change({ category: button.dataset.filter }));
    });
    for (const name of ['tag', 'sort']) {
      this.#controls.querySelector(`[name=${name}]`).addEventListener('change', event => {
        change({ [name]: event.target.value });
      });
    }
    this.#root.querySelectorAll('[data-reset-projects]').forEach(button => {
      button.addEventListener('click', () => {
        const fromEmpty = button.closest('.explorer-empty');
        reset();
        if (fromEmpty) this.#controls.querySelector('[name=query]').focus();
      });
    });
  }

  #element(tag, className, text) {
    const element = this.#document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  #card(project) {
    const art = this.#visuals.get(project.id);
    const card = this.#element('article', `work-card ${art?.layout || ''}`.trim());
    card.dataset.projectId = project.id;
    card.dataset.category = project.category;
    card.setAttribute('aria-labelledby', `project-${project.id}-title`);
    const content = this.#element('div', 'work-content');
    content.append(this.#element('p', 'project-context', project.role));
    const heading = this.#element('h3');
    heading.id = `project-${project.id}-title`;
    const title = this.#element('a', '', project.title);
    title.href = project.detailUrl;
    heading.append(title);
    content.append(heading);
    if (art?.lead) content.append(art.lead.cloneNode(true));
    content.append(this.#element('p', '', project.summary));
    const tags = this.#element('ul', 'tech-list');
    tags.setAttribute('aria-label', '사용 기술');
    project.tags.forEach(tag => tags.append(this.#element('li', '', tag)));
    content.append(tags);
    const actions = this.#element('div', 'project-actions');
    const detail = this.#element('a', 'button button-secondary', '구현 내용 보기');
    detail.href = project.detailUrl;
    detail.setAttribute('aria-label', `${project.title} 상세 보기`);
    actions.append(detail);
    if (project.codeUrl) {
      const code = this.#element('a', 'text-link', 'GitHub');
      code.href = project.codeUrl;
      code.setAttribute('aria-label', `${project.title} GitHub`);
      actions.append(code);
    }
    content.append(actions);
    if (art?.visual && !art.layout) card.append(art.visual.cloneNode(true));
    card.append(content);
    if (art?.visual && art.layout) card.append(art.visual.cloneNode(true));
    return card;
  }

  #options(name, entries, selected) {
    const select = this.#controls.querySelector(`[name=${name}]`);
    const values = Array.from(select.options, option => [option.value, option.text]);
    if (JSON.stringify(values) !== JSON.stringify(entries)) {
      select.replaceChildren(...entries.map(([value, label]) => {
        const option = this.#element('option', '', label);
        option.value = value;
        return option;
      }));
    }
    select.value = selected;
  }

  render({ state, projects, total, tags, error }) {
    const input = this.#controls.querySelector('[name=query]');
    if (input.value !== state.query) input.value = state.query;
    this.#controls.querySelectorAll('[data-filter]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.filter === state.category));
    });
    this.#options('tag', [['all', '모든 기술'], ...tags.map(tag => [tag, tag])], state.tag);
    this.#options('sort', Object.entries(SORT_LABELS), state.sort);
    this.#grid.replaceChildren(...projects.map(project => this.#card(project)));
    const status = this.#root.querySelector('.explorer-status');
    status.textContent = `${CATEGORY_LABELS[state.category]} · 전체 ${total}개 중 ${projects.length}개`;
    const errorBox = this.#root.querySelector('.explorer-error');
    errorBox.textContent = error ? `조건을 적용하지 못했습니다. ${error}` : '';
    errorBox.hidden = !error;
    this.#root.querySelector('.explorer-empty').hidden = projects.length !== 0;
    this.#controls.hidden = false;
    status.hidden = false;
  }
}
