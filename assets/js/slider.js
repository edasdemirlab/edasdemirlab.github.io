/* Photo slider: arrows, pause button and a new photo every 6 seconds. Swiping is native scrolling.
   It waits while the mouse or the keyboard is on it, and does not start by itself with reduced motion. */
(function () {
  [].forEach.call(document.querySelectorAll('.sld'), function (root) {
    var track = root.querySelector('.sld__track'), n = track.children.length, bar = root.querySelector('.sld__bar'), pb = root.querySelector('.sld__play');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches, on = !still && !root.closest('.lab'), hold = false;
    if (n < 2) return; bar.hidden = false;
    function at() { return Math.round(track.scrollLeft / track.clientWidth); }
    var counter = root.querySelector('.slide-count');
    function count(i) { if (counter) counter.textContent = (i+1) + ' / ' + n; }
    count(0);
    function go(d) { track.scrollTo({ left: (at() + d + n) % n * track.clientWidth, behavior: still ? 'auto' : 'smooth' }); }
    function set(v) { on = v; root.classList.toggle('is-on', on); pb.setAttribute('aria-label', on ? pb.dataset.pause : pb.dataset.play); }
    pb.addEventListener('click', function () { set(!on); if (on && root.closest('.lab')) { hold = false; go(1); } });
    [].forEach.call(root.querySelectorAll('[data-go]'), function (b) { b.addEventListener('click', function () { set(false); go(+b.dataset.go); }); });
    track.addEventListener('pointerdown', function () { set(false); });
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); set(false); go(e.key === 'ArrowRight' ? 1 : -1); } });
    root.addEventListener('mouseenter', function () { hold = true; }); root.addEventListener('mouseleave', function () { hold = false; });
    root.addEventListener('focusin', function () { hold = true; }); root.addEventListener('focusout', function () { hold = false; });
    var k = 0; new ResizeObserver(function () { track.scrollTo({ left: k * track.clientWidth, behavior: 'instant' }); }).observe(track);
    track.addEventListener('scroll', function () { clearTimeout(track._t); track._t = setTimeout(function () { k = at(); count(k); }, 150); }, { passive: true });
    setInterval(function () { if (on && !hold && !document.hidden) go(1); }, 6000);
    set(on);
  });
})();
