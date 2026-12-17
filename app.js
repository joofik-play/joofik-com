(function () {
  'use strict';

  var docEl = document.documentElement;
  var lang = docEl.getAttribute('lang') === 'ru' ? 'ru' : 'en';
  var themeToggle = document.getElementById('themeToggle');
  var mascotBtn = document.getElementById('mascotBtn');
  var greetingPill = document.getElementById('greetingPill');
  var themeColorMeta = document.querySelector('meta[name="theme-color"]');

  var LABELS = {
    en: {
      toDark: 'Switch to dark theme',
      toLight: 'Switch to light theme',
      greeting: 'Hi!'
    },
    ru: {
      toDark: 'Включить тёмную тему',
      toLight: 'Включить светлую тему',
      greeting: 'Привет!'
    }
  };

  function safeSetStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  function renderTheme(theme, persist) {
    var next = theme === 'dark' ? 'dark' : 'light';
    var copy = LABELS[lang];
    docEl.setAttribute('data-theme', next);
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', next === 'dark' ? '#121615' : '#F7F5F0');
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', next === 'dark' ? copy.toLight : copy.toDark);
    }
    if (persist) {
      safeSetStorage('joofik_theme', next);
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = docEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      renderTheme(current === 'dark' ? 'light' : 'dark', true);
    });
  }

  renderTheme(docEl.getAttribute('data-theme'), false);

  /* Mascot blink & friendly wink */
  var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reducedMotion = motionQuery ? motionQuery.matches : false;
  var winkTimer = null;
  var blinkTimeout = null;
  var pillTimer = null;

  function triggerBlink() {
    if (!mascotBtn || reducedMotion || mascotBtn.classList.contains('is-winking')) return;
    mascotBtn.classList.add('is-blinking');
    window.setTimeout(function () {
      mascotBtn.classList.remove('is-blinking');
    }, 200);
  }

  function scheduleNextBlink() {
    window.clearTimeout(blinkTimeout);
    if (reducedMotion) return;
    var delay = 5500 + Math.floor(Math.random() * 2000);
    blinkTimeout = window.setTimeout(function () {
      triggerBlink();
      scheduleNextBlink();
    }, delay);
  }

  function triggerWink(showGreeting) {
    if (!mascotBtn) return;
    window.clearTimeout(winkTimer);
    window.clearTimeout(pillTimer);
    mascotBtn.classList.remove('is-blinking');

    if (!reducedMotion) {
      mascotBtn.classList.add('is-winking');
      winkTimer = window.setTimeout(function () {
        mascotBtn.classList.remove('is-winking');
      }, 420);
    }

    if (showGreeting && greetingPill) {
      greetingPill.textContent = '';
      window.setTimeout(function () {
        greetingPill.textContent = LABELS[lang].greeting;
        greetingPill.classList.add('is-visible');
      }, 10);
      pillTimer = window.setTimeout(function () {
        greetingPill.classList.remove('is-visible');
      }, 1500);
    }
  }

  if (mascotBtn) {
    mascotBtn.addEventListener('click', function () {
      triggerWink(true);
    });
  }

  if (motionQuery && motionQuery.addEventListener) {
    motionQuery.addEventListener('change', function (e) {
      reducedMotion = e.matches;
      if (reducedMotion) {
        window.clearTimeout(blinkTimeout);
        mascotBtn && mascotBtn.classList.remove('is-blinking', 'is-winking');
      } else {
        scheduleNextBlink();
      }
    });
  }

  if (!reducedMotion) {
    window.setTimeout(function () {
      triggerWink(false);
    }, 1100);
    scheduleNextBlink();
  }
})();
