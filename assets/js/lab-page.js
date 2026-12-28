/* Lab page: outline, four questions, lists of papers, projects and theses, links that open closed blocks. */
(function () {
  var root = document.querySelector('.lp'); if (!root) return;
  var tr = document.documentElement.lang === 'tr';
  var nav = root.querySelector('.lp-nav'), btn = nav.querySelector('.lp-nav__btn'), now = nav.querySelector('.lp-nav__now');
  var links = [].slice.call(nav.querySelectorAll('a')), secs = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  var done = nav.querySelector('.is-done'), dots = nav.querySelectorAll('circle'), current = -1;

  function spy() {
    var y = window.innerHeight * 0.35, k = 0;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= y) k = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) k = secs.length - 1;
    if (k === current) return; current = k;
    links.forEach(function (a, i) { if (i === k) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
    [].forEach.call(dots, function (d, i) { d.classList.toggle('is-on', i <= k); });
    done.style.strokeDashoffset = 100 - 100 * k / (secs.length - 1);
    now.textContent = links[k].textContent;
  }
  window.addEventListener('scroll', spy, { passive: true }); window.addEventListener('resize', spy);

  function menu(open) { nav.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); }
  btn.addEventListener('click', function () { menu(!nav.classList.contains('is-open')); });
  links.forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { menu(false); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) menu(false); });

  // four questions: one is open at a time
  var qs = [].slice.call(root.querySelectorAll('.lp-q'));
  qs.forEach(function (q) {
    q.querySelector('button').addEventListener('click', function () {
      qs.forEach(function (o) { var on = o === q; o.classList.toggle('is-on', on); o.querySelector('button').setAttribute('aria-expanded', String(on)); });
      window.dispatchEvent(new Event('resize')); // the example in the opened block can measure its canvas now
    });
  });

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
      var n = 0, all = g.classList.contains('is-all');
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

  // old addresses: /lab/?area=fire#work, #publications, #c-...
  var q = (location.search.match(/[?&]area=([a-z]+)/) || [])[1];
  if (q && [].some.call(filter.options, function (o) { return o.value === q; })) pick(q);
  function hash() {
    var el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    if (el.classList.contains('lp-group')) { kind = el.id; el.classList.add('is-all'); list(); }
    el.scrollIntoView({ behavior: 'instant' });
  }
  window.addEventListener('hashchange', hash); hash();
  root.addEventListener('click', function (e) { // links to a closed block open it (the theme's scroll script does not fire hashchange)
    var a = e.target.closest('a[href^="#"]'), el = a && a.hash.length > 1 && document.getElementById(a.hash.slice(1));
    if (el && el.tagName === 'DETAILS') el.open = true;
  });
  if (location.hash && 'ResizeObserver' in window) { // keep the target in place while photos above it load, until the visitor scrolls
    var ro = new ResizeObserver(hash), stop = function () { ro.disconnect(); }; ro.observe(root);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { window.addEventListener(e, stop, { once: true, passive: true }); }); setTimeout(stop, 4000);
  }
  spy();
})();
