/* Lab page: outline, area filter, "show all" lists, links that open closed blocks. */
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

  // lists: first items, then a button for the rest
  var small = window.innerWidth < 700, LIMIT = small ? 2 : 3, area = 'all', groups = [].slice.call(root.querySelectorAll('.lp-group')), filters = [].slice.call(root.querySelectorAll('.lp-filter button'));
  groups.forEach(function (g) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lp-all'; g.appendChild(b);
    b.addEventListener('click', function () { g.classList.add('is-all'); list(); });
  });
  function list() {
    filters.forEach(function (f) { f.setAttribute('aria-pressed', String(f.dataset.f === area)); });
    groups.forEach(function (g) {
      var n = 0, all = g.classList.contains('is-all');
      [].forEach.call(g.querySelectorAll('li'), function (li) {
        var on = area === 'all' || (' ' + li.dataset.themes + ' ').indexOf(' ' + area + ' ') >= 0; if (on) n++;
        li.hidden = !on || (!all && n > LIMIT);
      });
      g.hidden = !n;
      var b = g.querySelector('.lp-all'); b.hidden = all || n <= LIMIT; b.textContent = tr ? 'Hepsini göster (' + n + ')' : 'Show all ' + n;
    });
  }
  function pick(a) { area = a; groups.forEach(function (g) { g.classList.toggle('is-all', a !== 'all'); }); list(); }
  filters.forEach(function (f) { f.addEventListener('click', function () { pick(f.dataset.f); }); });
  [].forEach.call(root.querySelectorAll('[data-area]'), function (a) { a.addEventListener('click', function () { pick(a.dataset.area); }); });
  list();
  if (small) [].forEach.call(root.querySelectorAll('.lp-acc > details[open]'), function (d) { d.open = false; });

  // old addresses: /lab/?area=fire#work, #publications, #c-...
  var q = (location.search.match(/[?&]area=([a-z]+)/) || [])[1];
  if (q && filters.some(function (f) { return f.dataset.f === q; })) pick(q);
  function hash() {
    var el = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    if (el.classList.contains('lp-group')) { el.classList.add('is-all'); list(); }
    el.scrollIntoView({ behavior: 'instant' });
  }
  window.addEventListener('hashchange', hash); hash();
  if (location.hash && 'ResizeObserver' in window) { // keep the target in place while photos above it load, until the visitor scrolls
    var ro = new ResizeObserver(hash), stop = function () { ro.disconnect(); }; ro.observe(root);
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { window.addEventListener(e, stop, { once: true, passive: true }); }); setTimeout(stop, 4000);
  }
  spy();
})();
