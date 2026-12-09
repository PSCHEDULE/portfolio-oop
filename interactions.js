(function () {
  'use strict';

  var documentRoot = document.documentElement;
  var header = document.querySelector('.site-header');
  var motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  var progress = document.querySelector('.reading-progress');
  var scrollQueued = false;

  function updateScrollState() {
    scrollQueued = false;
    var scrollTop = window.scrollY || documentRoot.scrollTop || 0;
    var scrollRange = Math.max(0, documentRoot.scrollHeight - window.innerHeight);
    var ratio = scrollRange ? Math.max(0, Math.min(1, scrollTop / scrollRange)) : 0;
    if (progress) progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    if (header) header.classList.toggle('is-scrolled', scrollTop > 16);
  }

  function requestScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScrollState);
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', requestScrollUpdate);
  window.addEventListener('load', requestScrollUpdate);
  document.addEventListener('toggle', requestScrollUpdate, true);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(requestScrollUpdate).catch(function () {});
  }
  requestScrollUpdate();

  // The mobile navigation stays visible when JavaScript is unavailable.
  var menuButton = document.querySelector('.menu-toggle');
  var mainNavigation = header && header.querySelector('.main-nav');
  if (menuButton && mainNavigation && header) {
    var desktop = window.matchMedia('(min-width: 761px)');
    function setMenuOpen(open, restoreFocus) {
      header.classList.toggle('menu-open', open);
      menuButton.setAttribute('aria-expanded', String(open));
      menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      if (!open && restoreFocus) menuButton.focus();
    }
    menuButton.type = 'button';
    menuButton.hidden = false;
    setMenuOpen(false, false);
    menuButton.addEventListener('click', function () {
      var opening = !header.classList.contains('menu-open');
      setMenuOpen(opening, false);
      if (opening) {
        var firstLink = mainNavigation.querySelector('a');
        if (firstLink) firstLink.focus();
      }
    });
    mainNavigation.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setMenuOpen(false, false); });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !header.classList.contains('menu-open')) return;
      if (document.querySelector('dialog[open]')) return;
      event.preventDefault();
      setMenuOpen(false, true);
    });
    function closeOnDesktop(event) {
      if (event.matches) setMenuOpen(false, false);
    }
    if (desktop.addEventListener) desktop.addEventListener('change', closeOnDesktop);
    else if (desktop.addListener) desktop.addListener(closeOnDesktop);
    documentRoot.classList.add('interactions-ready');
  }

  // This explorer explains the pipeline; it makes no model or search requests.
  var explorer = document.querySelector('.rag-explorer');
  if (explorer) {
    var pipelineTitle = explorer.querySelector('#pipeline-title');
    var pipelineCopy = explorer.querySelector('#pipeline-copy');
    var stepButtons = explorer.querySelectorAll('[data-pipeline-step]');
    var switchTimer;
    var stages = {
      prepare: {
        title: '검색할 수 있는 문서로 정리합니다.',
        copy: '문서를 읽고 검색에 적합한 단위로 나눕니다. FAQ에서는 질문과 답변의 맥락을 함께 유지합니다.'
      },
      retrieve: {
        title: '질문에 필요한 맥락을 찾습니다.',
        copy: '질문과 문서를 임베딩으로 표현하고, 관련 있는 내용을 검색합니다. 필요한 경우 검색 결과를 재정렬합니다.'
      },
      answer: {
        title: '찾은 근거를 답변으로 연결합니다.',
        copy: '검색한 문서 맥락을 생성 모델에 전달하고, 답변과 함께 출처를 확인할 수 있도록 구성합니다.'
      }
    };
    function selectStage(name, animate) {
      var stage = stages[name];
      if (!stage || !pipelineTitle || !pipelineCopy) return;
      explorer.dataset.stage = name;
      pipelineTitle.textContent = stage.title;
      pipelineCopy.textContent = stage.copy;
      stepButtons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.pipelineStep === name));
      });
      clearTimeout(switchTimer);
      explorer.classList.remove('is-switching');
      if (animate && !motionPreference.matches) {
        explorer.classList.add('is-switching');
        switchTimer = setTimeout(function () { explorer.classList.remove('is-switching'); }, 300);
      }
    }
    if (pipelineTitle && pipelineCopy) {
      stepButtons.forEach(function (button) {
        if (!stages[button.dataset.pipelineStep]) return;
        button.hidden = false;
        button.addEventListener('click', function () { selectStage(button.dataset.pipelineStep, true); });
      });
      selectStage(stages[explorer.dataset.stage] ? explorer.dataset.stage : 'retrieve', false);
    }
  }

  var toolbar = document.querySelector('.project-toolbar');
  if (toolbar) {
    var filterButtons = toolbar.querySelectorAll('[data-filter]');
    var cards = document.querySelectorAll('.work-card');
    var filterStatus = toolbar.querySelector('.filter-status');
    var filterLabels = { all: '전체', rag: 'RAG·검색', matching: 'AI 매칭' };
    function filterProjects(filter) {
      if (!Object.prototype.hasOwnProperty.call(filterLabels, filter)) return;
      var count = 0;
      cards.forEach(function (card) {
        var visible = filter === 'all' || card.dataset.category === filter;
        card.hidden = !visible;
        if (visible) count += 1;
      });
      filterButtons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
      });
      if (filterStatus) filterStatus.textContent = filterLabels[filter] + ' 프로젝트 ' + count + '개를 표시합니다.';
      requestScrollUpdate();
    }
    if (filterButtons.length && cards.length) {
      filterButtons.forEach(function (button) {
        button.addEventListener('click', function () { filterProjects(button.dataset.filter); });
      });
      toolbar.hidden = false;
      filterProjects('all');
    }
  }

  document.querySelectorAll('.copy-email').forEach(function (button) {
    var label = button.querySelector('span');
    var originalLabel = label ? label.textContent : '';
    var contact = button.closest('.contact-actions');
    var status = contact ? contact.querySelector('.copy-status') : document.querySelector('.copy-status');
    var resetTimer;
    button.hidden = false;
    button.addEventListener('click', async function () {
      var email = button.getAttribute('data-copy-email');
      if (!email) return;
      clearTimeout(resetTimer);
      button.disabled = true;
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(email);
        if (label) label.textContent = '복사 완료';
        if (status) status.textContent = '이메일 주소를 복사했습니다.';
        resetTimer = setTimeout(function () {
          if (label) label.textContent = originalLabel;
        }, 2000);
      } catch (_) {
        if (label) label.textContent = originalLabel;
        if (status) status.textContent = '자동 복사를 사용할 수 없습니다. 화면의 이메일 주소를 선택해 복사해 주십시오.';
      } finally {
        button.disabled = false;
      }
    });
  });

  // Base content is always visible. A reveal is a brief, one-time enhancement.
  var revealTargets = document.querySelectorAll('[data-reveal]');
  var activeAnimations = new Set();
  function reveal(element) {
    if (element.classList.contains('is-revealed')) return;
    element.classList.add('is-revealed');
    if (motionPreference.matches || typeof element.animate !== 'function') return;
    try {
      var animation = element.animate(
        [{ transform: 'translateY(14px)', opacity: 0.7 }, { transform: 'translateY(0)', opacity: 1 }],
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', iterations: 1 }
      );
      activeAnimations.add(animation);
      animation.finished.then(function () { activeAnimations.delete(animation); }).catch(function () { activeAnimations.delete(animation); });
    } catch (_) {
      // Unsupported animation features never affect content availability.
    }
  }
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -20px 0px' });
    revealTargets.forEach(function (element) { observer.observe(element); });
  } else {
    revealTargets.forEach(function (element) { element.classList.add('is-revealed'); });
  }
  function respectReducedMotion(event) {
    if (!event.matches) return;
    activeAnimations.forEach(function (animation) { animation.cancel(); });
    activeAnimations.clear();
    if (explorer) explorer.classList.remove('is-switching');
  }
  if (motionPreference.addEventListener) motionPreference.addEventListener('change', respectReducedMotion);
  else if (motionPreference.addListener) motionPreference.addListener(respectReducedMotion);
})();
