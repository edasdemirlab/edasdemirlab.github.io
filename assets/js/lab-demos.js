/* Small optimization examples on the lab page. Every example is solved in the browser with toy data.
   fire: all orders are enumerated. uav: all orders are enumerated. front: a small evolutionary algorithm. bus: all assignments are enumerated. */
(function () {
  var C = { bg: '#0a3540', line: '#5f8f99', soft: 'rgba(255,255,255,.14)', white: '#fff', gold: '#e9b949', red: '#e2623f', teal: '#7fc4cf' };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tr = document.documentElement.lang === 'tr';
  function t(en, turkish) { return tr ? turkish : en; }
  function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }

  // Canvas with a fixed drawing space of W x H units.
  function stage(root, W, H) {
    var cv = root.querySelector('canvas'), g = cv.getContext('2d'), s = { W: W, H: H, g: g, cv: cv, draw: function () {} };
    s.fit = function () {
      var w = cv.clientWidth; if (!w) return; // closed block
      var d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d);
      s.k = cv.width / W; s.px = W / w; // s.px: drawing units in one screen pixel
      g.setTransform(s.k, 0, 0, s.k, 0, 0); s.draw();
    };
    s.clear = function () { g.fillStyle = C.bg; g.fillRect(0, 0, W, H); };
    s.dot = function (p, r, fill, stroke, lw) {
      g.beginPath(); g.arc(p[0], p[1], r, 0, 7);
      if (fill) { g.fillStyle = fill; g.fill(); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); }
    };
    s.path = function (pts, color, lw, dash) {
      g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
      g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]);
    };
    s.text = function (str, x, y, color, align, size) {
      g.fillStyle = color || C.white; g.textAlign = align || 'left'; g.textBaseline = 'middle';
      g.font = '500 ' + Math.max(size || 15, 12.5 * s.px) + 'px Inter, sans-serif'; g.fillText(str, x, y);
    };
    s.drone = function (p) {
      var r = 11; s.path([[p[0] - r, p[1] - r], [p[0] + r, p[1] + r]], C.white, 3); s.path([[p[0] - r, p[1] + r], [p[0] + r, p[1] - r]], C.white, 3);
      [[-r, -r], [r, r], [-r, r], [r, -r]].forEach(function (q) { s.dot([p[0] + q[0], p[1] + q[1]], 5, C.bg, C.white, 2); });
    };
    return s;
  }
  // One animation at a time per example. It stops at the end.
  function player() {
    var id = 0;
    return function (ms, frame, done) {
      cancelAnimationFrame(id);
      if (still) { frame(1); if (done) done(); return; }
      var t0 = performance.now();
      (function step(now) {
        var u = Math.min(1, Math.max(0, (now - t0) / ms)); frame(u);
        if (u < 1) id = requestAnimationFrame(step); else if (done) done();
      })(t0);
    };
  }
  function along(pts, d) { // point at distance d on a polyline
    for (var i = 1; i < pts.length; i++) {
      var l = dist(pts[i - 1], pts[i]);
      if (d <= l) { var u = l ? d / l : 0; return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; }
      d -= l;
    }
    return pts[pts.length - 1];
  }
  function permute(n, visit) { // calls visit(order) for every order of 0..n-1
    var a = [], used = [];
    (function rec() {
      if (a.length === n) { visit(a); return; }
      for (var i = 0; i < n; i++) if (!used[i]) { used[i] = 1; a.push(i); rec(); a.pop(); used[i] = 0; }
    })();
  }

  var demos = {};

  /* Wildfire. Two UAVs, seven burning cells. A cell not reached before its deadline spreads to its neighbors.
     Value kept = area value that did not burn. */
  demos.fire = function (root) {
    var N = 15, M = 10, z = 52, s = stage(root, N * z, M * z), play = player(), out = root.querySelector('output');
    var base = [7.5 * z, 9.5 * z], V = 150, SERVICE = 0.35;
    var fires = [ // column, row, deadline, value of the cell and its neighbors
      { c: 5, r: 7, due: 1.5, v: 6 }, { c: 9, r: 6, due: 3.2, v: 8 }, { c: 2, r: 5, due: 2.6, v: 16 }, { c: 12, r: 4, due: 2.8, v: 18 },
      { c: 6, r: 3, due: 5, v: 11 }, { c: 10, r: 1, due: 4.2, v: 14 }, { c: 3, r: 1, due: 7.8, v: 12 }];
    fires.forEach(function (f) { f.p = [(f.c + 0.5) * z, (f.r + 0.5) * z]; });
    var total = fires.reduce(function (a, f) { return a + f.v; }, 0);
    function run(routes) { // arrival time at every fire and value kept
      var arr = [], kept = 0, end = 0;
      routes.forEach(function (rt) {
        var p = base, time = 0;
        rt.forEach(function (i) { time += dist(p, fires[i].p) / V; arr[i] = time; if (time <= fires[i].due) kept += fires[i].v; time += SERVICE; p = fires[i].p; });
        end = Math.max(end, time);
      });
      return { routes: routes, arr: arr, kept: kept, end: end };
    }
    function nearest() {
      var left = fires.map(function (f, i) { return i; }), pos = [base, base], time = [0, 0], rt = [[], []];
      while (left.length) {
        var u = time[0] <= time[1] ? 0 : 1;
        left.sort(function (a, b) { return dist(pos[u], fires[a].p) - dist(pos[u], fires[b].p); });
        var i = left.shift(); time[u] += dist(pos[u], fires[i].p) / V + SERVICE; pos[u] = fires[i].p; rt[u].push(i);
      }
      return run(rt);
    }
    function best() {
      var b = null;
      permute(fires.length, function (a) {
        for (var k = 0; k <= a.length; k++) { var x = run([a.slice(0, k), a.slice(k)]); if (!b || x.kept > b.kept || (x.kept === b.kept && x.end < b.end)) b = x; }
      });
      return b;
    }
    var plans = { near: nearest() }, plan, now = 0;
    function percent(p) {
      var value = Math.round(100 * p.kept / total);
      return tr ? '%' + value : value + '%';
    }
    s.draw = function () {
      var g = s.g; s.clear();
      for (var c = 0; c < N; c++) for (var r = 0; r < M; r++) {
        g.fillStyle = ((c * 7 + r * 13 + c * r) % 5) < 2 ? '#134653' : '#103f4b'; g.fillRect(c * z + 1.5, r * z + 1.5, z - 3, z - 3);
      }
      if (!plan) return;
      fires.forEach(function (f, i) {
        var a = plan.arr[i], late = a > f.due, out2 = now >= a, x = f.c * z, y = f.r * z;
        if (late && now > f.due) { // the fire spreads to the four neighbors
          var grow = Math.min(1, (now - f.due) / 0.8); g.globalAlpha = grow; g.fillStyle = '#7d3524';
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (q) { g.fillRect(x + q[0] * z + 1.5, y + q[1] * z + 1.5, z - 3, z - 3); }); g.globalAlpha = 1;
        }
        g.fillStyle = late && now > f.due ? '#7d3524' : (out2 ? C.teal : C.red); g.fillRect(x + 1.5, y + 1.5, z - 3, z - 3);
        if (!out2 && now < f.due) { // time left
          g.beginPath(); g.moveTo(f.p[0], f.p[1]); g.arc(f.p[0], f.p[1], 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - now / f.due)); g.closePath(); g.fillStyle = C.gold; g.fill();
        }
      });
      plan.routes.forEach(function (rt) {
        var p = base, time = 0, pts = [base], q = base;
        rt.some(function (i) {
          var leg = dist(p, fires[i].p) / V;
          if (now < time + leg) { var u = Math.max(0, (now - time) / leg); q = [p[0] + (fires[i].p[0] - p[0]) * u, p[1] + (fires[i].p[1] - p[1]) * u]; pts.push(q); return true; }
          time += leg + SERVICE; p = q = fires[i].p; pts.push(p); return now < time;
        });
        s.path(pts, 'rgba(255,255,255,.55)', 2.5, [2, 8]); s.drone(q);
      });
      s.dot(base, 9, C.white);
    };
    function show(key) {
      if (key === 'best' && !plans.best) plans.best = best();
      plan = plans[key];
      root.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.value === key)); });
      out.textContent = t('Value saved', 'Korunan değer') + ' · ' +
        t('Nearest fire ', 'En yakın yangın ') + percent(plans.near) +
        (plans.best ? ' · ' + t('Best plan ', 'En iyi plan ') + percent(plans.best) : '');
      play(plan.end * 700, function (u) { now = plan.end * u; s.draw(); });
    }
    root.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { show(b.value); }); });
    return { fit: s.fit, start: function () { if (!plan) show('near'); } };
  };

  /* UAV. Visit targets, collect information, keep the time in the radar areas under a limit. */
  demos.uav = function (root) {
    var s = stage(root, 780, 520), play = player(), out = root.querySelector('output'), input = root.querySelector('input');
    var base = [70, 450], T = [[190, 250], [330, 400], [330, 130], [480, 265], [600, 420], [640, 110], [715, 270]], info = [5, 4, 7, 9, 6, 10, 8];
    var radar = [{ p: [440, 200], r: 125 }, { p: [655, 235], r: 105 }], MAXLEN = 1750, U = 0, best = {};
    function inside(a, b) { // length of the leg a-b inside radar areas (sampled)
      var L = dist(a, b), n = Math.ceil(L / 6), k = 0;
      for (var i = 0; i < n; i++) { var u = (i + 0.5) / n, x = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (radar.some(function (q) { return dist(q.p, x) < q.r; })) k++; }
      return L * k / n;
    }
    var P = T.concat([base]), n = T.length, D = P.map(function (a) { return P.map(function (b) { return dist(a, b); }); }), R = P.map(function (a) { return P.map(function (b) { return inside(a, b); }); });
    function solve(limit) {
      if (best[limit]) return best[limit];
      var b = { v: -1 }, o = [], used = [];
      (function rec(at, len, risk, v) {
        if (len + D[at][n] <= MAXLEN && risk + R[at][n] <= limit) { var L = len + D[at][n]; if (v > b.v || (v === b.v && L < b.len)) b = { v: v, len: L, risk: risk + R[at][n], order: o.slice() }; }
        for (var j = 0; j < n; j++) if (!used[j] && len + D[at][j] <= MAXLEN && risk + R[at][j] <= limit) { used[j] = 1; o.push(j); rec(j, len + D[at][j], risk + R[at][j], v + info[j]); o.pop(); used[j] = 0; }
      })(n, 0, 0, 0);
      return (best[limit] = b);
    }
    var sum = info.reduce(function (a, b) { return a + b; }, 0), sol;
    s.draw = function () {
      s.clear();
      radar.forEach(function (q) { s.dot(q.p, q.r, 'rgba(226,98,63,.16)', 'rgba(226,98,63,.75)', 1.5); s.dot(q.p, q.r * 0.55, null, 'rgba(226,98,63,.4)', 1.5); s.dot(q.p, 4, C.red); });
      if (!sol) return;
      var pts = [base].concat(sol.order.map(function (i) { return T[i]; }), [base]), d = sol.len * U, q = along(pts, d), run = 0, seen = {}, done = [base];
      for (var i = 1; i < pts.length; i++) { run += dist(pts[i - 1], pts[i]); if (run <= d + 0.01) { done.push(pts[i]); if (i < pts.length - 1) seen[sol.order[i - 1]] = 1; } else break; }
      s.path(pts, 'rgba(255,255,255,.22)', 2, [2, 8]); s.path(done.concat([q]), C.gold, 3.5);
      T.forEach(function (p, i) { s.dot(p, 7 + info[i], seen[i] ? C.gold : C.bg, seen[i] ? C.gold : C.teal, 2.5); });
      s.dot(base, 9, C.white); if (sol.order.length) s.drone(q);
    };
    function show() {
      sol = solve(+input.value);
      out.textContent = t('Information collected: ', 'Toplanan bilgi: ') + (tr ? '%' : '') + Math.round(100 * sol.v / sum) + (tr ? '' : '%');
      play(3200, function (u) { U = u; s.draw(); });
    }
    input.addEventListener('input', show);
    return { fit: s.fit, start: show };
  };

  /* Trade-offs. A small evolutionary algorithm with a reference point. Two objectives, both minimized. */
  demos.front = function (root) {
    var s = stage(root, 780, 520), play = player(), ref = [0.35, 0.3], pop = [], X0 = 80, Y0 = 455, SX = 640, SY = 400, last = 0, K = 6;
    function f(x) { var h = 0; for (var i = 1; i < K; i++) h += x[i]; h = 1 + 5 * h / (K - 1); return [x[0], h * (1 - Math.sqrt(x[0] / h))]; }
    function at(o) { return [X0 + o[0] * SX, Y0 - o[1] / 1.25 * SY]; }
    function make(x) { return { x: x, o: f(x) }; }
    function seed() { pop = []; for (var i = 0; i < 28; i++) { var x = [Math.random()]; for (var j = 1; j < K; j++) x.push(0.1 + Math.random() * 0.35); pop.push(make(x)); } }
    function dominates(a, b) { return a.o[0] <= b.o[0] && a.o[1] <= b.o[1] && (a.o[0] < b.o[0] || a.o[1] < b.o[1]); }
    function generation() {
      var all = pop.slice();
      pop.forEach(function (p) {
        var q = pop[Math.floor(Math.random() * pop.length)];
        all.push(make(p.x.map(function (v, i) { var w = Math.random() < 0.5 ? v : q.x[i]; if (Math.random() < 0.35) w += (Math.random() - 0.5) * 0.14; return Math.min(1, Math.max(0, w)); })));
      });
      all.forEach(function (a) { a.rank = 0; all.forEach(function (b) { if (dominates(b, a)) a.rank++; }); a.d = Math.max(a.o[0] - ref[0], (a.o[1] - ref[1])); });
      // keep spread: a point very close to a better one goes to the end of the list
      all.sort(function (a, b) { return a.rank - b.rank || a.d - b.d; });
      var keep = [], rest = [];
      all.forEach(function (a) { (keep.some(function (b) { return Math.abs(a.o[0] - b.o[0]) + Math.abs(a.o[1] - b.o[1]) < 0.012; }) ? rest : keep).push(a); });
      pop = keep.concat(rest).slice(0, 28);
    }
    s.draw = function () {
      var g = s.g, i; s.clear();
      s.path([[X0, 40], [X0, Y0], [X0 + SX + 20, Y0]], C.line, 2);
      s.text(t('Distance', 'Mesafe'), X0 + SX + 18, Y0 + 28, '#c5dde1', 'right'); s.text(t('Threat', 'Tehdit'), X0 + 12, 44, '#c5dde1');
      var fr = []; for (i = 0; i <= 60; i++) fr.push(at([i / 60, 1 - Math.sqrt(i / 60)])); s.path(fr, 'rgba(255,255,255,.35)', 2, [3, 8]);
      pop.forEach(function (p) { var q = at(p.o); if (q[1] > 20) s.dot(q, 7, C.gold, C.bg, 1.5); });
      var r = at(ref); s.dot(r, 15, 'rgba(226,98,63,.25)', C.red, 3); s.dot(r, 4, C.white);
    };
    function go(fresh) { if (fresh) seed(); last = 0; play(5200, function (u) { var n = Math.floor(u * 90); while (last < n) { generation(); last++; } s.draw(); }); }
    var drag = false;
    function move(e) {
      var b = s.cv.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * s.W, y = (e.clientY - b.top) / b.height * s.H;
      ref = [Math.min(0.95, Math.max(0.03, (x - X0) / SX)), Math.min(1.15, Math.max(0.03, (Y0 - y) / SY * 1.25))]; s.draw();
    }
    s.cv.addEventListener('pointerdown', function (e) { drag = true; s.cv.setPointerCapture(e.pointerId); move(e); });
    s.cv.addEventListener('pointermove', function (e) { if (drag) move(e); });
    s.cv.addEventListener('pointerup', function () { if (drag) { drag = false; go(false); } });
    s.cv.addEventListener('pointercancel', function () { drag = false; });
    root.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { ref = b.value.split(',').map(Number); go(true); }); });
    return { fit: s.fit, start: function () { go(true); } };
  };

  /* Buses. Pickup points, three buses, open routes that end at the workplace. Overbooking is allowed.
     The list of best trade-offs (distance, standing passengers) is found by checking every assignment. */
  demos.bus = function (root) {
    var s = stage(root, 780, 520), play = player(), out = root.querySelector('output'), input = root.querySelector('input'), U = 1, front = [], cur;
    var work = [660, 265], P = [[80, 110], [215, 60], [160, 250], [330, 165], [90, 420], [265, 455], [400, 330], [480, 90], [520, 455]], q = [14, 9, 12, 10, 13, 8, 11, 12, 9], SEATS = 34, n = P.length, full = 1 << n;
    function solve() {
      var cost = new Float64Array(full), path = [], load = new Int16Array(full), dp = [], i, j, m;
      for (m = 0; m < full; m++) dp.push(new Float64Array(n).fill(1e9)); // dp[m][i]: shortest path that ends at i, then goes to work
      var from = dp.map(function () { return new Int8Array(n).fill(-1); });
      for (i = 0; i < n; i++) dp[1 << i][i] = 0;
      for (m = 1; m < full; m++) {
        for (i = 0; i < n; i++) if (m >> i & 1) { load[m] += q[i]; for (j = 0; j < n; j++) if (!(m >> j & 1)) { var v = dp[m][i] + dist(P[i], P[j]), k = m | 1 << j; if (v < dp[k][j]) { dp[k][j] = v; from[k][j] = i; } } }
        var b = 1e9, e = 0; for (i = 0; i < n; i++) if (m >> i & 1 && dp[m][i] + dist(P[i], work) < b) { b = dp[m][i] + dist(P[i], work); e = i; }
        cost[m] = b; var r = [], x = m, y = e; while (y >= 0) { r.unshift(y); var pr = from[x][y]; x ^= 1 << y; y = pr; } path[m] = r;
      }
      function stand(a) { return Math.max(0, load[a] - SEATS); }
      var byStand = {}, all = full - 1;
      for (var a = 1; a < full; a++) if (a & 1) for (var rest = all ^ a, c = rest; ; c = (c - 1) & rest) { // buses a, c, d
        var d = rest ^ c; if (c >= d) { var S = stand(a) + stand(c) + stand(d), L = cost[a] + cost[c] + cost[d]; if (!byStand[S] || L < byStand[S].L - 1e-9) byStand[S] = { S: S, L: L, r: [a, c, d] }; }
        if (!c) break;
      }
      var bestL = 1e9; Object.keys(byStand).map(Number).sort(function (u, w) { return u - w; }).forEach(function (S) { if (byStand[S].L < bestL - 1e-6) { bestL = byStand[S].L; front.push(byStand[S]); } });
      front.forEach(function (o) { o.routes = o.r.filter(Boolean).map(function (m2) { return path[m2]; }); });
    }
    var col = [C.gold, C.teal, '#f08a6a'];
    s.draw = function () {
      s.clear(); if (!cur) return;
      cur.routes.forEach(function (r, i) {
        var pts = r.map(function (k) { return P[k]; }).concat([work]), len = 0; for (var k = 1; k < pts.length; k++) len += dist(pts[k - 1], pts[k]);
        s.path(pts, 'rgba(255,255,255,.16)', 3); var d = len * U, done = [pts[0]], run = 0;
        for (k = 1; k < pts.length; k++) { run += dist(pts[k - 1], pts[k]); if (run <= d + 0.01) done.push(pts[k]); else break; }
        var h = along(pts, d); s.path(done.concat([h]), col[i], 4);
        if (U < 1) { s.g.fillStyle = C.white; s.g.fillRect(h[0] - 12, h[1] - 7, 24, 14); }
      });
      P.forEach(function (p, i) { s.dot(p, 6 + q[i] * 0.7, C.bg, C.white, 2.5); });
      s.g.fillStyle = C.white; s.g.fillRect(work[0] - 20, work[1] - 20, 40, 40); s.text(t('Workplace', 'İş yeri'), 770, work[1] - 40, C.white, 'right');
    };
    function show() {
      cur = front[+input.value]; var km = Math.round(100 * (cur.L / front[front.length - 1].L - 1));
      out.textContent = t('Standing passengers: ' + cur.S + ' · Extra distance: ' + km + '%', 'Ayakta yolcu sayısı: ' + cur.S + ' · Ek mesafe: %' + km);
      play(2200, function (u) { U = u; s.draw(); });
    }
    input.addEventListener('input', show);
    return { fit: s.fit, start: function () { solve(); input.max = front.length - 1; input.value = 0; show(); } };
  };

  var roots = [].slice.call(document.querySelectorAll('[data-demo]'));
  roots.forEach(function (r) {
    var d = demos[r.dataset.demo](r), started = false; d.fit(); r.addEventListener('demo-show', d.fit); window.addEventListener('resize', d.fit);
    r.classList.add('is-ready');
    if (!('IntersectionObserver' in window)) { d.start(); return; }
    function start() {
      if (started) return;
      started = true;
      io.disconnect();
      d.start();
    }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) start(); }); }, { threshold: 0.35 });
    // Activate controls immediately even when the observer callback is still queued.
    ['focusin', 'pointerdown', 'click'].forEach(function (event) {
      r.addEventListener(event, start, { capture: true, once: true });
    });
    io.observe(r);
  });
})();
