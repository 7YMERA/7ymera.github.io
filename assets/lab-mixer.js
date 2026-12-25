/* lab-mixer.js: the mixer on /lab/. Pick any two experiments from the table and mix them: 11 elements, 55 reactions.
 * Each element is a shape (a function that says where particle i of n sits at time t, in a -1..1 box). A mix swirls the two
 * clouds into the middle, flashes, then lets every particle drift between its place in shape A and its place in shape B.
 * Plain 2D canvas. Runs only while on screen; with reduced motion it draws the finished mix as a still. Found mixes: localStorage 'lab-mixes'. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('mixer'); if (!box) return;
  var cv = box.querySelector('canvas'), g = cv.getContext('2d'); if (!g) return;
  var $ = function (s) { return box.querySelector(s); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
  function h(n) { n = sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
  function rot(x, y, z, a) { return [x * cos(a) + z * sin(a), y]; }
  // id, symbol, name, colour, first word, second word, shape
  var E = [
    ['orbit', 'Or', 'Orbit', '#7fe0ff', 'Orbital', 'halo', function (i, n, t) { var y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996 + t * .5; return i % 6 ? rot(cos(a) * r * .72, y * .72, sin(a) * r * .72, 0) : [cos(i + t) * 1.02, sin(i + t) * .3]; }],
    ['lab', 'Pa', 'Particle lab', '#cfe3ff', 'Dusty', 'cloud', function (i, n, t) { var a = h(i) * TAU + t * (.1 + h(i + 9) * .3), r = Math.pow(h(i + 3), .6); return [cos(a) * r, sin(a * 1.3) * r * .8]; }],
    ['glass', 'Gl', 'Glass lab', '#ffd27a', 'Ribbed', 'prism', function (i, n, t) { var c = i % 13, y = h(i) * 2 - 1; return [(c / 12 * 2 - 1) * .85 + sin(y * 5 + t + c) * .035, y * .75]; }],
    ['anatomy', 'An', 'Skyline anatomy', '#e3b14e', 'Exploded', 'tower', function (i, n, t) { var s = i % 5, w = .38 - s * .065, gap = .05 + .05 * (1 + sin(t * .9)); return [(h(i) * 2 - 1) * w + (i % 2 ? .4 : -.4), .85 - s * (.24 + gap) - h(i + 5) * .22]; }],
    ['lglass', 'Lq', 'Liquid glass', '#6aa8ff', 'Molten', 'lens', function (i, n, t) { var a = i / n * TAU * 5, k = .68 + .05 * sin(a * 3 + t * 2), c = cos(a), s = sin(a), q = Math.pow(Math.pow(Math.abs(c), 4) + Math.pow(Math.abs(s), 4), -.25); k *= .55 + .45 * Math.sqrt(h(i)); return [c * q * k, s * q * k]; }],
    ['tidepool', 'Td', 'Tidepool', '#4f93ff', 'Tidal', 'wave', function (i, n, t) { var x = h(i) * 2 - 1, dp = h(i + 2); return [x, .05 + dp * .8 + sin(x * 4 + t * 1.6) * .16 * (1 - dp)]; }],
    ['goride', 'Rd', 'KL Ride', '#ffb347', 'Midnight', 'ride', function (i, n, t) { var l = i % 8, u = (h(i) + t * .06 * (l % 2 ? 1 : -1)) % 1; u = (u + 1) % 1 * 2 - 1; var o = (l >> 1) / 3 * 1.5 - .75; return l % 2 ? [u, o + u * .12] : [o * 1.1 - u * .12, u * .85]; }],
    ['scorelab', 'Sc', 'Score lab', '#9be7d8', 'Humming', 'chorus', function (i, n, t) { var c = i % 24, k = .18 + .7 * Math.abs(sin(c * .55 + t * 1.7) * cos(c * .21 - t)); return [(c / 23 * 2 - 1) * .92, .7 - h(i) * k * 1.5]; }],
    ['sql-company', 'Sq', 'Company SQL', '#5fd0c0', 'Corporate', 'ledger', function (i, n, t) { var c = i % 24, r = Math.floor(i / 24) % 14; return [(c / 23 * 2 - 1) * .9, (r / 13 * 2 - 1) * .7 + (r === Math.floor(t * 3) % 14 ? -.03 : 0)]; }],
    ['sql-jom', 'Jq', 'Jom Al-Quran SQL', '#a8c8ff', 'Patient', 'archive', function (i, n, t) { var s = i % 7, u = h(i) * 2 - 1; return [u * .75 * (1 - s * .03), -.7 + s * .23 + Math.abs(u) * -.1 + sin(t + s) * .02]; }],
    ['atlas', 'Ja', 'Join Atlas', '#ffe2a6', 'Tangled', 'map', function (i, n, t) { var a = i % 11, b = (a * 3 + 1 + i % 2 * 4) % 11, u = h(i), p = function (k) { return [cos(k * 2.4 + t * .08) * (.3 + h(k) * .65), sin(k * 2.4 + t * .08) * (.3 + h(k + 4) * .55)]; }, A = p(a), B = p(b); if (i % 5 === 0) return [A[0] + (h(i + 1) - .5) * .1, A[1] + (h(i + 2) - .5) * .1]; return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]; }]
  ];
  var idx = {}; E.forEach(function (e, i) { idx[e[0]] = i; });
  var found = {}; try { (JSON.parse(localStorage.getItem('lab-mixes') || '[]')).forEach(function (k) { if (/^\d+-\d+$/.test(k)) found[k] = 1; }); } catch (e) { /* private mode */ }
  var a = 0, b = 3, next = 0, state = 'idle', ts = 0, T = 0, last = 0, raf = 0, vis = false, W = 0, H = 0, N = 0, X, Y, VX, VY, px = -9, py = -9;
  function key() { return Math.min(a, b) + '-' + Math.max(a, b); }
  function title() { var A = E[Math.min(a, b)], B = E[Math.max(a, b)]; return A[4] + ' ' + B[5]; }
  function sound(k) { var s = window.SFX; try { if (s && s.on && s[k]) s[k](); } catch (e) { /* fine */ } }
  function paint() {
    [['a', a], ['b', b]].forEach(function (p) {
      var el = $('[data-slot="' + p[0] + '"]'), e = E[p[1]];
      el.style.setProperty('--c', e[3]); el.querySelector('b').textContent = e[1]; el.querySelector('span').textContent = e[2];
      el.setAttribute('aria-label', 'Slot ' + p[0].toUpperCase() + ': ' + e[2] + '. Press to change it');
      var o = $('[data-go="' + p[0] + '"]'); o.dataset.open = e[0]; o.href = '#' + e[0]; o.querySelector('span').textContent = 'Open ' + e[2];
    });
    $('#rx-name').textContent = state === 'idle' ? E[a][1] + ' + ' + E[b][1] : title();
    $('#rx-sub').textContent = state === 'idle' ? 'Ready. Press Mix.' : E[a][2] + ' mixed with ' + E[b][2] + '.';
    var n = Object.keys(found).length; $('#rx-count').textContent = n + ' of 55 mixes found'; $('#rx-bar').style.transform = 'scaleX(' + n / 55 + ')';
    d.querySelectorAll('.el').forEach(function (x) { var i = idx[x.dataset.el]; x.classList.toggle('in', i === a || i === b); });
  }
  function size() {
    var r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 1.5); if (!r.width) return;
    W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; g.setTransform(q, 0, 0, q, 0, 0);
    var n = W < 600 ? 520 : 1100; if (n !== N) { N = n; X = new Float32Array(n); Y = new Float32Array(n); VX = new Float32Array(n); VY = new Float32Array(n); for (var i = 0; i < n; i++) { X[i] = h(i) * W; Y[i] = h(i + 7) * H; } }
    if (calm) still();
  }
  function target(i, t) {
    var half = N >> 1, inA = i < half, k = inA ? i : i - half, wide = W > H * 1.25;
    if (state === 'idle') { var s = Math.min(W * (wide ? .2 : .42), H * (wide ? .4 : .19)), p = E[inA ? a : b][6](k, half, t); return [wide ? W * (inA ? .27 : .73) + p[0] * s : W / 2 + p[0] * s, wide ? H * .47 + p[1] * s : H * (inA ? .22 : .61) + p[1] * s]; }
    if (state === 'swirl') { var u = Math.min(1, (t - ts) / 1.1), r = Math.min(W, H) * .42 * (1 - u * u) + 4, an = h(i) * TAU + u * u * 14; return [W / 2 + cos(an) * r * (.5 + h(i + 1) * .7), H * .47 + sin(an) * r * (.5 + h(i + 1) * .7)]; }
    var S = Math.min(W * .42, H * .43), A = E[a][6](i, N, t), B = E[b][6](i, N, t), m = .5 - .5 * cos((t - ts) * .55 + h(i) * 1.6); m = m * m * (3 - 2 * m);
    return [W / 2 + (A[0] + (B[0] - A[0]) * m) * S, H * .47 + (A[1] + (B[1] - A[1]) * m) * S];
  }
  function draw() {
    g.globalCompositeOperation = 'source-over'; g.fillStyle = calm ? '#050d1c' : 'rgba(5,13,28,.36)'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    for (var c = 0; c < 2; c++) { g.fillStyle = E[c ? b : a][3]; for (var i = 0; i < N; i++) { if ((state === 'idle' ? (i >= N >> 1 ? 1 : 0) : i % 2) !== c) continue; var s = 1.3 + h(i + 11) * 1.7; g.globalAlpha = .45 + h(i + 13) * .55; g.fillRect(X[i], Y[i], s, s); } }
    g.globalAlpha = 1;
    if (state === 'done') { var f = T - ts; if (f < .7 && !calm) { var R = f / .7, rg = g.createRadialGradient(W / 2, H * .47, 0, W / 2, H * .47, Math.max(8, R * W * .5)); rg.addColorStop(0, 'rgba(220,238,255,' + .55 * (1 - R) + ')'); rg.addColorStop(1, 'rgba(120,180,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, W, H); } }
    g.globalCompositeOperation = 'source-over';
  }
  function still() { if (!W) return; for (var i = 0; i < N; i++) { var p = target(i, 3); X[i] = p[0]; Y[i] = p[1]; } T = 3; draw(); }
  function loop(now) {
    raf = 0; if (!vis || d.hidden) return;
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now; T += dt;
    if (state === 'swirl' && T - ts > 1.1) { state = 'done'; ts = T; for (var j = 0; j < N; j++) { var an = h(j) * TAU, sp = 200 + h(j + 5) * 500; VX[j] = cos(an) * sp; VY[j] = sin(an) * sp; } sound('done'); paint(); }
    var k = state === 'swirl' ? 60 : 26, dmp = Math.exp(-dt * (state === 'swirl' ? 9 : 7));
    for (var i = 0; i < N; i++) {
      var p = target(i, T), dx = X[i] - px, dy = Y[i] - py, q = dx * dx + dy * dy, fx = (p[0] - X[i]) * k, fy = (p[1] - Y[i]) * k;
      if (q < 7000 && q > 1) { var z = 260000 / (q + 300); fx += dx * z / 12; fy += dy * z / 12; }
      VX[i] = (VX[i] + fx * dt) * dmp; VY[i] = (VY[i] + fy * dt) * dmp; X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
    }
    draw(); raf = requestAnimationFrame(loop);
  }
  function wake() { if (!calm && vis && !raf) { last = 0; raf = requestAnimationFrame(loop); } }
  function idle() { state = 'idle'; ts = T; paint(); if (calm) still(); wake(); }
  function mix() {
    var k = key(), fresh = !found[k]; found[k] = 1; try { localStorage.setItem('lab-mixes', JSON.stringify(Object.keys(found))); } catch (e) { /* private mode */ }
    if (calm) { state = 'done'; ts = 0; paint(); still(); } else { state = 'swirl'; ts = T; sound('lock'); paint(); wake(); }
    $('#rx-new').hidden = !fresh;
  }
  function put(i) { if (i === a || i === b) return; if (next) b = i; else a = i; next = 1 - next; sound('tick'); idle(); $('#rx-new').hidden = true; }
  $('#rx-mix').addEventListener('click', mix);
  $('#rx-shuffle').addEventListener('click', function () {
    var left = []; for (var i = 0; i < 11; i++) for (var j = i + 1; j < 11; j++) if (!found[i + '-' + j]) left.push([i, j]);
    var p = left.length ? left[Math.floor(Math.random() * left.length)] : [Math.floor(Math.random() * 5), 5 + Math.floor(Math.random() * 6)]; a = p[0]; b = p[1]; mix();
  });
  box.querySelectorAll('[data-slot]').forEach(function (s) { s.addEventListener('click', function () { var A = s.dataset.slot === 'a', v = A ? a : b; do { v = (v + 1) % 11; } while (v === (A ? b : a)); if (A) a = v; else b = v; $('#rx-new').hidden = true; sound('tick'); idle(); }); });
  d.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('[data-mix]'); if (!m) return;
    put(idx[m.dataset.mix]); var live = d.getElementById('mix-live'); live.textContent = E[idx[m.dataset.mix]][2] + ' is in the mixer.';
  });
  cv.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; });
  cv.addEventListener('pointerleave', function () { px = py = -9999; }); px = py = -9999;
  new IntersectionObserver(function (en) { vis = en[0].isIntersecting; wake(); }, { rootMargin: '60px' }).observe(cv);
  d.addEventListener('visibilitychange', wake); if (window.ResizeObserver) new ResizeObserver(size).observe(cv); size(); paint();
})();
