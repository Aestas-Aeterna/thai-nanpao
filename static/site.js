(function () {
  'use strict';
  var d = document;
  var gf = d.getElementById('gf'); if (gf) gf.media = 'all';
  ['contextmenu', 'dragstart'].forEach(function (ev) {
    d.addEventListener(ev, function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
  });
  function all(sel, root) { return [].slice.call((root || d).querySelectorAll(sel)); }
  all('.lang-menu a[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('np-lang', a.getAttribute('data-lang')); } catch (e) {} });
  });
  all('details.mnav a').forEach(function (a) {
    a.addEventListener('click', function () { var m = a.closest('details.mnav'); if (m) m.removeAttribute('open'); });
  });
  d.addEventListener('click', function (e) {
    all('details.lang[open]').forEach(function (x) { if (!x.contains(e.target)) x.removeAttribute('open'); });
  });
  var h = d.querySelector('.site-h.over');
  if (h) {
    var f = function () { h.classList.toggle('solid', (window.scrollY || 0) > 40); };
    window.addEventListener('scroll', f, { passive: true }); requestAnimationFrame(f);
  }
  try {
    if ('IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) && d.querySelector('.rv')) {
      d.documentElement.classList.add('rv-on');
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px' });
      all('.rv').forEach(function (el) { io.observe(el); });
    }
  } catch (err) {}
  all('.hs-track').forEach(function (trk) {
    var box = trk.parentElement;
    var upd = function () {
      box.classList.toggle('at-end', trk.scrollLeft + trk.clientWidth >= trk.scrollWidth - 8);
      box.classList.toggle('no-scroll', trk.scrollWidth <= trk.clientWidth + 8);
    };
    trk.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); setTimeout(function () { requestAnimationFrame(upd); }, 60);
    var sx = 0, sl = 0, down = false, moved = false;
    trk.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button !== 0 || trk.scrollWidth <= trk.clientWidth + 8) return; down = true; moved = false; sx = e.clientX; sl = trk.scrollLeft; });
    window.addEventListener('pointermove', function (e) { if (!down) return; var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; trk.classList.add('drag'); } if (moved) trk.scrollLeft = sl - dx; });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      if (moved) {
        trk.classList.remove('drag');
        var gl = trk.getBoundingClientRect().left + parseFloat(getComputedStyle(trk).paddingLeft), best = null, bd = 1e9;
        all('.hs-item', trk).forEach(function (c) { var x = Math.abs(c.getBoundingClientRect().left - gl); if (x < bd) { bd = x; best = c; } });
        if (best) trk.scrollBy({ left: best.getBoundingClientRect().left - gl, behavior: 'smooth' });
      }
    });
    trk.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  });
  try {
    var fab = d.querySelector('.linefab'), ctas = all('.p-cta, #contact, .ct-info .btn.red, .faq-aside');
    if (fab && ctas.length && 'IntersectionObserver' in window) {
      var seen = [];
      var fio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var i = seen.indexOf(e.target); if (e.isIntersecting && i < 0) seen.push(e.target); if (!e.isIntersecting && i >= 0) seen.splice(i, 1); });
        fab.classList.toggle('is-off', seen.length > 0);
      });
      ctas.forEach(function (c) { fio.observe(c); });
    }
  } catch (err) {}
  all('.spec td, .dtable td, .kt td').forEach(function (c) { var t = (c.textContent || '').trim(); if (t && t.length <= 10 && !c.querySelector('*')) c.classList.add('nw'); });
  var ts = all('[role=tab]');
  function sel(t) {
    ts.forEach(function (x) {
      var on = x === t; x.setAttribute('aria-selected', on ? 'true' : 'false'); x.tabIndex = on ? 0 : -1;
      var p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.style.display = on ? '' : 'none';
    });
  }
  ts.forEach(function (t, i) {
    t.addEventListener('click', function () { sel(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { var n = ts[(i + k + ts.length) % ts.length]; sel(n); n.focus(); }
    });
  });
  var mki = d.getElementById('tab-mki'), mkc = d.getElementById('tab-mkc'), li = d.getElementById('lst-intro');
  var IMAP = { 'ind': 'ind-all', 'ind-all': 'ind-all', 'line-i': 'ind-eng', 'ind-eng': 'ind-eng', 'ind-powder': 'ind-powder', 'ind-adh': 'ind-adh' };
  var market = function (k) { if (li) li.textContent = li.getAttribute(k === 'i' ? 'data-i' : 'data-c'); };
  var lists = all('.lst').filter(function (l) { return l.querySelector('button[data-f]'); }).map(function (lst) {
    var bs = all('.flt button[data-f],.flt-m button[data-f]', lst), cs = all('.lst-main [data-tags]', lst);
    var fh = lst.querySelector('.lst-cur h2'), fd = lst.querySelector('.lst-cur p'), sb = lst.querySelector('.flt-m>summary b'), dm = lst.querySelector('.flt-m');
    var go = function (f) {
      var b = null;
      bs.forEach(function (x) { if (x.getAttribute('data-f') === f && !b) b = x; });
      if (!b) return false;
      bs.forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-f') === f ? 'true' : 'false'); });
      cs.forEach(function (c) { c.style.display = (' ' + c.getAttribute('data-tags') + ' ').indexOf(' ' + f + ' ') >= 0 ? '' : 'none'; });
      if (fh) fh.textContent = b.getAttribute('data-label');
      if (fd) fd.textContent = b.getAttribute('data-desc');
      if (sb) sb.textContent = b.getAttribute('data-label');
      if (dm) dm.removeAttribute('open');
      if (lst.hasAttribute('data-f')) lst.setAttribute('data-f', f);
      return true;
    };
    bs.forEach(function (b) { b.addEventListener('click', function () { var f = b.getAttribute('data-f'); go(f); try { history.replaceState(null, '', '#' + f); } catch (e) {} }); });
    return go;
  });
  var route = function (x) {
    if (!lists.length) return;
    if (IMAP[x] && mki) { mki.click(); lists.forEach(function (g) { g(IMAP[x]); }); return; }
    if (x === 'line-c') x = 'all';
    if (mkc && x) mkc.click();
    lists.forEach(function (g) { g(x); });
  };
  if (mki) mki.addEventListener('click', function (e) { market('i'); if (e.isTrusted) try { history.replaceState(null, '', '#ind'); } catch (e) {} });
  if (mkc) mkc.addEventListener('click', function (e) { market('c'); if (e.isTrusted) try { history.replaceState(null, '', location.pathname); } catch (e) {} });
  if (lists.length) {
    var x0 = location.hash.slice(1); if (x0) route(x0);
    window.addEventListener('hashchange', function () { route(location.hash.slice(1)); window.scrollTo(0, 0); });
  }
  var mb = all('.flt button[data-m],.flt-m button[data-m]');
  if (mb.length) {
    var mw = all('.am-w[data-m]');
    var pickM = function (i) {
      var lab = '';
      mb.forEach(function (x) { var on = x.getAttribute('data-m') === i; x.setAttribute('aria-pressed', on ? 'true' : 'false'); if (on) lab = x.textContent; });
      mw.forEach(function (w) { w.style.display = w.getAttribute('data-m') === i ? '' : 'none'; });
      all('[data-mrow]').forEach(function (r) { r.classList.toggle('is-cur', r.getAttribute('data-mrow') === i); });
      var sb = d.querySelector('.flt-m>summary b'); if (sb) sb.textContent = lab;
      var dm = d.querySelector('.flt-m'); if (dm) dm.removeAttribute('open');
    };
    mb.forEach(function (b) { b.addEventListener('click', function () { pickM(b.getAttribute('data-m')); }); });
  }
})();
(function () {
  try {
    var L = document.documentElement.lang || '';
    if (!/^(zh|ja)/i.test(L) || !window.Intl || !Intl.Segmenter) return;
    var seg = new Intl.Segmenter(/^ja/i.test(L) ? 'ja' : 'zh', { granularity: 'word' });
    var P = /^[，。、？！：；）」』】,.!?:;)]/;
    document.querySelectorAll('h1,h2,h3,.post-t,.t-name,.lc-quote,.lcb-h,.soon-tx b').forEach(function (el) {
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), ns = [];
      while (w.nextNode()) ns.push(w.currentNode);
      ns.forEach(function (n) {
        var t = n.nodeValue; if (!/[㐀-鿿]/.test(t)) return;
        var parts = Array.from(seg.segment(t)).map(function (s) { return s.segment; });
        var f = document.createDocumentFragment();
        parts.forEach(function (p, i) {
          f.appendChild(document.createTextNode(p));
          var nx = parts[i + 1];
          var one = function (x) { return /^[基型劑性式化液]$/.test(x); };
          if (nx && !P.test(nx) && !/^\s/.test(nx) && !/\s$/.test(p) && !one(nx)) f.appendChild(document.createElement('wbr'));
        });
        n.parentNode.replaceChild(f, n);
      });
      el.style.wordBreak = 'keep-all'; el.style.overflowWrap = 'anywhere';
    });
  } catch (e) {}
})();
