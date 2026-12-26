/* lab-reactor.js: the nuclear reactor on /lab/. A toy, not a simulator: the lever lifts the control rods, neutrons multiply, the water glows blue
 * (Cherenkov light), steam turns the turbine and Kuala Lumpur lights up. Heat pushes back on the reaction, so it settles by itself, as real
 * water reactors are designed to; run it too hot and the rods drop on their own. One 2D canvas, drawn only while on screen; a still with reduced motion. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('reactor'); if (!box) return;
  var cv = box.querySelector('canvas'), g = cv.getContext('2d'); if (!g) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, lever = d.getElementById('nk-rods'), scram = d.getElementById('nk-scram'), mw = d.getElementById('nk-mw'), say = d.getElementById('nk-say'), auto = d.getElementById('nk-auto');
  var TAU = Math.PI * 2, W = 0, H = 0, S = 1, tall = false, VW = 1200, VH = 540, raf = 0, vis = false, last = 0, t = 0, spin = 0, trainX = 0;
  var rods = 0, want = 0, n = .02, heat = 0, lock = 0, stage = -1, N = [];
  function h(k) { k = Math.sin(k * 127.1 + 311.7) * 43758.5453; return k - Math.floor(k); }
  for (var i = 0; i < 90; i++) N.push({ x: h(i), y: h(i + 5), a: h(i + 9) * TAU, s: .25 + h(i + 3) * .5 });
  var LINES = ['The rods are in. Nothing is happening, which is the point of them.', 'It has started. One split atom frees two or three neutrons, and they go looking for more.', 'That blue is real physics: particles outrunning light in water. It is called Cherenkov light.', 'The first lights are on. What comes out of the tower is water vapour, not smoke.', 'The trains are running. No carbon from the reactor, day or night.', 'All of Kuala Lumpur, from a few rods of metal. This is why I love it.'];
  function step(dt) {
    t += dt; if (lock > 0) { lock -= dt; want = 0; if (lock <= 0) { lever.disabled = false; tell(); } }
    rods += (want - rods) * Math.min(1, dt * (lock > 0 ? 7 : 1.8));
    var goal = Math.max(.015, Math.pow(rods, 1.35) * 1.08 - heat * .06); n += (goal - n) * Math.min(1, dt * (goal > n ? .9 : 1.7)); heat += ((n > .92 ? 1.25 : n) - heat) * dt * .16;
    if (heat > 1.06 && lock <= 0) drop('Too hot for too long, so the rods dropped by themselves. That is what they are for.');
    spin += dt * n * 13; trainX += dt * (n > .55 ? Math.min(1, (n - .55) * 5) : 0) * 150;
    N.forEach(function (p, k) { p.x += Math.cos(p.a) * p.s * dt * (.35 + n); p.y += Math.sin(p.a) * p.s * dt * (.35 + n); if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) { p.x = .2 + h(k + t) * .6; p.y = .35 + h(k + t * 2) * .55; p.a = h(k + t * 3) * TAU; } });
  }
  function fill() { lever.style.setProperty('--v', lever.value + '%'); }
  function drop(msg) { lock = 2.6; want = 0; lever.value = 0; fill(); lever.disabled = true; stage = -1; say.textContent = msg; try { if (window.SFX && SFX.on) SFX.lock(); } catch (e) { /* fine */ } }
  function tell() { var s = n < .05 ? 0 : n < .2 ? 1 : n < .36 ? 2 : n < .58 ? 3 : n < .84 ? 4 : 5; if (lock <= 0 && s !== stage) { stage = s; say.textContent = LINES[s]; } var v = n < .05 ? 0 : Math.round(n * 1200 / 10) * 10, m = v.toLocaleString('en-GB'); if (mw.textContent !== m) mw.textContent = m; }
  function rr(x, y, w, hh, r, f) { g.fillStyle = f; g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, hh, r); else g.rect(x, y, w, hh); g.fill(); }
  function core(x, y, w, hh) {
    rr(x - 14, y - 6, w + 28, hh + 20, 26, '#5d6d88'); rr(x - 6, y + 2, w + 12, hh + 4, 20, '#93a4bf');
    var wa = g.createLinearGradient(0, y, 0, y + hh); wa.addColorStop(0, '#062048'); wa.addColorStop(1, '#03122e'); rr(x, y + 8, w, hh - 10, 16, wa);
    g.save(); g.beginPath(); g.rect(x, y - 70, w, hh + 68); g.clip(); g.globalCompositeOperation = 'lighter';
    var cx = x + w / 2, cy = y + hh * .64, G = Math.min(1, n), gl = g.createRadialGradient(cx, cy, 6, cx, cy, w * .62); gl.addColorStop(0, 'rgba(120,225,255,' + (.04 + .92 * G) + ')'); gl.addColorStop(.42, 'rgba(24,120,255,' + .66 * G + ')'); gl.addColorStop(1, 'rgba(0,40,160,0)'); g.fillStyle = gl; g.fillRect(x, y + 8, w, hh - 10); g.globalCompositeOperation = 'source-over';
    var c = 9, cw = w * .78 / c, fx = x + w * .11, fy = y + hh * .4, fh = hh * .5;
    for (var k = 0; k < c; k++) { var X = fx + k * cw; if (k % 2 === 0) { rr(X + 2, fy, cw - 5, fh, 3, '#1d3357'); for (var q = 0; q < 9; q++) { g.fillStyle = 'rgba(' + Math.round(70 + 180 * G) + ',' + Math.round(110 + 140 * G) + ',255,' + (.35 + .65 * G) + ')'; g.fillRect(X + 5, fy + 4 + q * (fh - 6) / 9, cw - 11, (fh - 6) / 9 - 3); } } else { var up = rods * fh * .96; rr(X + 5, y - 60 - up * .4, cw - 11, 62 + hh * .4 + fh * .96 + up * .4 - up - 0, 3, '#d9e2f0'); rr(X + 5, fy - up + 2, cw - 11, fh * .96, 3, '#2b3447'); } }
    g.globalCompositeOperation = 'lighter'; var m = Math.round(6 + 84 * G); for (k = 0; k < m; k++) { var p = N[k]; g.fillStyle = k % 3 ? 'rgba(170,235,255,.9)' : 'rgba(255,214,120,.95)'; g.beginPath(); g.arc(x + p.x * w, y + 20 + p.y * (hh - 36), 1.8, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.restore(); g.fillStyle = 'rgba(190,225,255,.5)'; g.fillRect(x + 8, y + hh * .16 + Math.sin(t * 2) * 1.2, w - 16, 2);
  }
  function plant(x, y) {   // turbine and cooling tower, standing on y
    var G = Math.min(1, n); g.fillStyle = '#c5d2e6'; g.beginPath(); g.moveTo(x + 112, y); g.quadraticCurveTo(x + 142, y - 84, x + 124, y - 150); g.lineTo(x + 206, y - 150); g.quadraticCurveTo(x + 188, y - 84, x + 218, y); g.fill(); g.fillStyle = '#93a4bf'; g.beginPath(); g.ellipse(x + 165, y - 150, 41, 7, 0, 0, TAU); g.fill();
    if (G > .2) for (var k = 0; k < 9; k++) { var u = (t * .16 + k / 9) % 1; g.fillStyle = 'rgba(236,243,255,' + .42 * (1 - u) * Math.min(1, (G - .2) * 3) + ')'; g.beginPath(); g.arc(x + 165 + Math.sin(k * 2 + t * .5) * 12 * u + u * 34, y - 156 - u * 130, 20 + u * 34, 0, TAU); g.fill(); }
    rr(x, y - 78, 98, 78, 8, '#2a4675'); g.save(); g.translate(x + 49, y - 40); g.fillStyle = '#071225'; g.beginPath(); g.arc(0, 0, 30, 0, TAU); g.fill(); g.rotate(spin); g.fillStyle = '#7fe0ff'; for (k = 0; k < 6; k++) { g.rotate(TAU / 6); g.beginPath(); g.moveTo(-3, 0); g.lineTo(-7, -26); g.lineTo(5, -26); g.lineTo(3, 0); g.fill(); } g.restore();
  }
  function city(x, y, w) {
    var G = Math.min(1, n), lit = Math.max(0, (G - .2) / .7), k, r, c;
    function tower(cx, ww, hh, id, tip) { var X = cx - ww / 2; rr(X, y - hh, ww, hh, 2, '#142a55'); if (tip) { g.fillStyle = '#142a55'; g.beginPath(); g.moveTo(X, y - hh); g.lineTo(cx, y - hh - tip); g.lineTo(X + ww, y - hh); g.fill(); } var cols = Math.max(2, Math.floor(ww / 9)); for (r = 0; r < (hh - 10) / 11; r++) for (c = 0; c < cols; c++) { var on = h(id * 31 + r * 7 + c) < lit; g.fillStyle = on ? (h(id + r + c * 3) > .5 ? '#ffd98a' : '#dff0ff') : '#0d1d3f'; g.fillRect(X + 4 + c * (ww - 6) / cols, y - hh + 7 + r * 11, (ww - 6) / cols - 3, 6); } }
    var cnt = Math.floor(w / 40); for (k = 0; k < cnt; k++) tower(x + 20 + k * 40, 32, 62 + h(k + 2) * 74, k, 0);
    var m = x + w * .5; tower(m - 25, 28, 214, 60, 46); tower(m + 25, 28, 214, 61, 46); g.fillStyle = '#29497f'; g.fillRect(m - 14, y - 118, 28, 6); tower(x + w * .8, 38, 250, 62, 72); tower(x + w * .24, 36, 176, 63, 0);
    // viaduct and train
    g.fillStyle = '#4d6590'; for (k = 0; k < w / 90; k++) g.fillRect(x + 30 + k * 90, y - 34, 8, 34); g.fillRect(x, y - 38, w, 7); g.save(); g.beginPath(); g.rect(x, y - 70, w, 40); g.clip(); var tx = x + (trainX % (w + 260)) - 170 * (trainX > 0 ? 1 : 0) + (trainX > 0 ? 0 : 20); for (k = 0; k < 3; k++) { rr(tx + k * 58, y - 61, 55, 22, 6, '#eef4ff'); for (r = 0; r < 4; r++) g.fillStyle = G > .5 ? '#ffd98a' : '#33507d', g.fillRect(tx + 6 + k * 58 + r * 12, y - 56, 9, 8); g.fillStyle = '#ffb52e'; g.fillRect(tx + k * 58 + 2, y - 44, 51, 3); } g.restore();
  }
  function wire(x1, y1, x2, y2) { g.strokeStyle = '#4d6590'; g.lineWidth = 3; g.beginPath(); g.moveTo(x1, y1); g.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 26, x2, y2); g.stroke(); if (n > .12) for (var k = 0; k < 4; k++) { var u = (t * .7 + k / 4) % 1, v = 1 - u, mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 26; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(v * v * x1 + 2 * v * u * mx + u * u * x2, v * v * y1 + 2 * v * u * my + u * u * y2, 4, 0, TAU); g.fill(); } }
  var paint3 = null; box._hook = function (f) { paint3 = f; if (W) draw(); };   // lab-reactor-3d.js takes over the drawing
  function draw() {
    if (paint3) { paint3({ n: n, rods: rods, spin: spin, trainX: trainX, t: t }); return; }
    g.setTransform(S, 0, 0, S, 0, 0); var sky = g.createLinearGradient(0, 0, 0, VH); sky.addColorStop(0, '#040b1c'); sky.addColorStop(1, '#0c2350'); g.fillStyle = sky; g.fillRect(0, 0, VW, VH);
    for (var k = 0; k < 60; k++) { g.fillStyle = 'rgba(220,235,255,' + (.15 + h(k) * .45) + ')'; g.fillRect(h(k + 1) * VW, h(k + 7) * VH * .5, 1.6, 1.6); }
    var gy = VH - 34; if (tall) { var cw = Math.min(250, VW * .5); core(26, 92, cw, 250); var pk = Math.min(1, (VW - cw - 66) / 222); g.save(); g.translate(cw + 52, 342); g.scale(pk, pk); plant(0, 0); g.restore(); g.fillStyle = '#10284f'; g.fillRect(0, 356, VW, 4); wire(cw + 52 + 49 * pk, 342, VW * .72, gy - 60); city(0, gy, VW); } else { core(48, 110, 330, gy - 112); plant(426, gy); wire(640, gy - 70, 700, gy - 90); city(690, gy, VW - 690); }
    g.fillStyle = '#071630'; g.fillRect(0, gy, VW, VH - gy);
  }
  function loop(now) { raf = 0; if (!vis || d.hidden) return; var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; step(dt); draw(); tell(); raf = requestAnimationFrame(loop); }
  function wake() { if (calm) return; if (vis && !raf) { last = 0; raf = requestAnimationFrame(loop); } }
  function still() { rods = want; n = Math.max(.015, Math.pow(want, 1.35)); t = 3; trainX = n > .55 ? 320 : 0; if (W) draw(); tell(); }
  function size() { var r = cv.getBoundingClientRect(), q = Math.min(devicePixelRatio || 1, 1.5); if (!r.width) return; W = r.width; H = r.height; cv.width = W * q; cv.height = H * q; tall = W < 760; VH = tall ? 660 : 540; S = H * q / VH; VW = cv.width / S; if (calm) still(); else draw(); }
  lever.addEventListener('input', function () { want = lever.value / 100; fill(); lever.setAttribute('aria-valuetext', lever.value + ' percent out'); if (calm) still(); });
  scram.addEventListener('click', function () { drop('All rods in. The reaction stopped in about a second.'); if (calm) { lock = 0; lever.disabled = false; n = .015; still(); } });
  auto.addEventListener('click', function () { if (lock > 0) return; lever.value = 86; fill(); want = .86; if (calm) still(); });
  box._state = function () { return { n: n, heat: heat, lock: lock, rods: rods }; };
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; wake(); }, { rootMargin: '60px' }).observe(cv); d.addEventListener('visibilitychange', wake); if (window.ResizeObserver) new ResizeObserver(size).observe(cv); size(); tell();
})();
