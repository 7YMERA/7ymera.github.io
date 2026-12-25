/* street.js: "Fix this street" on the home page. A Malaysian street drawn on one canvas; seven switches make it safe to walk and
 * bring the train. Every switch eases a value in P from 0 to 1 and the drawing follows. World units: 620 tall, as wide as the canvas needs.
 * Runs only on screen, at most 1.5x pixels. With reduced motion each switch redraws a still. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('street'); if (!box) return;
  var cv = box.querySelector('canvas'), g = cv.getContext('2d'); if (!g) return;
  var root = d.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var btns = [].slice.call(box.querySelectorAll('[data-fix]')), say = d.getElementById('st-say'), all = d.getElementById('st-all'), count = d.getElementById('st-count');
  var SAY = {
    path: 'Room for two people to walk side by side, or for a wheelchair to pass a pram.',
    cross: 'The crossing sits at pavement height, so cars climb to you instead of you stepping down to them.',
    slow: 'At 30, a driver has time to see you and stop.',
    trees: 'It is 33 degrees outside. Shade decides whether anyone walks.',
    bus: 'The bus stops waiting behind the cars, so it is worth waiting for.',
    bike: 'A lane of their own, away from the traffic.',
    train: 'One full train carries what would take hundreds of cars.'
  };
  var KEYS = Object.keys(SAY), P = {}, on = {}; KEYS.forEach(function (k) { P[k] = 0; on[k] = false; });
  function h(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
  function mod(x, m) { return ((x % m) + m) % m; }
  var W = 0, H = 0, S = 1, VW = 1200, t = 0, last = 0, raf = 0, vis = false;
  var cy = 0, bus = { x: -260, v: 95, L: 214 }, bikes = [0, 1, 2].map(function (i) { return { x: i * 420, v: 85, L: 26 }; });   // cy: the crossing's own 11 s clock, which waits until the crossing is clear
  function keep() { return 10 - Math.round(3 * P.train + 2 * P.bus + P.bike); }
  function on2(x, L) { return x + L > VW * .5 - 56 && x < VW * .5 + 56; }
  function busy() { return cars.some(function (q, i) { return i < keep() && on2(q.x, q.big ? 124 : 104); }) || (P.bus > .3 && on2(bus.x, 214)) || (P.bike > .3 && bikes.some(function (b) { return on2(b.x - 13, 26); })); }
  // buses and bikes: wait at the line while people cross, unless already past it
  function roll(o, top, hold, x0, dt, wrap, back) { var front = x0 + o.L, stop = VW * .5 - 78, v = top; if (hold && front < stop + 6) v *= Math.max(0, Math.min(1, (stop - front) / 90)); o.v += (v - o.v) * Math.min(1, dt * 6); o.x += o.v * dt; if (o.x > wrap) o.x = back; }
  var cars = []; for (var c = 0; c < 10; c++) cars.push({ x: c * 190, lane: c % 2, v: 0, col: ['#d9dee8', '#2f4d86', '#8d97a8', '#b8452f', '#f1f3f7', '#33415c'][c % 6], big: c % 5 === 3 });
  function R(x, y, w, hh, r, f) { g.fillStyle = f; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, hh, r); else g.rect(x, y, w, hh); g.fill(); }
  function people() { return Math.round(2 + 6 * P.path + 5 * P.trees + 4 * P.cross + 3 * P.slow + 2 * P.bus + 2 * P.bike + 4 * P.train); }
  function person(x, y, k, i, move) {
    var sh = ['#e2573d', '#2f6fe0', '#f0b13c', '#138a78', '#7c5cc4', '#e9eef7'][i % 6], leg = move ? Math.sin(t * 7 + i * 2) * 4 : 0, sk = ['#8a5a3b', '#c08457', '#6e4630'][i % 3];
    g.save(); g.translate(x, y); g.scale(k, k);
    if (i % 9 === 4) { g.strokeStyle = '#1c2a44'; g.lineWidth = 3; g.beginPath(); g.arc(-1, -8, 8, 0, 7); g.stroke(); R(-7, -28, 13, 17, 5, sh); R(-3, -14, 14, 4, 2, '#1c2a44'); g.fillStyle = sk; g.beginPath(); g.arc(0, -34, 6, 0, 7); g.fill(); g.restore(); return; }
    g.strokeStyle = '#1c2a44'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-2, -15); g.lineTo(-2 + leg, 0); g.moveTo(2, -15); g.lineTo(2 - leg, 0); g.stroke();
    R(-7, -35, 14, 22, 6, sh); g.fillStyle = sk; g.beginPath(); g.arc(0, -41, 6.4, 0, 7); g.fill();
    if (i % 4 === 1) { g.fillStyle = sh; g.beginPath(); g.arc(0, -42, 8, Math.PI, 0); g.lineTo(8, -34); g.lineTo(-8, -34); g.fill(); g.fillStyle = sk; g.beginPath(); g.arc(1, -41, 4.6, 0, 7); g.fill(); }
    g.restore();
  }
  function train(y, dark) {
    var L = 620, x = mod(t * 170, VW + L + 500) - L, i, j;
    for (i = 0; i < 4; i++) { var cx = x + i * 154; R(cx, y - 40, 148, 38, i === 3 ? 14 : 5, '#f4f7fc'); R(cx + 3, y - 14, 142, 6, 2, '#ffb52e'); for (j = 0; j < 5; j++) R(cx + 10 + j * 27, y - 33, 20, 14, 3, dark ? '#ffe2a0' : '#2f5fae'); }
  }
  var paint3 = null; box._hook = function (f) { if (!paint3) { paint3 = f; VW = 1300; } if (W) draw(); };   // street-3d.js takes over the drawing
  function draw() {
    if (paint3) { paint3({ P: P, t: t, cy: cy, cars: cars, bus: bus, bikes: bikes, VW: VW, keep: keep(), people: people() }); return; }
    var dark = root.getAttribute('data-theme') === 'dark', i, x, y;
    g.setTransform(S, 0, 0, S, 0, 0);
    var sky = g.createLinearGradient(0, 0, 0, 400); sky.addColorStop(0, dark ? '#071430' : '#a9cdf7'); sky.addColorStop(1, dark ? '#1d3b78' : '#e8f2ff'); g.fillStyle = sky; g.fillRect(0, 0, VW, 620);
    // far skyline
    g.fillStyle = dark ? '#17306a' : '#bcd4f3'; for (i = 0; i < VW / 46; i++) g.fillRect(i * 46, 210 - h(i) * 80, 40, 200);
    var m = VW * .74; [[m - 26, 30], [m + 14, 30]].forEach(function (p) { g.fillRect(p[0], 70, 24, 200); g.fillRect(p[0] + 5, 46, 14, 40); g.fillRect(p[0] + 11, 16, 2, 40); }); g.fillRect(m - 4, 140, 20, 6);
    m = VW * .24; g.beginPath(); g.moveTo(m - 20, 260); g.lineTo(m - 12, 70); g.lineTo(m + 4, 22); g.lineTo(m + 14, 80); g.lineTo(m + 20, 260); g.fill();
    // viaduct and train
    if (P.train > .01) { y = 178 + (1 - P.train) * 240; g.fillStyle = dark ? '#8ea3c9' : '#8597b5'; for (i = 0; i < VW / 210 + 1; i++) g.fillRect(i * 210 + 60, y + 10, 18, 260); train(y, dark); g.fillStyle = dark ? '#a9bbdb' : '#9fb0cb'; g.fillRect(0, y - 2, VW, 15); }
    // shophouses with their five-foot way
    var hue = dark ? ['#39507f', '#2f6a78', '#7a6040', '#54609a', '#3f6f63'] : ['#f3d9a4', '#a9d5cf', '#f2b79c', '#c6d4ef', '#d5e3b5'];
    for (i = 0; i < VW / 118 + 1; i++) {
      x = i * 118; var top = 222 + h(i + 3) * 34, col = hue[i % 5];
      g.fillStyle = col; g.fillRect(x, top, 116, 404 - top); g.fillStyle = dark ? '#1b2a4c' : '#a5563d'; g.fillRect(x - 2, top - 9, 120, 11);
      for (var w = 0; w < 3; w++) R(x + 13 + w * 33, top + 24, 23, 40, 11, dark ? (h(i * 7 + w) > .4 ? '#ffd98a' : '#22335c') : '#5b7596');
      g.fillStyle = dark ? '#0d1833' : '#40536f'; g.fillRect(x + 8, 334, 100, 70); g.fillStyle = ['#1f6fd6', '#c8442b', '#0f7d6c', '#d18a12'][i % 4]; g.fillRect(x + 6, 316, 104, 18);
      g.fillStyle = col; g.fillRect(x, 334, 9, 70); g.fillRect(x + 107, 334, 9, 70);
    }
    // ground bands
    var pw = 20 + 44 * P.path, bk = 24 * P.bike, bs = 44 * P.bus, py = 404, ry = py + pw;
    g.fillStyle = dark ? '#27314a' : '#5a6475'; g.fillRect(0, ry, VW, 620 - ry);
    g.fillStyle = dark ? '#7f8ba6' : '#dccfb8'; g.fillRect(0, py, VW, pw); g.fillStyle = dark ? '#a3aec6' : '#b7a98f'; g.fillRect(0, ry - 4, VW, 5);
    if (P.path < .5) { g.globalAlpha = 1 - P.path * 2; g.fillStyle = dark ? '#1a2238' : '#7d725e'; for (i = 0; i < VW / 190; i++) { g.beginPath(); g.ellipse(i * 190 + 80, py + 13, 17, 4, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
    if (P.path > .02) { g.globalAlpha = P.path; g.fillStyle = '#f4bf36'; for (i = 0; i < VW / 14; i++) g.fillRect(i * 14, py + 10, 10, 4); g.globalAlpha = 1; }
    if (bk > 1) { g.fillStyle = dark ? '#1d6f64' : '#2b9c8a'; g.fillRect(0, ry, VW, bk); g.fillStyle = '#fff'; g.globalAlpha = P.bike * .8; for (i = 0; i < VW / 60; i++) g.fillRect(i * 60, ry + bk - 3, 34, 3); g.globalAlpha = 1; }
    if (bs > 1) { g.fillStyle = dark ? '#6d3327' : '#a94d38'; g.fillRect(0, ry + bk, VW, bs); g.fillStyle = '#fff'; g.fillRect(0, ry + bk + bs - 3, VW, 3); g.globalAlpha = P.bus * .85; g.font = '700 24px "Albert Sans",sans-serif'; for (i = 0; i < VW / 420 + 1; i++) g.fillText('BAS', i * 420 + 200, ry + bk + bs * .68); g.globalAlpha = 1; }
    var road = ry + bk + bs, rh = 596 - road, lh = rh / 2; g.fillStyle = dark ? '#c9d3e8' : '#f2f4f8'; for (i = 0; i < VW / 70 + 1; i++) g.fillRect(i * 70, road + lh - 2, 36, 4);
    g.fillStyle = dark ? '#7f8ba6' : '#dccfb8'; g.fillRect(0, 596, VW, 24); g.fillStyle = dark ? '#a3aec6' : '#b7a98f'; g.fillRect(0, 594, VW, 4);
    // crossing
    var zx = VW * .5 - 52; if (P.cross > .01) { g.globalAlpha = P.cross; g.fillStyle = dark ? '#8d5a3a' : '#c98352'; g.fillRect(zx - 12, ry, 128, 596 - ry); g.fillStyle = '#fff'; for (i = 0; i * 21 + ry < 590; i++) g.fillRect(zx, ry + 4 + i * 21, 104, 11); g.globalAlpha = 1; }
    // trees
    if (P.trees > .01) for (i = 0; i < VW / 150 + 1; i++) { x = i * 150 + 30; if (Math.abs(x - VW * .5) < 80) continue; var k = P.trees * (.85 + h(i) * .3); g.fillStyle = '#6b4a30'; g.fillRect(x - 4, 414 - 84 * k, 8, 84 * k); g.fillStyle = dark ? '#1f6048' : '#3d9560'; [[-24, -88, 26], [22, -92, 28], [0, -112, 32]].forEach(function (b) { g.beginPath(); g.arc(x + b[0] * k, 414 + b[1] * k + Math.sin(t + i) * 1.5, b[2] * k, 0, 7); g.fill(); }); }
    // walkers
    var walk = cy % 11 < 5 && P.cross > .5, n = people(), span = VW + 80;
    for (i = 0; i < n; i++) { if (P.cross > .5 && i % 7 === 3 && n > 6) continue; var dir = i % 2 ? 1 : -1, sp = 22 + h(i) * 20; person(mod(i * 173.3 + dir * sp * t, span) - 40, py + 16 + (i % 3) * (pw - 20) / 2.4, .92, i, true); }
    // bikes, bus
    if (P.bike > .3) for (i = 0; i < 3; i++) { x = bikes[i].x; y = ry + bk - 3; g.globalAlpha = P.bike; g.strokeStyle = dark ? '#eaf1ff' : '#15233f'; g.lineWidth = 3; [[-13], [13]].forEach(function (q) { g.beginPath(); g.arc(x + q[0], y - 8, 8, 0, 7); g.stroke(); }); g.beginPath(); g.moveTo(x - 13, y - 8); g.lineTo(x - 2, y - 20); g.lineTo(x + 13, y - 8); g.stroke(); R(x - 7, y - 44, 13, 22, 6, ['#ffb52e', '#e2573d', '#2f6fe0'][i]); g.fillStyle = '#8a5a3b'; g.beginPath(); g.arc(x + 2, y - 49, 6, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (P.bus > .3) { x = bus.x; y = ry + bk + bs - 8; g.globalAlpha = P.bus; R(x, y - 78, 214, 72, 10, '#c8442b'); for (i = 0; i < 6; i++) R(x + 12 + i * 32, y - 68, 26, 26, 4, dark ? '#ffe2a0' : '#dcebff'); g.fillStyle = '#15233f'; [44, 168].forEach(function (q) { g.beginPath(); g.arc(x + q, y - 5, 12, 0, 7); g.fill(); }); g.globalAlpha = 1; }
    // cars
    var kp = keep();
    for (i = 0; i < cars.length; i++) { var q = cars[i]; if (i >= kp) continue; y = road + lh * (q.lane + 1) - 8; if (rh < 78) y = 584 - (1 - q.lane) * 30; var L = q.big ? 124 : 104; if (q.x > VW + 20) continue; R(q.x, y - 30, L, 24, 8, q.col); R(q.x + 18, y - 50, L - 44, 26, 10, q.col); R(q.x + 24, y - 45, (L - 58) / 2, 16, 4, dark ? '#0f1c38' : '#33507d'); R(q.x + 28 + (L - 58) / 2, y - 45, (L - 58) / 2, 16, 4, dark ? '#0f1c38' : '#33507d'); g.fillStyle = '#10182b'; [24, L - 24].forEach(function (z) { g.beginPath(); g.arc(q.x + z, y - 5, 10, 0, 7); g.fill(); }); if (dark) { g.fillStyle = '#fff0bd'; g.fillRect(q.x + L - 5, y - 26, 6, 7); } }
    // people on the crossing, over the cars: the cars stop well before anyone steps out (step() holds them from 6.9 s of the 11 s cycle)
    if (P.cross > .5) for (i = 0; i < 4; i++) { var u = walk ? Math.min(1, (cy % 11) / 4.6) : 1, up = Math.floor(cy / 11) % 2, yy = up ? 600 - u * (600 - ry + 8) : ry - 8 + u * (600 - ry + 8); person(zx + 14 + i * 26, walk ? yy : (up ? ry - 6 : 606), 1.05, i * 2 + 4, walk); }
    // speed sign
    x = Math.min(VW - 60, VW * .5 + 150); g.fillStyle = '#6b7688'; g.fillRect(x - 3, 500, 6, 104); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 486, 27, 0, 7); g.fill(); g.strokeStyle = '#d2362b'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#111b30'; g.font = '800 25px "Bricolage Grotesque",sans-serif'; g.textAlign = 'center'; g.fillText(P.slow > .5 ? '30' : '60', x, 495); g.textAlign = 'left';
  }
  function step(dt) {
    if (P.cross < .5) cy = Math.floor(cy / 11) * 11 + 7;
    t += dt; KEYS.forEach(function (k) { P[k] += ((on[k] ? 1 : 0) - P[k]) * Math.min(1, dt * 4); });
    var nx = cy + dt; if (Math.floor(nx / 11) === Math.floor(cy / 11) || P.cross < .5 || !busy()) cy = nx;   // hold the start of a crossing until it is clear
    var walk = (cy % 11 < 5 || cy % 11 > 6.9) && P.cross > .5, kp = keep(), stop = VW * .5 - 78, len = Math.max(VW + 160, 1900);
    roll(bus, 95, walk, bus.x, dt, VW + 440, -260); bikes.forEach(function (b) { roll(b, 85, walk, b.x - 13, dt, VW + 60, -60); });
    cars.forEach(function (q, i) {
      var vmax = (230 - 120 * P.slow) * (1 + (i % 3) * .06), front = q.x + 110, gap = 1e9;
      cars.forEach(function (o, j) { if (j < kp && o !== q && o.lane === q.lane) { var z = mod(o.x - q.x, len); if (z < gap) gap = z; } });
      if (gap < 170) vmax *= Math.max(0, (gap - 125) / 45);
      if (walk && front < stop + 12) { var ds = stop - front; if (ds < 150) vmax *= Math.max(0, Math.min(1, ds / 150)); }
      if (front >= stop + 12 && q.x < VW * .5 + 60) vmax = Math.max(vmax, 105);   // never dawdle on the crossing
      q.v += (vmax - q.v) * Math.min(1, dt * 5); q.x += q.v * dt; if (q.x > len - 140) q.x -= len;
    });
  }
  function loop(now) { raf = 0; if (!vis || d.hidden) return; var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; step(dt); draw(); tally(); raf = requestAnimationFrame(loop); }
  function tally() { var n = people(); if (count.textContent !== String(n)) count.textContent = n; }
  box._cars = function () { return { walking: cy % 11 > .3 && cy % 11 < 4.8 && P.cross > .5, on: busy() ? 1 : 0 }; };
  function wake() { if (calm) { still(); return; } if (vis && !raf) { last = 0; raf = requestAnimationFrame(loop); } }
  function still() { KEYS.forEach(function (k) { P[k] = on[k] ? 1 : 0; }); t = 7; if (W) { draw(); tally(); } }
  function size() { var r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 1.5); if (!r.width) return; W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; S = H * q / 620; VW = paint3 ? 1300 : cv.width / S; if (calm) still(); else draw(); }
  function sync(msg) {
    var n = 0; btns.forEach(function (b) { var v = on[b.dataset.fix]; if (v) n++; b.setAttribute('aria-pressed', String(v)); });
    all.textContent = n === 7 ? 'Put it back' : 'Fix it all'; box.classList.toggle('done', n === 7);
    say.textContent = n === 7 ? 'That is the street I want to walk home on.' : msg || (n ? n + ' of 7 fixed.' : 'Right now it is built for cars. Start anywhere.'); if (calm) still();
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { var k = b.dataset.fix; on[k] = !on[k]; try { if (window.SFX && SFX.on) SFX[on[k] ? 'lock' : 'tick'](); } catch (e) { /* fine */ } sync(on[k] ? SAY[k] : ''); }); });
  all.addEventListener('click', function () { var full = KEYS.every(function (k) { return on[k]; }); KEYS.forEach(function (k) { on[k] = !full; }); try { if (window.SFX && SFX.on) SFX.done(); } catch (e) { /* fine */ } sync(); });
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; wake(); }, { rootMargin: '80px' }).observe(cv);
  d.addEventListener('visibilitychange', wake); new MutationObserver(function () { if (W && !raf) draw(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (window.ResizeObserver) new ResizeObserver(size).observe(cv); size(); sync();
})();
