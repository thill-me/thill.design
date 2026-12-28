/* thill.design · light engine, star chains, small interactions */
(function () {
  var root = document.documentElement, T = window.T || {}, AR = document.body.dataset.lang === 'ar';
  var digits = function (s) { return AR ? String(s).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : String(s); };

  /* ---------- the sun: shadows follow the visitor's local time ---------- */
  var slider = document.getElementById('sun'), out = document.getElementById('sunout'), nowBtn = document.getElementById('sunnow');
  var override = null, px = 0, py = 0;
  function nowMin() { var d = new Date(); return d.getHours() * 60 + d.getMinutes(); }
  function phase(m) { return m < 330 || m >= 1140 ? 'night' : m < 420 ? 'dawn' : m < 1050 ? 'day' : 'dusk'; }
  function light(m) {
    var ph = phase(m), t, e, L, sx, sy, sb, gx, gy, night;
    if (ph === 'night') {                       // the moon crosses the sky from 19:00 to 05:30
      var n = (m >= 1140 ? m - 1140 : m + 300) / 630;
      t = n; e = Math.sin(Math.PI * n) * .7;
      L = 5 + 7 * (1 - e); sb = 22; night = 1;
    } else {
      t = Math.min(1, Math.max(0, (m - 360) / 720)); e = Math.max(.05, Math.sin(Math.PI * t));
      L = 4 + 16 * (1 - e); sb = 8 + 16 * (1 - e) * .6 + 6;
      night = ph === 'dawn' ? Math.max(0, (420 - m) / 90) * .7 : ph === 'dusk' ? Math.max(0, (m - 1050) / 90) * .7 : 0;
    }
    sx = Math.cos(Math.PI * t) * L; sy = 3 + L * .55;
    gx = 8 + 84 * t; gy = 62 - 52 * e;
    return { ph: ph, sx: sx, sy: sy, sb: sb, gx: gx, gy: gy, night: night };
  }
  function apply() {
    var m = override == null ? nowMin() : override, l = light(m);
    root.dataset.light = l.ph;
    var s = root.style;
    s.setProperty('--sx', (l.sx + px).toFixed(2)); s.setProperty('--sy', (l.sy + py).toFixed(2));
    s.setProperty('--sb', l.sb.toFixed(1)); s.setProperty('--gx', l.gx.toFixed(1) + '%'); s.setProperty('--gy', l.gy.toFixed(1) + '%');
    s.setProperty('--night', l.night.toFixed(2));
    if (slider && document.activeElement !== slider) slider.value = m;
    if (out) {
      var h = Math.floor(m / 60), mi = m % 60;
      var hm = digits((h < 10 ? '0' : '') + h + ':' + (mi < 10 ? '0' : '') + mi);
      if (override == null) out.innerHTML = '<span class="lbl">' + (T.local || '') + ' </span>' + hm; else out.textContent = hm;   // live: the visitor's own clock
    }
    if (nowBtn) nowBtn.hidden = override == null;
  }
  if (slider) {
    slider.addEventListener('input', function () { override = +slider.value; apply(); });
  }
  if (nowBtn) nowBtn.addEventListener('click', function () { override = null; apply(); });
  if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    var raf;
    addEventListener('pointermove', function (ev) {      // the cursor is a second, faint light
      px = (innerWidth / 2 - ev.clientX) / innerWidth * 4; py = (innerHeight / 2 - ev.clientY) / innerHeight * 3;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(apply);
    }, { passive: true });
  }
  apply(); setInterval(function () { if (override == null) apply(); }, 60000);

  /* ---------- stars for the night sky ---------- */
  var cv = document.getElementById('stars');
  function drawStars() {
    if (!cv) return;
    var dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight, c = cv.getContext('2d'), seed = 7;
    cv.width = w * dpr; cv.height = h * dpr; c.scale(dpr, dpr);
    function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var cols = ['#FFFFFF', '#FFF4D6', '#E2C48F', '#C9C5F0'];
    for (var i = 0, n = Math.round(w * h / 5200); i < n; i++) {
      c.globalAlpha = .2 + r() * .7; c.fillStyle = cols[i % 4];
      c.beginPath(); c.arc(r() * w, r() * h, .3 + r() * 1.1, 0, 6.283); c.fill();
    }
  }
  drawStars(); addEventListener('resize', drawStars);

  /* ---------- launch sale: badge and price switch off by themselves ---------- */
  var sale = window.SALE_END && new Date() < new Date(window.SALE_END);
  if (sale) root.classList.add('sale');
  else document.querySelectorAll('[data-sale]').forEach(function (p) { p.classList.add('off'); });

  /* ---------- star chains (the same shapes as the planner) ---------- */
  function starPts(cx, cy, R, r) {
    var p = [];
    for (var i = 0; i < 10; i++) { var a = (-90 + i * 36) * Math.PI / 180, rr = i % 2 ? r : R; p.push((cx + rr * Math.cos(a)).toFixed(2) + ',' + (cy + rr * Math.sin(a)).toFixed(2)); }
    return p.join(' ');
  }
  document.querySelectorAll('.chain').forEach(function (el) {
    var pts = (window.CHAINS || {})[el.dataset.shape]; if (!pts) return;
    var key = el.dataset.store, st;
    try { st = JSON.parse(localStorage.getItem(key)) || []; } catch (e) { st = []; }
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; }), pad = 10;
    var x0 = Math.min.apply(0, xs) - pad, y0 = Math.min.apply(0, ys) - pad, w = Math.max.apply(0, xs) - x0 + pad, h = Math.max.apply(0, ys) - y0 + pad;
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', [x0, y0, w, h].join(' ')); svg.setAttribute('role', 'group');
    var lines = [], stars = [];
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], ln = document.createElementNS(ns, 'line');
      ln.setAttribute('x1', a[0]); ln.setAttribute('y1', a[1]); ln.setAttribute('x2', b[0]); ln.setAttribute('y2', b[1]);
      svg.appendChild(ln); lines.push(ln);
    }
    pts.forEach(function (p, i) {
      var g = document.createElementNS(ns, 'g'), poly = document.createElementNS(ns, 'polygon'), tx = document.createElementNS(ns, 'text');
      g.setAttribute('class', 's'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', (AR ? 'الجزء ' : 'Juz ') + digits(i + 1));
      poly.setAttribute('points', starPts(p[0], p[1] + .3, 5.6, 2.8));
      tx.setAttribute('x', p[0]); tx.setAttribute('y', p[1] + 1.8); tx.textContent = digits(i + 1);
      g.appendChild(poly); g.appendChild(tx); svg.appendChild(g); stars.push(g);
      function toggle() {
        st[i] = !st[i]; g.classList.remove('pop'); void g.getBBox(); if (st[i]) g.classList.add('pop');
        try { localStorage.setItem(key, JSON.stringify(st)); } catch (e) {}
        paint();
      }
      g.addEventListener('click', toggle);
      g.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); toggle(); } });
    });
    el.appendChild(svg);
    var cnt = el.id === 'chain' && document.getElementById('cnt'), done = el.id === 'chain' && document.getElementById('done');
    function paint() {
      var n = 0;
      stars.forEach(function (g, i) { var on = !!st[i]; g.classList.toggle('on', on); g.setAttribute('aria-pressed', on); n += on; });
      lines.forEach(function (ln, i) { ln.classList.toggle('on', !!st[i] && !!st[(i + 1) % pts.length]); });
      if (cnt) cnt.textContent = digits(n);
      if (done) { done.hidden = n < pts.length; done.textContent = T.try_done || ''; }
    }
    paint();
    var rs = el.id === 'chain' && document.getElementById('reset');
    if (rs) rs.addEventListener('click', function () { st = []; try { localStorage.removeItem(key); } catch (e) {} paint(); });
  });

  /* ---------- gallery lightbox ---------- */
  var lb = document.getElementById('lb');
  if (lb) {
    var lbi = lb.querySelector('img');
    document.querySelectorAll('.gal .g').forEach(function (a) {
      a.addEventListener('click', function (ev) { ev.preventDefault(); lbi.src = a.href; lbi.alt = a.querySelector('img').alt; lb.hidden = false; lb.querySelector('button').focus(); });
    });
    function close() { lb.hidden = true; lbi.src = ''; }
    lb.addEventListener('click', function (ev) { if (ev.target !== lbi) close(); });
    addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !lb.hidden) close(); });
  }

  /* ---------- sticky buy bar on phones ---------- */
  var buy = document.getElementById('buy'), sticky = document.getElementById('sticky');
  if (buy && sticky && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      var show = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      sticky.classList.toggle('show', show); document.body.classList.toggle('has-sticky', show);
    }).observe(buy);
  }

  /* ---------- gentle reveal ---------- */
  var rv = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (e, i) { e.style.transitionDelay = (i % 5) * 90 + 'ms'; io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add('in'); });
})();
