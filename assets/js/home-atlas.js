/* Collaborations map on the home pages. Cities come from collab_map.html through _includes/home-atlas.html. */
(function () {
  var root = document.getElementById('atlas'); if (!root) return;
  var tr = document.documentElement.lang.indexOf('tr') === 0, q = function (s) { return root.querySelector(s); };
  var t = function (en, turkish) { return tr ? turkish : en; };
  var cities = JSON.parse(q('.at-json').textContent), lab = root.dataset.lab;
  var select = q('select'), map = q('.at-map'), points = q('.at-points'), link = q('.at-foot a'), logo = q('.at-logo').innerHTML;
  var labName = q('.at-foot strong').textContent, labPlace = q('.at-foot span').textContent;

  // Add a line here for a new city. view: 1 Europe, 2 United States, 3 West Asia.
  // Label places (x, y from the dot): all = whole map, near = region view, phone and phoneNear = the same on phones.
  var place = {
    ankara:      { land: 'TR', part: 'Asia', view: 3, all: [0, 44], phone: [-12, 111] },
    portland:    { land: 'US', part: 'America', view: 2, all: [0, -22], phone: [0, -44], phoneAnchor: 'start' },
    buffalo:     { land: 'US', part: 'America', view: 2, all: [24, 28], phone: [15, 52], phoneNear: [0, 38] },
    annarbor:    { land: 'US', part: 'America', view: 2, all: [-12, -38], near: [-12, -30], phone: [-10, -83] },
    ames:        { land: 'US', part: 'America', view: 2, all: [-25, 30], phone: [-14, 34] },
    riyadh:      { land: 'SA', part: 'Asia', view: 3, all: [-20, 16], near: [-25, 26], phone: [-7, 91] },
    southampton: { land: 'GB', part: 'Europe', view: 1, all: [-41, -25], near: [-26, -32], phone: [-32, -74] },
    portsmouth:  { land: 'GB', part: 'Europe', view: 1, all: [-43, 19], near: [-25, 37], phone: [-26, 25] },
    hamburg:     { land: 'DE', part: 'Europe', view: 1, all: [-13, -54], near: [-20, -28], phone: [-34, -109] },
    karlsruhe:   { land: 'DE', part: 'Europe', view: 1, all: [-28, 58], near: [-26, 35], phone: [-38, 49] },
    nurnberg:    { land: 'DE', part: 'Europe', view: 1, all: [20, 42], near: [22, 52], phone: [0, 84] },
    liberec:     { land: 'CZ', part: 'Europe', view: 1, all: [33, -12], near: [29, -20], phone: [29, -53] },
    seinajoki:   { land: 'FI', part: 'Europe', view: 1, all: [22, -19], near: [18, 27], phone: [0, -85], phoneNear: [-16, 29] }
  };
  function info(c) { return place[c.key] || { view: c.eu ? 1 : 0, all: [0, -22] }; }
  function kinds(k) { return cities.map(function (c) { return info(c)[k]; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).length; }
  q('.at-stat').innerHTML = '<b>' + cities.length + '</b> ' + t('cities', 'şehir') + ' <b>' + kinds('land') + '</b> ' + t('countries', 'ülke') + ' <b>' + kinds('part') + '</b> ' + t('continents', 'kıta');

  var view = 0, selected = '';
  t(['Overview', 'Europe', 'United States', 'West Asia'], ['Genel', 'Avrupa', 'ABD', 'Batı Asya']).forEach(function (name, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = name;
    b.addEventListener('click', function () { view = i; selected = ''; render(); });
    q('.at-tabs').appendChild(b);
  });
  q('.at-row').hidden = false;

  function pick(c) { selected = c.key; if (view && info(c).view !== view) view = info(c).view; render(); }
  select.addEventListener('change', function () {
    var c = cities.filter(function (x) { return x.key === select.value; })[0];
    if (c) pick(c); else { selected = ''; render(); }
  });

  function render() {
    var small = root.clientWidth < 650, W = small ? 660 : 1060, H = small ? 440 : 384;
    map.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var v = [[520, 228, small ? .61 : 1], [756, 173, small ? 3.2 : 3.1], [184, 249, small ? 2 : 3], [931, 323, small ? 2.6 : 2.25]][view], k = v[2];
    var X = function (x) { return W / 2 + (x - v[0]) * k; }, Y = function (y) { return H / 2 + (y - v[1]) * k; };
    q('.at-geo').setAttribute('transform', 'translate(' + X(0) + ' ' + Y(0) + ') scale(' + k + ')');
    root.querySelectorAll('.at-tabs button').forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === view)); });
    root.querySelectorAll('.cmap__arc').forEach(function (a) {
      a.classList.toggle('is-on', a.dataset.key === selected);
      a.classList.toggle('is-off', !!selected && selected !== 'ankara' && a.dataset.key !== selected);
    });
    var shown = cities.filter(function (c) { return !view || info(c).view === view; });
    select.replaceChildren(new Option(t('Explore by city', 'Şehir seçin'), ''));
    shown.slice().sort(function (a, b) { return a.name.localeCompare(b.name, tr ? 'tr' : 'en'); }).forEach(function (c) { select.add(new Option(c.name, c.key)); });
    select.value = selected;

    var out = view ? '' : '<text class="at-sea" x="' + W * .45 + '" y="' + H * .73 + '" font-size="' + (small ? 22 : 16) + '" text-anchor="middle">' + t('North Atlantic', 'Kuzey Atlantik') + '</text>';
    shown.forEach(function (c) {
      var p = info(c), home = c.key === 'ankara', hit = c.key === selected, r = small ? 8 : 6;
      var d = small ? (view ? p.phoneNear || p.near || p.all : p.phone || p.all) : (view ? p.near || p.all : p.all);
      var anchor = small && !view && p.phoneAnchor || (d[0] === 0 ? 'middle' : d[0] < 0 ? 'end' : 'start'), color = hit || home ? '#ab4b29' : '#145c60';
      out += '<g class="at-node" role="button" tabindex="0" aria-label="' + c.name + '" data-key="' + c.key + '" transform="translate(' + X(c.x) + ' ' + Y(c.y) + ')">' +
        '<path d="M0 0L' + d[0] + ' ' + d[1] + '" stroke="' + color + '" opacity=".57" fill="none"/><circle r="' + (home ? 27 : r + 6) + '" fill="' + color + '" opacity=".14"/>' +
        (home ? '<circle r="21" fill="#fff" stroke="#b75732" stroke-width="2"/><g transform="translate(-13 -13) scale(.65)" fill="none" color="#14585c">' + logo + '</g>'
          : '<circle r="' + r + '" fill="' + color + '" stroke="#fff" stroke-width="2.5"/>') +
        '<text x="' + d[0] + '" y="' + (d[1] + 5) + '" text-anchor="' + anchor + '" fill="' + color + '" font-size="' + (small ? 22 : 15) + '">' + (home ? t('Dasdemir Lab', 'Daşdemir Lab') : c.name) + '</text></g>';
    });
    points.innerHTML = out;

    var s = cities.filter(function (c) { return c.key === selected; })[0], other = s && s.key !== 'ankara';
    q('.at-foot strong').textContent = other ? s.name : labName;
    q('.at-foot span').textContent = other ? s.inst : labPlace;
    link.href = lab + '#' + (s ? 'atlas-' + s.key : 'collaborations');
    link.textContent = (s ? t('View collaborators', 'İş birliklerini gör') : t('Explore all collaborations', 'Tüm iş birliklerini incele')) + ' →';
  }
  function chosen(e) { var g = e.target.closest('.at-node'); return g && cities.filter(function (c) { return c.key === g.dataset.key; })[0]; }
  points.addEventListener('click', function (e) { var c = chosen(e); if (c) pick(c); });
  points.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var c = chosen(e); if (!c) return;
    e.preventDefault(); pick(c);
    points.querySelector('[data-key="' + c.key + '"]').focus({ preventScroll: true });
  });
  var width = 0;
  window.addEventListener('resize', function () { if (root.clientWidth !== width) { width = root.clientWidth; render(); } });
  render();
})();
