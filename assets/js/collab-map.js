/* Interactive collaboration map: pan, zoom, click a city to see people and joint work. */
(function () {
  var fig = document.querySelector('.cmap');
  if (!fig) return;
  var svg = fig.querySelector('svg');
  var panel = fig.querySelector('.cmap__panel');
  var tr = fig.getAttribute('data-tr') === '1';
  var cities = JSON.parse(fig.querySelector('.cmap__cities').textContent);
  var data = JSON.parse(fig.querySelector('.cmap__data').textContent);
  var byKey = {};
  cities.forEach(function (c) { byKey[c.key] = c; });
  var T = tr ? { visit: 'Ziyaret', paper: 'Makale', project: 'Proje', talk: 'Sunum', close: 'Kapat', more: 'Ayrıntılar aşağıda', none: 'Bu şehir için kayıt yok.' }
             : { visit: 'Visit', paper: 'Paper', project: 'Project', talk: 'Talk', close: 'Close', more: 'Full details below', none: 'No entries for this city.' };
  var W = 1000, H = 500;
  var view = { x: 0, y: 0, w: W, h: H };
  var anim = null;
  var seg = [].slice.call(fig.querySelectorAll('.cmap__seg button'));
  var chips = [].slice.call(fig.querySelectorAll('.cmap__chip'));

  function apply() {
    svg.setAttribute('viewBox', view.x + ' ' + view.y + ' ' + view.w + ' ' + view.h);
    var k = W / view.w, sc = W / (svg.getBoundingClientRect().width || W);
    fig.style.setProperty('--k', k);
    fig.style.setProperty('--s', sc);
    svg.querySelectorAll('.cmap__label').forEach(function (t) {
      var x = +t.dataset.x, y = +t.dataset.y;
      // small screens: keep the labels near the left and right edge inside the map
      if (!t.dataset.anchor) t.dataset.anchor = t.getAttribute('text-anchor') || 'middle';
      var dx = +t.dataset.dx, anchor = t.dataset.anchor, small = sc > 1.8 && k < 1.3;
      if (small && x < 120) { anchor = 'start'; dx = -8; }
      if (small && x > 880) { anchor = 'end'; dx = 10; }
      t.setAttribute('text-anchor', anchor);
      if (t.textContent.trim() === 'Ames') t.style.display = small ? 'none' : ''; // too close to Portland on phones
      t.setAttribute('x', x + dx * sc / k);
      t.setAttribute('y', y + (+t.dataset.dy) * sc / k);
    });
    fig.classList.toggle('is-zoomed', k > 2.2);
    seg.forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.act === 'eu') === (k > 2.2))); });
  }
  function clamp(v) {
    v.w = Math.min(W, Math.max(W / 14, v.w)); v.h = v.w * H / W;
    v.x = Math.min(W - v.w * 0.3, Math.max(-v.w * 0.7, v.x));
    v.y = Math.min(H - v.h * 0.3, Math.max(-v.h * 0.7, v.y));
    return v;
  }
  function go(target, ms) {
    target = clamp(target);
    if (anim) cancelAnimationFrame(anim);
    if (!ms || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { view = target; apply(); return; }
    var s = { x: view.x, y: view.y, w: view.w }, t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / ms), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      view = { x: s.x + (target.x - s.x) * e, y: s.y + (target.y - s.y) * e, w: s.w + (target.w - s.w) * e };
      view.h = view.w * H / W; apply();
      if (p < 1) anim = requestAnimationFrame(step);
    })(t0);
  }
  function zoomAt(cx, cy, factor, ms) {
    var w = view.w / factor;
    go({ x: cx - (cx - view.x) * (w / view.w), y: cy - (cy - view.y) * (w / view.w), w: w }, ms);
  }
  function toSvg(evt) {
    var r = svg.getBoundingClientRect();
    return { x: view.x + (evt.clientX - r.left) / r.width * view.w, y: view.y + (evt.clientY - r.top) / r.height * view.h };
  }
  var eu = fig.getAttribute('data-eu').split(',').map(Number);
  function euView() { var w = eu[2] * 1.5; return { x: eu[0] + eu[2] / 2 - w / 2, y: eu[1] + eu[3] / 2 - (w * H / W) / 2, w: w }; }

  // panning (mouse, touch, pen)
  var drag = null, moved = false;
  svg.addEventListener('pointerdown', function (e) {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, v: { x: view.x, y: view.y, w: view.w } }; moved = false;
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var r = svg.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) { moved = true; fig.classList.add('is-dragging'); }
    if (!moved) return;
    view = clamp({ x: drag.v.x - dx / r.width * drag.v.w, y: drag.v.y - dy / r.height * drag.v.w * H / W, w: drag.v.w }); apply();
  });
  window.addEventListener('pointerup', function () { drag = null; fig.classList.remove('is-dragging'); });
  window.addEventListener('pointercancel', function () { drag = null; fig.classList.remove('is-dragging'); });
  svg.addEventListener('wheel', function (e) {
    if (!e.ctrlKey && !fig.classList.contains('is-active')) return; // do not hijack page scroll until user engages
    e.preventDefault(); var p = toSvg(e); zoomAt(p.x, p.y, e.deltaY < 0 ? 1.25 : 0.8, 0);
  }, { passive: false });
  svg.addEventListener('dblclick', function (e) { var p = toSvg(e); zoomAt(p.x, p.y, 2, 350); });
  fig.addEventListener('pointerdown', function () { fig.classList.add('is-active'); });

  fig.querySelectorAll('[data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.dataset.act, cx = view.x + view.w / 2, cy = view.y + view.h / 2;
      if (a === 'in') zoomAt(cx, cy, 1.6, 300);
      else if (a === 'out') zoomAt(cx, cy, 1 / 1.6, 300);
      else if (a === 'eu') go(euView(), 600);
      else { go({ x: 0, y: 0, w: W }, 600); close(); }
    });
  });

  // panel
  function esc(s) { return String(s == null ? '' : s); }
  function slug(s) { return esc(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function close() {
    panel.classList.remove('is-open'); panel.innerHTML = '';
    svg.querySelectorAll('.is-selected').forEach(function (n) { n.classList.remove('is-selected'); });
    fig.classList.remove('has-selection');
    chips.forEach(function (b) { b.classList.remove('is-active'); });
  }
  function open(key) {
    var c = byKey[key]; if (!c) return;
    var list = data.filter(function (d) { return (d.cities || []).indexOf(key) >= 0; });
    var h = '<button type="button" class="cmap__close" aria-label="' + T.close + '">×</button>';
    h += '<p class="cmap__ptitle">' + esc(c.name) + '</p><p class="cmap__pinst">' + esc(c.inst) + '</p>';
    if (!list.length) h += '<p>' + T.none + '</p>';
    list.forEach(function (d) {
      var people = tr ? (d.people_tr || d.people) : d.people;
      if ((!people || people === '') && (d.coordinators || d.partners)) {
        people = (d.partners || []).map(function (p) { return '<a href="' + p.link + '">' + esc(tr ? (p.person_tr || p.person) : p.person) + '</a>'; }).join(', ');
      }
      h += '<div class="cmap__pcard"><p class="cmap__pname">' + esc(tr ? (d.partner_tr || d.partner) : d.partner) + (d.years ? ' <span>' + esc(tr ? d.years.replace('today', 'günümüz') : d.years) + '</span>' : '') + '</p>';
      if (people) h += '<p class="cmap__ppeople">' + people + '</p>';
      var counts = {};
      (d.items || []).forEach(function (it) { counts[it.type] = (counts[it.type] || 0) + 1; });
      h += '<p class="cmap__pchips">' + Object.keys(counts).map(function (t) { return '<span class="collab__type collab__type--' + t + '">' + counts[t] + ' ' + (T[t] || t) + (!tr && counts[t] > 1 ? 's' : '') + '</span>'; }).join(' ') + '</p>';
      var items = (d.items || []).slice(0, 4).map(function (it) { var tx = tr ? (it.text_tr || it.text) : it.text; return '<li>' + esc(tx).replace(/\. [^.]*$/, '') + (it.link ? ' <a href="' + it.link + '">' + (it.link.indexOf('doi.org') >= 0 ? 'DOI' : '↗') + '</a>' : '') + '</li>'; }).join('');
      if (items) h += '<ul>' + items + '</ul>';
      h += '<a class="cmap__more" href="#' + 'c-' + slug(d.partner) + '">' + T.more + ' ↓</a></div>';
    });
    panel.innerHTML = h; panel.classList.add('is-open'); fig.classList.add('has-selection');
    panel.querySelector('.cmap__close').addEventListener('click', close);
    svg.querySelectorAll('[data-key]').forEach(function (n) { n.classList.toggle('is-selected', n.dataset.key === key); });
    chips.forEach(function (b) { b.classList.toggle('is-active', b.dataset.key === key); });
  }
  svg.querySelectorAll('.cmap__node').forEach(function (n) {
    n.addEventListener('click', function (e) { e.stopPropagation(); if (moved) return; open(n.dataset.key); fig.classList.add('is-active'); });
    n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n.dataset.key); } });
  });
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      var c = byKey[b.dataset.key];
      if (b.classList.contains('is-active')) { close(); return; }
      var w = c.eu ? 300 : (c.key === 'ankara' ? 420 : 480);
      if (c.key !== 'ankara' && !c.eu) w = Math.max(w, view.w > 600 ? 480 : view.w);
      go({ x: c.x - w / 2, y: c.y - (w * H / W) / 2, w: w }, 650);
      open(c.key);
    });
  });
  window.addEventListener('resize', apply);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  apply();
})();
