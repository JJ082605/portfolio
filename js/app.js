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
 *   setReduceMotion(enabled), initDraggableTags(containerSelector, opts)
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
    if (el) el.setAttribute('aria-pressed', on ? 'true' : 'false');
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

  // Data-driven hrefs: allow http(s), mailto and relative URLs only. Anything
  // else (javascript:, data:, vbscript:...) becomes '#'. Browsers ignore
  // tabs/newlines/control chars in a scheme, so strip them before checking.
  function safeHref(url) {
    var u = String(url == null ? '' : url).trim();
    var probe = u.replace(/[\u0000-\u0020\u007f]/g, '');
    var m = /^([a-z][a-z0-9+.\-]*):/i.exec(probe);
    if (m && !/^(https?|mailto)$/i.test(m[1])) return '#';
    return u;
  }

  // "mailto:" + recipient, with the address URI-encoded (RFC 6068; "@" kept).
  function mailtoHref(email) {
    return 'mailto:' + encodeURIComponent(String(email || '').trim()).replace(/%40/g, '@');
  }

  var NEW_TAB = '<span class="sr-only"> (opens in a new tab)</span>';

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  var ARROW_UR = '<svg class="nav__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M5 11 11 5M6 5h5v5"/></svg>';

  var CARET = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.6 4.6c1.2 1.1 2.3 2.2 3.4 3.3 1.1-1.1 2.2-2.2 3.3-3.4"/></svg>';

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
    var prev = document.activeElement;
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (prev && prev !== document.body && typeof prev.focus === 'function') {
      try { prev.focus({ preventScroll: true }); } catch (e) { prev.focus(); }
    }
    return ok;
  }

  function copyEmail(buttonEl) {
    var email = (data().profile || {}).email || '';
    var label = (buttonEl && buttonEl.querySelector('[data-copy-label]')) || buttonEl;

    function restore() {
      clearTimeout(label.__paTimer);
      if (label.__paOriginal !== undefined) label.innerHTML = label.__paOriginal;
      label.__paOriginal = undefined;
      label.style.userSelect = label.style.webkitUserSelect = '';
      if (buttonEl) { buttonEl.classList.remove('is-copied'); buttonEl.style.minWidth = ''; }
    }

    function flash(text, sticky) {
      if (!label) return;
      if (label.__paOriginal === undefined) {
        label.__paOriginal = label.innerHTML;
        // Hold the button's width so "Copied!" doesn't shrink it under the cursor.
        if (buttonEl) buttonEl.style.minWidth = buttonEl.offsetWidth + 'px';
      }
      clearTimeout(label.__paTimer);
      label.textContent = text;
      if (buttonEl) buttonEl.classList.add('is-copied');
      if (!sticky) { label.__paTimer = setTimeout(restore, 2000); return; }
      // Copy failed: leave the address up, selected for a manual Ctrl/Cmd+C,
      // until focus leaves the button.
      label.style.userSelect = label.style.webkitUserSelect = 'text';
      try { window.getSelection().selectAllChildren(label); } catch (e) { /* ignore */ }
      if (buttonEl && !buttonEl.__paBlurBound) {
        buttonEl.addEventListener('blur', function () { if (label.__paOriginal !== undefined) restore(); });
        buttonEl.__paBlurBound = true;
      }
    }

    function done(ok) {
      if (ok) { flash('Copied! ✓'); announce('Email address copied to clipboard'); }
      else { flash(email, true); announce('Copy failed. Email is ' + email + '. It is selected, so you can copy it yourself.'); }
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
  // Header toggles: small ink buttons with hand-drawn icons (one for each
  // state), a text label shown at >=1024px, and a tiny Caveat hint on
  // hover/focus. The hint is decorative;
  // the accessible name is the aria-label and the state is aria-pressed.
  function inkIcon(cls, d) {
    return '<svg class="tog__icon ' + cls + '" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + d + '</svg>';
  }
  var TOGGLES = {
    motion: {
      label: 'Reduce Motion', hintOff: 'calm it down', hintOn: 'let it wiggle',
      // A pause sign in a hand-drawn circle; pressed, the bars fill in.
      off: inkIcon('tog__icon--off', '<path d="M10.2 2.9c3.9 0 7 3.2 6.9 7.2-.1 3.9-3.3 7-7.2 6.9-3.9-.1-6.9-3.3-6.8-7.2.1-3.8 3.2-6.9 7.1-6.9z"/>' +
        '<path d="M8.2 7.1v5.9M11.9 7v6"/>'),
      on: inkIcon('tog__icon--on', '<path d="M10.2 2.9c3.9 0 7 3.2 6.9 7.2-.1 3.9-3.3 7-7.2 6.9-3.9-.1-6.9-3.3-6.8-7.2.1-3.8 3.2-6.9 7.1-6.9z"/>' +
        '<rect x="7.1" y="6.6" width="2.2" height="6.9" rx=".6" fill="currentColor"/><rect x="10.8" y="6.5" width="2.2" height="7" rx=".6" fill="currentColor"/>')
    },
    theme: {
      label: 'Dark Mode', hintOff: 'lights off', hintOn: 'lights on',
      // off: a crescent moon (+ a tiny star); on: a wobbly sun
      off: inkIcon('tog__icon--off', '<path d="M15.6 12.6c-3.7 1.1-7.5-1.4-8.1-5.2-.3-1.6 0-3.1.8-4.4-3.4.9-5.6 4.3-4.9 7.8.7 3.7 4.3 6.1 7.9 5.4 1.9-.4 3.4-1.7 4.3-3.6z"/>' +
        '<path d="M15.3 3.3v2.4M14.1 4.5h2.4" stroke-width="1.4"/>'),
      on: inkIcon('tog__icon--on', '<path d="M10.1 6.6c1.9-.1 3.5 1.5 3.4 3.5 0 1.9-1.6 3.4-3.5 3.3-1.9 0-3.4-1.6-3.4-3.5.1-1.8 1.6-3.3 3.5-3.3z"/>' +
        '<path d="M10 2.4v1.7M10.1 16v1.6M2.4 10.1h1.7M16 9.9h1.6M4.7 4.6l1.2 1.2M14.2 14.3l1.1 1.1M4.8 15.4l1.1-1.2M14.2 5.8l1.2-1.1" stroke-width="1.5"/>')
    }
  };

  function toggleHtml(name, on) {
    var t = TOGGLES[name];
    return '<button type="button" class="tog" data-toggle="' + name + '" ' +
      'aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc(t.label) + '">' +
      t.off + t.on +
      '<span class="tog__label" aria-hidden="true">' + esc(t.label) + '</span>' +
      '<span class="tog__hint" aria-hidden="true"><span class="tog__hint-off">' + esc(t.hintOff) + '</span>' +
      '<span class="tog__hint-on">' + esc(t.hintOn) + '</span></span>' +
      '</button>';
  }

  function renderHeader(activePage) {
    var d = data(), p = d.profile || {};
    var links = (d.nav || []).map(function (item) {
      var kids = item.children || [];
      var here = item.id === activePage;
      var inGroup = here || kids.some(function (k) { return k.id === activePage; });
      var link = '<a class="nav__link' + (inGroup ? ' is-active' : '') + '" href="' + esc(safeHref(item.href)) + '"' +
        (here ? ' aria-current="page"' : '') + '>' + esc(item.label) + '</a>';
      if (!kids.length) return link;
      // Parent link + caret button + a small menu of its sub-pages.
      var menuId = 'nav-menu-' + esc(item.id);
      return '<div class="nav__group" data-nav-group>' + link +
        '<button type="button" class="nav__caret" aria-expanded="false" aria-controls="' + menuId + '" ' +
          'aria-label="' + esc(item.label) + ' pages">' + CARET + '</button>' +
        '<ul class="nav__menu" id="' + menuId + '">' + kids.map(function (k, i) {
          var cur = k.id === activePage;
          return '<li><a class="nav__menu-link' + (i ? ' nav__menu-link--sub' : '') + (cur ? ' is-current' : '') + '" ' +
            'href="' + esc(safeHref(k.href)) + '"' + (cur ? ' aria-current="page"' : '') + '>' + esc(k.label) +
            '<span aria-hidden="true" class="nav__menu-arrow">→</span></a></li>';
        }).join('') + '</ul></div>';
    }).join('');

    return '<a class="skip-link" href="#main">Skip to content</a>' +
      '<div class="nav container">' +
        '<a class="nav__brand" href="index.html" aria-label="' + esc(p.name) + ' — home">' +
          '<span class="nav__mono" aria-hidden="true">' + esc(p.monogram) + '</span>' +
          (p.name ? '<span class="nav__wordmark" aria-hidden="true"><span>' + esc(p.name) + ' //</span>' +
            (p.title ? '<span>' + esc(p.title) + '</span>' : '') + '</span>' : '') +
        '</a>' +
        '<nav class="nav__pills" aria-label="Primary">' +
          '<div class="nav__scroll" data-nav-scroll>' + links + '</div>' +
          (p.resumeUrl ? '<a class="nav__resume" href="' + esc(safeHref(p.resumeUrl)) + '" target="_blank" rel="noopener">Resume' + ARROW_UR +
          NEW_TAB + '</a>' : '') +
        '</nav>' +
        '<div class="nav__toggles">' +
          toggleHtml('motion', root.getAttribute('data-reduce-motion') === 'true') +
          toggleHtml('theme', root.getAttribute('data-theme') === 'dark') +
        '</div>' +
      '</div>';
  }

  // The Contact page has its own copy pill, so the footer drops its duplicate there.
  function renderFooter(activePage) {
    var d = data(), p = d.profile || {}, s = p.socials || {};
    var headline = (d.footer && d.footer.headline) || "Let's Build Cool Stuff!";
    var pill = activePage === 'contact' ? '' :
      '<button type="button" class="copy-pill copy-pill--footer" data-copy-email title="Copy ' + esc(p.email) + '">' +
        '<span data-copy-label><span class="copy-pill__addr">' + esc(p.email) + '</span>' +
        '<span class="copy-pill__act">Copy' + COPY_ICON + '</span></span>' +
      '</button>';
    return '<div class="container">' +
        '<div class="footer__row">' +
          '<h2 class="footer__title">' + esc(headline) + '</h2>' + pill +
        '</div>' +
        '<ul class="footer__links">' +
          '<li><a href="' + esc(safeHref(s.github)) + '" target="_blank" rel="noopener">GitHub' + NEW_TAB + '</a></li>' +
          '<li><a href="' + esc(safeHref(s.linkedin)) + '" target="_blank" rel="noopener">LinkedIn' + NEW_TAB + '</a></li>' +
          (p.resumeUrl ? '<li><a href="' + esc(safeHref(p.resumeUrl)) + '" target="_blank" rel="noopener">Resume' + NEW_TAB + '</a></li>' : '') +
        '</ul>' +
        '<p class="footer__meta">© ' + new Date().getFullYear() + ' ' + esc(p.name) + '</p>' +
      '</div>';
  }

  /* Nav dropdowns (Projects -> Software / Hardware). Opens on mouse hover, on
     keyboard focus inside the group, and on caret click/tap; Escape closes and
     returns focus to the caret; a click outside closes. */
  function initNavMenus(header) {
    var groups = Array.prototype.slice.call(header.querySelectorAll('[data-nav-group]'));
    var scroller = header.querySelector('[data-nav-scroll]');
    // On phones the links sit in a horizontal scroller, which would clip the
    // menu; there the menu is position: fixed, placed under its caret.
    function scrolls() {
      return !!scroller && getComputedStyle(scroller).overflowX !== 'visible';
    }
    function place(g) {
      var menu = g.querySelector('.nav__menu');
      if (!g.classList.contains('is-open') || !scrolls()) {
        menu.classList.remove('is-fixed');
        menu.style.top = menu.style.left = '';
        return;
      }
      var r = g.getBoundingClientRect();
      var pill = scroller.parentNode.getBoundingClientRect();
      menu.classList.add('is-fixed');
      var w = menu.offsetWidth, vw = document.documentElement.clientWidth;
      menu.style.top = Math.round(pill.bottom + 8) + 'px';
      menu.style.left = Math.round(Math.min(Math.max(8, r.left), vw - w - 8)) + 'px';
    }
    function setOpen(g, open) {
      g.classList.toggle('is-open', open);
      g.querySelector('.nav__caret').setAttribute('aria-expanded', open ? 'true' : 'false');
      place(g);
    }
    function placeAll() { groups.forEach(place); }
    if (scroller) {
      scroller.addEventListener('scroll', placeAll, { passive: true });
      window.addEventListener('scroll', placeAll, { passive: true });
      window.addEventListener('resize', placeAll);
    }
    groups.forEach(function (g) {
      var caret = g.querySelector('.nav__caret');
      caret.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(g, !g.classList.contains('is-open'));
      });
      g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') setOpen(g, true); });
      g.addEventListener('pointerleave', function (e) {
        if (e.pointerType === 'mouse' && !g.contains(document.activeElement)) setOpen(g, false);
      });
      // Keyboard (focus-within): focusing the parent link or a menu link opens
      // it. Focus landing on the caret alone doesn't (Enter/Space toggles), so
      // Escape -> caret leaves it closed.
      g.addEventListener('focusin', function (e) {
        if (e.target !== caret) setOpen(g, true);
      });
      g.addEventListener('focusout', function (e) {
        if (!g.contains(e.relatedTarget)) setOpen(g, false);
      });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && g.classList.contains('is-open')) {
          e.preventDefault();
          setOpen(g, false);
          caret.focus();
        }
      });
    });
    if (groups.length) document.addEventListener('click', function (e) {
      groups.forEach(function (g) { if (!g.contains(e.target)) setOpen(g, false); });
    });
  }

  /* Phone nav scroller: edge fades show there is more to either side
     (data-more="start|end|both" on the pill; overlays, not a mask, so the
     fixed-position dropdown inside is never masked out), and the current page's pill starts in view. */
  function initNavScroll(header) {
    var sc = header.querySelector('[data-nav-scroll]');
    if (!sc) return;
    function update() {
      var max = sc.scrollWidth - sc.clientWidth;
      var start = sc.scrollLeft > 2, end = sc.scrollLeft < max - 2;
      var pill = sc.parentNode;
      if (max <= 2) pill.removeAttribute('data-more');
      else pill.setAttribute('data-more', start && end ? 'both' : start ? 'start' : 'end');
    }
    var cur = sc.querySelector('.nav__link.is-active');
    if (cur && sc.scrollWidth > sc.clientWidth) {
      var c = cur.closest('[data-nav-group]') || cur;
      sc.scrollLeft = Math.max(0, c.offsetLeft - sc.offsetLeft - 26);
    }
    update();
    sc.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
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
          var on = sw.getAttribute('aria-pressed') !== 'true';
          if (sw.getAttribute('data-toggle') === 'theme') setTheme(on ? 'dark' : 'light');
          else setReduceMotion(on);
          // A tiny wobble on press (CSS skips it under reduced motion).
          sw.classList.remove('is-wobble');
          void sw.offsetWidth;
          sw.classList.add('is-wobble');
          clearTimeout(sw.__paWobble);
          sw.__paWobble = setTimeout(function () { sw.classList.remove('is-wobble'); }, 450);
        });
        header.__paBound = true;
        initNavMenus(header);
        initNavScroll(header);
      }
      var footer = document.getElementById('site-footer');
      if (footer) {
        footer.classList.add('site-footer');
        footer.innerHTML = renderFooter(activePage || '');
      }
      // <main id="main"> is the skip-link target; make it focusable.
      var main = document.getElementById('main');
      if (main && !main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
    });
  }

  /* ---------- Draggable role tags ---------- */
  // Tags = `.role-tag` elements inside the container. Position them with CSS
  // (left/top + --tilt); dragging only changes --dx/--dy, so reset is trivial.
  // opts.page: tags may roam the whole document (clamped to its width and
  // height) instead of staying inside the container.
  // opts.onDrop(tag): called when a tag is let go (pointer up, keyboard put-down).
  // Returns { reset, reclamp, settle } (or null if the container is missing);
  // settle(tag) eases a tag back to its rest spot.
  var tagHintSeq = 0;
  function initDraggableTags(containerSelector, opts) {
    opts = opts || {};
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
    // container.tags-moved (user moved a tag) drives the optional visible reset
    function moved() { container.classList.add('tags-moved'); }

    // Allowed offset range so the tag's box stays inside the container (or,
    // with opts.page, inside the document: never past its width, so no
    // sideways scroll, and never below the end of the page content).
    // The top stops at the header's bottom edge: the header paints above the
    // tags, so a tag dropped there would be lost under it.
    function area() {
      if (!opts.page) return container.getBoundingClientRect();
      var de = document.documentElement;
      var head = document.getElementById('site-header') || document.querySelector('.site-header');
      var top = head ? head.getBoundingClientRect().bottom : -window.scrollY;
      var bottom = Math.max(document.body.getBoundingClientRect().bottom, de.clientHeight - window.scrollY);
      return { left: -window.scrollX, top: top, right: de.clientWidth - window.scrollX, bottom: bottom };
    }
    function reduced() { return root.getAttribute('data-reduce-motion') === 'true'; }
    // Edge auto-scroll runs every frame, so it must never go through the
    // page's smooth scroll-behavior (each frame would restart a smooth scroll).
    function scrollByInstant(v) {
      try {
        if (!('scrollBehavior' in root.style)) throw 0;   // old engine: no options form
        window.scrollBy({ top: v, behavior: 'instant' });
      } catch (err) {
        var prev = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';
        window.scrollTo(window.scrollX, window.scrollY + v);
        root.style.scrollBehavior = prev;
      }
    }
    function bounds(tag) {
      var c = area(), r = tag.getBoundingClientRect();
      var dx = get(tag, '--dx'), dy = get(tag, '--dy');
      return {
        minX: dx - (r.left - c.left), maxX: dx + (c.right - r.right),
        minY: dy - (r.top - c.top), maxY: dy + (c.bottom - r.bottom)
      };
    }
    function clamp(v, lo, hi) { return Math.min(Math.max(v, lo), Math.max(lo, hi)); }

    function reset() {
      tags.forEach(function (t) { set(t, 0, 0); });
      container.classList.remove('tags-moved');
    }

    // Ease one tag back to its rest spot (instant under Reduce Motion).
    function settle(tag) {
      if (!reduced()) {
        tag.classList.add('is-settling');
        clearTimeout(tag._settleT);
        tag._settleT = setTimeout(function () { tag.classList.remove('is-settling'); }, 320);
      }
      set(tag, 0, 0);
      var any = tags.some(function (t) { return get(t, '--dx') || get(t, '--dy'); });
      if (!any) container.classList.remove('tags-moved');
    }

    // Pull any tag that ended up outside back in (hero resized / reflowed).
    function reclamp() {
      tags.forEach(function (t) {
        // tags at rest belong to the page layout; only pull back moved ones
        if (!get(t, '--dx') && !get(t, '--dy')) return;
        var b = bounds(t);
        set(t, clamp(get(t, '--dx'), b.minX, b.maxX), clamp(get(t, '--dy'), b.minY, b.maxY));
      });
    }
    var raf = 0;
    function scheduleReclamp() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(reclamp);
    }
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(scheduleReclamp);
      ro.observe(container);
      if (opts.page) ro.observe(document.body);   // page grew or shrank (notes, fonts)
    }
    window.addEventListener('resize', scheduleReclamp);

    // One visually hidden hint per container, linked from every tag, so the
    // keyboard instructions reach screen readers whatever the tag's name is.
    var hint = null;
    if (tags.length) {
      hint = document.createElement('span');
      hint.className = 'sr-only';
      hint.id = 'pa-tag-hint-' + (++tagHintSeq);
      hint.textContent = 'Enter or Space picks the tag up or puts it down. Arrow keys move it. Escape or double-click puts all tags back.';
      container.appendChild(hint);
    }

    tags.forEach(function (tag) {
      var drag = null;
      // Real semantics: a focusable button-role element (aria-roledescription
      // is not allowed on a generic span). Its name is its visible text.
      if (!tag.hasAttribute('role')) tag.setAttribute('role', 'button');
      if (!tag.hasAttribute('tabindex')) tag.setAttribute('tabindex', '0');
      tag.setAttribute('aria-roledescription', 'draggable tag');
      tag.setAttribute('aria-describedby', hint.id);
      tag.setAttribute('aria-pressed', 'false');   // pressed = picked up (keyboard)
      // Keyboard drops: putting the tag down (Enter/Space), a pause after
      // arrow-key moves, or leaving the tag after moving it.
      var kbMoved = false, kbTimer = 0, KB_SETTLE_MS = 800;
      function kbDrop() {
        clearTimeout(kbTimer);
        if (!kbMoved) return;
        kbMoved = false;
        if (opts.onDrop) opts.onDrop(tag);
      }
      function lift(on) {
        var was = tag.getAttribute('aria-pressed') === 'true';
        tag.setAttribute('aria-pressed', on ? 'true' : 'false');
        if (on) clearTimeout(kbTimer);
        if (was && !on) { kbMoved = true; kbDrop(); }
      }
      tag.addEventListener('blur', function () {
        if (drag) end();
        var was = tag.getAttribute('aria-pressed') === 'true';
        tag.setAttribute('aria-pressed', 'false');
        if (was) kbMoved = true;
        kbDrop();
      });

      // Positions are tracked in page coordinates (client + scroll), so a tag
      // stays under the pointer when the page scrolls mid-drag.
      function follow() {
        if (!drag) return;
        var b = bounds(tag); // fresh every move: the hero may have resized
        set(tag,
          clamp(drag.dx + drag.cx + window.scrollX - drag.x, b.minX, b.maxX),
          clamp(drag.dy + drag.cy + window.scrollY - drag.y, b.minY, b.maxY));
      }
      // page mode: holding a tag near the top/bottom of the window scrolls it
      var EDGE = 48;
      function edgeScroll() {
        if (!drag) return;
        var h = window.innerHeight, v = 0;
        if (!drag.moved) { drag.raf = requestAnimationFrame(edgeScroll); return; }
        if (drag.cy > h - EDGE) v = Math.ceil((drag.cy - (h - EDGE)) / 4);
        else if (drag.cy < EDGE) v = -Math.ceil((EDGE - drag.cy) / 4);
        if (v) { scrollByInstant(v); follow(); }
        drag.raf = requestAnimationFrame(edgeScroll);
      }

      var THRESHOLD = 4;   // px of travel before a press counts as a drag
      function winBlur() { end(); }

      tag.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        if (drag) return;   // one pointer at a time
        drag = { id: e.pointerId, x: e.clientX + window.scrollX, y: e.clientY + window.scrollY,
          cx: e.clientX, cy: e.clientY, dx: get(tag, '--dx'), dy: get(tag, '--dy'), moved: false };
        try { tag.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        tag.classList.remove('is-settling');
        tag.classList.add('is-dragging');
        tag.focus({ preventScroll: true });
        window.addEventListener('blur', winBlur);
        if (opts.page) {
          window.addEventListener('scroll', follow, { passive: true });
          drag.raf = requestAnimationFrame(edgeScroll);
        }
      });

      tag.addEventListener('pointermove', function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        drag.cx = e.clientX; drag.cy = e.clientY;
        if (!drag.moved) {
          var tx = e.clientX + window.scrollX - drag.x, ty = e.clientY + window.scrollY - drag.y;
          if (Math.sqrt(tx * tx + ty * ty) < THRESHOLD) return;
          drag.moved = true;
        }
        follow();
        moved();
      });

      function end(e) {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        var wasMoved = drag.moved;
        cancelAnimationFrame(drag.raf);
        window.removeEventListener('scroll', follow);
        window.removeEventListener('blur', winBlur);
        drag = null;
        tag.classList.remove('is-dragging');
        if (wasMoved && opts.onDrop) opts.onDrop(tag);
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
        else if (e.key === 'Escape') { kbMoved = false; lift(false); reset(); return; }
        else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          if (!e.repeat) lift(tag.getAttribute('aria-pressed') !== 'true');
          return;
        }
        else return;
        e.preventDefault();
        var b = bounds(tag);
        set(tag,
          clamp(get(tag, '--dx') + mx, b.minX, b.maxX),
          clamp(get(tag, '--dy') + my, b.minY, b.maxY));
        moved();
        kbMoved = true;
        clearTimeout(kbTimer);
        // a picked-up tag (Enter/Space) drops only on put-down, blur or Escape
        if (tag.getAttribute('aria-pressed') !== 'true') kbTimer = setTimeout(kbDrop, KB_SETTLE_MS);
        // keep the moving tag on screen (instant when held down or Reduce Motion)
        if (tag.scrollIntoView) {
          tag.scrollIntoView({ block: 'nearest', inline: 'nearest',
            behavior: (reduced() || e.repeat) ? 'instant' : 'smooth' });
        }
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

    return { reset: reset, reclamp: reclamp, settle: settle };
  }

  window.PortfolioApp = {
    initChrome: initChrome,
    copyEmail: copyEmail,
    setTheme: setTheme,
    setReduceMotion: setReduceMotion,
    initDraggableTags: initDraggableTags,
    safeHref: safeHref,
    mailtoHref: mailtoHref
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
  var BUDDY_SNAP_PX = 48;         // let go this close to his hands and it snaps back
  // Doodle centre, in em, from the left ink edge of the last word's first
  // letter (the E): (168 - 110) viewBox units / 262.1 units per em puts his
  // ear and shoulder against the E's spine, standing in the word gap.
  var DOODLE_X = -0.221;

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

    var status = stage.querySelector('[data-hero-status]');
    if (status) {
      status.textContent = '';
      var cut = (P.status || '').indexOf(' \u00b7 ');
      var parts = [P.tagline];
      if (cut > -1) parts.push(P.status.slice(0, cut), P.status.slice(cut + 3));
      else parts.push(P.status);
      parts.filter(Boolean).forEach(function (part, i) {
        if (i) status.appendChild(el('span', 'hero-status__sep', ' \u00b7 ')).setAttribute('aria-hidden', 'true');
        status.appendChild(el('span', 'hero-status__part' + (cut > -1 && i === 1 ? ' hero-status__part--key' : ''), part));
      });
    }

    var box = stage.querySelector('[data-hero-tags]');
    (D.roles || []).forEach(function (r) {
      var t = el('span', 'role-tag hero-tag hero-tag--' + r.id, r.label);
      if (r.id === 'backend') { t.classList.add('role-tag--bold'); t.setAttribute('data-buddy-tag', ''); }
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

  // Left side bearing of the word's first letter (ink starts this far in).
  function firstInkInset(node) {
    try {
      var cs = getComputedStyle(node);
      var ctx = document.createElement('canvas').getContext('2d');
      ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
      var m = ctx.measureText(String(node.textContent).charAt(0));
      if (isFinite(m.actualBoundingBoxLeft)) return -m.actualBoundingBoxLeft;
    } catch (e) { /* fall through */ }
    return 0;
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
    // On phones the last word is its own block, so measure each run of text.
    var split = getComputedStyle(word).display === 'block';
    function textWidth(node) {
      var r = document.createRange();
      r.selectNodeContents(node);
      return r.getBoundingClientRect().width;
    }
    for (var i = 0; i < lines.length; i++) {
      if (split && lines[i].contains(word)) {
        for (var c = lines[i].firstChild; c; c = c.nextSibling) {
          if (c.nodeType === 3 && c.nodeValue.trim()) widest = Math.max(widest, textWidth(c));
          else if (c === word) widest = Math.max(widest, textWidth(word.firstChild || word));
        }
      } else {
        widest = Math.max(widest, textWidth(lines[i]));
      }
    }
    if (widest > 0) {
      fs = Math.floor(fs * ground.clientWidth / widest * 100) / 100;
      ground.style.fontSize = fs + 'px';
    }
    // the word's text box (not its element box, which is full-width on phones)
    var wr = document.createRange();
    wr.selectNodeContents(word);
    var g = ground.getBoundingClientRect(), w = wr.getBoundingClientRect();
    // header height feeds the first-screen centring (.home min-height)
    var head = document.getElementById('site-header');
    if (head) document.documentElement.style.setProperty('--home-head', head.offsetHeight + 'px');

    if (doodle) doodle.style.left = (w.left - g.left + firstInkInset(word) + fs * DOODLE_X) + 'px';
    if (buddy && buddy.offsetParent !== null) {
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
    } else if (tag) {
      // buddy hidden (phones): the tag goes back to its CSS spot in the band
      tag.style.left = tag.style.right = tag.style.top = '';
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
    // Tags roam the whole page. [Backend] let go near the buddy's hands snaps
    // back into them (offset 0 = the spot layout() gives it).
    var tags = window.PortfolioApp && window.PortfolioApp.initDraggableTags('.hero-stage', {
      page: true,
      onDrop: function (tag) {
        if (!tag.hasAttribute('data-buddy-tag') || !tags) return;
        var buddyEl = stage.querySelector('[data-hero-buddy]');
        if (!buddyEl || buddyEl.offsetParent === null) return;   // buddy hidden (phones)
        var dx = parseFloat(tag.style.getPropertyValue('--dx')) || 0;
        var dy = parseFloat(tag.style.getPropertyValue('--dy')) || 0;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d && d <= BUDDY_SNAP_PX) tags.settle(tag);
      }
    });

    var raf = 0;
    function relayoutNow() {
      layout(stage);
      if (tags && tags.reclamp) tags.reclamp();
    }
    function relayout() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(relayoutNow);
    }
    // font swaps change the glyph widths: refit at once, not a frame later
    function refit() { relayoutNow(); relayout(); }
    layout(stage);
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(refit);
      if (document.fonts.load) document.fonts.load('800 1em "Barlow Condensed"').then(refit, function () {});
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', refit);
    }
    if (window.ResizeObserver) new ResizeObserver(relayout).observe(stage);
    window.addEventListener('resize', relayout);
    window.addEventListener('load', refit);

    // Home's "you are here": the brand link (header renders on DOM ready).
    function markBrand() {
      var brand = document.querySelector('.nav__brand');
      if (brand) brand.setAttribute('aria-current', 'page');
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', markBrand);
    else markBrand();

    // The buddy is sad while [Backend] is off his hands. layout() parks the tag
    // there; every move (pointer, keyboard, reset) only changes --dx/--dy, so
    // the offset from rest is the distance from his hands.
    var buddy = stage.querySelector('[data-hero-buddy]');
    var held = stage.querySelector('[data-buddy-tag]');
    if (buddy && held) {
      var mood = function () {
        var dx = parseFloat(held.style.getPropertyValue('--dx')) || 0;
        var dy = parseFloat(held.style.getPropertyValue('--dy')) || 0;
        var d = Math.sqrt(dx * dx + dy * dy);
        // hysteresis: sad once it is past the snap radius, happy again only
        // when it is back in his hands (snapped, reset)
        if (d > BUDDY_SNAP_PX) buddy.classList.add('is-sad');
        else if (!d) buddy.classList.remove('is-sad');
      };
      if (window.MutationObserver) new MutationObserver(mood).observe(held, { attributes: true, attributeFilter: ['style'] });
      mood();
    }

    // After "put them back" the button hides itself; keep focus on the tags.
    var resetBtn = document.querySelector('[data-reset-tags=".hero-stage"]');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      var first = stage.querySelector('.role-tag');
      if (first) first.focus({ preventScroll: true });
    });

    renderNotes(document.querySelector('[data-home-notes]'));

    var doodle = stage.querySelector('[data-doodle-me]');
    if (doodle) {
      doodle.addEventListener('click', function () { hop(doodle); });
      doodle.addEventListener('animationend', function (e) {
        if (e.target.classList.contains('doodle-me__art')) doodle.classList.remove('is-hopping');
      });
      // Reduce Motion kills the animation, so animationend never fires: clear
      // the hop as soon as the flag turns on.
      if (window.MutationObserver) new MutationObserver(function () {
        if (document.documentElement.dataset.reduceMotion === 'true') doodle.classList.remove('is-hopping');
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-reduce-motion'] });
    }
  }

  // Fridge notes: hand-drawn icon, Caveat label, one line of text. A note
  // with href gets a stretched link over the whole paper.
  var NOTE_ICONS = {
    tape: '<rect x="3" y="7" width="13" height="11.5" rx="3"/><circle cx="9.5" cy="12.7" r="2.4"/><path d="M16 15.2h5.2v3.1H16M19 15.2v3.1"/>',
    note: '<path d="M9 18.2V6.3l10.2-2.1v11.9"/><ellipse cx="6.6" cy="18.3" rx="2.6" ry="2.1"/><ellipse cx="16.8" cy="16.2" rx="2.6" ry="2.1"/>',
    mountain: '<path d="M2.4 19.8 9.2 7.6l3.9 6.3 2.8-3.9 5.7 9.8z"/><path d="M7.4 10.9l1.8 1.5 1.7-1.6"/>',
    cans: '<rect x="3.6" y="5" width="7" height="15" rx="1.6"/><path d="M3.6 8.2h7M13.8 11h6.6l-1.1 9h-4.4z"/><path d="M15.4 8.4c-.6-.9.6-1.5 0-2.5M18.6 8.4c-.6-.9.6-1.5 0-2.5"/>'
  };
  function renderNotes(list) {
    if (!list) return;
    list.textContent = '';
    (D.homeNotes || []).forEach(function (n) {
      var li = el('li', 'note');
      var icon = NOTE_ICONS[n.icon];
      if (icon) li.insertAdjacentHTML('beforeend', '<svg class="note__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icon + '</svg>');
      li.appendChild(el('p', 'note__label hand', n.label));
      var text = el('p', 'note__text');
      if (n.href) {
        var a = el('a', 'note__link', n.text);
        a.href = window.PortfolioApp.safeHref(n.href);
        text.appendChild(a);
      } else text.textContent = n.text;
      li.appendChild(text);
      list.appendChild(li);
      if (n.live === 'listening') liveListening(li, text);
    });
  }
  // Swap in this week's top Libre.fm artists (Cider scrobbles there). Any
  // failure, bad data, or data older than 14 days keeps the fallback text.
  function liveListening(li, text) {
    if (!window.fetch) return;
    fetch('data/listening.json', { cache: 'no-cache' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (d) {
      var artists = d && Array.isArray(d.artists) ? d.artists.filter(function (a) {
        return typeof a === 'string' && a.trim();
      }).map(function (a) { return a.trim(); }).slice(0, 3) : [];
      var age = d && typeof d.updated === 'string' ? Date.now() - Date.parse(d.updated) : NaN;
      // allow a day of clock skew; NaN (missing/bad date) fails both checks
      if (!artists.length || !(age >= -864e5 && age < 14 * 864e5)) return;
      text.textContent = artists.join(', ');
      li.appendChild(el('p', 'note__meta', 'most played this week'));
    }).catch(function () {});
  }

  return { init: init, layout: function () { var s = document.querySelector('.hero-stage'); if (s) layout(s); } };
})();

/* ==== PAGE: HOME END ==== */

/* ==== PAGE: PROJECTS + EXPERIENCE START (Task 3) ==== */
/* Only Task 3 edits between these markers. */
(function () {
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  function reduced() { return document.documentElement.dataset.reduceMotion === 'true'; }
  function setTitle(page) {
    var name = ((window.PORTFOLIO_DATA || {}).profile || {}).name;
    if (name) document.title = page + ' — ' + name;
  }
  function pills(items, cls) {
    if (!items || !items.length) return '';
    return '<ul class="' + cls + '-list">' + items.map(function (s) {
      return '<li class="' + cls + '">' + esc(s) + '</li>';
    }).join('') + '</ul>';
  }
  var ARROW_R = '<span aria-hidden="true">→</span>';
  function safe(u) { return window.PortfolioApp.safeHref(u); }
  var ARROW_UR = '<span aria-hidden="true">↗</span>';

  /* ---- Technical line-art previews (viewBox 400x150, currentColor ink) ---- */
  var T = 'font-family="JetBrains Mono, monospace" fill="currentColor" stroke="none"';
  var TXT = T;
  function box(x, y, w, h, label, sub, accent) {
    var s = '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3"' +
      (accent ? ' fill="var(--accent)"' : ' fill="var(--surface)"') + '/>';
    var cx = x + w / 2;
    // Ink text on orange stays dark in both themes (contrast).
    var T = accent ? 'font-family="JetBrains Mono, monospace" fill="#141413" stroke="none"' : TXT;
    if (sub) {
      s += '<text x="' + cx + '" y="' + (y + h / 2 - 2) + '" ' + T + ' font-size="8" text-anchor="middle">' + label + '</text>' +
        '<text x="' + cx + '" y="' + (y + h / 2 + 8) + '" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".7">' + sub + '</text>';
    } else {
      s += '<text x="' + cx + '" y="' + (y + h / 2 + 3) + '" ' + T + ' font-size="8" text-anchor="middle">' + label + '</text>';
    }
    return s;
  }
  var DEFS = '<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
    '<path d="M1 1 7 4 1 7" fill="none" stroke="currentColor" stroke-width="1.3"/></marker></defs>';
  var svgN = 0;
  function svg(inner, label) {
    var id = 'ah' + (++svgN);   // unique marker id per diagram
    return ('<svg viewBox="0 0 400 150" role="img" aria-label="' + esc(label) + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + DEFS + inner + '</svg>')
      .replace(/id="ah"/, 'id="' + id + '"').replace(/url\(#ah\)/g, 'url(#' + id + ')');
  }

  var PREVIEWS = {
    // Crawler architecture: seeds -> frontier -> async workers -> Bloom dedup -> back to frontier.
    architecture: function () {
      var s = '';
      s += '<g><circle cx="36" cy="66" r="6"/><path d="M24 88c2-9 7-13 12-13s10 4 12 13"/></g>';
      s += '<text x="36" y="102" ' + T + ' font-size="7" text-anchor="middle">SEEDS</text>';
      s += '<path d="M54 75H82" marker-end="url(#ah)"/>';
      s += box(86, 58, 74, 34, 'FRONTIER', 'per-domain');
      s += '<path d="M160 68 208 34" marker-end="url(#ah)"/><path d="M160 75H208" marker-end="url(#ah)"/><path d="M160 82 208 116" marker-end="url(#ah)"/>';
      s += box(212, 20, 70, 26, 'WORKER 01', '', true);
      s += box(212, 62, 70, 26, 'WORKER 02');
      s += box(212, 104, 70, 26, 'WORKER 03');
      s += '<text x="185" y="16" ' + T + ' font-size="6.5" text-anchor="middle">aiohttp</text>';
      s += '<path d="M282 33 328 62M282 75H322M282 117 328 88" marker-end="url(#ah)"/>';
      // Redis cylinder
      s += '<path d="M330 58v34c0 4 12 7 26 7s26-3 26-7V58" fill="var(--surface)"/><ellipse cx="356" cy="58" rx="26" ry="7" fill="var(--surface)"/>';
      s += '<text x="356" y="78" ' + T + ' font-size="7.5" text-anchor="middle">REDIS</text><text x="356" y="88" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".7">bloom dedup</text>';
      s += '<path d="M356 106v30H123V96" stroke-dasharray="3 3" marker-end="url(#ah)"/>';
      s += '<text x="240" y="146" ' + T + ' font-size="6.5" text-anchor="middle">new urls · robots.txt checked</text>';
      return svg(s, 'Architecture diagram: seed URLs feed a rate-limited frontier, async workers fetch pages, and Redis Bloom filter deduplicates URLs');
    },
    // Request-routing tree inside an app window.
    'query-tree': function () {
      var s = '<rect x="60" y="6" width="280" height="138" rx="4" fill="var(--surface)"/><path d="M60 20H340"/>' +
        '<circle cx="68" cy="13" r="2"/><circle cx="76" cy="13" r="2"/><circle cx="84" cy="13" r="2"/>' +
        '<path d="M60 20v124M72 20v124" opacity=".35"/>';
      s += box(150, 28, 100, 22, 'PATIENT REQUEST');
      s += '<path d="M200 50v10" marker-end="url(#ah)"/>';
      s += box(145, 62, 110, 24, 'ON-DEVICE TRIAGE', '', true);
      s += '<path d="M175 86 118 104M200 86v16M225 86 282 104" marker-end="url(#ah)"/>';
      s += box(84, 106, 62, 20, 'URGENT');
      s += box(170, 106, 60, 20, 'ROUTINE');
      s += box(254, 106, 62, 20, 'INFO');
      s += '<rect x="268" y="28" width="62" height="30" rx="3" fill="var(--surface)"/>' +
        '<text x="274" y="40" ' + T + ' font-size="6.5">QUEUE: 03</text><text x="274" y="51" ' + T + ' font-size="6.5">P1 → BED 12</text>';
      s += '<text x="200" y="138" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".75">→ nurse dashboard</text>';
      return svg(s, 'Request routing tree: a patient request is triaged on device into urgent, routine or info queues for the nurse dashboard');
    },
    // Detection frame + occupancy-over-time chart.
    latency: function () {
      var s = '';
      // camera frame with bounding boxes
      s += '<rect x="28" y="22" width="128" height="96" rx="3" fill="var(--surface)"/>';
      s += '<path d="M92 22v96" stroke-dasharray="3 3"/><text x="96" y="30" ' + T + ' font-size="6">LINE</text>';
      s += '<rect x="44" y="52" width="26" height="54" stroke="var(--accent)" stroke-width="1.6"/><circle cx="57" cy="64" r="6"/><path d="M57 70v20M49 104l8-14 8 14M48 78h18"/>';
      s += '<rect x="108" y="58" width="24" height="48"/><circle cx="120" cy="69" r="5"/><path d="M120 74v17M113 104l7-13 7 13M113 81h14"/>';
      s += '<text x="44" y="49" ' + T + ' font-size="6">person .94</text>';
      s += '<text x="28" y="132" ' + T + ' font-size="7">IN 18  /  OUT 11</text>';
      // chart
      s += '<path d="M200 18v104h178"/>';
      s += '<text x="190" y="72" ' + T + ' font-size="6.5" text-anchor="middle" transform="rotate(-90 190 72)">OCCUPANCY</text>';
      s += '<path d="M200 96h178M200 70h178M200 44h178" opacity=".25" stroke-dasharray="2 3"/>';
      s += '<path d="M200 114h14v-8h12v-10h10v6h14v-18h12v-10h10v4h16v-22h12v8h14v-16h12v10h10v6h20" stroke-width="1.6"/>';
      s += '<circle cx="342" cy="40" r="3" fill="var(--accent)"/><text x="350" y="34" ' + T + ' font-size="6.5">peak 7</text>';
      s += '<text x="200" y="134" ' + T + ' font-size="6.5">09:00</text><text x="378" y="134" ' + T + ' font-size="6.5" text-anchor="end">17:00</text>';
      return svg(s, 'Detection frame with person bounding boxes crossing a count line, next to an occupancy-over-time step chart');
    },
    // Code editor with a week-view calendar panel and an overlap flag.
    editor: function () {
      var s = '<rect x="40" y="8" width="320" height="134" rx="4" fill="var(--surface)"/><path d="M40 22H360"/>' +
        '<circle cx="48" cy="15" r="2"/><circle cx="56" cy="15" r="2"/><circle cx="64" cy="15" r="2"/>' +
        '<path d="M58 22v120M196 22v120"/>';
      for (var i = 0; i < 4; i++) s += '<rect x="45" y="' + (32 + i * 14) + '" width="8" height="6" rx="1" opacity=".6"/>';
      var lines = [[0, 60], [10, 80], [10, 52], [20, 70], [20, 44], [10, 30], [0, 18], [0, 0], [0, 66], [10, 90], [10, 40]];
      lines.forEach(function (l, n) {
        var y = 32 + n * 10;
        s += '<text x="72" y="' + (y + 2.5) + '" ' + T + ' font-size="5.5" opacity=".5" text-anchor="end">' + (n + 1) + '</text>';
        if (l[1]) s += '<path d="M' + (78 + l[0]) + ' ' + y + 'h' + l[1] + '"' + (n === 3 ? ' stroke="var(--accent)" stroke-width="2"' : '') + '/>';
      });
      // week grid
      s += '<text x="204" y="33" ' + T + ' font-size="6.5">WEEK</text><text x="352" y="33" ' + T + ' font-size="6.5" text-anchor="end">MON–FRI</text>';
      s += '<path d="M204 40h148M204 136h148" />';
      for (var d = 1; d < 5; d++) s += '<path d="M' + (204 + d * 29.6) + ' 40v96" opacity=".3"/>';
      s += '<rect x="207" y="50" width="24" height="26" rx="2" fill="var(--surface)"/>';
      s += '<rect x="237" y="64" width="24" height="34" rx="2" fill="var(--surface)"/>';
      s += '<rect x="266" y="56" width="24" height="30" rx="2" fill="var(--surface)"/>';
      s += '<rect x="274" y="74" width="24" height="24" rx="2" fill="var(--accent)"/>';
      s += '<rect x="325" y="92" width="24" height="30" rx="2" fill="var(--surface)"/>';
      s += '<path d="M300 86l14-10"/><rect x="314" y="62" width="40" height="14" rx="2" fill="var(--surface)"/>' +
        '<text x="334" y="71.5" ' + T + ' font-size="6" text-anchor="middle">OVERLAP</text>';
      return svg(s, 'Code editor beside a week-view calendar, with two overlapping events flagged');
    },
    // Team Impact monorepo: Expo app + recruiter portal -> Fastify API -> Postgres.
    monorepo: function () {
      var s = '';
      s += '<rect x="10" y="10" width="380" height="122" rx="4" stroke-dasharray="3 3" opacity=".45"/>';
      s += '<text x="20" y="22" ' + T + ' font-size="6.5" opacity=".75">typescript monorepo</text>';
      s += box(26, 32, 96, 34, 'ATHLETE APP', 'expo · react native');
      s += box(26, 84, 96, 34, 'RECRUITER PORTAL', 'react');
      s += '<path d="M122 49 166 68" marker-end="url(#ah)"/><path d="M122 101 166 82" marker-end="url(#ah)"/>';
      s += box(170, 56, 84, 38, 'FASTIFY API', 'auth · moderation', true);
      s += '<path d="M254 75H296" marker-end="url(#ah)"/>';
      // Postgres cylinder
      s += '<path d="M300 58v34c0 4 14 7 30 7s30-3 30-7V58" fill="var(--surface)"/><ellipse cx="330" cy="58" rx="30" ry="7" fill="var(--surface)"/>';
      s += '<text x="330" y="78" ' + T + ' font-size="7.5" text-anchor="middle">POSTGRES</text><text x="330" y="88" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".7">event log</text>';
      s += '<text x="200" y="146" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".75">athletes · families · coaches · recruiters · staff</text>';
      return svg(s, 'Architecture diagram: an Expo athlete app and a React recruiter portal both call a Fastify API backed by PostgreSQL, in one TypeScript monorepo');
    },
    // Settings sync: account A -> captured profile -> account B, with backup + read-back verify.
    'settings-sync': function () {
      var s = '';
      s += box(18, 56, 78, 34, 'ACCOUNT A', 'signed in');
      s += '<path d="M96 73H142" marker-end="url(#ah)"/><text x="119" y="66" ' + T + ' font-size="6.5" text-anchor="middle">capture</text>';
      // profile file with a folded corner
      s += '<path d="M146 50h52l12 12v40h-64z" fill="var(--surface)"/><path d="M198 50v12h12"/>';
      s += '<text x="178" y="76" ' + T + ' font-size="7.5" text-anchor="middle">PROFILE</text><text x="178" y="87" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".7">.json</text>';
      s += '<path d="M212 73H262" marker-end="url(#ah)"/><text x="237" y="66" ' + T + ' font-size="6.5" text-anchor="middle">apply</text>';
      s += box(266, 56, 84, 34, 'ACCOUNT B', '', true);
      s += '<path d="M308 90v22H178v-8" stroke-dasharray="3 3" marker-end="url(#ah)"/>';
      s += '<text x="243" y="124" ' + T + ' font-size="6.5" text-anchor="middle">backup first · read back to verify</text>';
      s += '<text x="200" y="26" ' + T + ' font-size="6.5" text-anchor="middle">sens · crosshair · keybinds · HUD</text>';
      s += '<text x="200" y="142" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".75">via the local Riot Client lockfile · no password</text>';
      return svg(s, 'Settings flow: settings captured from account A into a profile file, applied to account B after a backup, then read back to verify');
    }
  };

  /* ---------------- Projects ---------------- */
  // Real screenshot in the preview frame; width/height reserve space (no layout shift).
  function shotHtml(img) {
    return '<img class="proj-card__shot" src="' + esc(img.src) + '" alt="' + esc(img.alt || '') + '"' +
      (img.width ? ' width="' + esc(img.width) + '"' : '') + (img.height ? ' height="' + esc(img.height) + '"' : '') +
      ' loading="lazy" decoding="async" style="object-position:' + esc(img.position || 'left top') + '">';
  }
  // A screenshot that fails to load is swapped for the project's SVG drawing.
  function useFallback(img) {
    var media = img.parentNode, draw = PREVIEWS[media.dataset.preview];
    media.classList.remove('proj-card__media--shot');
    media.innerHTML = draw ? draw() : '';
  }
  function wireShots(root) {
    root.querySelectorAll('img.proj-card__shot').forEach(function (img) {
      if (img.complete && !img.naturalWidth && img.currentSrc) useFallback(img);
      else img.addEventListener('error', function () { useFallback(img); }, { once: true });
    });
  }

  function cardHtml(p) {
    var draw = PREVIEWS[p.preview];
    var img = p.image && p.image.src ? p.image : null;
    var links = '';
    if (p.github) links += '<a class="link-arrow" href="' + esc(safe(p.github)) + '" target="_blank" rel="noopener">GitHub ' + ARROW_R +
      '<span class="sr-only"> (' + esc(p.title) + ', opens in new tab)</span></a>';
    if (p.live) links += '<a class="link-arrow proj-card__live" href="' + esc(safe(p.live)) + '" target="_blank" rel="noopener">' +
      '<span class="live-dot" aria-hidden="true"></span>Live ' + ARROW_UR +
      '<span class="sr-only"> (' + esc(p.title) + ', opens in new tab)</span></a>';
    var wip = p.status === 'in-progress';
    return '<li class="card card--lift proj-card' + (wip ? ' is-wip' : '') + '" data-categories="' + esc((p.categories || []).join(' ')) + '">' +
      '<div class="card__media grid-paper proj-card__media' + (img ? ' proj-card__media--shot' : '') + '" data-preview="' + esc(p.preview || '') + '">' +
      (img ? shotHtml(img) : (draw ? draw() : '')) + '</div>' +
      // Dashed stamp over the preview's corner (outside the media, so a failed screenshot's SVG swap keeps it).
      (wip ? '<span class="proj-card__stamp" aria-hidden="true">In progress</span>' : '') +
      '<div class="card__body"><h2 class="card__title">' + esc(p.title) +
      (wip ? '<span class="sr-only"> (in progress)</span>' : '') + '</h2>' +
      (p.context ? '<p class="proj-card__context">' + esc(p.context) + '</p>' : '') +
      '<p class="card__text">' + esc(p.description) + '</p>' + pills(p.stack, 'tag') +
      (links ? '<div class="card__links">' + links + '</div>' : '') + '</div></li>';
  }

  function matches(p, id) {
    if (id === 'all') return true;
    if (id === 'in-progress') return p.status === 'in-progress';
    return [].concat(p.categories || []).indexOf(id) !== -1;
  }
  // An odd card left alone on the last row (or a single result) spans the full width (two-column
  // layout only, via CSS), so the grid never ends on a hole.
  function markWide(list) {
    list.forEach(function (c) { c.classList.remove('is-wide'); });
    if (list.length % 2) list[list.length - 1].classList.add('is-wide');
  }

  function initProjects() {
    var D = window.PORTFOLIO_DATA || {};
    var projects = D.projects || [];
    setTitle('Projects');
    var grid = document.getElementById('project-grid');
    var bar = document.getElementById('project-filters');
    var status = document.getElementById('project-status');
    var count = document.getElementById('project-count');
    if (count) count.textContent = String(projects.length).padStart(2, '0');
    grid.innerHTML = projects.map(cardHtml).join('');
    wireShots(grid);
    var cards = Array.prototype.slice.call(grid.children);
    markWide(cards);
    var filters = D.projectFilters || [{ id: 'all', label: 'All' }];
    bar.innerHTML = filters.map(function (f, i) {
      return '<button type="button" class="filter-pill" data-filter="' + esc(f.id) + '" aria-pressed="' + (i === 0) + '">' + esc(f.label) + '</button>';
    }).join('');

    var timer = null;
    function apply(id) {
      bar.querySelectorAll('.filter-pill').forEach(function (b) {
        var on = b.dataset.filter === id;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('is-active', on);
      });
      var show = cards.filter(function (c, i) { return matches(projects[i], id); });
      clearTimeout(timer);
      if (reduced()) {
        cards.forEach(function (c) { c.classList.remove('is-out'); c.hidden = show.indexOf(c) === -1; });
        markWide(show);
      } else {
        // 1) fade out cards that leave, 2) collapse them, 3) fade in the arrivals.
        cards.forEach(function (c) { if (show.indexOf(c) === -1 && !c.hidden) c.classList.add('is-out'); });
        timer = setTimeout(function () {
          markWide(show);
          cards.forEach(function (c) {
            var keep = show.indexOf(c) !== -1;
            if (!keep) { c.hidden = true; return; }
            if (c.hidden) { c.classList.add('is-out'); c.hidden = false; }
          });
          void grid.offsetWidth;   // commit the is-out start state so removing it transitions in
          show.forEach(function (c) { c.classList.remove('is-out'); });
        }, 200);
      }
      if (status) status.textContent = 'Showing ' + show.length + ' of ' + cards.length + ' projects';
    }
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('.filter-pill');
      if (b) apply(b.dataset.filter);
    });
    return { apply: apply };
  }

  /* ---------------- Experience ---------------- */
  function entryHtml(x) {
    var cls = 'timeline__item' + (x.upcoming ? ' is-upcoming' : (x.current ? ' is-current' : ''));
    var company = x.url
      ? '<a class="xp__company" href="' + esc(safe(x.url)) + '" target="_blank" rel="noopener">' + esc(x.company) +
        '<span class="sr-only"> (opens in a new tab)</span></a>'
      : esc(x.company);
    var meta = [x.dates, x.location].filter(Boolean).map(esc).join(' · ');
    var state = x.upcoming ? '<span class="sr-only">(incoming role)</span>' : (x.current ? '<span class="sr-only">(current role)</span>' : '');
    return '<li class="' + cls + '"><span class="timeline__node" aria-hidden="true"></span>' +
      '<div class="timeline__head"><h2 class="timeline__role">' + esc(x.role) + ' @ ' + company +
      state + '</h2>' +
      // Incoming pill sits under the date in the meta column, so the title stays on one line.
      ((meta || x.upcoming) ? '<span class="timeline__meta">' +
        meta + (x.upcoming ? '<span class="timeline__badge" aria-hidden="true">Incoming</span>' : '') + '</span>' : '') + '</div>' +
      (x.bullets && x.bullets.length ? '<ul class="timeline__bullets">' + x.bullets.map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
      pills(x.stack, 'pill') + '</li>';
  }

  // Stamp ring text comes from profile.stamp; textLength fits any short string to the ring.
  function stampSvg(text) {
    return '<svg class="edu-stamp" viewBox="0 0 80 80" aria-hidden="true">' +
    '<defs><path id="stamp-ring" d="M40 40m-26 0a26 26 0 1 1 52 0a26 26 0 1 1-52 0"/></defs>' +
    '<path d="M40 3l5 5 7-2 3 6 7 1v7l6 4-3 6 3 6-6 4v7l-7 1-3 6-7-2-5 5-5-5-7 2-3-6-7-1v-7l-6-4 3-6-3-6 6-4v-7l7-1 3-6 7 2z" ' +
    'transform="translate(0 2) scale(1 .95)" fill="var(--accent)" stroke="#141413" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<circle cx="40" cy="40" r="20" fill="none" stroke="#141413" stroke-width="1" stroke-dasharray="2 2"/>' +
    '<text font-family="JetBrains Mono, monospace" font-size="6.4" font-weight="600" fill="#141413"><textPath href="#stamp-ring" startOffset="2%" textLength="158" lengthAdjust="spacing">' + esc(text) + '</textPath></text>' +
    '<rect x="30" y="32" width="20" height="16" rx="2" fill="#141413"/><path d="M34 37l3 3-3 3M39 44h6" fill="none" stroke="#F59E42" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }

  function eduHtml(e, status, stamp) {
    var degree = [e.degree, e.graduation].filter(Boolean).map(esc).join(' · ');
    var s = '<h2 class="section-title">Education</h2>' +
      '<p class="edu-card__school">' + esc(e.school) + '</p>' +
      (degree ? '<p class="edu-card__degree">' + degree + '</p>' : '');
    if (e.gpa) s += '<p class="edu-card__gpa">GPA: ' + esc(e.gpa) + '</p>';
    if (e.coursework && e.coursework.length) s += '<h3 class="edu-card__label">RELEVANT COURSEWORK</h3>' + pills(e.coursework, 'pill');
    if (e.awards && e.awards.length) s += '<h3 class="edu-card__label edu-card__label--gap">AWARDS</h3><ul class="edu-awards">' +
      e.awards.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>';
    if (status) s += '<p class="edu-card__status"><span class="status-dot" aria-hidden="true"></span><strong>STATUS:</strong> <span>' + esc(status) + '</span>' + (stamp ? stampSvg(stamp) : '') + '</p>';
    return s;
  }

  function initExperience() {
    var D = window.PORTFOLIO_DATA || {};
    setTitle('Experience');
    var resume = document.getElementById('resume-btn');
    var url = (D.profile || {}).resumeUrl;
    if (resume) { if (url) resume.href = safe(url); else resume.hidden = true; }
    document.getElementById('xp-timeline').innerHTML = (D.experience || []).map(entryHtml).join('');
    if (D.education) document.getElementById('edu-card').innerHTML = eduHtml(D.education, (D.profile || {}).status, (D.profile || {}).stamp);
    // Compact education line near the top for narrow screens, where the full
    // card stacks after the whole timeline (CSS shows it only under 900px).
    var strip = document.getElementById('edu-strip'), e = D.education || {};
    if (strip && e.school) {
      strip.innerHTML = '<strong>' + esc(e.school) + '</strong>' +
        [e.degree, e.graduation].filter(Boolean).map(function (t) { return ' · ' + esc(t); }).join('');
      strip.hidden = false;
    }
  }

  window.PortfolioPages.projects = { init: function () { ready(initProjects); }, matches: matches, _init: initProjects };
  window.PortfolioPages.experience = { init: function () { ready(initExperience); } };
})();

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

  /* Ink-line doodle: me at a stickered MacBook with a Northeastern Huskies mug. */
  var DOODLE =
    '<svg class="desk-doodle" viewBox="14 36 272 248" fill="none" stroke="currentColor" stroke-width="2.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      // hoodie body: sloped shoulders, straight sides
      '<path class="desk-doodle__fill" d="M74 268c-1-20-1-40 0-56 1-14 6-24 16-30 11-6 26-9 42-10h36c16 1 31 4 42 10 10 6 15 16 16 30 1 16 1 36 0 56"/>' +
      // hood behind the neck
      '<path d="M112 178c6 14 20 22 38 22s32-8 38-22"/>' +
      // hood strings
      '<path d="M136 198v26M164 198v24"/><circle cx="136" cy="227" r="2.4" fill="currentColor"/><circle cx="164" cy="225" r="2.4" fill="currentColor"/>' +
      // sleeve fold lines
      '<path d="M92 214c6 10 8 22 8 34" stroke-width="1.8"/>' +
      // neck
      '<path d="M135 156v16M165 156v16"/>' +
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
      // right arm (sleeve) coming down to the mug's handle
      '<path class="desk-doodle__fill" d="M190 176c24 1 39 17 41 44 .4 4 .2 8-1 12-3.4 1.4-8 1.6-12 .4.4-8-1-15-6-21-4-6-10-11-18-17-3-5-4-12-4-18.4z"/>' +
      // mug (handle on the right, toward my hand) + steam
      '<g transform="translate(-42 0)">' +
      '<path class="desk-doodle__nu" d="M214 216h34v38c0 6-5 10-11 10h-12c-6 0-11-4-11-10z"/>' +
      // Northeastern Huskies print: my own little husky face + hand-lettered NU
      '<path d="M215.5 221.5h31" stroke-width="1.2"/>' +
      '<g transform="translate(236 236.6)" stroke-width="1.4">' +
        // dark head with tall pointed ears and fluffy cheek ruff
        '<path class="desk-doodle__hair" d="M-6 -6.5L-8.2 -15-2.6 -9.2c1.7-.5 3.5-.5 5.2 0L8.2 -15 6 -6.5c2.6 2.4 4 5.6 4.2 9.2L7.6 3.6 9.2 6.8C6.8 10 3.6 11.6 0 11.6S-6.8 10-9.2 6.8L-7.6 3.6-10.2 2.7C-10 -.9-8.6 -4.1-6 -6.5z"/>' +
        // paper-white inner ears, mask with a dark widow peak, brow spots
        '<path class="desk-doodle__fill" stroke="none" d="M-6.4 -11.8l2.4 3.4-3.2 1.2zM6.4 -11.8l-2.4 3.4 3.2 1.2z"/>' +
        '<path class="desk-doodle__fill" stroke="none" d="M0 2.2C-.9 .2-2.2-1.4-4.2-1.4-6.6-1.4-8.1 1.2-7.9 3.8-7.6 7.4-4.2 10.4 0 10.4S7.6 7.4 7.9 3.8C8.1 1.2 6.6-1.4 4.2-1.4 2.2-1.4.9 .2 0 2.2z"/>' +
        '<circle class="desk-doodle__fill" stroke="none" cx="-3.8" cy="-4.4" r="1.1"/><circle class="desk-doodle__fill" stroke="none" cx="3.8" cy="-4.4" r="1.1"/>' +
        // eyes, nose, mouth
        '<circle cx="-3.6" cy="2.6" r="1.3" fill="currentColor" stroke="none"/><circle cx="3.6" cy="2.6" r="1.3" fill="currentColor" stroke="none"/>' +
        '<path fill="currentColor" stroke-width="1" d="M-2 5.4h4L0 7.4z"/>' +
        '<path d="M0 7.4v1.1M-2.2 8.9c1.2.8 3.2.8 4.4 0" stroke-width="1"/>' +
      '</g>' +
      '<path class="desk-doodle__nu-ink" d="M228.6 259.6v-6.4l4.6 6.2v-6.4M237.6 253.1v4.2c0 1.6.9 2.4 2.2 2.4s2.2-.8 2.2-2.4v-4.2" stroke-width="1.7"/>' +
      // handle: a solid red D-loop on the right, its outer side the grip bar
      '<path class="desk-doodle__nu" d="M248 218c14.5-1 24 6 24.5 19.5.5 13.5-9 22-24.5 21v-5.6c11 .6 18.4-5.4 18.2-15-.2-9.6-7-14.4-18.2-13.8z" stroke-width="2.2"/>' +
      '<path class="desk-doodle__steam" d="M224 206c-4-6 4-9 0-15M237 206c-4-6 4-9 0-15" stroke-width="2"/>' +
      '</g>' +
      // round cartoon hand closed over the handle's grip bar
      '<circle class="desk-doodle__fill" cx="227.4" cy="238.4" r="8.6"/>' +
      '<path d="M223 235.4c-1.7 1.3-2.5 3.2-2.3 5" stroke-width="1.4"/>' +
      // MacBook from behind: slim wedge base, hairline hinge, rounded aluminium lid
      '<path class="desk-doodle__fill" d="M35 256.5l97 8.6 30 2.3c1 .1.9.6-.1.6H36.2c-1.4 0-2.2-.8-2-2z"/>' +
      '<g transform="translate(42.4 185.6) rotate(5.5)">' +
        '<rect class="desk-doodle__fill" x="0" y="0" width="98" height="66" rx="7"/>' +
        '<path d="M5 61h88" stroke-width="1.1"/>' +
        // apple mark (bite + leaf), centred on the lid
        '<path fill="currentColor" stroke="none" d="M49 28.3c-2.6-1.8-7.3-1.6-7.3 4.4 0 5 2.9 9.1 5.3 9.1 1 0 1.5-.6 2-.6s1 .6 2 .6c2.1 0 4-2.8 4.9-5.3-1.9-.7-3-2.3-3-4.3 0-1.6.8-2.9 2-3.6-1.2-1.4-3.6-1.9-5.9-.3z"/>' +
        '<path fill="currentColor" stroke="none" d="M49.3 27.1c.1-2.3 1.7-3.8 3.7-4-.1 2.2-1.6 3.8-3.7 4z"/>' +
        // sticker: ski mountain badge, half off the top-left corner
        '<g transform="translate(9 9) rotate(-9)">' +
          '<circle class="desk-doodle__fill" r="10.5" stroke-width="2"/>' +
          '<path d="M-7.4 4.6l5-7.6 3 4 2.6-3.4 4.6 7" stroke-width="1.7"/>' +
          '<path d="M-4.4 -.2l2-3 1.4 1.8" stroke-width="1.3"/>' +
        '</g>' +
        // sticker: orange </> code tag, top right
        '<g transform="translate(73 14) rotate(4)">' +
          '<rect class="desk-doodle__accent" x="-12" y="-7" width="24" height="14" rx="3.5" stroke-width="2"/>' +
          '<path d="M-5.5 -3l-3.5 3 3.5 3M5.5 -3l3.5 3-3.5 3M1.6 -4l-3.2 8" stroke-width="1.7"/>' +
        '</g>' +
        // sticker: orange die-cut music note, low on the left
        '<g transform="translate(22 46) rotate(-6)">' +
          '<path class="desk-doodle__accent" d="M-3.2 6.8c-2.6 0-4.4-1.4-4.4-3.2s2-3.2 4.4-3.2c.7 0 1.3.1 1.8.3V-8.6l8.4-2.6V3c0 1.8-1.9 3.2-4.4 3.2s-4.4-1.4-4.4-3.2 2-3.2 4.4-3.2c.6 0 1.2.1 1.7.3V-6.6l-4.6 1.4V4c0 1.6-1.3 2.8-2.9 2.8z" stroke-width="1.6"/>' +
        '</g>' +
        // sticker: JJ monogram badge, over the bottom-right edge
        '<g transform="translate(86 57) rotate(8)">' +
          '<rect class="desk-doodle__fill" x="-8.5" y="-7.5" width="17" height="15" rx="4" stroke-width="2"/>' +
          '<path d="M-1.6 -3.8v5.2c0 1.8-1 2.6-2.4 2.6-1 0-1.6-.5-2-1.2M4.6 -3.8v5.2c0 1.8-1 2.6-2.4 2.6-1 0-1.6-.5-2-1.2M-3.8 -3.8h4.2M2.4 -3.8h4.2" stroke-width="1.5"/>' +
        '</g>' +
      '</g>' +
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

  function safe(u) { return window.PortfolioApp.safeHref(u); }
  function mailto(email) { return window.PortfolioApp.mailtoHref(email); }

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
          '<dd class="skills__items"><ul class="pill-list">' +
          (g.top || []).map(function (s) { return '<li class="pill">' + esc(s) + '</li>'; }).join('') +
          (g.items || []).map(function (s) { return '<li class="pill">' + esc(s) + '</li>'; }).join('') +
          '</ul></dd></div>';
      }).join('');

      var cap = $('[data-about-caption]');
      if (cap) {
        // Caption ends in a short hand-drawn ink arrow pointing at the polaroid; the
        // last two words ("@ 2am") and the arrow stay together on one line.
        var capText = esc(about.polaroidCaption).replace(/(\S+\s+\S+)$/, '<span class="about__note-end">$1');
        cap.innerHTML = '<span>' + capText +
          '<svg class="about__note-arrow" viewBox="0 0 36 14" fill="none" stroke="currentColor" stroke-width="2" ' +
          'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
          '<path d="M2 8c4-4 8 2 13-1s9-3 17-1"/><path d="M27 2.5l5.5 3.5-5 4.5"/></svg></span></span>';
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
  // Strict-enough address shape: one @, a dot-atom local part, a dotted domain
  // of letter/digit/hyphen labels, and a 2+ letter TLD. No spaces.
  var EMAIL_RE = /^[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+\/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;
  var MSG_MAX = 5000;
  // Common misspellings -> the domain the visitor almost certainly meant.
  var EMAIL_TYPOS = {
    'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com',
    'hotmial.com': 'hotmail.com', 'yaho.com': 'yahoo.com', 'outlok.com': 'outlook.com',
    'icloud.co': 'icloud.com'
  };
  // Throwaway inboxes: a reply sent there would never be read.
  var DISPOSABLE = ['mailinator.com', 'guerrillamail.com', '10minutemail.com', 'tempmail.com', 'yopmail.com', 'trashmail.com'];
  var DOH = 'https://cloudflare-dns.com/dns-query';
  var DOH_TIMEOUT = 2500;
  var MSG_NO_MAIL = 'That email domain doesn’t seem to accept mail — check for a typo.';
  var MSG_DISPOSABLE = 'Please use a real email so I can reply.';
  var domainCache = {};

  function emailDomain(email) {
    var at = String(email || '').trim().lastIndexOf('@');
    return at < 0 ? '' : String(email).trim().slice(at + 1).toLowerCase();
  }

  // One DoH lookup -> parsed JSON, or null when the request fails / times out.
  function dohQuery(domain, type, fetchImpl) {
    var f = fetchImpl || window.fetch;
    if (typeof f !== 'function') return Promise.resolve(null);
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer;
    var timeout = new Promise(function (resolve) {
      timer = setTimeout(function () { if (ctrl) ctrl.abort(); resolve(null); }, DOH_TIMEOUT);
    });
    var req = Promise.resolve().then(function () {
      return f(DOH + '?name=' + encodeURIComponent(domain) + '&type=' + type,
        { headers: { accept: 'application/dns-json' }, signal: ctrl ? ctrl.signal : undefined });
    }).then(function (res) { return res && res.ok ? res.json() : null; }).catch(function () { return null; });
    return Promise.race([req, timeout]).then(function (j) { clearTimeout(timer); return j; });
  }
  function hasRecord(j, typeNum) {
    return !!(j && j.Status === 0 && (j.Answer || []).some(function (a) { return a.type === typeNum; }));
  }

  /* Does the domain accept mail? Resolves 'ok' | 'bad' | 'unknown' (lookup
     failed: don't block the visitor). MX first, then A (RFC 5321 fallback). */
  function checkDomain(domain, fetchImpl) {
    if (domainCache[domain]) return Promise.resolve(domainCache[domain]);
    return dohQuery(domain, 'MX', fetchImpl).then(function (mx) {
      if (!mx) return 'unknown';
      if (mx.Status === 3) return 'bad';                 // NXDOMAIN
      if (hasRecord(mx, 15)) return 'ok';
      return dohQuery(domain, 'A', fetchImpl).then(function (a) {
        if (!a) return 'unknown';
        return hasRecord(a, 1) ? 'ok' : 'bad';
      });
    }).then(function (r) { if (r !== 'unknown') domainCache[domain] = r; return r; });
  }

  /* Full email check. Resolves { error, suggestion } (both '' when fine). */
  function checkEmail(email, fetchImpl) {
    var em = String(email || '').trim();
    var basic = validate({ name: 'x', email: em, message: 'xxxxxxxxxx' }).email;
    if (basic) return Promise.resolve({ error: basic, suggestion: '' });
    var domain = emailDomain(em);
    if (EMAIL_TYPOS[domain]) {
      var fix = em.slice(0, em.lastIndexOf('@') + 1) + EMAIL_TYPOS[domain];
      return Promise.resolve({ error: 'Did you mean ' + fix + '?', suggestion: fix });
    }
    if (DISPOSABLE.indexOf(domain) !== -1) return Promise.resolve({ error: MSG_DISPOSABLE, suggestion: '' });
    return checkDomain(domain, fetchImpl).then(function (r) {
      return { error: r === 'bad' ? MSG_NO_MAIL : '', suggestion: '' };
    });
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
    else if (msg.length > MSG_MAX) errs.message = 'Keep it under ' + MSG_MAX + ' characters.';
    return errs;
  }

  /* Pure: the FormSubmit AJAX request body for the form values. */
  function buildPayload(v) {
    var name = String(v.name || '').trim(), email = String(v.email || '').trim();
    return {
      name: name,
      email: email,
      message: String(v.message || '').trim(),
      _subject: 'Portfolio note from ' + name,
      _replyto: email,
      _template: 'table',
      _captcha: 'false',
      _honey: '',
      // Auto-reply to the visitor: proves the address works from their side.
      _autoresponse: 'Thanks for reaching out \u2014 I got your note and will reply soon. \u2014 Joseph'
    };
  }

  /* POSTs the note via FormSubmit (no backend). Resolves true on a confirmed
     send, false otherwise: a non-2xx status, success !== "true" in the JSON
     (that includes the one-time "needs activation" reply), a network error, or
     no answer within SEND_TIMEOUT ms (FormSubmit can hang). Never rejects and
     never claims success it didn't get. `fetchImpl` / `timeoutMs` are
     injectable for tests. */
  var SEND_TIMEOUT = 20000;
  function sendNote(endpoint, to, v, fetchImpl, timeoutMs) {
    var f = fetchImpl || window.fetch;
    if (!endpoint || !to || typeof f !== 'function') return Promise.resolve(false);
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var timer;
    var timeout = new Promise(function (resolve) {
      timer = setTimeout(function () { if (ctrl) ctrl.abort(); resolve(false); }, timeoutMs || SEND_TIMEOUT);
    });
    var req = Promise.resolve().then(function () {
      return f(endpoint + encodeURIComponent(to), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(buildPayload(v)),
        signal: ctrl ? ctrl.signal : undefined
      });
    }).then(function (res) {
      if (!res || !res.ok) return false;
      return res.json().then(function (j) { return !!j && String(j.success) === 'true'; });
    }).catch(function () { return false; });
    return Promise.race([req, timeout]).then(function (ok) { clearTimeout(timer); return ok; });
  }

  function initContact() {
    ready(function () {
      var data = d(), p = data.profile || {}, s = p.socials || {};

      var lede = $('[data-contact-lede]');
      if (lede) lede.textContent = [p.status, p.location ? 'Based in ' + p.location + '.' : '']
        .filter(Boolean).map(function (t) { return /[.!?]$/.test(t) ? t : t + '.'; }).join(' ')
        .replace(/ · /g, '\u00a0· ');   // a wrapped line never starts with the separator

      var copy = $('[data-contact-copy]');
      if (copy) copy.innerHTML =
        '<button type="button" class="copy-pill contact__pill" data-copy-email title="Copy ' + esc(p.email) + '">' +
          '<span data-copy-label>' + esc(p.email) + ' · Copy</span>' + COPY_ICON +
        '</button>' +
        '<a class="contact__direct" href="' + esc(mailto(p.email)) + '">or open your mail app</a>';

      var cards = [
        s.github && { key: 'github', title: 'GitHub', sub: prettyUrl(s.github), href: s.github },
        s.linkedin && { key: 'linkedin', title: 'LinkedIn', sub: prettyUrl(s.linkedin), href: s.linkedin },
        p.resumeUrl && { key: 'resume', title: 'Resume', sub: 'PDF, one page', href: p.resumeUrl }
      ].filter(Boolean);
      var list = $('[data-contact-cards]');
      if (list) list.innerHTML = cards.map(function (c) {
        return '<li><a class="card card--lift link-card" href="' + esc(safe(c.href)) + '" target="_blank" rel="noopener">' +
          '<span class="link-card__icon">' + ICONS[c.key] + '</span>' +
          '<span class="link-card__text"><span class="link-card__title">' + esc(c.title) + '</span>' +
          '<span class="link-card__sub mono">' + esc(c.sub) + '</span></span>' + ARROW +
          '<span class="sr-only"> (opens in a new tab)</span></a></li>';
      }).join('');

      var form = $('[data-contact-form]');
      if (!form) return;
      var FIELDS = ['name', 'email', 'message'];
      var submit = form.querySelector('[type="submit"]');
      var status = form.querySelector('[data-form-status]');
      var idleLabel = submit ? submit.textContent : '';
      var busy = false;
      function values() {
        return { name: form.elements.name.value, email: form.elements.email.value, message: form.elements.message.value };
      }
      function show(errs) {
        FIELDS.forEach(function (k) {
          var el = form.elements[k], out = document.getElementById('cf-' + k + '-err');
          if (errs[k]) { el.setAttribute('aria-invalid', 'true'); out.textContent = errs[k]; }
          else { el.removeAttribute('aria-invalid'); out.textContent = ''; }
        });
      }
      function setStatus(kind, text) {
        if (!status) return;
        status.className = 'contact-form__status' + (kind ? ' is-' + kind : '');
        status.textContent = text || '';
      }
      function setBusy(on) {
        busy = on;
        form.setAttribute('aria-busy', on ? 'true' : 'false');
        if (submit) { submit.disabled = on; submit.textContent = on ? 'Sending…' : idleLabel; }
      }
      function finish(ok) {
        setBusy(false);
        if (ok) { form.reset(); setStatus('ok', 'Thanks! Your note is on its way.'); }
        else setStatus('error', 'Couldn’t send right now. Copy my email from the pill above and write to me directly.');
      }
      form.addEventListener('input', function (e) {
        // Clear a field's error as soon as it becomes valid.
        var k = e.target.name;
        if (e.target.getAttribute('aria-invalid') === 'true' && !validate(values())[k]) {
          e.target.removeAttribute('aria-invalid');
          document.getElementById('cf-' + k + '-err').textContent = '';
        }
      });
      // Email error slot: plain message, or "Did you mean x?" as a button that fixes the field.
      var emailEl = form.elements.email, emailOut = document.getElementById('cf-email-err');
      function showEmail(r) {
        if (!r.error) { emailEl.removeAttribute('aria-invalid'); emailOut.textContent = ''; return; }
        emailEl.setAttribute('aria-invalid', 'true');
        if (!r.suggestion) { emailOut.textContent = r.error; return; }
        emailOut.innerHTML = 'Did you mean <button type="button" class="field__suggest">' + esc(r.suggestion) + '</button>?';
      }
      emailOut.addEventListener('click', function (e) {
        var b = e.target.closest('.field__suggest');
        if (!b) return;
        emailEl.value = b.textContent;
        showEmail({ error: '', suggestion: '' });
        emailEl.focus();
      });
      emailEl.addEventListener('blur', function () {
        if (!emailEl.value.trim()) return;      // don't nag on an untouched field
        var asked = emailEl.value;
        checkEmail(asked).then(function (r) { if (emailEl.value === asked) showEmail(r); });
      });

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (busy) return;
        emailEl.value = emailEl.value.trim();
        var v = values(), errs = validate(v);
        show(errs);
        var first = FIELDS.filter(function (k) { return errs[k]; })[0];
        if (first) { setStatus('', ''); form.elements[first].focus(); return; }
        setStatus('', '');
        setBusy(true);
        // Honeypot filled = a bot: pretend it worked, send nothing.
        if (form.elements._honey && form.elements._honey.value) { finish(true); return; }
        // Every path must leave the busy state, even if something throws.
        checkEmail(v.email).then(function (r) {
          if (r.error) { setBusy(false); showEmail(r); emailEl.focus(); return; }
          return sendNote(p.formEndpoint, p.email, v).then(finish);
        }).catch(function () { finish(false); });
      });
    });
  }

  window.PortfolioPages.about = { init: initAbout, doodle: DOODLE };
  window.PortfolioPages.contact = {
    init: initContact, validate: validate, buildPayload: buildPayload, sendNote: sendNote,
    checkEmail: checkEmail, checkDomain: checkDomain
  };
})();
/* ==== PAGE: ABOUT + CONTACT END ==== */

/* ==== PAGE: HARDWARE START (feat/hardware-page — hardware.html) ==== */
/* Only the hardware page edits between these markers. Reuses the shared
   .proj-card / .card markup so it reads as the quieter sibling of Projects. */
(function () {
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ---- Line-art previews: same 400x150 viewBox + ink style as Projects ---- */
  var T = 'font-family="JetBrains Mono, monospace" fill="currentColor" stroke="none"';
  var T_ON_ACCENT = 'font-family="JetBrains Mono, monospace" fill="#141413" stroke="none"';
  function svg(inner, label) {
    return '<svg viewBox="0 0 400 150" role="img" aria-label="' + esc(label) + '" fill="none" stroke="currentColor" ' +
      'stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  }
  // IC package with pins on the top and bottom edges.
  function chip(x, y, w, h, label, accent) {
    var s = '';
    var n = Math.max(2, Math.floor(w / 10));
    for (var i = 0; i < n; i++) {
      var px = x + (w / (n + 1)) * (i + 1);
      s += '<path d="M' + px + ' ' + (y - 5) + 'v5M' + px + ' ' + (y + h) + 'v5"/>';
    }
    s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + (accent ? 'var(--accent)' : 'var(--surface)') + '"/>';
    s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 3) + '" ' + (accent ? T_ON_ACCENT : T) + ' font-size="7.5" text-anchor="middle">' + label + '</text>';
    return s;
  }
  function hole(cx, cy) { return '<circle cx="' + cx + '" cy="' + cy + '" r="3.5"/>'; }

  var PREVIEWS = {
    // Board with an analog input feeding the ADC, traces to a Bluetooth module, radio arcs out to the car.
    'comms-board': function () {
      var s = '<rect x="70" y="18" width="220" height="114" rx="6" fill="var(--surface)"/>';
      s += hole(82, 30) + hole(278, 30) + hole(82, 120) + hole(278, 120);
      // analog signal entering from the left edge
      s += '<path d="M14 75c6-14 10-14 14 0s8 14 14 0 8-14 14 0" stroke-width="1.5"/>';
      s += '<text x="36" y="56" ' + T + ' font-size="6.5" text-anchor="middle">ANALOG IN</text>';
      s += '<path d="M56 75h44"/><circle cx="100" cy="75" r="2" fill="currentColor"/>';
      s += chip(104, 60, 50, 30, 'ADC');
      // traces with 45-degree bends
      s += '<path d="M154 68h22l8-8h30"/><path d="M154 75h60"/><path d="M154 82h22l8 8h30"/>';
      s += '<circle cx="176" cy="68" r="1.8" fill="currentColor"/><circle cx="176" cy="82" r="1.8" fill="currentColor"/>';
      s += chip(214, 56, 54, 38, 'BT', true);
      // antenna meander on the module edge
      s += '<path d="M268 62h8v6h-6v6h6v6h-6v6h6" />';
      s += '<path d="M104 112h70M104 118h48" opacity=".35"/>';
      // radio arcs to the car
      s += '<path d="M300 62c6 4 6 22 0 26M308 56c10 7 10 31 0 38M316 50c14 10 14 40 0 50" opacity=".8"/>';
      s += '<text x="356" y="72" ' + T + ' font-size="7" text-anchor="middle">TEAM</text><text x="356" y="82" ' + T + ' font-size="7" text-anchor="middle">EV</text>';
      return svg(s, 'Circuit board diagram: an analog signal enters an ADC, traces run to a Bluetooth module, and radio waves go out to the team EV');
    },
    // Three board tiles joined without solder, beside an exploded lamination stack.
    'modular-pcb': function () {
      var s = '';
      function tile(x, y, accent) {
        var t = '<rect x="' + x + '" y="' + y + '" width="62" height="62" rx="4" fill="' + (accent ? 'var(--accent)' : 'var(--surface)') + '"/>';
        t += '<path d="M' + (x + 12) + ' ' + (y + 18) + 'h18l8 8v18M' + (x + 12) + ' ' + (y + 44) + 'h14"' + (accent ? ' stroke="#141413"' : '') + '/>';
        t += '<circle cx="' + (x + 12) + '" cy="' + (y + 18) + '" r="2.5"' + (accent ? ' stroke="#141413"' : '') + '/><circle cx="' + (x + 38) + '" cy="' + (y + 44) + '" r="2.5"' + (accent ? ' stroke="#141413"' : '') + '/>';
        return t;
      }
      s += tile(20, 30) + tile(90, 30, true) + tile(160, 30);
      // tabs bridging the gaps (solder-free)
      s += '<path d="M82 52h8v18h-8M152 52h8v18h-8" fill="var(--surface)"/>';
      s += '<text x="121" y="112" ' + T + ' font-size="6.5" text-anchor="middle">SOLDER-FREE JOINTS</text>';
      s += '<path d="M86 104v-8M156 104v-8" opacity=".6"/>';
      // exploded lamination stack
      var layers = ['LAMINATE', 'TRACES', 'SUBSTRATE', 'LAMINATE'];
      layers.forEach(function (name, i) {
        var y = 26 + i * 24;
        s += '<path d="M262 ' + (y + 8) + 'l20-8h96l-20 8z" fill="var(--surface)"' + (i === 1 ? ' stroke="var(--accent)" stroke-width="1.6"' : '') + '/>';
        s += '<text x="322" y="' + (y + 18) + '" ' + T + ' font-size="6.5" text-anchor="middle">' + name + '</text>';
      });
      s += '<path d="M248 30v84" stroke-dasharray="3 3"/><path d="M244 110l4 6 4-6"/>';
      s += '<text x="322" y="136" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".75">recyclable board</text>';
      return svg(s, 'Three modular circuit board tiles joined without solder, beside an exploded lamination layer stack');
    },
    // Three separate pieces from the repo: a robot, a phone showing an app, and a stack of posters.
    robot: function () {
      var s = '';
      // robot
      s += '<rect x="30" y="58" width="100" height="48" rx="6" fill="var(--surface)"/>';
      s += '<rect x="46" y="40" width="40" height="18" rx="3" fill="var(--surface)"/><circle cx="58" cy="49" r="4"/><circle cx="74" cy="49" r="4"/>';
      s += '<path d="M66 40V26"/><circle cx="66" cy="23" r="3" fill="var(--accent)"/>';
      s += '<circle cx="54" cy="110" r="14" fill="var(--surface)"/><circle cx="54" cy="110" r="4"/>';
      s += '<circle cx="108" cy="110" r="14" fill="var(--surface)"/><circle cx="108" cy="110" r="4"/>';
      s += '<path d="M44 72h40M44 82h28" opacity=".5"/>';
      s += '<text x="80" y="142" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".75">ROBOT</text>';
      // phone showing an app-icon home screen
      s += '<rect x="168" y="14" width="64" height="118" rx="8" fill="var(--surface)"/><path d="M191 22h18"/>';
      for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) {
        var accent = (r === 0 && c === 0);
        s += '<rect x="' + (178 + c * 16) + '" y="' + (34 + r * 18) + '" width="12" height="12" rx="3"' +
          (accent ? ' fill="var(--accent)" stroke="var(--accent)"' : '') + '/>';
      }
      s += '<path d="M180 102h40M180 110h28" opacity=".5"/>';
      s += '<text x="200" y="142" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".75">APP INVENTOR APP</text>';
      // stack of poster sheets, one per language
      var sheets = [['日', 296, 30], ['EN', 286, 38], ['中', 276, 46]];
      sheets.forEach(function (sh, i) {
        s += '<rect x="' + sh[1] + '" y="' + sh[2] + '" width="64" height="84" rx="2" fill="var(--surface)"/>';
        if (i === 2) {
          s += '<rect x="' + (sh[1] + 8) + '" y="' + (sh[2] + 8) + '" width="48" height="30" rx="1"/>';
          s += '<text x="' + (sh[1] + 32) + '" y="' + (sh[2] + 27) + '" ' + T + ' font-size="10" text-anchor="middle">' + sh[0] + '</text>';
          s += '<path d="M' + (sh[1] + 8) + ' ' + (sh[2] + 50) + 'h48M' + (sh[1] + 8) + ' ' + (sh[2] + 58) + 'h36M' + (sh[1] + 8) + ' ' + (sh[2] + 66) + 'h42" opacity=".5"/>';
        } else {
          s += '<text x="' + (sh[1] + 58) + '" y="' + (sh[2] + 8) + '" ' + T + ' font-size="5.5" text-anchor="end">' + sh[0] + '</text>';
        }
      });
      s += '<text x="318" y="142" ' + T + ' font-size="6.5" text-anchor="middle" opacity=".75">POSTERS 中 / EN / 日</text>';
      return svg(s, 'Line drawing of a small wheeled robot, a phone showing an app screen, and a stack of posters in Chinese, English and Japanese');
    }
  };

  function cardHtml(p) {
    var draw = PREVIEWS[p.preview];
    var stack = (p.stack && p.stack.length) ? '<ul class="tag-list">' + p.stack.map(function (t) {
      return '<li class="tag">' + esc(t) + '</li>';
    }).join('') + '</ul>' : '';
    var link = p.github ? '<div class="card__links"><a class="link-arrow" href="' + esc(window.PortfolioApp.safeHref(p.github)) + '" target="_blank" rel="noopener">GitHub ' +
      '<span aria-hidden="true">→</span><span class="sr-only"> (' + esc(p.title) + ', opens in new tab)</span></a></div>' : '';
    return '<li class="card card--lift proj-card hw-card">' +
      '<div class="card__media grid-paper proj-card__media">' + (draw ? draw() : '') + '</div>' +
      '<div class="card__body"><h2 class="card__title">' + esc(p.title) + '</h2>' +
      (p.meta ? '<p class="hw-card__meta">' + esc(p.meta) + '</p>' : '') +
      '<p class="card__text">' + esc(p.description) + '</p>' + stack + link + '</div></li>';
  }

  function initHardware() {
    var D = window.PORTFOLIO_DATA || {};
    var items = D.hardware || [];
    var name = (D.profile || {}).name;
    if (name) document.title = 'Hardware — ' + name;
    var grid = document.getElementById('hardware-grid');
    if (grid) grid.innerHTML = items.map(cardHtml).join('');
  }

  window.PortfolioPages.hardware = { init: function () { ready(initHardware); }, previews: PREVIEWS };
})();

/* ==== PAGE: HARDWARE END ==== */

/* ==== PAGE: VOLUNTEERING START (feat/volunteering-page — volunteering.html) ==== */
/* Only the volunteering page edits between these markers. Text-only .card rows
   (no pictures, per the owner); optional fields render only when set. */
(function () {
  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }
  // One card per entry: a header row (org + abbreviation, link), role · place,
  // then the summary. Below 700px the link drops under the summary. Short entries, so no split panels.
  function cardHtml(v) {
    var sep = ' <span aria-hidden="true">·</span> ';
    var meta = [v.role, v.dates, v.location].filter(Boolean).map(esc).join(sep);
    var tags = (v.tags && v.tags.length) ? '<ul class="tag-list">' + v.tags.map(function (t) {
      return '<li class="tag">' + esc(t) + '</li>';
    }).join('') + '</ul>' : '';
    var link = v.link ? '<a class="link-arrow vol-card__link" href="' + esc(window.PortfolioApp.safeHref(v.link)) + '" target="_blank" rel="noopener">Website ' +
      '<span aria-hidden="true">→</span><span class="sr-only"> (' + esc(v.org) + ', opens in new tab)</span></a>' : '';
    return '<li class="card card--lift vol-card">' +
      '<div class="vol-card__id">' +
        '<h2 class="vol-card__org">' + esc(v.org) + '</h2>' +
        (v.abbr ? '<span class="vol-card__abbr">' + esc(v.abbr) + '</span>' : '') +
      '</div>' +
      (meta ? '<p class="vol-card__meta">' + meta + '</p>' : '') +
      '<p class="vol-card__text">' + esc(v.summary) + '</p>' + tags + link + '</li>';
  }

  function initVolunteering() {
    var D = window.PORTFOLIO_DATA || {};
    var items = D.volunteering || [];
    var name = (D.profile || {}).name;
    if (name) document.title = 'Volunteering — ' + name;
    var list = document.getElementById('volunteering-list');
    if (list) list.innerHTML = items.map(cardHtml).join('');
    // With a single entry, a small hand-written note keeps the page from reading as empty.
    var note = document.getElementById('volunteering-note');
    if (note) note.hidden = items.length !== 1;
  }

  window.PortfolioPages.volunteering = { init: function () { ready(initVolunteering); } };
})();

/* ==== PAGE: VOLUNTEERING END ==== */
