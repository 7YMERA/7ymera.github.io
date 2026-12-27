/* sites-line.js: /sites/ only. The three main sites as a night ride: a maglev glides over Malaysia's lights (NASA Black Marble) and stops at one big screen per site.
 * Scrolling drives it. `s` is the distance along the line, one unit is one metre, the line runs along -z. Without WebGL, or with reduced motion or data saver on,
 * nothing here runs and the page keeps its plain list of cards (.nr without .fly). three.js loads only when the section is near. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('line'); if (!box || !window.MK) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
  try { var t0 = d.createElement('canvas'), g0 = t0.getContext('webgl'); if (!g0) return; var lose = g0.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (e) { return; }
  var stops = [].slice.call(box.querySelectorAll('.nr-stop')), jump = [].slice.call(box.querySelectorAll('.nr-nav a')), cv = box.querySelector('canvas'), hit = box.querySelector('.nr-hit'), N = stops.length;
  box.classList.add('fly');
  var AT = stops.map(function (_, i) { return 120 + i * 230; }), LEN = AT[N - 1] + 420, cur = -1, seen = false, raf = 0, W = null, s = AT[0] - 175, v = 0, intro = box.querySelector('.nr-in'), lead = 0, bar = d.querySelector('.top'), hh = 61, last = 0;
  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10); }
  // the opening scrolls away over the first `lead` pixels (prog runs -1 to 0 there), then the four stops share the rest (0 to 1)
  function measure() { hh = bar ? Math.ceil(bar.getBoundingClientRect().height) : 0; box.style.setProperty('--hh', hh + 'px'); lead = intro.offsetHeight; box.style.setProperty('--lead', lead + 'px'); }
  function prog() { var r = box.getBoundingClientRect(), y = hh - r.top; return y < lead ? Math.max(-1, y / lead - 1) : Math.min(1, (y - lead) / Math.max(1, r.height - innerHeight + hh - lead)); }
  function night() { var r = box.getBoundingClientRect(); d.documentElement.classList.toggle('lo-top', r.bottom > hh); }
  // the ride: each stop holds for part of the scroll, and the run between two stops fills the rest
  function want(p) { if (p < 0) return AT[0] - 175 * ease(-p); var u = p * (N - 1), i = Math.min(N - 2, Math.floor(u)), f = u - i; return AT[i] + (AT[i + 1] - AT[i]) * ease((f - .26) / .48); }
  function mark(p) {
    box.classList.toggle('intro', p < -.22); p = Math.max(0, p); var u = p * (N - 1), i = Math.round(u), near = Math.abs(u - i) < .37; box.classList.toggle('run', !near);
    if (i !== cur) { cur = i; stops.forEach(function (e, k) { e.classList.toggle('at', k === i); }); jump.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); if (W) W.screen(i); try { if (window.SFX && SFX.on && seen) SFX.tick(); } catch (e) { /* fine */ } }
  }
  jump.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); var r = box.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - hh + lead + (r.height - innerHeight + hh - lead) * i / (N - 1), behavior: 'smooth' }); }); });
  box.querySelector('.ni-go').addEventListener('click', function (e) { e.preventDefault(); jump[0].click(); });
  measure(); if (window.ResizeObserver) new ResizeObserver(measure).observe(intro);

  function build() {
    var T = THREE, r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }), sc = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, .5, 3200), tall = false;
    sc.background = new T.Color('#030817'); sc.fog = new T.Fog('#030817', 120, 1500);
    var up = new T.Vector3(0, 1, 0), pts = []; for (var z = -160; z <= LEN + 200; z += 60) pts.push(new T.Vector3(Math.sin(z / 175) * 20, Math.sin(z / 260 + 1) * 7, -z));
    var line = new T.CatmullRomCurve3(pts), total = line.getLength(), P = new T.Vector3(), G = new T.Vector3(), R = new T.Vector3();
    function at(m, side, h, out) { var u = Math.max(0, Math.min(1, (m + 160) / total)); line.getPointAt(u, P); line.getTangentAt(u, G); R.crossVectors(G, up).normalize(); return (out || new T.Vector3()).copy(P).addScaledVector(R, side).addScaledVector(up, h); }
    function sweep(pr, n) { // a ribbon with the cross-section `pr` ([side, height] pairs), all the way down the line
      var a = [], uv = [], ix = [], q = new T.Vector3(), k = pr.length; for (var i = 0; i <= n; i++) { var m = -160 + total * i / n; pr.forEach(function (c, j) { at(m, c[0], c[1], q); a.push(q.x, q.y, q.z); uv.push(j / (k - 1), m); }); if (i < n) for (var j = 0; j < k - 1; j++) { var o = i * k + j; ix.push(o, o + k, o + 1, o + 1, o + k, o + k + 1); } }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
    }
    var time = { value: 0 }, head = { value: 0 };
    // Malaysia at night, far below: the top half of the map is its lights, the bottom half its land and sea
    var map = new T.TextureLoader().load('/assets/lab-orbit/malaysia.webp'); map.minFilter = T.LinearFilter; map.generateMipmaps = false;
    var ground = new T.Mesh(new T.PlaneGeometry(2600, 2600), new T.ShaderMaterial({ uniforms: { m: { value: map } }, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: 'uniform sampler2D m;varying vec2 u;varying vec3 w;void main(){float l=texture2D(m,vec2(u.x,.5+u.y*.5)).r,g=texture2D(m,vec2(u.x,u.y*.5)).r;vec3 c=mix(vec3(.010,.030,.085),vec3(.030,.085,.17),smoothstep(.16,.5,g));vec2 k=abs(fract(w.xz/40.)-.5);float grid=smoothstep(.485,.5,max(k.x,k.y));c+=vec3(.05,.12,.24)*grid*.5;l=pow(l,1.5);c+=vec3(1.,.70,.33)*l*1.7+vec3(.6,.5,.38)*l*l;float f=1.-smoothstep(500.,2700.,distance(w,cameraPosition));gl_FragColor=vec4(mix(vec3(.012,.031,.09),c,f),1.);}' }));
    ground.rotation.set(-Math.PI / 2, 0, 2.72); ground.position.set(-640, -190, -860); sc.add(ground);   // turned so the ride runs down the west coast
    // the guideway: a dark beam and three lines of light that run ahead of the train
    sc.add(new T.Mesh(sweep([[-2.5, 0], [2.5, 0], [1.1, -1.5], [-1.1, -1.5], [-2.5, 0]], 260), new T.MeshStandardMaterial({ color: '#1a2f57', roughness: .55, metalness: .4, side: T.DoubleSide })));
    function light(side, w, col) { var g = sweep([[side - w, .06], [side + w, .06]], 420); sc.add(new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: time, h: head, c: { value: new T.Color(col) } }, vertexShader: 'varying vec2 u;varying float z;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
      fragmentShader: 'uniform float t,h;uniform vec3 c;varying vec2 u;varying float z;void main(){float a=1.-abs(u.x-.5)*2.;float d=fract(u.y/46.-t*.55);float p=smoothstep(.75,1.,d);float k=.42+p*1.3+exp(-abs(u.y-h)/26.)*.9;gl_FragColor=vec4(c*k,a*k*exp(-z/620.));}' }))); }
    light(-2.35, .16, '#7cc4ff'); light(2.35, .16, '#7cc4ff'); light(0, .5, '#ffc65c');
    // gates of light the train slips through on the way
    var ring = new T.TorusGeometry(7.4, .09, 6, 72), rm = new T.MeshBasicMaterial({ color: '#7cc4ff', transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false });
    for (var i = 0; i < N - 1; i++) for (var k = 0; k < 5; k++) { var o = new T.Mesh(ring, rm), m = AT[i] + 116 + k * 14; at(m, 0, 2.2, o.position); o.lookAt(at(m + 1, 0, 2.2)); sc.add(o); }
    // stars above, dust that shows the speed
    function dots(n, f, size, col, op) { var a = []; for (var i = 0; i < n; i++) a.push.apply(a, f()); var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); var q = new T.Points(g, new T.PointsMaterial({ size: size, color: col, transparent: true, opacity: op, sizeAttenuation: size < 1, depthWrite: false, fog: false })); sc.add(q); return q; }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    var stars = dots(520, function () { var a = rnd(0, 6.283), h = rnd(.02, 1), q = Math.sqrt(1 - h * h); return [Math.cos(a) * q * 1900, h * 1900, Math.sin(a) * q * 1900]; }, 1.7, '#cfe0ff', .8);
    dots(700, function () { var q = at(rnd(-60, LEN), rnd(-60, 60), rnd(-34, 40)); return [q.x, q.y, q.z]; }, .22, '#9fcaff', .7);

    // the train: four cars, lofted from one rounded section, nose at both ends
    var body = new T.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .35, side: T.DoubleSide }), glow = new T.MeshBasicMaterial({ map: panes(), transparent: true }), blue = new T.MeshBasicMaterial({ color: '#8fd3ff' }), cars = [], CL = 22;
    function loft(nose) {
      var a = [], c = [], ix = [], M = 40, zs = [], n = nose ? 26 : 2, i, j; for (i = 0; i <= n; i++) zs.push(i / n);
      zs.forEach(function (f) { var nz = nose ? Math.max(0, (f - .3) / .7) : 0, w = 1.62 * Math.pow(Math.max(0, 1 - Math.pow(nz, 2.3)), .62), h = 1.62 * Math.pow(Math.max(0, 1 - Math.pow(nz, 1.55)), .7), y0 = .42 + h - nz * .12;
        for (j = 0; j <= M; j++) { var q = j / M * 6.2832, cx = Math.cos(q), sy = Math.sin(q), e = .52, x = Math.sign(cx) * Math.pow(Math.abs(cx), e) * w, y = Math.sign(sy) * Math.pow(Math.abs(sy), e) * h; a.push(x, y0 + y, -CL / 2 + f * CL);
          var glass = nose && nz > .24 && nz < .66 && sy > .3, belt = sy < -.72; c.push.apply(c, glass ? [.03, .06, .13] : belt ? [.07, .13, .27] : [.97, .97, .98]); } });
      for (i = 0; i < n; i++) for (j = 0; j < M; j++) { var o = i * (M + 1) + j; ix.push(o, o + 1, o + M + 1, o + 1, o + M + 2, o + M + 1); }
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
    }
    function panes() { var q = d.createElement('canvas'); q.width = 512; q.height = 32; var x = q.getContext('2d'), i; x.fillStyle = '#0a1430'; x.fillRect(0, 0, 512, 32); for (i = 0; i < 8; i++) { var g = x.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#ffcf7d'); g.addColorStop(1, '#fff0cf'); x.fillStyle = g; x.fillRect(i * 64 + 5, 4, 54, 24); } var t = new T.CanvasTexture(q); t.anisotropy = 8; return t; }
    function soft(col) { var q = d.createElement('canvas'); q.width = q.height = 128; var x = q.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, col); g.addColorStop(.25, col.replace('1)', '.45)')); g.addColorStop(1, col.replace('1)', '0)')); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(q); }
    function halo(tex, w, x, y, z, par) { var q = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); q.scale.set(w, w, 1); q.position.set(x, y, z); par.add(q); return q; }
    var ng = loft(true), mg = loft(false), warm = soft('rgba(255,214,140,1)'), cool = soft('rgba(120,195,255,1)'), red = soft('rgba(255,92,60,1)');
    for (i = 0; i < 4; i++) {
      var car = new T.Group(), end = i === 0 || i === 3, sh = new T.Mesh(end ? ng : mg, body); if (i === 3) sh.rotation.y = Math.PI; car.add(sh);
      var wl = end ? 9.6 : 20.6, wz = end ? (i ? 5.4 : -5.4) : 0;
      [-1, 1].forEach(function (q) { var w = new T.Mesh(new T.PlaneGeometry(wl, .78), glow); w.rotation.y = q * Math.PI / 2; w.position.set(q * 1.635, 2.5, wz); car.add(w); var l = new T.Mesh(new T.PlaneGeometry(end ? 11 : 21.6, .09), blue); l.rotation.y = q * Math.PI / 2; l.position.set(q * 1.635, 1.12, wz); car.add(l); });
      if (i < 3) { var gang = new T.Mesh(new T.BoxGeometry(2.5, 2.7, 1.4), new T.MeshStandardMaterial({ color: '#0b1630', roughness: .8 })); gang.position.set(0, 2, -CL / 2 - .4); car.add(gang); }
      if (i === 0) { halo(warm, 5, -.95, 1.35, 9.7, car); halo(warm, 5, .95, 1.35, 9.7, car); halo(warm, 17, 0, 1.1, 10.8, car); }
      if (i === 3) { halo(red, 2.4, -1, 1.5, -9.6, car); halo(red, 2.4, 1, 1.5, -9.6, car); }
      sc.add(car); cars.push(car);
    }
    sc.add(new T.HemisphereLight('#cfdcf5', '#2a3a60', .8)); var sun = new T.DirectionalLight('#fff4e4', .7); sun.position.set(-.5, .8, .5); sc.add(sun);

    // one big screen per site
    var scr = stops.map(function (e, i) {
      var g = new T.Group(), vid = e.querySelector('video'); sc.add(g); if (!vid) { g.visible = false; return { g: g, on: 0 }; }
      var base = vid.getAttribute('data-clip'), w = 32, h = 18, pg = new T.PlaneGeometry(w, h, 24, 1), pa = pg.attributes.position; for (var k = 0; k < pa.count; k++) { var x = pa.getX(k) / (w / 2); pa.setZ(k, x * x * 2.2); }
      var tex = new T.TextureLoader().load(base + '.webp'), mt = new T.MeshBasicMaterial({ map: tex, fog: false, side: T.DoubleSide }), pl = new T.Mesh(pg, mt); g.add(pl);
      var fr = [], b = function (x, y) { x *= 1.03; fr.push(new T.Vector3(x * w / 2, y * h / 2 * 1.05, x * x * 2.2)); }, q; for (q = -1; q <= 1.001; q += .1) b(q, 1); for (q = 1; q >= -1.001; q -= .1) b(q, -1); b(-1, 1);
      g.add(new T.Line(new T.BufferGeometry().setFromPoints(fr), new T.LineBasicMaterial({ color: '#8fd3ff', fog: false })));
      var hl = halo(cool, 62, 0, 0, -6, g); hl.material.opacity = .34; hl.scale.y = 40;
      var lamp = new T.PointLight(['#ffb46b', '#8fd1ff', '#ffd27a'][i % 3], .9, 70); lamp.position.set(-8, -4, 8); g.add(lamp);
      return { g: g, base: base, mt: mt, still: tex, on: 0, lamp: lamp };
    });
    function place() { scr.forEach(function (q, i) { var c = view(AT[i]); at(AT[i] + (tall ? 66 : 52), tall ? 7 : 20, tall ? 17 : 12, q.g.position); q.g.lookAt(c.p); q.sc = tall ? .74 : 1; }); }
    function view(m) { var f = {}; if (tall) { f.p = at(m - 6, -9, 9); f.l = at(m + 60, 5, 6.5); } else { f.p = at(m - 4, -11, 6.2); f.l = at(m + 50, 8, 5.6); } return f; }
    var play = null;
    W = {
      size: function () { measure(); var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; tall = w / h < .9; r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 1.5)); r.setSize(w, h, false); cam.aspect = w / h; place(); },
      screen: function (i) {
        scr.forEach(function (q, k) { if (k !== i && q.v) { q.v.pause(); } }); var q = scr[i]; if (!q || !q.base) { play = null; return; } play = q;
        if (!q.v) { var e = q.v = d.createElement('video'); e.muted = e.loop = e.playsInline = true; e.setAttribute('playsinline', ''); e.src = q.base + (e.canPlayType('video/mp4; codecs="avc1.42E01E"') ? '.mp4' : '.webm');
          e.addEventListener('playing', function () { if (q.live) return; q.live = true; var x = new T.VideoTexture(e); x.minFilter = x.magFilter = T.LinearFilter; q.mt.map = x; q.mt.needsUpdate = true; }); }
        W.wake();
      },
      wake: function () { if (play && play.v && seen && !box.classList.contains('hush')) { var p = play.v.play(); if (p && p.catch) p.catch(function () {}); } },
      rest: function () { if (play && play.v) play.v.pause(); },
      frame: function (now, dt) {
        time.value = now; var a = Math.min(1, Math.abs(v) / 120), f = view(s), sway = Math.sin(now * .35) * .5;
        f.p.y += sway * .5 + a * 5; f.p.addScaledVector(R, -a * 5); cam.position.copy(f.p); cam.lookAt(f.l.x, f.l.y - a * 2, f.l.z); cam.fov = (tall ? 58 : 46) + a * 14; cam.updateProjectionMatrix();
        var hd = s + (tall ? 47 : 45) + a * 14 + Math.sin(now * .5) * .5; head.value = hd;
        cars.forEach(function (c, i) { var m = hd - 9 - i * (CL + .5); at(m, 0, .35 + Math.sin(now * 1.3 + i) * .03, c.position); c.lookAt(at(m + 2, 0, .35 + 0)); });
        stars.position.copy(cam.position);
        scr.forEach(function (q, i) { var nr = Math.abs(s - AT[i]), w = nr < 150 ? 1 : 0; q.on += (w - q.on) * Math.min(1, dt * 3.2); q.g.visible = !!q.base && q.on > .01; if (q.g.visible) { var e = q.on * q.on * (3 - 2 * q.on); q.g.scale.set(q.sc * e, q.sc * Math.max(.004, Math.pow(e, 3)), q.sc); q.lamp.intensity = .9 * e; } });
        var q = scr[cur]; // the screen itself is clickable
        if (q && q.base && q.on > .9 && a < .05) { var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, w = cv.clientWidth, h = cv.clientHeight; q.g.updateMatrixWorld(); [[-16, 9], [16, 9], [-16, -9], [16, -9]].forEach(function (c) { P.set(c[0], c[1], 2.2).applyMatrix4(q.g.matrixWorld).project(cam); var x = (P.x + 1) / 2 * w, y = (1 - P.y) / 2 * h; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); });
          hit.style.cssText = 'display:block;left:' + x0.toFixed(0) + 'px;top:' + y0.toFixed(0) + 'px;width:' + (x1 - x0).toFixed(0) + 'px;height:' + (y1 - y0).toFixed(0) + 'px'; if (hit._i !== cur) { hit._i = cur; var l = stops[cur].querySelector('.nr-open'); hit.href = l.href; hit.target = l.target || ''; hit.rel = 'noopener'; hit.setAttribute('aria-label', l.textContent.trim()); } }
        else hit.style.display = 'none';
        r.render(sc, cam);
      }
    };
    W.size(); W.screen(Math.max(0, cur)); box.classList.add('ready');
  }

  function loop(ts) {
    raf = 0; if (!seen) return; var now = ts / 1000, dt = Math.min(.05, now - last || .016); last = now;
    var p = prog(), to = want(p), b = s; mark(p); s += (to - s) * (1 - Math.exp(-dt * 5)); v += ((s - b) / dt - v) * Math.min(1, dt * 6);
    if (W) W.frame(now, dt); raf = requestAnimationFrame(loop);
  }
  function go() { if (seen && !raf && !d.hidden) raf = requestAnimationFrame(loop); }
  var asked = false;
  new IntersectionObserver(function (es) { if (es[es.length - 1].isIntersecting && !asked) { asked = true; MK.ready().then(build).then(go).catch(function (e) { console.warn('line:', e); box.classList.remove('fly', 'ready'); }); } }, { rootMargin: '120% 0px' }).observe(box);
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) { go(); if (W) W.wake(); } else if (W) W.rest(); }).observe(box);
  var hush = box.querySelector('.nr-pause'); hush.addEventListener('click', function () { var h = box.classList.toggle('hush'); hush.setAttribute('aria-pressed', String(h)); hush.textContent = h ? 'Play the videos' : 'Pause the videos'; if (W) { if (h) W.rest(); else W.wake(); } });
  addEventListener('resize', function () { if (W) W.size(); }); d.addEventListener('visibilitychange', go); addEventListener('scroll', night, { passive: true }); night(); mark(prog());
  window.SitesLine = { at: function () { return { cv: [cv.clientHeight, cv.height, cv.getBoundingClientRect().top, cv.parentNode.getBoundingClientRect().height], s: s, v: v, cur: cur, ready: !!W }; } };
})();
