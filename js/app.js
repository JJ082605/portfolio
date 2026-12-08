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

window.PortfolioPages.home = (function () {
  'use strict';
  var D = window.PORTFOLIO_DATA || {};
  var P = D.profile || {};
  var BUDDY_HANDS_Y = 12 / 108;   // hand height in the stick figure's viewBox
  var BUDDY_X = 0.74;             // where on the last word the buddy stands (0..1)
  var BUDDY_X_NARROW = 0.84;      // same, on phones (keeps the lifted tag clear of line 1)
  var DOODLE_X = 0.3;             // doodle centre, in em, right of the last word's start

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function render(stage) {
    var h1 = stage.querySelector('[data-hero-title]');
    var lines = P.headline || [P.name || '', P.title || ''];
    h1.textContent = '';
    lines.forEach(function (line, i) {
      var span = el('span', 'hero-title__line');
      if (i === lines.length - 1) {
        // the stick figure stands on the last word of the last line
        var words = String(line).split(' ');
        var last = words.pop();
        if (words.length) span.appendChild(document.createTextNode(words.join(' ') + ' '));
        span.appendChild(el('span', 'hero-title__word', last)).setAttribute('data-buddy-word', '');
      } else {
        span.textContent = line;
      }
      h1.appendChild(span);
    });
    if (P.name) document.title = P.name + (P.title ? ' — ' + P.title : '');

    var box = stage.querySelector('[data-hero-tags]');
    (D.roles || []).forEach(function (r) {
      var t = el('span', 'role-tag hero-tag hero-tag--' + r.id, r.label);
      if (r.id === 'backend') { t.classList.add('role-tag--bold'); t.setAttribute('data-buddy-tag', ''); }
      t.setAttribute('aria-label', r.label + ' (draggable tag)');
      box.appendChild(t);
    });
  }

  // Viewport y of the top edge of the capitals in `node`: baseline (probe
  // element) minus the cap height (glyph-measured, fallback 0.7em).
  function capTop(node) {
    var cs = getComputedStyle(node), fs = parseFloat(cs.fontSize), cap = fs * 0.7;
    var probe = node.querySelector('.hero-title__probe');
    if (!probe) {
      probe = el('span', 'hero-title__probe');
      probe.setAttribute('aria-hidden', 'true');
      node.appendChild(probe);
    }
    try {
      var ctx = document.createElement('canvas').getContext('2d');
      ctx.font = cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily;
      var m = ctx.measureText('E');
      if (m.actualBoundingBoxAscent > fs * 0.4) cap = m.actualBoundingBoxAscent;
    } catch (e) { /* keep fallback */ }
    return probe.getBoundingClientRect().top - cap;
  }

  function layout(stage) {
    var ground = stage.querySelector('.hero-ground');
    var word = stage.querySelector('[data-buddy-word]');
    var buddy = stage.querySelector('[data-hero-buddy]');
    var doodle = stage.querySelector('[data-doodle-me]');
    var tag = stage.querySelector('[data-buddy-tag]');
    if (!ground || !word) return;
    // Fit: the longest headline line spans the full stage width.
    var lines = ground.querySelectorAll('.hero-title__line');
    var fs = parseFloat(getComputedStyle(ground).fontSize), widest = 0;
    for (var i = 0; i < lines.length; i++) {
      var r = document.createRange();
      r.selectNodeContents(lines[i]);
      widest = Math.max(widest, r.getBoundingClientRect().width);
    }
    if (widest > 0) {
      fs = Math.floor(fs * ground.clientWidth / widest * 100) / 100;
      ground.style.fontSize = fs + 'px';
    }
    var g = ground.getBoundingClientRect(), w = word.getBoundingClientRect();

    if (doodle) doodle.style.left = (w.left - g.left + fs * DOODLE_X) + 'px';
    if (buddy) {
      var x = w.left - g.left + w.width * (window.innerWidth <= 600 ? BUDDY_X_NARROW : BUDDY_X);
      buddy.style.left = x + 'px';
      buddy.style.top = (capTop(word) - g.top) + 'px';
      if (tag) {
        var s = stage.getBoundingClientRect(), b = buddy.getBoundingClientRect();
        var hands = b.top + b.height * BUDDY_HANDS_Y;
        var left = b.left + b.width / 2 - s.left - tag.offsetWidth / 2;
        left = Math.min(Math.max(left, 0), s.width - tag.offsetWidth);
        tag.style.left = left + 'px';
        tag.style.right = 'auto';
        tag.style.top = (hands - s.top - tag.offsetHeight + 3) + 'px';
      }
    }
    stage.classList.add('is-laid-out');
  }

  function hop(doodle) {
    if (document.documentElement.dataset.reduceMotion === 'true') return;
    doodle.classList.remove('is-hopping');
    void doodle.offsetWidth;           // restart the animation on repeat clicks
    doodle.classList.add('is-hopping');
  }

  function init() {
    var stage = document.querySelector('.hero-stage');
    if (!stage) return;
    render(stage);
    var tags = window.PortfolioApp && window.PortfolioApp.initDraggableTags(stage);

    var raf = 0;
    function relayout() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        layout(stage);
        if (tags && tags.reclamp) tags.reclamp();
      });
    }
    layout(stage);
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(relayout);
      if (document.fonts.load) document.fonts.load('800 1em "Barlow Condensed"').then(relayout, function () {});
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', relayout);
    }
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(stage);
    window.addEventListener('resize', relayout);
    window.addEventListener('load', relayout);

    var doodle = stage.querySelector('[data-doodle-me]');
    if (doodle) {
      doodle.addEventListener('click', function () { hop(doodle); });
      doodle.addEventListener('animationend', function (e) {
        if (e.target.classList.contains('doodle-me__art')) doodle.classList.remove('is-hopping');
      });
    }
  }

  return { init: init, layout: function () { var s = document.querySelector('.hero-stage'); if (s) layout(s); } };
})();

/* ==== PAGE: HOME END ==== */

/* ==== PAGE: PROJECTS + EXPERIENCE START (Task 3) ==== */
/* Only Task 3 edits between these markers. */



/* ==== PAGE: PROJECTS + EXPERIENCE END ==== */

/* ==== PAGE: ABOUT + CONTACT START (Task 4) ==== */
/* Only Task 4 edits between these markers. */



/* ==== PAGE: ABOUT + CONTACT END ==== */
