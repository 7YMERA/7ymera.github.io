/* hall-3d.js: the arcade train. The hero of /play/ becomes a carriage (assets/models/arcade.glb, tools/blender/arcade.py) with one cabinet per game and
 * Kuala Lumpur going past. The screens are play.js's own previews, live. play.js owns the list, the buttons and the words (__play.hall). */
(function () {
  'use strict';
  var H = window.__play && __play.hall, hero = document.querySelector('.hero-play'), d = document, root = d.documentElement; if (!H || !hero || !window.MK) return;
  var INK = { train: '#1f9c92', stack: '#e3a93a', dispatch: '#2c62d6', creep: '#c8442b', match: '#3f9d5a', egg: '#4a5160' };
  MK.load('arcade').then(function (g) {
    var T = THREE, cv = d.createElement('canvas'); cv.id = 'hall-cv'; cv.setAttribute('aria-hidden', 'true'); hero.insertBefore(cv, hero.firstChild);
    var K = MK.stage(cv, { fov: 40 }), W = K.scene, part = {}, mats = {}, STEP = 3.2, all = []; g.scene.updateMatrixWorld(true); g.scene.traverse(function (o) { if (o.isMesh) all.push(o); });
    all.forEach(function (o) { var n = o.name, p = o.parent; while (n.indexOf('__') < 0 && p) { n = p.name || ''; p = p.parent; } var k = n.split('__')[0]; mats[o.material.name] = o.material; o.matrixWorld.decompose(o.position, o.quaternion, o.scale); (part[k] || (part[k] = new T.Group())).add(o); if (k === 'city' || k === 'near') o.castShadow = o.receiveShadow = false; });
    W.add(part.body); part.strap.children.forEach(function (o) { o.position.y -= 2.2; o.position.z -= 1; }); part.strap.position.set(0, 2.2, 1); W.add(part.strap);
    function pair(k, L) { var b = part[k].clone(); W.add(part[k], b); return function (x) { x = -((x % L) + L) % L; part[k].position.x = x; b.position.x = x + L; }; }
    var city = pair('city', 180), near = pair('near', 96);
    var cabs = H.list.map(function (s, i) {
      var c = part.cab.clone(), id = s[0], x = (i - 2.5) * STEP; c.traverse(function (o) { if (o.isMesh && o.material.name === 'cabside') { o.material = o.material.clone(); o.material.color.set(INK[id]).convertSRGBToLinear(); } }); c.position.x = x; W.add(c);
      var sc = d.createElement('canvas'); sc.width = 640; sc.height = 400; var tx = new T.CanvasTexture(sc); tx.encoding = T.sRGBEncoding; tx.generateMipmaps = false; tx.minFilter = T.LinearFilter;
      var q = new T.Mesh(new T.PlaneGeometry(.86, .5375), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); q.position.set(0, 1.43, .158); q.rotation.x = -.21; c.add(q);
      var mc = d.createElement('canvas'); mc.width = 768; mc.height = 192; var m = mc.getContext('2d'); m.fillStyle = INK[id]; m.fillRect(0, 0, 768, 192); m.fillStyle = 'rgba(255,255,255,.16)'; for (var k = -2; k < 12; k++) { m.beginPath(); m.moveTo(k * 90, 192); m.lineTo(k * 90 + 40, 192); m.lineTo(k * 90 + 130, 0); m.lineTo(k * 90 + 90, 0); m.fill(); }
      var mt = new T.CanvasTexture(mc); mt.encoding = T.sRGBEncoding; function sign() { m.font = '600 92px "Pixelify Sans","Bricolage Grotesque",sans-serif'; var w = m.measureText(s[2]).width, z = Math.min(1, 690 / w); m.font = m.font.replace('92', String(Math.round(92 * z))); m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillStyle = '#fff'; m.fillText(s[2], 384, 100); mt.needsUpdate = true; } if (d.fonts && d.fonts.ready) d.fonts.ready.then(sign); else sign();
      var mq = new T.Mesh(new T.PlaneGeometry(.92, .23), new T.MeshBasicMaterial({ map: mt, toneMapped: false })); mq.position.set(0, 1.91, .408); c.add(mq);
      if (id === 'egg') c.rotation.y = .16;
      return { id: id, x: x, g: sc.getContext('2d'), tx: tx, c: c, at: -9 };
    });
    var glow = new T.PointLight(0xbfe4ff, 0, 5, 1.6); W.add(glow); ['win1', 'win2', 'win3', 'light', 'slot'].forEach(function (k) { if (mats[k]) mats[k].emissive.set(k === 'light' ? '#fff3d6' : k === 'slot' ? '#ffb52e' : '#ffc66b'); });
    var lid = new T.Mesh(new T.PlaneGeometry(40, 9), new T.MeshBasicMaterial({ color: 0xe9eef4 })); lid.rotation.x = Math.PI / 2; lid.position.set(0, 2.465, 4); W.add(lid);   // the ceiling over the viewer's head
    var dark = null; function theme() { var v = root.getAttribute('data-theme') === 'dark'; if (v === dark) return; dark = v; lid.material.color.set(v ? 0x26334a : 0xdfe6ee); K.night(v ? 1 : 0); K.hemi.intensity = v ? .6 : .82; K.sun.intensity = v ? .3 : .62; ['win1', 'win2', 'win3'].forEach(function (k) { mats[k].emissiveIntensity = v ? .9 : 0; }); mats.light.emissiveIntensity = 1; mats.slot.emissiveIntensity = .8; K.gl.shadowMap.needsUpdate = true; }
    K.sun.position.set(-5, 9, 9); K.sun.target.position.set(0, 0, 0); (function (q) { q.left = -14; q.right = 14; q.top = 9; q.bottom = -9; q.near = 1; q.far = 30; q.updateProjectionMatrix(); K.sun.shadow.bias = -.0006; K.sun.shadow.normalBias = .02; part.body.children.forEach(function (o) { if (o.material.name === 'shell') o.castShadow = false; }); })(K.sun.shadow.camera);
    var kn = 0, kp = 0, phone = false, cx = cabs[H.i()].x, zoom = 0, zg = 0, vis = true, raf = 0, last = 0, t = 3, run = 0, px = 0, pxT = 0;
    function size() { var lm = hero.querySelector('.line-map'); cv.style.height = 'calc(100% - ' + (lm ? lm.offsetHeight : 0) + 'px)'; if (!K.size()) return;   // stop at the route map: some browsers blank the far edge of a canvas that has a solid bar over it
      var w = cv.clientWidth, h = cv.clientHeight; phone = w < 900; if (phone) K.cam.setViewOffset(w, h, 0, h * .2, w, h); else K.cam.setViewOffset(w, h, -w * .17, 0, w, h); K.cam.near = .1; K.cam.far = 260; }
    function frame(now) {
      raf = 0; if (!vis || d.hidden || H.busy()) return; var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; theme(); var calm = H.calm(), goal = cabs[H.i()].x;
      if (!calm) t += dt; cx += (goal - cx) * (calm ? 1 : Math.min(1, dt * 4.2)); zoom += (zg - zoom) * (calm ? 1 : Math.min(1, dt * 6)); px += (pxT - px) * Math.min(1, dt * 3); if (!calm) run += dt * 9;
      city(run * .45); near(run * 1.0); part.strap.rotation.x = calm ? 0 : Math.sin(t * 1.7) * .05 + Math.sin(t * 2.9) * .025 ; var bob = calm ? 0 : Math.sin(t * 5.1) * .003 + Math.sin(t * 1.3) * .004;
      cabs.forEach(function (c) { var near2 = Math.abs(c.x - cx) < 5; if (near2 && (t - c.at > (c.x === goal ? .032 : .12) || c.at < 0)) { c.at = t; H.draw(c.id, c.g, t + c.x, 640, 400); if (c.id === 'egg' && Math.sin(t * 9) + Math.sin(t * 23) > 1.5) { c.g.setTransform(1, 0, 0, 1, 0, 0); c.g.fillStyle = 'rgba(0,0,0,.8)'; c.g.fillRect(0, 0, 640, 400); } c.tx.needsUpdate = true; } });
      if (kn > 0) { kn = Math.max(0, kn - dt * 1.6); var eg = cabs[5]; eg.c.rotation.z = H.calm() ? 0 : Math.sin(kn * 34) * .05 * kn; eg.c.position.z = -kp * .05; }
      glow.position.set(cx, 1.4, 1.1); glow.intensity = dark ? .9 : .25; var z = (phone ? 4.5 : 4.15) * (1 - zoom) + 1.0 * zoom, y = 1.42 + bob + zoom * .12;
      K.cam.position.set(cx + px * .35 * (1 - zoom) - (phone ? 0 : .55 * (1 - zoom)), y, z); K.cam.lookAt(cx + px * .06, (phone ? 1.28 : 1.3) * (1 - zoom) + 1.43 * zoom, 0); K.gl.render(W, K.cam);
      if (!calm || Math.abs(goal - cx) > .01) raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    d.addEventListener('hall-set', wake); d.addEventListener('hall-knock', function (e) { kn = 1; kp = e.detail.n; wake(); }); d.addEventListener('hall-play', function () { if (scrollY < innerHeight) { zg = 1; wake(); setTimeout(function () { zg = 0; }, 900); } }); d.addEventListener('play-view', function () { setTimeout(wake, 0); });
    new IntersectionObserver(function (e) { vis = e[0].isIntersecting; if (vis) wake(); }).observe(hero); d.addEventListener('visibilitychange', wake); new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); new ResizeObserver(function () { size(); wake(); }).observe(cv);
    // swipe or drag to walk down the carriage, tap the machine to play it
    var dn = null; cv.addEventListener('pointerdown', function (e) { dn = { x: e.clientX, y: e.clientY, t: performance.now() }; }); cv.addEventListener('pointercancel', function () { dn = null; });
    addEventListener('pointerup', function (e) { if (!dn) return; var dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { H.set(Math.max(0, Math.min(5, H.i() + (dx < 0 ? 1 : -1)))); return; } if (Math.abs(dx) + Math.abs(dy) > 12 || e.target !== cv) return;
      var r = cv.getBoundingClientRect(), ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), K.cam); var hit = -1, best = 1e9; cabs.forEach(function (c, i) { var h = ray.intersectObject(c.c, true)[0]; if (h && h.distance < best) { best = h.distance; hit = i; } }); if (hit === H.i()) H.coin(); else if (hit >= 0) H.set(hit); });
    hero.addEventListener('pointermove', function (e) { pxT = e.pointerType === 'mouse' ? e.clientX / innerWidth * 2 - 1 : 0; });
    H.take(); size(); theme(); wake(); requestAnimationFrame(function () { cv.classList.add('on'); }); hero._hall = function () { return { i: H.i(), x: cx, zoom: zoom }; };
  }).catch(function (e) { if (window.console) console.warn('play: keeping the flat hero', e && e.message); });
})();
