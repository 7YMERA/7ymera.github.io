/* lab-reactor-3d.js: draws the lab reactor with the Blender model (assets/models/reactor.glb, tools/blender/reactor.py). The physics stays in lab-reactor.js,
 * which hands over n (power), rods, spin and trainX every frame. Without WebGL the flat drawing stays. */
(function () {
  'use strict';
  var box = document.getElementById('reactor'); if (!box || !window.MK || !box._hook) return;
  var old = box.querySelector('canvas'), io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); start(); } }, { rootMargin: '500px' }); io.observe(old);
  function start() {
    MK.load('reactor').then(function (g) {
      var T = THREE, cv = document.createElement('canvas'); cv.className = 'nk-3d'; cv.setAttribute('aria-hidden', 'true'); old.parentNode.appendChild(cv);
      var K = MK.stage(cv, { fov: 26 }), part = { rods: new T.Group(), turbine: new T.Group(), train: new T.Group(), body: new T.Group() }, mats = {}; K.gl.shadowMap.autoUpdate = false;
      g.scene.updateMatrixWorld(true); var all = []; g.scene.traverse(function (o) { if (o.isMesh) all.push(o); });
      all.forEach(function (o) { var n = o.name, p = o.parent; while (n.indexOf('__') < 0 && p) { n = p.name || ''; p = p.parent; } var k = n.split('__')[0]; mats[o.material.name] = o.material; o.matrixWorld.decompose(o.position, o.quaternion, o.scale); (part[k] || part.body).add(o); });
      part.turbine.position.set(0, 7.6, -5); part.turbine.children.forEach(function (o) { o.position.y -= 7.6; o.position.z += 5; }); Object.keys(part).forEach(function (k) { K.scene.add(part[k]); });
      K.night(1); K.hemi.intensity = .5; K.sun.intensity = .42; K.reach(118, { x: 8, y: 0, z: 0 });
      var blue = new T.PointLight(0x2f9bff, 0, 62, 1.4), warm = new T.PointLight(0xffc36b, 0, 90, 1.2), hall = new T.PointLight(0xffe2b0, .5, 34, 1.5); blue.position.set(-62, 9, 9); warm.position.set(76, 22, 6); hall.position.set(-24, 13, 2); K.scene.add(blue, warm, hall);
      // the glow in the water: a soft additive card in front of the fuel, and neutrons
      var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(190,240,255,1)'); gr.addColorStop(.35, 'rgba(50,150,255,.7)'); gr.addColorStop(1, 'rgba(0,60,220,0)'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      var tex = new T.CanvasTexture(c), halo = new T.Mesh(new T.PlaneGeometry(30, 22), new T.MeshBasicMaterial({ map: tex, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); halo.position.set(-62, 8, 6.6); K.scene.add(halo);
      var NN = 110, pos = new Float32Array(NN * 3), sd = [], pg = new T.BufferGeometry(); for (var i = 0; i < NN; i++) sd.push([Math.random(), Math.random(), Math.random() * 6.28, .3 + Math.random() * .7]); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); var pts = new T.Points(pg, new T.PointsMaterial({ map: tex, size: 1.5, transparent: true, blending: T.AdditiveBlending, depthWrite: false, color: 0xd8f4ff })); pts.frustumCulled = false; K.scene.add(pts);
      var sp = document.createElement('canvas'); sp.width = sp.height = 64; x = sp.getContext('2d'); gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(240,246,255,.75)'); gr.addColorStop(1, 'rgba(240,246,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); var st = new T.CanvasTexture(sp), steam = [];
      for (i = 0; i < 16; i++) { var s = new T.Sprite(new T.SpriteMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0 })); steam.push(s); K.scene.add(s); }
      var bead = [], W = [[-12, 17, 17], [-4, 18.5, 17], [18, 18.5, 17], [38, 18.5, 17], [58, 14, 17]], bg = new T.SphereGeometry(.55, 8, 6), bm = new T.MeshBasicMaterial({ color: 0xffd27a }); for (i = 0; i < 10; i++) { var b = new T.Mesh(bg, bm); bead.push(b); K.scene.add(b); }
      ['fuel', 'win', 'win1', 'win2', 'win3', 'lamp'].forEach(function (k) { if (mats[k]) mats[k].emissive.set(k === 'fuel' ? '#4fb4ff' : k === 'lamp' ? '#dff0ff' : '#ffc66b'); });
      function look() { if (!K.size()) return; var a = K.cam.aspect, wide = a > 1.15; K.cam.fov = wide ? 26 : 34; if (wide) { K.cam.position.set(-24, 54, 232 * Math.max(1, 2 / a)); K.cam.lookAt(7, 27, 0); } else { var z = 1 / a; K.cam.position.set(-172 * Math.sqrt(z), 78, 118 * Math.sqrt(z)); K.cam.lookAt(-20, 18, 4); } K.cam.near = 5; K.cam.far = 900; K.cam.updateProjectionMatrix(); }
      function ramp(v, a, b) { return Math.max(0, Math.min(1, (v - a) / (b - a))); }
      function paint(q) {
        var n = Math.min(1, q.n), t = q.t; part.rods.position.y = q.rods * 6.4; part.turbine.rotation.x = q.spin * .5; part.train.position.x = ((q.trainX * .2) % 78) - 22 * 0; part.train.position.x = part.train.position.x > 34 ? part.train.position.x - 78 : part.train.position.x; part.train.visible = part.train.position.x > -7;
        mats.fuel.emissiveIntensity = .08 + n * 1.3; halo.material.opacity = Math.min(1, n * 1.05) * (.94 + .06 * Math.sin(t * 5)); blue.intensity = n * 2.6;
        var on = ramp(n, .2, .85); mats.win.emissiveIntensity = ramp(on, 0, .3) * .95; mats.win1.emissiveIntensity = ramp(on, .2, .5) * .95; mats.win2.emissiveIntensity = ramp(on, .4, .7) * .95; mats.win3.emissiveIntensity = ramp(on, .6, .9) * .95; mats.lamp.emissiveIntensity = ramp(on, .7, 1); warm.intensity = on * .9;
        var m = 8 + Math.round((NN - 8) * n); for (var i = 0; i < NN; i++) { var e = sd[i], v = i < m; pos[i * 3] = v ? -72 + ((e[0] + Math.cos(e[2]) * t * e[3] * (.1 + n * .5)) % 1 + 1) % 1 * 20 : 0; pos[i * 3 + 1] = v ? 2.6 + ((e[1] + Math.sin(e[2]) * t * e[3] * (.1 + n * .5)) % 1 + 1) % 1 * 11 : -50; pos[i * 3 + 2] = 5.8 + (i % 7) * .25; } pg.attributes.position.needsUpdate = true;
        steam.forEach(function (s, i) { var u = (t * .06 + i / 16) % 1; s.position.set(8 + Math.sin(i * 2.4) * 5 * (1 - u) + u * u * 26, 43 + u * 48, -16 + Math.cos(i * 1.7) * 4); var k = 16 + u * 34; s.scale.set(k, k, 1); s.material.opacity = ramp(n, .12, .5) * .55 * Math.min(1, u * 6) * (1 - u); });
        bead.forEach(function (b, i) { b.visible = n > .12; var u = ((t * .22 + i / 10) % 1) * 4, j = Math.min(3, Math.floor(u)), f = u - j, a = W[j], c = W[j + 1]; b.position.set(a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f - 3 * Math.sin(Math.PI * f), 13); });
        K.gl.render(K.scene, K.cam);
      }
      new ResizeObserver(function () { look(); box._hook(paint); }).observe(cv); look(); box._hook(paint); cv.classList.add('on');
    }).catch(function () { /* the flat drawing stays */ });
  }
})();
