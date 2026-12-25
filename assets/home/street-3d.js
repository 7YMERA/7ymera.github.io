/* street-3d.js: Fix this street, built from Jalan Kita's own Blender models (assets/models/street/, copied from that project).
 * street.js keeps the switches and the traffic rules (who waits, who walks) and hands over its numbers each frame; this file only places models. */
(function () {
  'use strict';
  var box = document.getElementById('street'); if (!box || !window.MK || !box._hook) return;
  var old = box.querySelector('canvas'), root = document.documentElement, io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '900px' }); io.observe(old);
  var NAMES = ['shophouse_row', 'kopitiam', 'road_straight', 'raised_zebra', 'rain_tree', 'bus', 'cars', 'lrt', 'bus_stop', 'lamp_post', 'bench_bin', 'people', 'cyclist'];
  function start() {
    Promise.all(NAMES.map(function (n) { return MK.load('street/' + n); })).then(function (all) {
      var T = THREE, G = {}, cv = document.createElement('canvas'); NAMES.forEach(function (n, i) { G[n] = all[i]; }); cv.className = 'st-3d'; cv.setAttribute('aria-hidden', 'true'); old.parentNode.insertBefore(cv, old.nextSibling);
      var K = MK.stage(cv, { fov: 30, live: true }), W = K.scene, PX = 26, mix = [];   // 26 street.js pixels = 1 metre; the street runs along x, buildings behind (-z)
      function lam(c) { return new T.MeshStandardMaterial({ color: new T.Color(c).convertSRGBToLinear(), roughness: .95 }); }
      function slab(w, h, dp, c, x, y, z, p) { var m = new T.Mesh(new T.BoxGeometry(w, h, dp), typeof c === 'string' ? lam(c) : c); m.position.set(x, y, z); m.receiveShadow = true; m.castShadow = h > .5; (p || W).add(m); return m; }
      function put(o, x, y, z, r, p) { var q = new T.Group(); q.add(o); q.position.set(x, y, z); q.rotation.y = r || 0; (p || W).add(q); return q; }
      function rootOf(n, name) { var f = null; G[n].scene.traverse(function (o) { if (!f && o.name === name) f = o; }); return f; }
      var i, x; slab(130, .4, 60, '#a9c98b', 0, -.5, -26); slab(130, .3, 12, '#a9c98b', 0, -.16, 14.6);
      for (i = -5; i <= 5; i++) put(G.road_straight.scene.clone(), i * 12, 0, 0, Math.PI / 2);
      slab(130, .24, 5.4, '#d8cdb8', 0, .02, -11); for (i = -4; i <= 4; i++) if (i !== 2) put(G.shophouse_row.scene.clone(), i * 12.7, .1, -17); put(G.kopitiam.scene.clone(), 25.4 - 2.4, .1, -16.6);
      for (i = -5; i <= 5; i++) { put(G.lamp_post.scene.clone(), i * 11 + 4, .1, -8.8, -Math.PI / 2); }
      var wide = new T.Group(), bike = new T.Group(), bus = new T.Group(), rail = new T.Group(), trees = [], zebra = put(G.raised_zebra.scene, 0, .03, .2, Math.PI / 2); W.add(wide, bike, bus, rail);
      slab(130, .26, 3, '#e3d8c2', 0, .06, -7.2, wide); slab(130, .28, .5, '#f0c050', 0, .07, -9.4, wide); [-24, -14, 13, 24].forEach(function (q) { put(G.bench_bin.scene.clone(), q, .2, -10.6, 0, wide); });
      slab(130, .1, 2.1, '#2f9c86', 0, .1, -4.6, bike); for (i = -14; i < 15; i++) slab(1.3, .04, .12, '#ffffff', i * 4.4, .17, -4.6, bike); slab(130, .2, .3, '#f4f4f0', 0, .1, -3.45, bike);
      slab(130, .08, 3.6, '#1f5fc0', 0, .1, -1.5, bus); for (i = -14; i < 15; i++) slab(2.2, .04, .14, '#ffffff', i * 4.4, .16, .2, bus); put(G.bus_stop.scene, 12, .16, -8.6, 0, bus);
      [-40, -30.5, -20.5, -9.5, 8, 18.5, 29, 40].forEach(function (q, k) { var a = put(G.rain_tree.scene.clone(), q, .1, -9.8, k); trees.push(a); }); [-33, -18, 17, 32].forEach(function (q, k) { trees.push(put(G.rain_tree.scene.clone(), q, -.05, 13.4, k * 2)); });
      for (i = -5; i <= 5; i++) { slab(1.2, 11.6, 1.2, '#c4c8cf', i * 13, 5.8, -27, rail); } slab(140, .9, 4.6, '#d5d8de', 0, 12, -27, rail); [-2.2, 2.2].forEach(function (q) { slab(140, .8, .25, '#eceef2', 0, 12.7, -27 + q, rail); });
      var lrt = [0, 1].map(function (q) { return put(G.lrt.scene.clone(), 0, 12.45, -27, Math.PI / 2, rail); });
      // a speed sign that changes
      var sc = document.createElement('canvas'); sc.width = sc.height = 128; var sx = sc.getContext('2d'), stx = new T.CanvasTexture(sc), limit = ''; stx.encoding = T.sRGBEncoding;
      function sign(v) { if (v === limit) return; limit = v; sx.fillStyle = '#d2362b'; sx.beginPath(); sx.arc(64, 64, 64, 0, 7); sx.fill(); sx.fillStyle = '#fff'; sx.beginPath(); sx.arc(64, 64, 48, 0, 7); sx.fill(); sx.fillStyle = '#111b30'; sx.font = '800 56px "Bricolage Grotesque",sans-serif'; sx.textAlign = 'center'; sx.fillText(v, 64, 84); stx.needsUpdate = true; }
      slab(.16, 3.6, .16, '#6b7688', -6.4, 1.8, 9.6); var sg = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ map: stx, transparent: true })); sg.position.set(-6.4, 4, 9.72); W.add(sg);
      // traffic: street.js drives, the models follow
      var CN = ['Cute_Hatch_Red', 'Cute_Sedan_Cobalt', 'Cute_Taxi', 'Cute_MPV_Mint'], cars = []; for (i = 0; i < 10; i++) { var o = rootOf('cars', CN[(i * 3) % 4]).clone(); o.position.set(0, 0, 0); var bb = new T.Box3().setFromObject(o); bb.getCenter(o.position); o.position.multiplyScalar(-1); o.position.y = 0; cars.push(put(o, 0, .06, 0, Math.PI / 2)); }
      var coach = put(G.bus.scene, 0, .1, -1.5, Math.PI / 2);
      function actor(gl, src, rate) { var c = src.clone(true); c.position.set(0, 0, 0); var m = new T.AnimationMixer(c); gl.animations.forEach(function (a) { var tr = a.tracks.filter(function (k) { return c.getObjectByName(k.name.split('.')[0]); }); if (tr.length) m.clipAction(new T.AnimationClip(a.name, a.duration, tr)).play(); }); m.update(Math.random() * 2); m.rate = rate || 1; mix.push(m); return c; }
      var riders = [0, 1, 2].map(function () { return put(actor(G.cyclist, G.cyclist.scene), 0, .12, -4.6, Math.PI / 2); });
      var PN = ['Cute_Office_Woman', 'Cute_School_Boy', 'Cute_Kurung_Girl', 'Cute_Wheelchair', 'Cute_Office_Man', 'Cute_Mum_Pram', 'Cute_Uncle_Cane', 'Cute_School_Girl'], walk = [], cross = []; for (i = 0; i < 28; i++) walk.push(put(actor(G.people, rootOf('people', PN[i % 8])), 0, .2, -10)); for (i = 0; i < 4; i++) cross.push(put(actor(G.people, rootOf('people', PN[(i * 3 + 1) % 8])), 0, .3, 0));
      var dark = null, lights = [-20, 0, 20].map(function (q) { var l = new T.PointLight(0xffc97a, 0, 30, 1.5); l.position.set(q, 5.4, -7.5); W.add(l); return l; });
      function theme(v) { if (v === dark) return; dark = v; K.night(v ? 1 : 0); if (v) { K.hemi.intensity = .62; K.sun.intensity = .4; } lights.forEach(function (l) { l.intensity = v ? 1.1 : 0; }); }
      function look() { if (!K.size()) return; var a = K.cam.aspect; K.cam.near = 2; K.cam.far = 300; if (a > 1.2) { K.cam.position.set(-13, 15.5, 46 * Math.max(1, 1.9 / a)); K.cam.lookAt(1, 3.9, -6); } else { K.cam.position.set(-15, 19, 42); K.cam.lookAt(0, 4.6, -5); } K.cam.updateProjectionMatrix(); }
      K.reach(46, { x: 0, y: 0, z: -6 }); K.sun.shadow.bias = -.0008;
      function rise(g, p, y) { g.visible = p > .02; g.position.y = (1 - p) * y; }
      var h = function (k) { k = Math.sin(k * 127.1 + 311.7) * 43758.5453; return k - Math.floor(k); }, pt = 0;
      function paint(q) {
        var P = q.P, mid = q.VW / 2, X = function (v) { return (v - mid) / PX; }, dt = Math.max(0, Math.min(.06, q.t - pt)); pt = q.t; theme(root.getAttribute('data-theme') === 'dark'); mix.forEach(function (m) { m.update(dt); });
        rise(wide, P.path, -.4); rise(bike, P.bike, -.3); rise(bus, P.bus, -.3); rise(rail, P.train, -14); zebra.visible = P.cross > .02; zebra.scale.y = Math.max(.02, P.cross); trees.forEach(function (o, k) { var v = Math.max(0, Math.min(1, P.trees * 1.6 - (k % 5) * .13)); o.visible = v > .02; o.scale.setScalar(.72 * v); }); sign(P.slow > .5 ? '30' : '60');
        var lane = P.bus > .4 || P.bike > .4 ? [2.3, 5.6] : [-3.6, 3.6];
        cars.forEach(function (o, k) { var c = q.cars[k]; o.visible = k < q.keep; o.position.x = X(c.x + 52); o.position.z += ((c.lane ? lane[1] : lane[0]) - o.position.z) * Math.min(1, dt * 3 + (pt < .1 ? 1 : 0)); });
        coach.visible = P.bus > .3; coach.position.x = X(q.bus.x + 107); riders.forEach(function (o, k) { o.visible = P.bike > .3; o.position.x = X(q.bikes[k].x); });
        var n = q.people, z0 = P.path > .5 ? -7 : -9.6; walk.forEach(function (o, k) { o.visible = k < n; if (!o.visible) return; var dir = k % 2 ? 1 : -1, sp = .8 + h(k) * .7, L = 58; o.position.x = ((k * 6.7 + dir * sp * q.t) % L + L) % L - L / 2; o.position.z += (((k % 3) * (P.path > .5 ? 1.25 : .7) - 11.6 + (P.path > .5 ? 1.2 : 0)) - o.position.z) * .2; o.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; });
        var ph = q.cy % 11, go = ph < 5, up = Math.floor(q.cy / 11) % 2, u = Math.min(1, ph / 4.6); cross.forEach(function (o, k) { o.visible = P.cross > .5; o.position.x = -1.7 + k * 1.1; var a = up ? 9.6 : -9.6; o.position.z = go ? a - 2 * a * u : -a; o.position.y = .2 + .42 * Math.min(1, Math.max(0, (6.9 - Math.abs(o.position.z)) * 2)) * P.cross; o.rotation.y = a > 0 ? Math.PI : 0; });
        lrt.forEach(function (o, k) { o.position.x = ((q.t * 13) % 150) - 85 + k * 22; }); K.gl.render(W, K.cam);
      }
      new ResizeObserver(function () { look(); box._hook(paint); }).observe(cv); look(); box._hook(paint); cv.classList.add('on');
    }).catch(function (e) { if (window.console) console.warn('street: keeping the flat drawing', e && e.message); });
  }
})();
