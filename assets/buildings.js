/* buildings.js: the page /buildings/. One stage, nine Blender models, all in metres. Drag to turn, build them from the ground up, switch to night,
 * line all nine up at their real sizes, and cycle to the roof of the one that is only an idea. */
(function () {
  'use strict';
  var d = document, stage = d.getElementById('bd-stage'); if (!stage) return;
  var cv = stage.querySelector('canvas'), still = stage.querySelector('img'), $ = function (i) { return d.getElementById(i); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cards = [].slice.call(d.querySelectorAll('.bd-pick')), build = $('bd-build'), nightB = $('bd-night'), rideB = $('bd-ride'), lineB = $('bd-line'), root = d.documentElement;
  // t: what the camera looks at, r: distance, h: height, w: half width of the ground
  var M = { rumah: { t: [0, 3.6, 0], r: 50, h: 13, w: 20 }, sas: { t: [0, 13, 4], r: 172, h: 43, w: 78 }, penang: { t: [0, 8, 2], r: 96, h: 27, w: 42 }, ipoh: { t: [0, 8, 2], r: 108, h: 22, w: 45 }, medan: { t: [0, 5, 2], r: 118, h: 21, w: 48 }, bnm: { t: [0, 27, 0], r: 196, h: 73, w: 54 }, putra: { t: [4, 34, 2], r: 290, h: 118, w: 88 }, m118: { t: [0, 322, 0], r: 1560, h: 684, w: 210 }, rumpun: { t: [0, 11, 0], r: 214, h: 44, w: 64 } };
  var K, plane, cur = null, id = 'sas', objs = {}, az = -.5, el = .24, dist = 170, tgt, goalD = 170, drag = null, vis = false, raf = 0, last = 0, spin = true, nn = 0, nGoal = 0, cut = 1, cutGoal = 1, ride = null, line = false, token = 0, dirty = true;
  function name(k) { return d.querySelector('[data-b="' + k + '"] b').textContent; }
  function info(k) { var c = d.querySelector('[data-b="' + k + '"]'); $('bd-name').textContent = name(k); $('bd-when').textContent = c.dataset.when; $('bd-text').textContent = c.dataset.text; rideB.hidden = k !== 'rumpun'; cards.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c && !line)); }); }
  function clip(o) { o.traverse(function (m) { if (m.isMesh) m.material.clippingPlanes = [plane]; }); }
  function get(k) { if (objs[k]) return Promise.resolve(objs[k]); return MK.load(k).then(function (g) { var o = new THREE.Group(); o.add(g.scene); clip(o); K.glow(o, nn); objs[k] = o; return o; }); }
  function setCut(v) { cut = v; var top = line ? 700 : M[id].h; plane.constant = v > .999 ? 1e5 : -3 + v * (top + 4); build.value = Math.round(v * 100); build.style.setProperty('--v', build.value + '%'); K.gl.shadowMap.needsUpdate = true; dirty = true; }
  function show(k, quiet) {
    id = k; line = false; ride = null; rideB.textContent = 'Cycle to the roof'; lineB.setAttribute('aria-pressed', 'false'); info(k); var my = ++token; stage.classList.add('busy'); still.src = '/assets/buildings/' + k + '.webp'; still.alt = name(k);
    return get(k).then(function (o) {
      if (my !== token) return; Object.keys(objs).forEach(function (q) { K.scene.remove(objs[q]); }); o.position.set(0, 0, 0); K.scene.add(o); cur = o; var m = M[k]; tgt.set(m.t[0], m.t[1], m.t[2]); goalD = m.r * fit(); dist = goalD * (calm ? 1 : 1.12); az = -.5; el = k === 'm118' ? .1 : k === 'rumpun' ? .5 : .24; K.reach(k === 'm118' ? 420 : m.w * 1.35, { x: 0, y: k === 'm118' ? 240 : 0, z: 0 });
      K.cam.near = m.r * .02; K.cam.far = m.r * 6; K.cam.updateProjectionMatrix(); spin = !calm; stage.classList.remove('busy'); stage.classList.add('on'); setCut(quiet || calm ? 1 : 0); cutGoal = 1; wake();
    }).catch(function () { stage.classList.remove('busy'); });
  }
  function fit() { var a = cv.clientWidth / Math.max(1, cv.clientHeight); return a < 1.5 ? (id === 'm118' && !line ? Math.max(1, .72 / a) : Math.pow(1.5 / a, .86)) : 1; }
  function lineup() {
    line = true; ride = null; var my = ++token; stage.classList.add('busy'); lineB.setAttribute('aria-pressed', 'true'); $('bd-name').textContent = 'All nine, at their real sizes'; $('bd-when').textContent = 'Every model is built in metres'; $('bd-text').textContent = 'The wooden house is the speck at one end. Merdeka 118 is 678.9 metres. Turn it round and look along the row.'; rideB.hidden = true; cards.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    var order = ['rumah', 'penang', 'ipoh', 'medan', 'sas', 'rumpun', 'bnm', 'putra', 'm118'];
    Promise.all(order.map(get)).then(function (all) {
      if (my !== token) return; if (cur) K.scene.remove(cur); var x = -560; all.forEach(function (o, i) { var w = M[order[i]].w; x += w; o.position.set(x, 0, 0); x += w + 14; K.scene.add(o); }); cur = null;
      tgt.set(110, 262, 0); goalD = 1980 * Math.max(1, Math.pow(1.5 / (cv.clientWidth / cv.clientHeight), .9)); dist = goalD * .6; az = -.35; el = .12; K.reach(760, { x: 60, y: 100, z: 0 }); K.cam.near = 10; K.cam.far = 9000; K.cam.updateProjectionMatrix(); stage.classList.remove('busy'); spin = !calm; cutGoal = 1; setCut(1); wake();
    }).catch(function () { stage.classList.remove('busy'); });
  }
  function rideStep(dt) {   // along the street on the roof, from the pavement to the top
    ride.u += dt / 34; var P = ride.p, n = P.length - 1, u = Math.min(1, ride.u); if (ride.u > 1.06) { ride = null; rideB.textContent = 'Cycle to the roof'; spin = true; el = .5; return; }
    function at(v, out) { v = Math.max(0, Math.min(1, v)) * n; var i = Math.min(n - 1, Math.floor(v)), f = v - i, a = P[i], b = P[i + 1]; return out.set(a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f, -(a[1] + (b[1] - a[1]) * f)); }
    at(u, K.cam.position); K.cam.position.y += 2.6; at(u + .035, ride.l); ride.l.y += 1.7 - (u > .95 ? 2 : 0); if (u > .965) { ride.l.copy(K.cam.position).add(ride.dir); } else ride.dir.copy(ride.l).sub(K.cam.position); K.cam.lookAt(ride.l);
  }
  function frame(now) {
    raf = 0; if (!vis || d.hidden || !K) return; var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
    if (Math.abs(nGoal - nn) > .004) { nn += (nGoal - nn) * Math.min(1, dt * 3.4); if (Math.abs(nGoal - nn) < .01) nn = nGoal; K.night(nn); Object.keys(objs).forEach(function (k) { K.glow(objs[k], nn); }); dirty = true; }
    if (cut < cutGoal && !drag) setCut(Math.min(cutGoal, cut + dt / 3.2));
    if (ride) { rideStep(dt); dirty = true; }
    if (!ride) { if (spin && !drag) { az += dt * .09; dirty = true; } if (Math.abs(goalD - dist) > .05) { dist += (goalD - dist) * Math.min(1, dt * 2.2); dirty = true; }
      if (dirty) { var ce = Math.cos(el); K.cam.position.set(tgt.x + Math.sin(az) * ce * dist, Math.max(1.5, tgt.y + Math.sin(el) * dist), tgt.z + Math.cos(az) * ce * dist); K.cam.lookAt(tgt); } }
    if (dirty) { K.gl.render(K.scene, K.cam); dirty = false; }
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (vis && !raf && K) { last = 0; dirty = true; raf = requestAnimationFrame(frame); } }
  cards.forEach(function (c) { c.addEventListener('click', function () { show(c.dataset.b); try { history.replaceState(null, '', '#' + c.dataset.b); } catch (e) { /* fine */ } var r = stage.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .4) stage.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }); });
  build.addEventListener('input', function () { cutGoal = build.value / 100; build.style.setProperty('--v', build.value + '%'); if (K) setCut(cutGoal); });
  function night(v) { nGoal = v ? 1 : 0; nightB.setAttribute('aria-pressed', String(!!v)); nightB.textContent = v ? 'Back to day' : 'Switch to night'; wake(); }
  nightB.addEventListener('click', function () { night(!nGoal); }); lineB.addEventListener('click', function () { if (line) show(id); else if (K) lineup(); });
  rideB.addEventListener('click', function () { if (!K || !cur) return; if (ride) { ride = null; rideB.textContent = 'Cycle to the roof'; dirty = true; return; } setCut(1); cutGoal = 1; ride = { u: 0, p: window.ROOF_PATH, l: new THREE.Vector3(), dir: new THREE.Vector3() }; rideB.textContent = 'Get off the bike'; K.cam.near = .4; K.cam.updateProjectionMatrix(); wake(); });
  cv.addEventListener('pointerdown', function (e) { if (ride) return; drag = { x: e.clientX, y: e.clientY }; spin = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', function (e) { if (!drag) return; az -= (e.clientX - drag.x) * .007; el = Math.max(.02, Math.min(1.35, el + (e.clientY - drag.y) * .005)); drag = { x: e.clientX, y: e.clientY }; dirty = true; });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { drag = null; }); });
  cv.addEventListener('keydown', function (e) { var k = { ArrowLeft: [-.14, 0], ArrowRight: [.14, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!k) return; e.preventDefault(); spin = false; az += k[0]; el = Math.max(.02, Math.min(1.35, el + k[1])); dirty = true; });
  new IntersectionObserver(function (e) { vis = e[0].isIntersecting; wake(); }).observe(stage); d.addEventListener('visibilitychange', wake);
  var want = location.hash.slice(1); if (M[want]) id = want; info(id);
  MK.ready().then(function () { K = MK.stage(cv, { fov: 28 }); K.gl.localClippingEnabled = true; plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e5); tgt = new THREE.Vector3(); K.size(); if (root.getAttribute('data-theme') === 'dark') { nn = nGoal = 1; K.night(1); night(1); } new ResizeObserver(function () { K.size(); if (!line) goalD = M[id].r * fit(); wake(); dirty = true; }).observe(cv); return show(id); }).catch(function () { stage.classList.remove('busy'); d.body.classList.add('no-gl'); });
  stage._t = { get: function () { return { id: id, cut: cut, line: line, ride: !!ride, n: nn }; } };
})();
