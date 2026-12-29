/*! Patio UI · comportamiento para páginas sin framework (sitios y landings). Sin dependencias.
   Cargalo en el <head>, sin defer: <script src="patio-ui/js/patio.js"></script>. Así lo que aparece al deslizar no parpadea.
   Todo se activa con atributos data-*. Cumple una CSP estricta: no usa eval ni scripts en línea. */
(function () {
  'use strict';
  if (window.Patio) return;
  var doc = document, root = doc.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  root.classList.add('pui-js');

  var $$ = function (sel, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(sel)); };
  var svg = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };

  /* ---------- Aparecer al entrar en pantalla: data-reveal, data-words, data-count ---------- */
  function splitWords(el) {
    if (el.dataset.split) return;
    el.dataset.split = '1';
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = doc.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(doc.createTextNode(' ')); return; }
            var w = doc.createElement('span'), s = doc.createElement('span');
            w.className = 'pui-word'; w.style.setProperty('--i', i++); s.textContent = part; w.appendChild(s); frag.appendChild(w);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR' && n.tagName !== 'svg') walk(n);
      });
    })(el);
  }
  function count(el) {
    var to = parseFloat(el.dataset.count), dec = +(el.dataset.decimals || 0), t0 = null, ms = +(el.dataset.ms || 1100);
    var fmt = new Intl.NumberFormat(el.dataset.locale || 'es-AR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    var put = function (n) { el.textContent = (el.dataset.prefix || '') + fmt.format(n) + (el.dataset.suffix || ''); };
    if (calm.matches || isNaN(to)) { if (!isNaN(to)) put(to); return; }
    requestAnimationFrame(function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / ms, 1);
      put(to * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step); else put(to);
    });
  }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.classList.add('is-in');
      if (e.target.dataset.count) count(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;

  /* ---------- Cinta ---------- */
  function marquee(el) {
    if (el.dataset.ready) return;
    el.dataset.ready = '1';
    var row = el.querySelector('.pui-marquee__row');
    if (!row) return;
    var html = row.innerHTML, guard = 0;
    while (row.scrollWidth < el.clientWidth && guard++ < 12) row.insertAdjacentHTML('beforeend', html);
    var twin = row.cloneNode(true);
    twin.setAttribute('aria-hidden', 'true');
    $$('a, button, input', twin).forEach(function (n) { n.tabIndex = -1; });
    el.appendChild(twin);
  }

  /* ---------- Segmentado con indicador que se desliza ---------- */
  var ON = '[aria-pressed="true"],[aria-checked="true"],[aria-selected="true"],[aria-current="page"],[aria-current="true"]';
  function seg(el) {
    var thumb = el.querySelector('.pui-seg__thumb');
    if (!thumb) { thumb = doc.createElement('span'); thumb.className = 'pui-seg__thumb'; thumb.setAttribute('aria-hidden', 'true'); el.insertBefore(thumb, el.firstChild); }
    var place = function () {
      var on = el.querySelector('.pui-seg__item:is(' + ON + ')') || (el.querySelector('.pui-seg__item input:checked') || {}).parentElement;
      if (!on || !on.offsetWidth) { el.removeAttribute('data-thumb'); return; }
      thumb.style.setProperty('--_x', on.offsetLeft + 'px');
      thumb.style.setProperty('--_w', on.offsetWidth + 'px');
      el.setAttribute('data-thumb', '');
    };
    place();
    new MutationObserver(place).observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked', 'aria-selected', 'aria-current'] });
    el.addEventListener('change', place);
    if ('ResizeObserver' in window) new ResizeObserver(place).observe(el);
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(place);
  }

  /* ---------- Diálogos y paneles: <dialog class="pui-modal" id="x">, data-open="#x", data-close ---------- */
  function open(target) {
    var d = typeof target === 'string' ? doc.querySelector(target) : target;
    if (d && !d.open) { d.removeAttribute('data-closing'); d.showModal(); root.style.setProperty('overflow', 'hidden'); }
    return d;
  }
  function close(target, value) {
    var d = typeof target === 'string' ? doc.querySelector(target) : target;
    if (!d || !d.open || d.hasAttribute('data-closing')) return;
    var end = function () { d.removeEventListener('animationend', end); clearTimeout(fallback); d.removeAttribute('data-closing'); d.close(value); if (!doc.querySelector('dialog[open]')) root.style.removeProperty('overflow'); };
    var fallback = setTimeout(end, 400);
    d.setAttribute('data-closing', '');
    d.addEventListener('animationend', function (e) { if (e.target === d) end(); });
  }
  doc.addEventListener('cancel', function (e) { if (e.target.matches && e.target.matches('dialog.pui-modal, dialog.pui-panel')) { e.preventDefault(); if (!e.target.hasAttribute('data-stay')) close(e.target); } }, true);

  /* ---------- Menús: data-menu="#id" en el botón ---------- */
  function setMenu(btn, on) {
    var m = doc.querySelector(btn.dataset.menu);
    if (!m) return;
    m.hidden = !on;
    btn.setAttribute('aria-expanded', String(on));
    if (on) { var first = m.querySelector('.pui-option:not([disabled])'); if (first) first.focus({ preventScroll: true }); }
  }
  function openMenus() { return $$('[data-menu][aria-expanded="true"]'); }

  doc.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-open]')) && /^#/.test(b.dataset.open)) { e.preventDefault(); open(b.dataset.open); return; }
    if ((b = t.closest('[data-close]'))) { close(b.closest('dialog'), b.value); return; }
    if (t.matches('dialog.pui-modal, dialog.pui-panel') && !t.hasAttribute('data-stay')) {
      var r = t.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { close(t); return; }
    }
    b = t.closest('[data-menu]');
    openMenus().forEach(function (o) { if (o !== b && (!doc.querySelector(o.dataset.menu).contains(t) || t.closest('.pui-option'))) setMenu(o, false); });
    if (b) { setMenu(b, b.getAttribute('aria-expanded') !== 'true'); return; }
    if ((b = t.closest('[data-fold]'))) {
      var f = doc.querySelector(b.dataset.fold), on = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(on)); if (f) f.dataset.open = String(on);
      return;
    }
    // Segmentado, pestañas y fichas de una sola opción.
    if ((b = t.closest('[data-pick] > *')) && !b.disabled) {
      var attr = b.hasAttribute('aria-selected') ? 'aria-selected' : b.hasAttribute('aria-checked') ? 'aria-checked' : 'aria-pressed';
      Array.prototype.forEach.call(b.parentElement.children, function (s) { if (s.hasAttribute(attr)) s.setAttribute(attr, String(s === b)); });
      b.parentElement.dispatchEvent(new CustomEvent('pick', { bubbles: true, detail: { value: b.dataset.value || b.textContent.trim() } }));
    } else if ((b = t.closest('[data-toggle]'))) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    if ((b = t.closest('[data-copy]')) && navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { toast('Copiado'); });
  });
  doc.addEventListener('keydown', function (e) {
    var open = openMenus()[0];
    if (!open) return;
    var m = doc.querySelector(open.dataset.menu), items = $$('.pui-option:not([disabled])', m), i = items.indexOf(doc.activeElement);
    if (e.key === 'Escape') { setMenu(open, false); open.focus(); }
    else if (e.key === 'Tab') setMenu(open, false);
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus(); }
    else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
    else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
  });

  /* ---------- Avisos: Patio.toast('Tarea borrada', { action: 'Deshacer', onAction: fn }) ---------- */
  var box;
  function toast(text, o) {
    o = o || {};
    if (!box) { box = doc.createElement('ol'); box.className = 'pui-toaster'; box.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', 'Avisos'); }
    (doc.querySelector('dialog[open]:last-of-type') || doc.body).appendChild(box);
    var li = doc.createElement('li'), p = doc.createElement('span'), timer;
    li.className = 'pui-toast' + (o.tone === 'danger' ? ' pui-toast--danger' : '');
    li.setAttribute('role', o.tone === 'danger' ? 'alert' : 'status');
    if (o.tone) li.innerHTML = svg(o.tone === 'danger' ? '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>' : '<circle cx="12" cy="12" r="9"/><path d="m8 12.500 2.700 2.700L16 9.500"/>');
    p.className = 'pui-toast__text'; p.textContent = text; li.appendChild(p);
    var bye = function () { clearTimeout(timer); if (li.hasAttribute('data-closing')) return; li.setAttribute('data-closing', ''); setTimeout(function () { li.remove(); }, calm.matches ? 0 : 200); };
    var wait = function () { timer = setTimeout(bye, o.ms || (o.action ? 7000 : 4000)); };
    if (o.action) { var a = doc.createElement('button'); a.type = 'button'; a.className = 'pui-toast__action'; a.textContent = o.action; a.onclick = function () { bye(); if (o.onAction) o.onAction(); }; li.appendChild(a); }
    li.onmouseenter = li.onfocusin = function () { clearTimeout(timer); };
    li.onmouseleave = li.onfocusout = wait;
    while (box.children.length > 2) box.firstChild.remove();
    box.appendChild(li); wait();
    return bye;
  }

  /* ---------- Tema: Patio.theme('light' | 'dark' | 'auto', 'clave-de-localStorage') ---------- */
  function theme(mode, key) {
    if (!mode) return root.dataset.theme || 'light';
    root.dataset.theme = mode;
    try { if (key) localStorage.setItem(key, mode); } catch (_) { /* sin almacenamiento */ }
    return mode;
  }

  /** Activa lo que haya dentro de un elemento. Llamalo de nuevo si agregás contenido después. */
  function init(el) {
    $$('[data-words]', el).forEach(splitWords);
    $$('[data-reveal], [data-words], [data-count]', el).forEach(function (n) {
      if (n.dataset.delay) n.style.setProperty('--pui-delay', n.dataset.delay + 'ms');
      if (n.dataset.count && !calm.matches && io) n.textContent = (n.dataset.prefix || '') + '0' + (n.dataset.suffix || '');
      if (io) io.observe(n); else { n.classList.add('is-in'); }
    });
    $$('.pui-marquee', el).forEach(marquee);
    $$('.pui-seg[data-slide]', el).forEach(seg);
  }
  function start() {
    init(doc);
    var bars = $$('.pui-topbar, .pui-sitebar'), last = 0, busy = false;
    if (bars.length) {
      var onScroll = function () {
        busy = false;
        var y = window.scrollY;
        bars.forEach(function (b) { b.dataset.scrolled = String(y > 4); if (b.hasAttribute('data-autohide')) b.dataset.hidden = String(y > last && y > 240); });
        last = y;
      };
      window.addEventListener('scroll', function () { if (!busy) { busy = true; requestAnimationFrame(onScroll); } }, { passive: true });
      onScroll();
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();

  window.Patio = { init: init, open: open, close: close, toast: toast, theme: theme };
})();
