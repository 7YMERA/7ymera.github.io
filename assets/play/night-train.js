/* night-train.js: the secret behind the "Out of order" machine on /play/. Knock three times (play.js: knock) and drive the last train of the night from a tunnel under Kuala Lumpur to
 * sunrise in George Town, past the Blender models of /buildings/. One control: hold to go, let go to brake. Stop on the mark at five stations and it prints a ticket; the hidden train turns gold (night-bell.js).
 * The train runs along -z, one unit is one metre, `s` is the distance driven. Nothing loads until the ride opens. */
(function () {
  'use strict';
  var d = document, view = d.querySelector('[data-view="egg"]'); if (!view || !window.MK) return;
  var $ = function (i) { return d.getElementById(i); }, cv = $('nt-cv'), go = $('nt-go'), card = $('nt-card'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  var GAP = 310, FIRST = 340, TUN = 180, VMAX = 27, DECK = 7;
  // name, what it says, model, x of the model, how far past the stop it stands, where the driver looks (turn, tilt)
  var STOPS = [
    ['Medan Pasar', 'Old KL. Shophouses with five-foot ways, a clock tower from 1937 and Central Market.', 'medan', 78, 26, -.98, -.06],
    ['Merdeka 118', '678.9 metres of folded glass. Look up.', 'm118', 330, 330, -.76, .6],
    ['Sabak Bernam', 'Not a real station. It is my idea for one: clean power beside the Selat Melaka.', '', -250, 190, 1.02, .16],
    ['Ipoh', 'The 1916 town hall. A long white front, made for walking past slowly.', 'ipoh', 76, 26, -.98, -.06],
    ['George Town', 'White columns, the sea, and the sun coming up. Last stop.', 'penang', 74, 24, -.92, -.04]
  ];
  var END = FIRST + GAP * 4, K, T, made = null, open = false, raf = 0, last = 0, s = 0, v = 0, hold = false, mode = 'load', at = 0, marks = [], still = 0, look = 0, tilt = 0, clack = 0, tm = 0, obj = {}, sky, stars, sunB, head, cab, folk = [], signs = [], sea, back = 0;
  function mark(i) { return FIRST + GAP * i; }
  function sfx() { return window.SFX || null; }
  function beep(f, l, t, g) { var a = sfx(); if (a && a.beep) try { a.beep(f, l, t, g); } catch (e) { /* sound is optional */ } }
  function horn() { beep(311, .7, 'sawtooth', .045); beep(370, .7, 'sawtooth', .04); beep(466, .7, 'triangle', .05); }

  /* ---- the world ---- */
  var SKY = [[0, '#040916', '#0c1a38', .42, 0], [.5, '#071331', '#1c315f', .46, 0], [.68, '#12295a', '#a4684c', .6, .12], [.84, '#2c5a9c', '#f0a05a', .8, .5], [1, '#5b98d8', '#ffdb9a', 1, .85]];
  function paint(p) {
    var i = 0; while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++; var a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0]))), c = new T.Color(), u = sky.material.uniforms;
    u.a.value.set(a[1]).lerp(c.set(b[1]), k); u.b.value.set(a[2]).lerp(c.set(b[2]), k); K.scene.fog.color.copy(u.b.value).convertSRGBToLinear();
    K.hemi.intensity = a[3] + (b[3] - a[3]) * k; K.sun.intensity = a[4] + (b[4] - a[4]) * k; var n = 1 - Math.max(0, Math.min(1, (p - .72) / .28)); stars.material.opacity = Math.max(0, 1 - p * 1.5); sunB.position.y = -90 + 230 * Math.max(0, (p - .74) / .26); sunB.visible = p > .74;
    K.hemi.color.set('#6f8fd0').lerp(c.set('#fff2dc'), 1 - n); K.hemi.groundColor.set('#1a2a4c').lerp(c.set('#8d8a78'), 1 - n); made.lamp.emissiveIntensity = .35 + .65 * n; made.fill.emissiveIntensity = .15 + .75 * n;
    if (Math.abs(n - made.n) > .04) { made.n = n; Object.keys(obj).forEach(function (q) { K.glow(obj[q], n); }); }
  }
  function mat(c, o) { var m = new T.MeshLambertMaterial(o || {}); m.color.set(c).convertSRGBToLinear(); return m; }
  function box(w, h, l, m, x, y, z, to) { var o = new T.Mesh(new T.BoxGeometry(w, h, l), m); o.position.set(x, y, z); (to || K.scene).add(o); return o; }
  function many(geo, m, list, tint) { var o = new T.InstancedMesh(geo, m, list.length), q = new T.Object3D(), c = new T.Color(); list.forEach(function (p, i) { q.position.set(p[0], p[1], p[2]); q.scale.set(p[3] || 1, p[4] || 1, p[5] || 1); q.rotation.y = p[6] || 0; q.updateMatrix(); o.setMatrixAt(i, q.matrix); if (tint) o.setColorAt(i, c.set(tint[i % tint.length]).convertSRGBToLinear()); }); o.frustumCulled = false; K.scene.add(o); return o; }
  function board(txt, w, h, bg, fg, px) { var c = d.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); var g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 ' + (px || 130) + 'px "Bricolage Grotesque", "Figtree", sans-serif'; txt.split('|').forEach(function (l, i, a) { g.fillText(l, 512, c.height * (i + .5) / a.length + 6, 960); }); var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false, side: T.DoubleSide })); }
  function rnd(i) { var x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function build() {
    T = THREE; K = MK.stage(cv, { fov: 58 }); K.gl.shadowMap.enabled = false; K.scene.background = null; K.scene.fog = new T.Fog(0, 120, 1050); K.sun.color.set('#ffd9a0'); K.sun.position.set(500, 260, -END - 200); K.sun.target.position.set(0, 0, -END + 300);
    sky = new T.Mesh(new T.SphereGeometry(3000, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color() }, b: { value: new T.Color() } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 a,b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.42,h)),1.);}' })); K.scene.add(sky);
    var P = []; for (var i = 0; i < 500; i++) { var a = rnd(i) * 6.283, e = .08 + rnd(i + 900) * 1.3; P.push(Math.cos(a) * Math.cos(e) * 2600, Math.sin(e) * 2600, Math.sin(a) * Math.cos(e) * 2600); }
    var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(P, 3)); stars = new T.Points(pg, new T.PointsMaterial({ color: 0xdfeaff, size: 2, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false })); sky.add(stars);
    sunB = new T.Mesh(new T.CircleGeometry(120, 40), new T.MeshBasicMaterial({ color: 0xfff0c4, fog: false })); sunB.position.set(1250, 0, -2100); sunB.lookAt(0, 0, 0); sky.add(sunB);
    made = { n: -1, lamp: mat('#fff2d0', { emissive: 0xffd48a }), fill: null };
    // ground, sea on the left from the coast on (the line goes north), viaduct, two tracks
    var deck = mat('#5d6b84'), rail = mat('#c6d2e4'), dark = mat('#2a3650'), L = END + 700, mid = -L / 2 + 60;
    box(5000, 1, L + 3000, mat('#33496b'), 0, -DECK - .5, mid); sea = box(2400, .6, 1500, mat('#2f6fb4'), -1480, -DECK + .1, -1450); box(26, .7, 1500, mat('#d9c39a'), -276, -DECK + .1, -1450);
    box(11, .8, L, deck, 0, -.6, mid); [-5.4, 5.4].forEach(function (x) { box(.3, 1.1, L, dark, x, .2, mid); }); [-2.7, -1.3, 1.3, 2.7].forEach(function (x) { box(.12, .16, L, rail, x, .02, mid); });
    var sl = [], ms = [], pi = [], j; for (j = 40; j > -L + 60; j -= 1.6) { sl.push([-2, -.12, j], [2, -.12, j]); } many(new T.BoxGeometry(2.4, .14, .5), dark, sl);
    for (j = -TUN - 20; j > -L + 60; j -= 38) { ms.push([0, 3.1, j]); pi.push([0, -DECK / 2 - .6, j]); } many(new T.BoxGeometry(.22, 6.6, .22), rail, ms); many(new T.BoxGeometry(6.4, .16, .16), rail, ms.map(function (q) { return [0, 6.1, q[2]]; })); many(new T.BoxGeometry(3, DECK, 2.4), deck, pi); [-2, 2].forEach(function (x) { box(.05, .05, L, dark, x, 5.7, mid); });
    // the tunnel, with its rings of light and one line of paint
    var tu = new T.Mesh(new T.CylinderGeometry(7, 7, TUN + 40, 20, 1, true), mat('#3a4968', { side: T.BackSide, flatShading: true })); tu.rotation.x = Math.PI / 2; tu.position.set(0, 1.4, -TUN / 2 + 20); K.scene.add(tu); var li = []; for (j = 10; j > -TUN; j -= 15) li.push([-6, 4.4, j], [6, 4.4, j]); many(new T.BoxGeometry(.25, .35, 5), new T.MeshBasicMaterial({ color: 0xffe0a0 }), li);
    var por = new T.Mesh(new T.RingGeometry(7, 13, 24, 1), mat('#6a7894', { side: T.DoubleSide })); por.position.set(0, 1.4, -TUN); K.scene.add(por); box(90, 26, 40, mat('#2b4a55'), -52, 5, -TUN + 21); box(90, 26, 40, mat('#2b4a55'), 52, 5, -TUN + 21); box(26, 7, 40, mat('#2b4a55'), 0, 14.6, -TUN + 21);
    var hi = board('You found|the back room', 5, 2, '#e3a93a', '#10222d', 150); hi.position.set(4.3, 2.7, -40); hi.rotation.y = -.75; K.scene.add(hi);
    // the city: lit blocks near KL, then trees and kampung roofs
    var wc = d.createElement('canvas'); wc.width = 64; wc.height = 128; var g = wc.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); for (i = 0; i < 8 * 16; i++) if (rnd(i + 40) > .52) { g.fillStyle = rnd(i) > .3 ? '#ffc56a' : '#9fc4ff'; g.fillRect((i % 8) * 8 + 2, Math.floor(i / 8) * 8 + 2, 4, 4); } var wt = new T.CanvasTexture(wc); wt.magFilter = T.NearestFilter; wt.encoding = T.sRGBEncoding;
    made.fill = mat('#ffffff', { emissive: 0xffffff, emissiveMap: wt }); var B = []; for (i = 0; i < 230; i++) { var sd = i % 2 ? 1 : -1, z = -TUN - 30 - rnd(i) * 760, far = sd > 0 ? 165 + rnd(i + 7) * 420 : 42 + rnd(i + 7) * 430, h = 22 + rnd(i + 3) * rnd(i + 5) * 150; if (sd > 0 && far < 520 && z < -760) continue; if (sd < 0 && z < -640) continue; B.push([sd * far, h / 2 - DECK, z, 20 + rnd(i + 1) * 20, h, 20 + rnd(i + 2) * 20]); } many(new T.BoxGeometry(1, 1, 1), made.fill, B, ['#41557c', '#4c6590', '#38496b', '#5a7099']);
    var tr = [], tk = [], ho = [], rf = []; for (i = 0; i < 520; i++) { z = -TUN - 40 - rnd(i + 2) * (END + 330 - TUN); sd = rnd(i + 9) > .5 ? 1 : -1; far = 15 + rnd(i + 4) * (sd < 0 ? 170 : 300); var clear = false; STOPS.forEach(function (q, n) { if (sd > 0 && q[2] && Math.abs(z + mark(n) + q[4]) < 72 && far < 150) clear = true; if (sd < 0 && Math.abs(z + mark(n) - 25) < 60 && far < 24) clear = true; }); if (clear || (z > -900 && far > 60)) continue; var k = .8 + rnd(i) * .9; tr.push([sd * far, -DECK + 6.4 * k, z, k, k, k, i]); tk.push([sd * far, -DECK + 1.8 * k, z, k, k, k]); if (i % 9 === 0 && z < -1000 && far > 40) { ho.push([sd * far + 12, -DECK + 2.4, z]); rf.push([sd * far + 12, -DECK + 5.7, z, 1, 1, 1, .785]); } }
    many(new T.IcosahedronGeometry(3.4, 0), mat('#ffffff', { flatShading: true }), tr, ['#2f7a5c', '#3b8a63', '#2a6b5a']); many(new T.CylinderGeometry(.35, .5, 4, 5), mat('#5a4636'), tk); if (ho.length) { many(new T.BoxGeometry(8, 4.6, 8), mat('#c9a47a'), ho); many(new T.ConeGeometry(7.6, 3.4, 4), mat('#a5492f'), rf); }
    // stations: platform on the left, name boards, lamps, the yellow stopping mark, people
    var body = new T.CylinderGeometry(.26, .34, 1.15, 7), skin = new T.SphereGeometry(.22, 8, 6), PC = ['#e3a93a', '#4fc2c8', '#c8442b', '#6aa8ff', '#f2ede0', '#3f9d5a'];
    STOPS.forEach(function (q, n) {
      var z = -mark(n) + 35, w = mat('#aab6ca'), G = new T.Group(); K.scene.add(G); box(6, 1.1, 90, w, -7, .55 - .1, z, G); box(.5, .06, 90, mat('#ffd23f'), -4.35, 1.03, z, G); box(5, .25, 60, mat('#24508f'), -7.3, 5.2, z + 6, G); for (var m = -3; m < 4; m++) { box(.25, 4.2, .25, rail, -8.8, 3, z + 6 + m * 9, G); box(.4, .14, 4, made.lamp, -6, 5, z + 6 + m * 9, G); }
      [18, -16].forEach(function (o) { var b = board(q[0], 7, 1.3, '#12336b', '#ffffff', 120); b.position.set(-9.4, 3.1, z + o); b.rotation.y = 1.2; G.add(b); });
      var st = board('STOP', 1.7, 1, '#ffc727', '#10222d', 340); st.position.set(-.1, 3.1, -mark(n) - 9); var sg = new T.Group(); sg.add(st); G.add(sg); box(.12, 3.6, .12, rail, -.1, 1.4, -mark(n) - 9.1, sg); signs.push(sg); box(2.6, .05, .7, new T.MeshBasicMaterial({ color: 0xffc727 }), -2, .14, -mark(n) - 5, G);
      for (m = 0; m < 7; m++) { var f = new T.Group(), c = new T.Mesh(body, mat(PC[(m + n) % 6])), hd = new T.Mesh(skin, mat(m % 2 ? '#8d5a3c' : '#c68a5e')); c.position.y = .6; hd.position.y = 1.36; f.add(c, hd); f.position.set(-5.7 - rnd(m + n * 9) * 2.4, 1, -mark(n) + 4 + m * 4.6 + rnd(m + n) * 2); f.userData = { n: n, x: f.position.x, i: m }; G.add(f); folk.push(f); }
      if (q[2]) MK.load(q[2]).then(function (gl) { var o = gl.scene.clone(); o.rotation.y = -Math.PI / 2; o.position.set(q[3], -DECK, -mark(n) - q[4]); obj[q[2]] = o; K.scene.add(o); K.glow(o, made.n < 0 ? 1 : made.n); }).catch(function () { /* the ride works without the view */ });
    });
    plant(-mark(2) - 190);
    // the cab: a dark frame round the glass, lit by the panel
    cab = new T.Group(); var fr = mat('#131e33'), pn = mat('#1d2c49'); box(3.4, .7, 1, pn, 0, 1.15, -1.75, cab); box(3.4, .1, .5, fr, 0, 1.53, -1.45, cab); [-1.55, 1.55].forEach(function (x) { box(.16, 3, .2, fr, x, 2.6, -1.9, cab); }); box(3.4, .4, .5, fr, 0, 4.05, -1.8, cab); for (i = 0; i < 6; i++) box(.12, .05, .08, new T.MeshBasicMaterial({ color: [0x4fc2c8, 0xffc727, 0x5bd38a][i % 3] }), -1 + i * .4, 1.6, -1.4, cab); K.scene.add(cab);
    head = new T.SpotLight(0xfff0cc, 1.5, 120, .5, .7, 1); head.position.set(0, 1.4, -2.4); head.target.position.set(0, .4, -40); cab.add(head, head.target);
  }
  function plant(z) { // the idea at Sabak Bernam: two domes, two cooling towers
    var w = mat('#e6e2da', { side: T.DoubleSide }), G = new T.Group(), P = [], i; for (i = 0; i <= 14; i++) { var y = i / 14, r = 25 * Math.sqrt(1 + Math.pow((y - .76) / .62, 2)); P.push(new T.Vector2(r, y * 118)); }
    [[-60, 60], [-130, -10]].forEach(function (q) { var o = new T.Mesh(new T.LatheGeometry(P, 40), w); o.position.set(q[0], 0, q[1]); G.add(o); for (var k = 0; k < 9; k++) { var f = new T.Mesh(new T.IcosahedronGeometry(1, 2), new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false, emissive: 0x8899bb, emissiveIntensity: .25 })); f.userData = { x: q[0], z: q[1], k: k / 9 }; G.add(f); (made.steam || (made.steam = [])).push(f); } });
    [10, 74].forEach(function (x) { var c = new T.Mesh(new T.CylinderGeometry(19, 19, 34, 36), w), t = new T.Mesh(new T.SphereGeometry(19, 36, 12, 0, 6.3, 0, 1.571), w); c.position.set(x, 17, -20); t.position.set(x, 34, -20); G.add(c, t); }); box(130, 16, 26, mat('#8fa6c8'), 40, 8, 16, G); box(120, 4, 1, made.lamp, 40, 9, 29.4, G); G.rotation.y = .5; G.position.set(-190, -DECK, z + 10); K.scene.add(G);
  }

  /* ---- driving ---- */
  function say(t) { var e = $('nt-say'); if (e.textContent !== t) e.textContent = t; }
  function label(t, k) { $('nt-go-t').textContent = t; go.dataset.k = k || ''; }
  function hud() { $('nt-lead').textContent = 'Next stop'; $('nt-v').textContent = Math.round(v * 3.6); var left = Math.max(0, Math.round(mark(at) - s)); $('nt-next').textContent = STOPS[at][0]; $('nt-left').textContent = left + ' m'; $('nt-bar').style.transform = 'scaleX(' + Math.max(0, Math.min(1, 1 - left / (at ? GAP : FIRST))) + ')'; }
  function begin() { s = 0; v = 0; at = 0; marks = []; look = tilt = 0; hold = false; mode = 'drive'; card.hidden = true; $('nt-end').hidden = true; $('nt-dash').hidden = false; label('Hold to go'); signs.forEach(function (q) { q.visible = true; }); folk.forEach(function (f) { f.visible = true; f.position.x = f.userData.x; }); $('nt-lamps').innerHTML = STOPS.map(function () { return '<i></i>'; }).join(''); say('Hold the big button. Let go to brake.'); horn(); }
  function arrive(err) {
    var a = Math.abs(err), g = back ? 0 : a < 1.2 ? 3 : a < 3 ? 2 : 1; mode = 'stop'; v = 0; $('nt-v').textContent = 0; $('nt-lead').textContent = 'Now at'; $('nt-left').textContent = ''; hold = false; back = 0; tm = 0; marks[at] = g; $('nt-lamps').children[at].className = 'g' + g; var q = STOPS[at];
    $('nt-grade').textContent = g === 3 ? 'Right on the mark' : g === 2 ? 'Nice stop, ' + a.toFixed(1) + ' m off' : g ? a.toFixed(1) + ' m off, still counts' : 'Backed up. They waited.'; $('nt-name').textContent = q[0]; $('nt-line').textContent = q[1]; card.hidden = false; say('');
    label(at === 4 ? 'Get your ticket' : 'Close the doors', 'next'); beep(784, .16, 'triangle', .06); setTimeout(function () { beep(988, .3, 'triangle', .06); }, 160);
  }
  function next() { card.hidden = true; signs[at].visible = false; if (at === 4) { finish(); return; } at++; mode = 'drive'; label('Hold to go'); horn(); }
  function press() { if (mode === 'drive' && !back) { hold = true; go.classList.add('on'); } }
  function release() { hold = false; go.classList.remove('on'); }
  function step(dt) {
    if (mode === 'drive') {
      var left = mark(at) - s;
      if (back) { v = 0; s -= Math.min(6 * dt, s - mark(at)); if (s - mark(at) < .05) arrive(0); }
      else {
        v = Math.max(0, Math.min(VMAX, v + (hold ? 4.4 : -5.2) * dt)); s += v * dt; left = mark(at) - s; var need = v * v / 10.4;
        if (left < -6) { v = 0; release(); back = 1; say('Too far. Backing up.'); }
        else if (v < .02 && Math.abs(left) <= 6 && !hold) { if ((still += dt) > .35) { still = 0; arrive(left); } }
        else { still = 0; if (left > 0 && left < 140 && v > 4) say(left - need < 14 ? 'Let go!' : 'Station ahead'); else if (v < .1 && left > 6 && s > 20) say('A little further. Tap to creep.'); else if (left < 230 && s > 60) say(''); }
      }
      if (s - clack > 12.5) { clack = s; if (v > 3) { beep(92, .035, 'square', .022); setTimeout(function () { beep(78, .035, 'square', .02); }, 70); } }
      if (s < clack) clack = s;
    } else if (mode === 'stop') { tm += dt; folk.forEach(function (f) { if (f.userData.n !== at) return; var k = Math.max(0, tm - .7 - f.userData.i * .16); f.position.x = Math.min(-3.6, f.userData.x + k * 2.2); f.visible = f.position.x < -3.7; }); }
  }
  function frame(now) {
    raf = 0; if (!open || d.hidden) return; var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; step(dt); if (mode === 'drive') hud();
    var q = STOPS[at], on = mode === 'stop' && tm > .5 || mode === 'end', e = calm.matches ? 1 : Math.min(1, dt * 1.9), port = cv.clientWidth < cv.clientHeight; look += ((on ? q[5] : 0) - look) * e; tilt += ((on ? q[6] : 0) - tilt) * e;
    var t = now / 1000, sh = calm.matches ? 0 : v / VMAX, z = -s; cab.position.set(-2, Math.sin(t * 13) * .008 * sh, z); K.cam.fov = port ? 74 : 58; K.cam.near = .1; K.cam.far = 4000; K.cam.position.set(-2 + Math.sin(t * 2.1) * .015 * sh, 2.62 + Math.sin(t * 9.7) * .012 * sh, z); K.cam.rotation.set(-.035 + tilt, look, Math.sin(t * 1.7) * .002 * sh, 'YXZ'); K.cam.updateProjectionMatrix(); cab.visible = Math.abs(look) < .5; signs[at].visible = Math.abs(look) < .3; sky.position.set(-2, 0, z);
    paint(s / END); if (made.steam) made.steam.forEach(function (f) { var u = f.userData, k = (u.k + (calm.matches ? 0 : t * .05)) % 1; f.position.set(u.x + k * 34, 116 + k * 74, u.z - k * 12); f.scale.setScalar(13 + k * 26); f.material.opacity = .42 * Math.min(1, k * 8) * (1 - k); });
    Object.keys(obj).forEach(function (n) { var o = obj[n]; o.visible = n === 'm118' ? s < 1500 : Math.abs(o.position.z + s) < 620; }); K.gl.render(K.scene, K.cam); raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && open && made) { last = 0; raf = requestAnimationFrame(frame); } }

  /* ---- the ticket ---- */
  function finish() {
    mode = 'end'; var hit = marks.filter(function (g) { return g === 3; }).length, best = 0; try { best = +localStorage.getItem('night-train') || 0; localStorage.setItem('night-train', String(Math.max(best, hit + 1))); } catch (e) { /* private mode */ }
    if (window.FlightLog) window.FlightLog.unlock('egg'); d.dispatchEvent(new CustomEvent('night-train-done')); $('nt-dash').hidden = true; $('nt-end').hidden = false; ticket(hit); var a = sfx(); if (a && a.done) try { a.done(); } catch (e) { /* fine */ } $('nt-save').focus({ preventScroll: true });
  }
  function ticket(hit) {
    var c = $('nt-ticket'), g = c.getContext('2d'), F = '"Bricolage Grotesque", "Figtree", sans-serif'; c.width = 1200; c.height = 560; var gr = g.createLinearGradient(0, 0, 1200, 560); gr.addColorStop(0, '#ffd877'); gr.addColorStop(1, '#e79a2f'); g.fillStyle = gr; g.beginPath(); g.rect(0, 0, 1200, 560); [0, 1200].forEach(function (x) { g.moveTo(x + 34, 280); g.arc(x, 280, 34, 0, 6.3, true); }); g.fill();
    g.fillStyle = '#0c1f45'; g.textBaseline = 'alphabetic'; g.font = '800 104px ' + F; g.fillText('The night train', 70, 150); g.font = '600 44px ' + F; g.fillText('Kuala Lumpur to George Town', 72, 214);
    g.fillRect(72, 300, 760, 8); STOPS.forEach(function (q, i) { var x = 72 + i * 190; g.beginPath(); g.arc(x + 6, 304, 19, 0, 6.3); g.fillStyle = '#0c1f45'; g.fill(); if (marks[i] === 3) { g.beginPath(); g.arc(x + 6, 304, 10, 0, 6.3); g.fillStyle = '#ffe9ae'; g.fill(); } });
    g.fillStyle = '#0c1f45'; g.font = '700 46px ' + F; g.fillText(hit + ' of 5 right on the mark', 72, 410); g.font = '500 34px ' + F; g.fillText(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 72, 472); g.fillText('7ymera.github.io', 72, 518);
    g.setLineDash([10, 14]); g.strokeStyle = 'rgba(12,31,69,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(905, 30); g.lineTo(905, 530); g.stroke(); g.setLineDash([]); g.save(); g.translate(1060, 280); g.rotate(-Math.PI / 2); g.textAlign = 'center'; g.font = '800 84px ' + F; g.fillText('Admit one', 0, 0); g.font = '600 38px ' + F; g.fillText('Last train of the night', 0, 62); g.restore();
    $('nt-end-t').textContent = hit === 5 ? 'Five out of five. You can drive.' : 'You made it to sunrise.';
  }

  /* ---- controls ---- */
  go.addEventListener('pointerdown', function (e) { if (e.button) return; if (mode === 'drive') { try { go.setPointerCapture(e.pointerId); } catch (x) { /* fine */ } press(); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { go.addEventListener(n, release); }); go.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  go.addEventListener('click', function () { if (mode === 'stop' && tm > .4) next(); }); $('nt-horn').addEventListener('click', horn); $('nt-again').addEventListener('click', function () { begin(); go.focus({ preventScroll: true }); });
  $('nt-save').addEventListener('click', function () { $('nt-ticket').toBlob(function (b) { var a = d.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'night-train-ticket.png'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); }); });
  function key(e) { return e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'Enter'; }
  d.addEventListener('keydown', function (e) { if (!open || e.ctrlKey || e.metaKey) return; if (e.key === 'h' || e.key === 'H') { horn(); return; } if (!key(e) || mode === 'end' || mode === 'load' || (d.activeElement && d.activeElement.closest('.stage-bar button, #nt-horn'))) return; e.preventDefault(); if (e.repeat) return; if (mode === 'stop') { if (tm > .4) next(); } else press(); });
  d.addEventListener('keyup', function (e) { if (open && key(e)) release(); }); addEventListener('blur', release); d.addEventListener('visibilitychange', function () { release(); wake(); }); addEventListener('resize', function () { if (open && made) K.size(); });
  d.addEventListener('play-view', function (e) {
    open = e.detail.id === 'egg'; release(); if (!open) { if (raf) cancelAnimationFrame(raf); raf = 0; return; }
    if (made) { K.size(); begin(); wake(); return; }
    MK.ready().then(function () { return d.fonts && d.fonts.ready; }).then(function () { if (!made) build(); $('nt-wait').hidden = true; K.size(); begin(); wake(); }).catch(function (x) { $('nt-wait').textContent = 'This one needs 3D, and your browser said no.'; if (window.console) console.warn('night train:', x && x.message); });
  });
  view._nt = function (o) { if (o) { if (o.s != null) s = o.s; if (o.at != null) at = o.at; if (o.end) { marks = [3, 3, 2, 3, 3]; finish(); } } return { s: s, v: v, at: at, mode: mode, marks: marks, info: K && K.gl.info.render }; };
})();
