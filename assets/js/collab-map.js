/* Interactive collaboration map: pan, zoom, click a city to see people and joint work. */
(function () {
  var fig = document.querySelector('.cmap');
  if (!fig) return;
  var svg = fig.querySelector('svg');
  var panel = fig.querySelector('.cmap__panel');
  var tr = fig.getAttribute('data-tr') === '1';
  var cities = JSON.parse(fig.querySelector('.cmap__json').textContent);
  var data = JSON.parse(fig.querySelector('.cmap__data').textContent);
  var byKey = {};
  cities.forEach(function (c) { byKey[c.key] = c; });
  var T = tr ? { back: 'Tüm şehirler', doi: 'DOI', link: 'Bağlantı', page: 'Bölüm sayfasında daha fazla bilgi' } : { back: 'All cities', doi: 'DOI', link: 'Link', page: 'More on the department page' };
  var W = 1000, H = 500;
  var view = { x: 0, y: 0, w: W, h: H };
  var anim = null;
  var seg = [].slice.call(fig.querySelectorAll('.cmap__tools [aria-pressed]'));
  var intro = fig.querySelector('.cmap__intro');

  var cityList = intro.querySelector('.cmap__cities');
  intro.querySelector('h2').textContent = tr ? 'Şehir seçin' : 'Explore by city';
  intro.querySelector('p').textContent = tr ? 'Ortak yayınları, projeleri ve ziyaretleri keşfedin.' : 'Find joint papers, projects and visits.';
  var buttons = Array.from(cityList.querySelectorAll('button'));
  var regions = [
    [tr ? 'Türkiye ve Suudi Arabistan' : 'Türkiye and Saudi Arabia', ['ankara','riyadh']],
    [tr ? 'Avrupa' : 'Europe', ['hamburg','karlsruhe','liberec','nurnberg','portsmouth','seinajoki','southampton']],
    [tr ? 'ABD' : 'United States', ['ames','annarbor','buffalo','portland']]
  ];
  cityList.replaceChildren();
  regions.forEach(function (r) {
    var group = document.createElement('span'), name = document.createElement('strong');
    name.textContent = r[0];
    group.appendChild(name);
    r[1].forEach(function (k) {
      var b = buttons.find(function (item) { return item.dataset.city === k; });
      if (b) group.appendChild(b);
    });
    cityList.appendChild(group);
  });
  buttons.forEach(function (b) { if (!cityList.contains(b)) cityList.appendChild(b); });
  var lastPlace;
  function returnToCities() {
    close();
    go({ x: 0, y: 0, w: W }, 600);
    if (lastPlace) lastPlace.focus({preventScroll:true});
  }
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
      if (small && x > 880 && anchor !== 'end') { anchor = 'end'; dx = 10; }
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
    v.x = Math.min(W + 40 - v.w, Math.max(-40, v.x)); v.y = Math.min(H + 40 - v.h, Math.max(-40, v.y));
    if (v.w > W - 1) { v.x = 0; v.y = 0; }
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
    if (!e.ctrlKey) return; // Leave ordinary scrolling to the page.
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

  // side panel: all details of the partners in one city
  function esc(s) { return String(s == null ? '' : s); }
  function L(o, k) { return esc(tr ? (o[k + '_tr'] || o[k]) : o[k]); }
  function slug(s) { return esc(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function close() {
    panel.hidden = true; panel.innerHTML = ''; intro.hidden = false; fig.classList.remove('has-selection');
    svg.querySelectorAll('.is-selected').forEach(function (n) { n.classList.remove('is-selected'); });
  }
  function entry(d) {
    var h = '', people = L(d, 'people');
    if (d.years) h += '<p class="cmap__yr">' + (tr ? String(d.years).replace('today', 'günümüz') : d.years) + '</p>';
    if (people) h += '<p>' + people + '</p>';
    if (d.abstract) h += '<p>' + L(d, 'abstract') + (d.more_link ? ' <a href="' + d.more_link + '">' + T.page + '</a>' : '') + '</p>';
    if (d.partners) h += '<ul class="cmap__co">' + d.partners.map(function (p) { return '<li><img src="' + p.photo + '" alt="" width="48" height="48"><div><a href="' + p.link + '">' + L(p, 'person') + '</a><span>' + L(p, 'institution') + '</span></div></li>'; }).join('') + '</ul>';
    h += '<ul>' + (d.items || []).map(function (i) { return '<li>' + L(i, 'text') + (i.link ? ' <a href="' + i.link + '">' + (i.link.indexOf('doi.org') >= 0 ? T.doi : T.link) + '</a>' : '') + '</li>'; }).join('') + '</ul>';
    if (d.photos) h += '<div class="cmap__ph">' + d.photos.map(function (p) { return '<a href="' + p.src + '"><img src="' + p.src + '" alt="' + L(p, 'alt') + '" loading="lazy"></a>'; }).join('') + '</div>';
    return h;
  }
  function open(key, id) { // id: address of one partner (c-...), opened first
    var c = byKey[key]; if (!c) return;
    var list = data.filter(function (d) { return (d.cities || []).indexOf(key) >= 0; });
    var first = Math.max(0, list.map(function (d) { return 'c-' + slug(d.partner); }).indexOf(id));
    panel.innerHTML = '<button type="button" class="cmap__back">' + T.back + '</button><h2>' + c.name + '</h2>' + (list.length === 1
      ? '<h3>' + L(list[0], 'partner') + '</h3>' + entry(list[0])
      : list.map(function (d, i) { return '<details' + (i === first ? ' open' : '') + '><summary>' + L(d, 'partner') + '</summary>' + entry(d) + '</details>'; }).join(''));
    intro.hidden = true; panel.hidden = false; panel.scrollTop = 0; fig.classList.add('has-selection');
    panel.querySelector('.cmap__back').addEventListener('click', returnToCities);
    svg.querySelectorAll('[data-key]').forEach(function (n) { n.classList.toggle('is-selected', n.dataset.key === key); });
    var big = view.w > 600; // whole map: move closer, so that the names of the cities in Europe fit
    if (c.eu && big) go(euView(), 700); else if (!c.eu && !big) go({ x: 0, y: 0, w: W }, 700);
  }
  window.collabMap = open;
  svg.querySelectorAll('.cmap__node').forEach(function (n) {
    n.addEventListener('click', function (e) { e.stopPropagation(); if (moved) return; lastPlace = n; open(n.dataset.key); fig.classList.add('is-active'); });
    n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lastPlace = n; open(n.dataset.key); panel.focus(); } });
  });
  fig.querySelectorAll('[data-city]').forEach(function (b) { b.addEventListener('click', function () { lastPlace = b; open(b.dataset.city); panel.focus({ preventScroll: true }); panel.scrollIntoView({block:'nearest'}); }); });
  window.addEventListener('resize', apply);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) returnToCities(); });
  apply();
})();
