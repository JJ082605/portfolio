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
(function () {
  'use strict';

  function d() { return window.PORTFOLIO_DATA || {}; }
  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function $(sel) { return document.querySelector(sel); }
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* Ink-line doodle: me at a laptop (stickers on the lid) with a coffee mug. */
  var DOODLE =
    '<svg class="desk-doodle" viewBox="14 36 272 248" fill="none" stroke="currentColor" stroke-width="2.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      // hoodie body + shoulders
      '<path class="desk-doodle__fill" d="M62 268c2-38 14-70 44-86 12-6 24-9 44-9s33 3 45 9c30 16 42 48 44 86"/>' +
      // hood behind the neck
      '<path d="M112 178c6 14 20 22 38 22s32-8 38-22"/>' +
      // hood strings
      '<path d="M136 198v26M164 198v24"/><circle cx="136" cy="227" r="2.4" fill="currentColor"/><circle cx="164" cy="225" r="2.4" fill="currentColor"/>' +
      // sleeve fold lines
      '<path d="M92 214c6 10 8 22 8 34M210 214c-6 10-8 22-8 34" stroke-width="1.8"/>' +
      // neck
      '<path d="M138 158v14M162 158v14"/>' +
      // head
      '<path class="desk-doodle__fill" d="M108 112c0-30 18-48 42-48s42 18 42 48c0 28-18 50-42 50s-42-22-42-50z"/>' +
      // ears
      '<path class="desk-doodle__fill" d="M108 110c-9-2-13 5-11 12 2 6 7 9 12 8M192 110c9-2 13 5 11 12-2 6-7 9-12 8"/>' +
      // messy hair
      '<path class="desk-doodle__hair" d="M104 106c-4-30 14-52 40-54 8-8 26-8 34 2 14 2 24 16 22 34-1 8-4 14-6 18-4-10-8-16-14-20 2 6 2 10 0 14-8-10-20-16-34-16 4 4 5 8 4 12-10-8-22-8-30-2-2 4-3 7-4 10z"/>' +
      '<path d="M140 56c4-6 10-8 16-8M168 60c6-4 12-4 18-1" stroke-width="2"/>' +
      // glasses
      '<circle cx="132" cy="116" r="12.5"/><circle cx="168" cy="116" r="12.5"/>' +
      '<path d="M144.5 115c3.5-2 7.5-2 11 0M119.5 114l-11-3M180.5 114l11-3"/>' +
      // eyes
      '<circle cx="133" cy="117" r="2.6" fill="currentColor"/><circle cx="167" cy="117" r="2.6" fill="currentColor"/>' +
      // brows, nose, smile
      '<path d="M124 99c5-3 11-3 16-1M160 98c5-2 11-2 16 1" stroke-width="2.2"/>' +
      '<path d="M150 124c-2 6-3 9 1 10" stroke-width="2"/>' +
      '<path d="M138 142c7 6 17 6 24 0"/>' +
      // desk
      '<path d="M18 268h264"/>' +
      // right arm (sleeve) reaching for the mug
      '<path class="desk-doodle__fill" d="M188 180c22 4 38 22 40 46l-2 20h-22l2-20c0-14-8-26-18-32z"/>' +
      '<path d="M210 222c2 6 2 12 0 18" stroke-width="1.8"/>' +
      // mug (right) + steam
      '<path class="desk-doodle__fill" d="M214 216h34v38c0 6-5 10-11 10h-12c-6 0-11-4-11-10z"/>' +
      '<path d="M248 226c10 0 14 5 14 11s-4 11-14 11"/>' +
      '<path class="desk-doodle__steam" d="M224 206c-4-6 4-9 0-15M237 206c-4-6 4-9 0-15" stroke-width="2"/>' +
      // hand on the mug
      '<path class="desk-doodle__fill" d="M203 238c4-7 13-8 17-2 3 4 2 10-2 12-5 3-12 2-15-3z"/>' +
      '<path d="M212 236c3 1 5 3 6 5" stroke-width="1.6"/>' +
      // laptop lid (back faces us) + base
      '<path class="desk-doodle__fill" d="M44 186l96 10-6 64-96-8z"/>' +
      '<path d="M38 252l96 8 44 4-2 4H40z"/>' +
      // stickers: logo bite, braces, star, circle
      '<circle cx="89" cy="223" r="7"/><path d="M93 217c2-2 4-2 5-1" stroke-width="2"/>' +
      '<path d="M60 202c-4 2-4 8 0 10M68 203c4 2 4 8 0 10" stroke-width="2"/>' +
      '<path d="M116 212l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" stroke-width="1.8"/>' +
      '<rect x="58" y="230" width="16" height="11" rx="3" stroke-width="2" transform="rotate(5 66 235)"/>' +
    '</svg>';

  var ARROW = '<svg class="link-card__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 11 11 5M6 5h5v5"/></svg>';

  var COPY_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 3.5v-.5A1.5 1.5 0 0 0 9 1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5"/></svg>';

  var ICONS = {
    github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.4a3 3 0 0 0-.8-2.3c2.7-.3 5.6-1.3 5.6-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.6 2.6 5.6 2.9 5.6 2.9a4.3 4.3 0 0 0-.1 3.2 4.7 4.7 0 0 0-1.3 3.2c0 4.6 2.9 5.7 5.6 6a3 3 0 0 0-.8 2.3V21"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.2c0-1.6 1.2-2.7 2.6-2.7s2.4 1 2.4 2.7V17"/></svg>',
    resume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>'
  };

  /* "https://www.linkedin.com/in/x/" -> "linkedin.com/in/x" */
  function prettyUrl(url) {
    return String(url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
  }

  /* ---------- About ---------- */
  function initAbout() {
    ready(function () {
      var data = d(), about = data.about || {};
      var bio = $('[data-about-bio]');
      if (bio) bio.innerHTML = (about.bio || []).map(function (p) {
        return '<p class="lede">' + esc(p) + '</p>';
      }).join('');

      var skills = $('[data-about-skills]');
      if (skills) skills.innerHTML = (data.skills || []).map(function (g) {
        return '<div class="skills__row"><dt class="skills__group">' + esc(g.group) + '</dt>' +
          '<dd class="skills__items"><ul class="pill-list">' + (g.items || []).map(function (s) {
            return '<li class="pill">' + esc(s) + '</li>';
          }).join('') + '</ul></dd></div>';
      }).join('');

      var cap = $('[data-about-caption]');
      if (cap) {
        // Caption text ends with its own arrow; draw a curly ink arrow too.
        cap.innerHTML = '<span>' + esc(about.polaroidCaption) + '</span>' +
          '<svg class="about__note-arrow" viewBox="0 0 60 40" fill="none" stroke="currentColor" stroke-width="2.2" ' +
          'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 34c6-16 22-26 46-24"/><path d="M44 3l9 7-9 6"/></svg>';
      }

      var photo = $('[data-about-doodle]');
      if (photo) photo.innerHTML = DOODLE;

      var facts = $('[data-about-facts]');
      if (facts) facts.innerHTML = (about.funFacts || []).map(function (f) {
        return '<li>' + esc(f) + '</li>';
      }).join('');
    });
  }

  /* ---------- Contact ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* Pure: returns the mailto: URL for the form values. */
  function buildMailto(to, v) {
    v = v || {};
    var name = String(v.name || '').trim();
    var from = String(v.email || '').trim();
    var msg = String(v.message || '').trim();
    var subject = 'Portfolio contact from ' + name;
    var body = msg + '\n\n' + name + '\n' + from;
    return 'mailto:' + String(to || '').trim() +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  }

  /* Pure: returns {field: message} for invalid fields ({} when valid). */
  function validate(v) {
    var errs = {};
    if (!String(v.name || '').trim()) errs.name = 'Enter your name.';
    var em = String(v.email || '').trim();
    if (!em) errs.email = 'Enter your email so I can reply.';
    else if (!EMAIL_RE.test(em)) errs.email = 'Enter an email like name@example.com.';
    var msg = String(v.message || '').trim();
    if (!msg) errs.message = 'Write a short message.';
    else if (msg.length < 10) errs.message = 'Add a little more detail (10+ characters).';
    return errs;
  }

  function initContact() {
    ready(function () {
      var data = d(), p = data.profile || {}, s = p.socials || {};

      var lede = $('[data-contact-lede]');
      if (lede) lede.textContent = [p.status, p.location ? 'Based in ' + p.location + '.' : '']
        .filter(Boolean).map(function (t) { return /[.!?]$/.test(t) ? t : t + '.'; }).join(' ');

      var copy = $('[data-contact-copy]');
      if (copy) copy.innerHTML =
        '<button type="button" class="copy-pill contact__pill" data-copy-email aria-label="Copy email address ' + esc(p.email) + '">' +
          '<span data-copy-label>' + esc(p.email) + ' · Copy</span>' + COPY_ICON +
        '</button>' +
        '<a class="contact__direct" href="mailto:' + esc(p.email) + '">or open your mail app</a>';

      var cards = [
        s.github && { key: 'github', title: 'GitHub', sub: prettyUrl(s.github), href: s.github },
        s.linkedin && { key: 'linkedin', title: 'LinkedIn', sub: prettyUrl(s.linkedin), href: s.linkedin },
        p.resumeUrl && { key: 'resume', title: 'Resume', sub: 'PDF, one page', href: p.resumeUrl }
      ].filter(Boolean);
      var list = $('[data-contact-cards]');
      if (list) list.innerHTML = cards.map(function (c) {
        return '<li><a class="card card--lift link-card" href="' + esc(c.href) + '" target="_blank" rel="noopener">' +
          '<span class="link-card__icon">' + ICONS[c.key] + '</span>' +
          '<span class="link-card__text"><span class="link-card__title">' + esc(c.title) + '</span>' +
          '<span class="link-card__sub mono">' + esc(c.sub) + '</span></span>' + ARROW +
          '<span class="sr-only"> (opens in a new tab)</span></a></li>';
      }).join('');

      var form = $('[data-contact-form]');
      if (!form) return;
      function values() {
        return { name: form.elements.name.value, email: form.elements.email.value, message: form.elements.message.value };
      }
      function show(errs) {
        ['name', 'email', 'message'].forEach(function (k) {
          var el = form.elements[k], out = document.getElementById('cf-' + k + '-err');
          if (errs[k]) { el.setAttribute('aria-invalid', 'true'); out.textContent = errs[k]; }
          else { el.removeAttribute('aria-invalid'); out.textContent = ''; }
        });
      }
      form.addEventListener('input', function (e) {
        // Clear a field's error as soon as it becomes valid.
        var k = e.target.name;
        if (e.target.getAttribute('aria-invalid') === 'true' && !validate(values())[k]) {
          e.target.removeAttribute('aria-invalid');
          document.getElementById('cf-' + k + '-err').textContent = '';
        }
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = values(), errs = validate(v);
        show(errs);
        var first = ['name', 'email', 'message'].filter(function (k) { return errs[k]; })[0];
        if (first) { form.elements[first].focus(); return; }
        window.location.href = buildMailto(p.email, v);
      });
    });
  }

  window.PortfolioPages.about = { init: initAbout, doodle: DOODLE };
  window.PortfolioPages.contact = { init: initContact, buildMailto: buildMailto, validate: validate };
})();
/* ==== PAGE: ABOUT + CONTACT END ==== */
