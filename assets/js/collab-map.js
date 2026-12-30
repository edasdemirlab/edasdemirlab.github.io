/* Collaborations map (_includes/collab_map.html). On the lab page a city opens its joint work under the map. On the home pages it links to the lab page. */
(function () {
  var root = document.querySelector('.atlas'); if (!root) return;
  var tr = document.documentElement.lang.indexOf('tr') === 0, q = function (s) { return root.querySelector(s); };
  var t = function (en, turkish) { return tr ? turkish : en; };
  var cities = JSON.parse(q('.at-json').textContent); cities.forEach(function (c) { c.label = tr ? c.name_tr : c.name; });
  var panel = q('.at-panel'), data = panel ? JSON.parse(q('.at-data').textContent) : [], hint = q('.at-hint'), closer = q('.at-close');
  var select = q('select'), map = q('.at-map'), points = q('.at-points'), link = q('.at-foot a'), logo = q('.at-logo').innerHTML;
  var labName = q('.at-foot strong').textContent, labPlace = q('.at-foot span').textContent;
  var view = 0, selected = '', shownEntry = '', lastPlace = null;
  function city(key) { return cities.filter(function (c) { return c.key === key; })[0]; }

  t(['Overview', 'Europe', 'United States', 'West Asia'], ['Genel', 'Avrupa', 'ABD', 'Batı Asya']).forEach(function (name, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = name;
    b.addEventListener('click', function () { view = i; choose(''); });
    q('.at-tabs').appendChild(b);
  });
  q('.at-row').hidden = false;

  function choose(key, id) {
    var c = city(key); selected = c ? key : '';
    if (c && view && c.view !== view) view = c.view;
    render(); if (panel) details(c, id);
  }

  function render() {
    var width = root.clientWidth, small = width < 800, W = small ? 660 : 1060, H = small ? 440 : 384;
    var font = small ? Math.min(22, 14 * W / width) : Math.max(15, 14 * W / width); // about 12 to 18 px on the screen
    map.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var v = [[520, 228, small ? .61 : 1], [756, 173, small ? 3.2 : 3.1], [184, 249, small ? 2 : 3], [931, 323, small ? 2.6 : 2.25]][view], k = v[2];
    var X = function (x) { return W / 2 + (x - v[0]) * k; }, Y = function (y) { return H / 2 + (y - v[1]) * k; };
    q('.at-geo').setAttribute('transform', 'translate(' + X(0) + ' ' + Y(0) + ') scale(' + k + ')');
    root.querySelectorAll('.at-tabs button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === view)); });
    root.querySelectorAll('.at-arc').forEach(function (a) {
      a.classList.toggle('is-on', a.dataset.key === selected);
      a.classList.toggle('is-off', !!selected && selected !== 'ankara' && a.dataset.key !== selected);
    });
    var shown = cities.filter(function (c) { return !view || c.view === view; });
    select.replaceChildren(new Option(t('Explore by city', 'Şehir seçin'), ''));
    shown.slice().sort(function (a, b) { return a.label.localeCompare(b.label, tr ? 'tr' : 'en'); }).forEach(function (c) { select.add(new Option(c.label, c.key)); });
    select.value = selected;

    var out = view ? '' : '<text class="at-sea" x="' + W * .45 + '" y="' + H * .73 + '" font-size="' + (small ? font : 16) + '" text-anchor="middle">' + t('North Atlantic', 'Kuzey Atlantik') + '</text>';
    shown.forEach(function (c) {
      var home = c.key === 'ankara', hit = c.key === selected, r = small ? 8 : 6;
      var d = small ? (view ? c.phoneZoom || c.zoom || c.all : c.phone || c.all) : (view ? c.zoom || c.all : c.all);
      var anchor = small && !view && c.phoneAnchor || (d[0] === 0 ? 'middle' : d[0] < 0 ? 'end' : 'start'), color = hit || home ? '#ab4b29' : '#145c60';
      out += '<g class="at-node" role="button" tabindex="0" aria-label="' + c.label + '" aria-pressed="' + hit + '" data-key="' + c.key + '" transform="translate(' + X(c.x) + ' ' + Y(c.y) + ')">' +
        '<path d="M0 0L' + d[0] + ' ' + d[1] + '" stroke="' + color + '" opacity=".57" fill="none"/><circle r="' + (home ? 27 : r + 6) + '" fill="' + color + '" opacity=".14"/>' +
        (home ? '<circle r="21" fill="#fff" stroke="#b75732" stroke-width="2"/><g transform="translate(-13 -13) scale(.65)" fill="none" color="#14585c">' + logo + '</g>'
          : '<circle r="' + r + '" fill="' + color + '" stroke="#fff" stroke-width="2.5"/>') +
        '<text x="' + d[0] + '" y="' + (d[1] + 5) + '" text-anchor="' + anchor + '" fill="' + color + '" font-size="' + font + '">' + (home ? t('Dasdemir Lab', 'Daşdemir Lab') : c.label) + '</text></g>';
    });
    points.innerHTML = out;

    var s = city(selected), other = s && (panel || s.key !== 'ankara');
    q('.at-foot strong').textContent = other ? s.label : labName;
    q('.at-foot span').textContent = other ? s.inst : labPlace;
    if (link) {
      link.href = root.dataset.lab + '#' + (s ? 'atlas-' + s.key : 'collaborations');
      link.textContent = (s ? t('View collaborators', 'İş birliklerini gör') : t('Explore all collaborations', 'Tüm iş birliklerini incele')) + ' →';
    }
  }

  // joint work of one city, under the map (lab page)
  function L(o, k) { var s = tr ? o[k + '_tr'] || o[k] : o[k]; return String(s == null ? '' : s); }
  function slug(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function entry(d) {
    var h = '', people = L(d, 'people');
    if (d.years) h += '<p class="at-years">' + (tr ? String(d.years).replace('today', 'günümüz') : d.years) + '</p>';
    if (people) h += '<p>' + people + '</p>';
    if (d.abstract) h += '<p>' + L(d, 'abstract') + (d.more_link ? ' <a href="' + d.more_link + '">' + t('More on the department page', 'Bölüm sayfasında daha fazla bilgi') + '</a>' : '') + '</p>';
    if (d.partners) h += '<ul class="at-people">' + d.partners.map(function (p) { return '<li><img src="' + p.photo + '" alt="" width="48" height="48"><div><a href="' + p.link + '">' + L(p, 'person') + '</a><span>' + L(p, 'institution') + '</span></div></li>'; }).join('') + '</ul>';
    if (d.items && d.items.length) h += '<ul>' + d.items.map(function (i) { return '<li>' + L(i, 'text') + (i.link ? ' <a href="' + i.link + '">' + (i.link.indexOf('doi.org') >= 0 ? 'DOI' : t('Link', 'Bağlantı')) + '</a>' : '') + '</li>'; }).join('') + '</ul>';
    if (d.photos) h += '<div class="at-photos">' + d.photos.map(function (p) { return '<a href="' + p.src + '"><img src="' + p.src + '" alt="' + L(p, 'alt') + '" loading="lazy"></a>'; }).join('') + '</div>';
    return h;
  }
  function details(c, id) { // id: address of one entry (c-...), opened first
    var now = c ? c.key + '|' + (id || '') : '';
    if (now === shownEntry) return; shownEntry = now;
    hint.hidden = !!c; closer.hidden = !c; panel.hidden = !c;
    if (!c) { panel.innerHTML = ''; return; }
    var list = data.filter(function (d) { return (d.cities || []).indexOf(c.key) >= 0; });
    var first = Math.max(0, list.map(function (d) { return 'c-' + slug(d.partner); }).indexOf(id));
    panel.innerHTML = list.length === 1 ? '<h3>' + L(list[0], 'partner') + '</h3>' + entry(list[0])
      : list.map(function (d, i) { return '<details' + (i === first ? ' open' : '') + '><summary>' + L(d, 'partner') + '</summary>' + entry(d) + '</details>'; }).join('');
  }
  if (panel) window.collabMap = choose;

  function pick(key, place) {
    choose(key); lastPlace = place;
    if (panel && selected) { var top = q('.at-foot').getBoundingClientRect(); if (top.bottom > window.innerHeight - 120) q('.at-foot').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  }
  function nodeOf(key) { return points.querySelector('[data-key="' + key + '"]'); }
  select.addEventListener('change', function () { pick(select.value, 'select'); });
  points.addEventListener('click', function (e) { var g = e.target.closest('.at-node'); if (g) pick(g.dataset.key, 'node'); });
  points.addEventListener('keydown', function (e) {
    var g = e.target.closest('.at-node'); if (!g || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault(); var key = g.dataset.key; pick(key, 'node');
    if (panel) panel.focus({ preventScroll: true }); else nodeOf(key).focus({ preventScroll: true });
  });
  function back() { var key = selected, place = lastPlace; choose(''); var el = place === 'select' ? select : nodeOf(key); if (el) el.focus({ preventScroll: true }); }
  if (closer) closer.addEventListener('click', back);
  if (panel) document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && selected && root.contains(document.activeElement)) back(); });
  var last = 0;
  window.addEventListener('resize', function () { if (root.clientWidth !== last) { last = root.clientWidth; render(); } });
  render();
})();
