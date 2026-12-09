(function () {
  'use strict';
  var key = 'portfolio-color-theme';
  var preference = null;
  try { preference = localStorage.getItem(key); } catch (_) {}
  if (preference !== 'light' && preference !== 'dark') preference = null;
  var system = window.matchMedia('(prefers-color-scheme: dark)');
  function currentTheme() { return preference || (system.matches ? 'dark' : 'light'); }
  function applyTheme() {
    var dark = currentTheme() === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    var button = document.querySelector('.theme-toggle');
    if (button) {
      button.hidden = false;
      button.setAttribute('aria-pressed', String(dark));
      button.setAttribute('aria-label', dark ? '다크 모드 켜짐. 밝은 모드로 전환' : '다크 모드 꺼짐. 어두운 모드로 전환');
    }
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = dark ? '#0c0f16' : '#f7f8fa';
  }
  applyTheme();
  document.addEventListener('DOMContentLoaded', function () {
    applyTheme();
    var button = document.querySelector('.theme-toggle');
    if (!button) return;
    button.addEventListener('click', function () {
      preference = currentTheme() === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, preference); } catch (_) {}
      applyTheme();
    });
  });
  if (system.addEventListener) system.addEventListener('change', function () { if (!preference) applyTheme(); });
})();
