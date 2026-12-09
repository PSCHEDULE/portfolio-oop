import { ProjectCatalog, ExplorerState } from './domain.js';
import { projectRecords } from './projects.js';
import { ProjectView } from './view.js';
import { ExplorerController } from './controller.js';

const root = document.querySelector('#projects');
try {
  const catalog = new ProjectCatalog(projectRecords);
  const state = new ExplorerState(catalog);
  const view = new ProjectView(root);
  new ExplorerController(catalog, state, view).start();
} catch (error) {
  // Static cards remain available if startup fails; never publish a partial model.
  console.error('프로젝트 탐색을 시작하지 못했습니다.', error);
}
