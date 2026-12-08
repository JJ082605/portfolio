/*
 * Shared chrome + behaviour for every page.
 *
 * Include in <head>, synchronously (NOT defer/async), after data.js:
 *   <script src="js/data.js"></script>
 *   <script src="js/app.js"></script>
 * Loading here applies data-theme / data-reduce-motion to <html> before first
 * paint (no flash). Then at the end of <body>:
 *   <script>PortfolioApp.initChrome('projects');</script>
 *
 * window.PortfolioApp = {
 *   initChrome(activePage), copyEmail(buttonEl), setTheme(theme),
 *   setReduceMotion(enabled), initDraggableTags(containerSelector)
 * }
 * Any element with [data-copy-email] copies the email on click (delegated).
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'portfolio:theme';
  var MOTION_KEY = 'portfolio:reduceMotion';
  // Explicit user choice for this page lifetime (survives failed storage writes).
  var explicitMotion = null;

  /* ---------- Safe storage ---------- */
  var store = {
    get: function (key) {
      try { return window.localStorage.getItem(key); } catch (e) { return null; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, value); } catch (e) { /* private mode */ }
    }
  };

  function mq(query) {
    try { return window.matchMedia ? window.matchMedia(query) : null; } catch (e) { return null; }
  }

  /* ---------- Theme + motion (applied immediately on load) ---------- */
  function syncSwitch(name, on) {
    var el = document.querySelector('[data-toggle="' + name + '"]');
    if (el) el.setAttribute('aria-checked', on ? 'true' : 'false');
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    syncSwitch('theme', theme === 'dark');
  }

  function applyMotion(enabled) {
    root.setAttribute('data-reduce-motion', enabled ? 'true' : 'false');
    syncSwitch('motion', !!enabled);
  }

  function setTheme(theme) {
    var t = theme === 'dark' ? 'dark' : 'light';
    store.set(THEME_KEY, t);
    applyTheme(t);
  }

  function setReduceMotion(enabled) {
    explicitMotion = !!enabled;
    store.set(MOTION_KEY, enabled ? 'true' : 'false');
    applyMotion(!!enabled);
  }

  var reduceMq = mq('(prefers-reduced-motion: reduce)');

  (function bootstrap() {
    var t = store.get(THEME_KEY);
    applyTheme(t === 'dark' ? 'dark' : 'light'); // light is the default
    var m = store.get(MOTION_KEY);
    applyMotion(m === null ? !!(reduceMq && reduceMq.matches) : m === 'true');

    // Follow OS reduced-motion changes until the user picks explicitly.
    if (reduceMq && m === null) {
      var onChange = function (e) {
        if (explicitMotion === null && store.get(MOTION_KEY) === null) applyMotion(e.matches);
      };
      if (reduceMq.addEventListener) reduceMq.addEventListener('change', onChange);
      else if (reduceMq.addListener) reduceMq.addListener(onChange);
    }
  })();

  /* ---------- Helpers ---------- */
  function data() { return window.PORTFOLIO_DATA || {}; }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  var ARROW_UR = '<svg class="nav__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 11 11 5M6 5h5v5"/></svg>';

  var COPY_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5"/></svg>';

  /* ---------- Live region for screen-reader feedback ---------- */
  function announce(msg) {
    var live = document.getElementById('pa-live');
    if (!live) {
      live = document.createElement('div');
      live.id = 'pa-live';
      live.className = 'sr-only';
      live.setAttribute('aria-live', 'polite');
      document.body.appendChild(live);
    }
    live.textContent = '';
    setTimeout(function () { live.textContent = msg; }, 30);
  }

  /* ---------- Copy email ---------- */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyEmail(buttonEl) {
    var email = (data().profile || {}).email || '';
    var label = (buttonEl && buttonEl.querySelector('[data-copy-label]')) || buttonEl;

    function flash(text) {
      if (!label) return;
      if (label.__paOriginal === undefined) label.__paOriginal = label.innerHTML;
      clearTimeout(label.__paTimer);
      label.textContent = text;
      if (buttonEl) buttonEl.classList.add('is-copied');
      label.__paTimer = setTimeout(function () {
        label.innerHTML = label.__paOriginal;
        label.__paOriginal = undefined;
        if (buttonEl) buttonEl.classList.remove('is-copied');
      }, 2000);
    }

    function done(ok) {
      if (ok) { flash('Copied! ✓'); announce('Email address copied to clipboard'); }
      else { flash(email); announce('Copy failed. Email is ' + email); }
      return ok;
    }

    if (navigator.clipboard && window.isSecureContext !== false && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(email).then(
        function () { return done(true); },
        function () { return done(fallbackCopy(email)); }
      );
    }
    return Promise.resolve(done(fallbackCopy(email)));
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-copy-email]');
    if (btn) { e.preventDefault(); copyEmail(btn); }
  });

  /* ---------- Header + footer ---------- */
  function switchHtml(name, label, on) {
    return '<button type="button" class="switch" role="switch" data-toggle="' + name + '" ' +
      'aria-checked="' + (on ? 'true' : 'false') + '" aria-label="' + esc(label) + '">' +
      '<span class="switch__track" aria-hidden="true"><span class="switch__thumb"></span></span>' +
      '<span class="switch__label" aria-hidden="true">' + esc(label) + '</span>' +
      '</button>';
  }

  function renderHeader(activePage) {
    var d = data(), p = d.profile || {};
    var links = (d.nav || []).map(function (item) {
      var active = item.id === activePage;
      return '<a class="nav__link' + (active ? ' is-active' : '') + '" href="' + esc(item.href) + '"' +
        (active ? ' aria-current="page"' : '') + '>' + esc(item.label) + '</a>';
    }).join('');

    return '<a class="skip-link" href="#main">Skip to content</a>' +
      '<div class="nav container">' +
        '<a class="nav__brand" href="index.html" aria-label="' + esc(p.name) + ' — home">' +
          '<span class="nav__mono" aria-hidden="true">' + esc(p.monogram) + '</span>' +
          (p.name ? '<span class="nav__wordmark" aria-hidden="true"><span>' + esc(p.name) + ' //</span>' +
            (p.title ? '<span>' + esc(p.title) + '</span>' : '') + '</span>' : '') +
        '</a>' +
        '<nav class="nav__pills" aria-label="Primary">' + links +
          '<a class="nav__resume" href="' + esc(p.resumeUrl) + '" target="_blank" rel="noopener">Resume' + ARROW_UR +
          '<span class="sr-only"> (opens in a new tab)</span></a>' +
        '</nav>' +
        '<div class="nav__toggles">' +
          switchHtml('motion', 'Reduce Motion', root.getAttribute('data-reduce-motion') === 'true') +
          switchHtml('theme', 'Dark Mode', root.getAttribute('data-theme') === 'dark') +
        '</div>' +
      '</div>';
  }

  function renderFooter() {
    var d = data(), p = d.profile || {}, s = p.socials || {};
    var headline = (d.footer && d.footer.headline) || "Let's Build Cool Stuff!";
    return '<div class="container">' +
        '<div class="footer__row">' +
          '<h2 class="footer__title">' + esc(headline) + '</h2>' +
          '<button type="button" class="copy-pill" data-copy-email aria-label="Copy email address ' + esc(p.email) + '">' +
            '<span data-copy-label>' + esc(p.email) + ' · Copy</span>' + COPY_ICON +
          '</button>' +
        '</div>' +
        '<ul class="footer__links">' +
          '<li><a href="' + esc(s.github) + '" target="_blank" rel="noopener">GitHub</a></li>' +
          '<li><a href="' + esc(s.linkedin) + '" target="_blank" rel="noopener">LinkedIn</a></li>' +
          '<li><a href="' + esc(p.resumeUrl) + '" target="_blank" rel="noopener">Resume</a></li>' +
        '</ul>' +
        '<p class="footer__meta">© ' + new Date().getFullYear() + ' ' + esc(p.name) + '</p>' +
      '</div>';
  }

  function initChrome(activePage) {
    onReady(function () {
      var header = document.getElementById('site-header');
      if (header) {
        header.classList.add('site-header');
        header.innerHTML = renderHeader(activePage || '');
        if (!header.__paBound) header.addEventListener('click', function (e) {
          var sw = e.target.closest('[data-toggle]');
          if (!sw) return;
          var on = sw.getAttribute('aria-checked') !== 'true';
          if (sw.getAttribute('data-toggle') === 'theme') setTheme(on ? 'dark' : 'light');
          else setReduceMotion(on);
        });
        header.__paBound = true;
      }
      var footer = document.getElementById('site-footer');
      if (footer) {
        footer.classList.add('site-footer');
        footer.innerHTML = renderFooter();
      }
      // <main id="main"> is the skip-link target; make it focusable.
      var main = document.getElementById('main');
      if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    });
  }

  /* ---------- Draggable role tags ---------- */
  // Tags = `.role-tag` elements inside the container. Position them with CSS
  // (left/top + --tilt); dragging only changes --dx/--dy, so reset is trivial.
  // Returns { reset } (or null if the container is missing).
  function initDraggableTags(containerSelector) {
    var container = typeof containerSelector === 'string'
      ? document.querySelector(containerSelector) : containerSelector;
    if (!container) return null;
    var tags = Array.prototype.slice.call(container.querySelectorAll('.role-tag'));
    var STEP = 12;

    function get(tag, prop) { return parseFloat(tag.style.getPropertyValue(prop)) || 0; }
    function set(tag, dx, dy) {
      tag.style.setProperty('--dx', dx + 'px');
      tag.style.setProperty('--dy', dy + 'px');
    }

    // Allowed offset range so the tag's box stays inside the container.
    function bounds(tag) {
      var c = container.getBoundingClientRect(), r = tag.getBoundingClientRect();
      var dx = get(tag, '--dx'), dy = get(tag, '--dy');
      return {
        minX: dx - (r.left - c.left), maxX: dx + (c.right - r.right),
        minY: dy - (r.top - c.top), maxY: dy + (c.bottom - r.bottom)
      };
    }
    function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), Math.max(lo, hi)); }

    function reset() { tags.forEach(function (t) { set(t, 0, 0); }); }

    // Pull any tag that ended up outside back in (hero resized / reflowed).
    function reclamp() {
      tags.forEach(function (t) {
        var b = bounds(t);
        set(t, clamp(get(t, '--dx'), b.minX, b.maxX), clamp(get(t, '--dy'), b.minY, b.maxY));
      });
    }
    var raf = 0;
    function scheduleReclamp() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(reclamp);
    }
    if (window.ResizeObserver) new ResizeObserver(scheduleReclamp).observe(container);
    window.addEventListener('resize', scheduleReclamp);

    tags.forEach(function (tag) {
      var drag = null;
      if (!tag.hasAttribute('tabindex')) tag.setAttribute('tabindex', '0');
      if (!tag.hasAttribute('aria-label')) {
        tag.setAttribute('aria-label', tag.textContent.trim() +
          ' — draggable tag. Arrow keys move it, Escape or double-click resets.');
      }
      tag.setAttribute('aria-roledescription', 'draggable tag');

      tag.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: get(tag, '--dx'), dy: get(tag, '--dy') };
        try { tag.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        tag.classList.add('is-dragging');
        tag.focus({ preventScroll: true });
      });

      tag.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var b = bounds(tag); // fresh every move: the hero may have resized
        set(tag,
          clamp(drag.dx + e.clientX - drag.x, b.minX, b.maxX),
          clamp(drag.dy + e.clientY - drag.y, b.minY, b.maxY));
      });

      function end(e) {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        drag = null;
        tag.classList.remove('is-dragging');
      }
      tag.addEventListener('pointerup', end);
      tag.addEventListener('pointercancel', end);
      tag.addEventListener('lostpointercapture', end);

      tag.addEventListener('dblclick', function (e) { e.preventDefault(); reset(); });

      tag.addEventListener('keydown', function (e) {
        var mx = 0, my = 0;
        if (e.key === 'ArrowLeft') mx = -STEP;
        else if (e.key === 'ArrowRight') mx = STEP;
        else if (e.key === 'ArrowUp') my = -STEP;
        else if (e.key === 'ArrowDown') my = STEP;
        else if (e.key === 'Escape') { reset(); return; }
        else return;
        e.preventDefault();
        var b = bounds(tag);
        set(tag,
          clamp(get(tag, '--dx') + mx, b.minX, b.maxX),
          clamp(get(tag, '--dy') + my, b.minY, b.maxY));
      });
    });

    // Optional reset control(s): any [data-reset-tags] inside the container or
    // pointing at it via data-reset-tags="<containerSelector>".
    var sel = typeof containerSelector === 'string' ? containerSelector : null;
    var resetters = Array.prototype.slice.call(container.querySelectorAll('[data-reset-tags]'));
    if (sel) {
      Array.prototype.slice.call(document.querySelectorAll('[data-reset-tags]')).forEach(function (el) {
        if (el.getAttribute('data-reset-tags') === sel && resetters.indexOf(el) < 0) resetters.push(el);
      });
    }
    resetters.forEach(function (el) { el.addEventListener('click', reset); });

    return { reset: reset, reclamp: reclamp };
  }

  window.PortfolioApp = {
    initChrome: initChrome,
    copyEmail: copyEmail,
    setTheme: setTheme,
    setReduceMotion: setReduceMotion,
    initDraggableTags: initDraggableTags
  };
})();

/* Page modules: each page task adds its code ONLY inside its own region below,
   attached to window.PortfolioPages.<name>, so parallel branches merge cleanly. */
window.PortfolioPages = window.PortfolioPages || {};

/* ==== PAGE: HOME START (Task 2) ==== */
/* Only Task 2 edits between these markers. */



/* ==== PAGE: HOME END ==== */

/* ==== PAGE: PROJECTS + EXPERIENCE START (Task 3) ==== */
/* Only Task 3 edits between these markers. */



/* ==== PAGE: PROJECTS + EXPERIENCE END ==== */

/* ==== PAGE: ABOUT + CONTACT START (Task 4) ==== */
/* Only Task 4 edits between these markers. */



/* ==== PAGE: ABOUT + CONTACT END ==== */
