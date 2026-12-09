(function () {
  'use strict';
  var root = document.body.getAttribute('data-site-root') || './';
  var entries = [
    { title: 'Multilingual RAG Chatbot', description: '다국어 FAQ 청킹, LangGraph 워크플로, 검색과 생성', path: 'projects/multilingual-rag.html', keywords: 'Python FastAPI Qdrant BGE-M3 Docker 다국어 일본어 중국어 영어 한국어 인턴 3D MUSE', lang: 'en' },
    { title: 'Policy Pass', description: '청년정책 RAG 백엔드, 클래스 책임, 객체 주입과 테스트', path: 'projects/policy-pass.html', keywords: 'Python FastAPI LangChain FAISS OpenAI AWS Docker RAGService UML Mermaid 커버리지', lang: 'en' },
    { title: 'Dot AI', description: '문서 업로드와 출처 기반 질의응답, 함수 기반 RAG 모듈', path: 'projects/dot-ai.html', keywords: 'Python Streamlit Chroma LangChain GPT PDF TXT MD UploadedFile IndexStats 개인 프로젝트', lang: 'en' },
    { title: 'HUFS Lost & Found', description: '임베딩 유사도를 활용한 분실물·습득물 매칭', path: 'projects/hufs-lost-found.html', keywords: 'OpenAI Embedding Pinecone Firebase GCP AWS 한국외국어대학교 AI 매칭', lang: 'en' },
    { title: '프로젝트', description: '네 가지 프로젝트와 코드 요약', path: 'index.html#projects', keywords: '포트폴리오 코드 요약 리포지토리' },
    { title: '관심 분야', description: '물리·제조 시스템의 예측과 최적화', path: 'index.html#interests', keywords: 'Physics-Informed ML Neural Operator Engineering Surrogate Modeling Simulation Industrial AI 연구' },
    { title: '학력·기술', description: '한국외국어대학교 컴퓨터공학전공, 이수 교과목과 기술', path: 'index.html#background', keywords: '교육 학력 Python FastAPI LangChain Docker 졸업 예정' },
    { title: '연락처', description: '이메일과 GitHub 프로필', path: 'index.html#contact', keywords: '권성재 kw8590@naver.com PSCHEDULE 이메일 문의' }
  ];
  var trigger = document.querySelector('.search-toggle');
  var dialog = document.createElement('dialog');
  dialog.id = 'site-search';
  dialog.className = 'search-dialog';
  dialog.setAttribute('aria-labelledby', 'search-title');
  dialog.innerHTML = '<div class="search-dialog-heading"><h2 id="search-title">사이트 내 검색</h2><button class="search-close" type="button">닫기</button></div><label for="search-input">프로젝트 또는 주제</label><input class="search-input" id="search-input" type="search" autocomplete="off" placeholder="예: 검색, 객체 주입, Python"><p class="search-hint">프로젝트 4개와 주요 섹션을 검색합니다. Ctrl+K 또는 ⌘K로 열고 Esc로 닫을 수 있습니다.</p><p class="search-status" aria-live="polite" aria-atomic="true"></p><ul class="search-results"></ul>';
  document.body.appendChild(dialog);
  var input = dialog.querySelector('input');
  var list = dialog.querySelector('.search-results');
  var status = dialog.querySelector('.search-status');
  var previousFocus = null;
  function render() {
    var query = input.value.trim().toLocaleLowerCase();
    var terms = query.split(/\s+/).filter(Boolean);
    var results = entries.filter(function (entry) {
      var haystack = (entry.title + ' ' + entry.description + ' ' + entry.keywords).toLocaleLowerCase();
      return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
    });
    list.replaceChildren();
    results.forEach(function (entry) {
      var item = document.createElement('li');
      var link = document.createElement('a');
      link.href = root + entry.path;
      var title = document.createElement('span');
      title.className = 'search-result-title';
      title.textContent = entry.title;
      if (entry.lang) title.lang = entry.lang;
      var description = document.createElement('span');
      description.className = 'search-result-description';
      description.textContent = entry.description;
      link.append(title, description);
      link.addEventListener('click', function () { dialog.close(); });
      item.appendChild(link);
      list.appendChild(item);
    });
    status.textContent = query ? results.length + '개의 검색 결과가 있습니다.' : '전체 ' + results.length + '개의 항목입니다.';
    if (!results.length) status.textContent = '검색 결과가 없습니다. 다른 단어로 검색해 주십시오.';
  }
  function openSearch() {
    if (dialog.open) return;
    previousFocus = document.activeElement;
    render();
    dialog.showModal();
    input.focus();
  }
  dialog.querySelector('.search-close').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('close', function () {
    if (previousFocus && previousFocus.isConnected) previousFocus.focus();
  });
  dialog.addEventListener('click', function (event) {
    if (event.target !== dialog) return;
    var rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  input.addEventListener('input', render);
  if (trigger && typeof dialog.showModal === 'function') {
    trigger.hidden = false;
    trigger.addEventListener('click', openSearch);
    document.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    });
  }

  // Keyboard anchor activation moves focus as well as the scroll position.
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      if (event.detail !== 0) return;
      var destination = document.getElementById(link.hash.slice(1));
      if (!destination) return;
      if (!destination.hasAttribute('tabindex')) destination.setAttribute('tabindex', '-1');
      requestAnimationFrame(function () { destination.focus({ preventScroll: true }); });
    });
  });

  // Follow the section currently being read; no hidden content or network requests.
  var toc = document.querySelector('.case-nav') || document.querySelector('.site-header nav');
  if (toc) {
    var links = Array.prototype.slice.call(toc.querySelectorAll('a[href^="#"]'));
    var sections = links.map(function (link) { return document.getElementById(link.hash.slice(1)); }).filter(Boolean);
    function updateLocation() {
      var active = null;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top <= 180) active = section;
      });
      if (sections.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) active = sections[sections.length - 1];
      links.forEach(function (link) {
        if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    var queued = false;
    window.addEventListener('scroll', function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { updateLocation(); queued = false; });
    }, { passive: true });
    window.addEventListener('resize', updateLocation);
    window.addEventListener('hashchange', updateLocation);
    updateLocation();
  }
})();
