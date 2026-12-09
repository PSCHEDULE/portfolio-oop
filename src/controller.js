/** Coordinates validated state, catalogue queries and a replaceable view. */
export class ExplorerController {
  #catalog;
  #state;
  #view;
  #started = false;

  constructor(catalog, state, view) {
    this.#catalog = catalog;
    this.#state = state;
    this.#view = view;
  }

  start() {
    if (this.#started) return;
    this.#view.bind({ change: patch => this.change(patch), reset: () => this.reset() });
    this.#started = true;
    this.#render();
  }

  change(patch) {
    try {
      this.#state.update(patch);
    } catch (error) {
      // A rejected candidate never replaces the last valid state.
      this.#render(error.message);
      return false;
    }
    this.#render();
    return true;
  }

  reset() {
    this.#state.reset();
    this.#render();
  }

  #render(error = '') {
    const state = this.#state.snapshot();
    this.#view.render({
      state, projects: this.#catalog.query(state),
      total: this.#catalog.all().length, tags: this.#catalog.tags(), error
    });
  }
}
