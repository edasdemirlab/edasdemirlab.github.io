/* Lab page: outline, four questions, lists of papers, projects and theses, links that open closed blocks. */
(function () {
  var root = document.querySelector('.lp'); if (!root) return;
  var tr = document.documentElement.lang === 'tr';
  var nav = root.querySelector('.lp-nav'), btn = nav.querySelector('.lp-nav__btn'), now = nav.querySelector('.lp-nav__now');
  var links = [].slice.call(nav.querySelectorAll('a')), secs = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  var current = null, title = now.textContent;

  function spy() {
    var y = window.innerHeight * 0.35, k = -1; // -1: above the first section
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) k = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) k = secs.length - 1;
    if (k === current) return; current = k;
    links.forEach(function (a, i) { if (i === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    now.textContent = k < 0 ? title : links[k].textContent;
  }
  window.addEventListener('scroll', spy, { passive: true }); window.addEventListener('resize', spy);

  function menu(open) { nav.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function () { menu(!nav.classList.contains('is-open')); });
  links.forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { menu(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) menu(false); });

  var picker = root.querySelector('.study-picker');
  var examples = Array.from(picker.querySelectorAll('button'));
  function chooseExample(id) {
    examples.forEach(function (button) {
      var card = document.getElementById(button.getAttribute('aria-controls'));
      var chosen = card.id === id;
      button.setAttribute('aria-pressed', String(chosen));
      card.hidden = !chosen;
      var demo = card.querySelector('.lp-demo');
      if (chosen && demo) demo.dispatchEvent(new Event('demo-show'));
    });
  }
  examples.forEach(function (button) {
    button.addEventListener('click', function () {
      var id = button.getAttribute('aria-controls');
      chooseExample(id);
      history.replaceState(null, '', '#' + id);
      window.dispatchEvent(new Event('lab-example'));
      spy();
    });
  });
  picker.hidden = false;
  chooseExample(examples[0].getAttribute('aria-controls'));

  // papers, projects and theses: one list at a time, first items, then a button for the rest
  var LIMIT = window.innerWidth < 700 ? 3 : 4, area = 'all', kind = 'publications', groups = [].slice.call(root.querySelectorAll('.lp-group'));
  var tabs = [].slice.call(root.querySelectorAll('.lp-tabs button')), filter = root.querySelector('.lp-filter select'), none = root.querySelector('.lp-none');
  groups.forEach(function (g) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lp-all'; g.appendChild(b);
    b.addEventListener('click', function () { g.classList.add('is-all'); list(); });
  });
  function list() {
    filter.value = area;
    tabs.forEach(function (t) { t.setAttribute('aria-pressed', String(t.dataset.g === kind)); });
    groups.forEach(function (g) {
      var n = 0, all = g.classList.contains('is-all') || g.id === 'theses'; // the list of theses is short
      [].forEach.call(g.querySelectorAll('li'), function (li) {
        var on = area === 'all' || (' ' + li.dataset.themes + ' ').indexOf(' ' + area + ' ') >= 0; if (on) n++;
        li.hidden = !on || (!all && n > LIMIT);
      });
      g.hidden = g.id !== kind;
      if (g.id === kind) none.hidden = n > 0;
      var b = g.querySelector('.lp-all'); b.hidden = all || n <= LIMIT; b.textContent = tr ? 'Hepsini göster (' + n + ')' : 'Show all ' + n;
    });
  }
  function pick(a) { area = a; groups.forEach(function (g) { g.classList.toggle('is-all', a !== 'all'); }); list(); }
  tabs.forEach(function (t) { t.addEventListener('click', function () { kind = t.dataset.g; list(); }); });
  filter.addEventListener('change', function () { pick(filter.value); });
  [].forEach.call(root.querySelectorAll('[data-area]'), function (a) { a.addEventListener('click', function () { kind = 'publications'; pick(a.dataset.area); }); });
  list();

  function showAllTheses() {
    kind = 'theses';
    pick('all');
  }
  function openThesis(el) {
    showAllTheses();
    var abstract = el.querySelector('details');
    if (abstract) abstract.open = true;
  }
  // old addresses: /lab/?area=fire#work, #publications, #c-...
  var q = (location.search.match(/[?&]area=([a-z]+)/) || [])[1];
  if (q && [].some.call(filter.options, function (o) { return o.value === q; })) pick(q);
  function hash() {
    var el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!el) return;
    if (el.id === 'earthquake-thesis') openThesis(el);
    if (el.classList.contains('lp-q')) { chooseExample(el.id); el = picker; }
    if (el.tagName === 'DETAILS') el.open = true;
    if (el.dataset.city && window.collabMap) window.collabMap(el.dataset.city, el.id);
    if (el.classList.contains('lp-group')) { kind = el.id; el.classList.add('is-all'); list(); }
    el.scrollIntoView({ behavior: 'instant' });
  }
  window.addEventListener('hashchange', hash); hash();
  root.addEventListener('click', function (e) { // links to a closed block open it (the theme's scroll script does not fire hashchange)
    var a = e.target.closest('a[href^="#"]'), el = a && a.hash.length > 1 && document.getElementById(a.hash.slice(1));
    if (a && a.hasAttribute('data-all-theses')) showAllTheses();
    if (el && el.id === 'earthquake-thesis') openThesis(el);
    if (el && el.tagName === 'DETAILS') el.open = true;
    if (el && el.dataset.city && window.collabMap) window.collabMap(el.dataset.city, el.id);
  });
  if (location.hash && 'ResizeObserver' in window) { // keep the target in place while photos above it load, until the visitor scrolls
    var ro = new ResizeObserver(hash), stop = function () { ro.disconnect(); }; ro.observe(root);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { window.addEventListener(e, stop, { once: true, passive: true }); }); setTimeout(stop, 4000);
  }
  spy();
})();
