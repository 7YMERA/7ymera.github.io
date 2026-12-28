/* story-skyway.js: /story/ only. A 3D scroll-driven flight along a luminous chrono-skyway over Malaysia's
 * night lights, stopping at the four eras of this website (1.x -> 4.x). Each era pairs a glowing archival screen
 * with real 3D monuments from the site's own Blender models (Merdeka 118 with gyroscope rings, NASA GPM satellite,
 * Bangunan Sultan Abdul Samad, the coastal nuclear reactor and a bus). Toggle Golden Hour / Night live. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('story-ride'); if (!box || !window.MK) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
  try { var t0 = d.createElement('canvas'), g0 = t0.getContext('webgl'); if (!g0) return; var lose = g0.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (e) { return; }

  var stops = [].slice.call(box.querySelectorAll('.sr-stop')), jump = [].slice.call(box.querySelectorAll('.sr-nav a'));
  var cv = box.querySelector('canvas'), hit = box.querySelector('.sr-hit'), intro = box.querySelector('.sr-in');
  var bar = d.querySelector('.top'), N = stops.length;
  box.classList.add('fly');

  var AT = stops.map(function (_, i) { return 110 + i * 215; }), LEN = AT[N - 1] + 340;
  var cur = -1, seen = false, raf = 0, W = null, s = AT[0] - 160, v = 0, lead = 0, hh = 61, last = 0;
  var golden = false;

  function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10); }
  function measure() {
    hh = bar ? Math.ceil(bar.getBoundingClientRect().height) : 0;
    box.style.setProperty('--hh', hh + 'px');
    lead = intro ? intro.offsetHeight : 0;
    box.style.setProperty('--lead', lead + 'px');
  }
  function prog() {
    var r = box.getBoundingClientRect(), y = hh - r.top;
    return y < lead ? Math.max(-1, y / Math.max(1, lead) - 1) : Math.min(1, (y - lead) / Math.max(1, r.height - innerHeight + hh - lead));
  }
  function night() {
    var r = box.getBoundingClientRect();
    d.documentElement.classList.toggle('lo-top', r.bottom > hh);
  }
  function want(p) {
    if (p < 0) return AT[0] - 160 * ease(-p);
    var u = p * (N - 1), i = Math.min(N - 2, Math.floor(u)), f = u - i;
    return AT[i] + (AT[i + 1] - AT[i]) * ease((f - .25) / .5);
  }
  function mark(p) {
    box.classList.toggle('intro', p < -.22);
    p = Math.max(0, p);
    var u = p * (N - 1), i = Math.round(u), near = Math.abs(u - i) < .38;
    box.classList.toggle('run', !near);
    if (i !== cur) {
      cur = i;
      stops.forEach(function (e, k) { e.classList.toggle('at', k === i); });
      jump.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      try { if (window.SFX && SFX.on && seen) SFX.tick(); } catch (e) { /* fine */ }
    }
  }
  jump.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var r = box.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top - hh + lead + (r.height - innerHeight + hh - lead) * i / (N - 1), behavior: 'smooth' });
    });
  });
  var goBtn = box.querySelector('.sr-go');
  if (goBtn) goBtn.addEventListener('click', function (e) { e.preventDefault(); jump[0].click(); });
  measure();
  if (window.ResizeObserver && intro) new ResizeObserver(measure).observe(intro);

  function build() {
    var T = THREE, r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = T.sRGBEncoding;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .5, 2800), tall = false;
    var bgNight = new T.Color('#030817'), bgGold = new T.Color('#273b66');
    sc.background = bgNight.clone();
    sc.fog = new T.Fog(bgNight.clone(), 110, 1250);

    var up = new T.Vector3(0, 1, 0), pts = [];
    for (var z = -150; z <= LEN + 180; z += 60) pts.push(new T.Vector3(Math.sin(z / 195) * 22, Math.sin(z / 290 + .6) * 8, -z));
    var line = new T.CatmullRomCurve3(pts), total = line.getLength();
    var P = new T.Vector3(), G = new T.Vector3(), R = new T.Vector3();
    function at(m, side, h, out) {
      var u = Math.max(0, Math.min(1, (m + 150) / total));
      line.getPointAt(u, P); line.getTangentAt(u, G); R.crossVectors(G, up).normalize();
      return (out || new T.Vector3()).copy(P).addScaledVector(R, side).addScaledVector(up, h);
    }
    function sweep(pr, n) {
      var a = [], uv = [], ix = [], q = new T.Vector3(), k = pr.length;
      for (var i = 0; i <= n; i++) {
        var m = -150 + total * i / n;
        pr.forEach(function (c, j) { at(m, c[0], c[1], q); a.push(q.x, q.y, q.z); uv.push(j / (k - 1), m); });
        if (i < n) for (var j = 0; j < k - 1; j++) { var o = i * k + j; ix.push(o, o + k, o + 1, o + 1, o + k, o + k + 1); }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix); g.computeVertexNormals(); return g;
    }

    var time = { value: 0 }, head = { value: 0 }, gMix = { value: 0 };

    // Malaysia night lights far below (NASA Black Marble)
    var map = new T.TextureLoader().load('/assets/lab-orbit/malaysia.webp');
    map.minFilter = T.LinearFilter; map.generateMipmaps = false;
    var ground = new T.Mesh(new T.PlaneGeometry(2400, 2400), new T.ShaderMaterial({
      uniforms: { m: { value: map }, gm: gMix },
      vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: 'uniform sampler2D m;uniform float gm;varying vec2 u;varying vec3 w;void main(){float l=texture2D(m,vec2(u.x,.5+u.y*.5)).r,g=texture2D(m,vec2(u.x,u.y*.5)).r;vec3 sea=mix(vec3(.010,.030,.085),vec3(.06,.11,.22),gm);vec3 land=mix(vec3(.030,.085,.17),vec3(.12,.15,.22),gm);vec3 c=mix(sea,land,smoothstep(.16,.5,g));vec2 k=abs(fract(w.xz/38.)-.5);float grid=smoothstep(.485,.5,max(k.x,k.y));c+=vec3(.06,.14,.28)*grid*.5;l=pow(l,1.45);c+=vec3(1.,.72,.35)*l*(1.6-gm*.45)+vec3(.6,.5,.38)*l*l;float f=1.-smoothstep(480.,2400.,distance(w,cameraPosition));vec3 fogC=mix(vec3(.012,.031,.09),vec3(.078,.129,.259),gm);gl_FragColor=vec4(mix(fogC,c,f),1.);}'
    }));
    ground.rotation.set(-Math.PI / 2, 0, 2.58); ground.position.set(-540, -170, -760); sc.add(ground);

    // The chrono-skyway: sleek glass guideway with blue and golden time-stream ribbons
    sc.add(new T.Mesh(sweep([[-2.2, 0], [2.2, 0], [1.0, -1.2], [-1.0, -1.2], [-2.2, 0]], 220),
      new T.MeshStandardMaterial({ color: '#16284c', roughness: .48, metalness: .45, side: T.DoubleSide })));
    function ribbon(side, w, col) {
      var g = sweep([[side - w, .07], [side + w, .07]], 360);
      sc.add(new T.Mesh(g, new T.ShaderMaterial({
        side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { t: time, h: head, c: { value: new T.Color(col) } },
        vertexShader: 'varying vec2 u;varying float z;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
        fragmentShader: 'uniform float t,h;uniform vec3 c;varying vec2 u;varying float z;void main(){float a=1.-abs(u.x-.5)*2.;float d=fract(u.y/42.-t*.52);float p=smoothstep(.74,1.,d);float k=.4+p*1.25+exp(-abs(u.y-h)/28.)*.95;gl_FragColor=vec4(c*k,a*k*exp(-z/560.));}'
      })));
    }
    ribbon(-2.05, .14, '#7cc4ff');
    ribbon(2.05, .14, '#7cc4ff');
    ribbon(0, .42, '#ffd27a');

    // Time-gate rings between eras
    var gateColors = ['#1fb6a8', '#7cc4ff', '#ffd27a'];
    for (var gi = 0; gi < N - 1; gi++) {
      var gm = new T.MeshBasicMaterial({ color: gateColors[gi % 3], transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false });
      var rg = new T.TorusGeometry(8.2, .08, 6, 72);
      for (var gk = 0; gk < 4; gk++) {
        var o = new T.Mesh(rg, gm), m = AT[gi] + 95 + gk * 18;
        at(m, 0, 2.6, o.position); o.lookAt(at(m + 1, 0, 2.6)); sc.add(o);
      }
    }

    // Stars & golden/blue time dust
    function soft(col) {
      var q = d.createElement('canvas'); q.width = q.height = 128;
      var x = q.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, col); g.addColorStop(.26, col.replace('1)', '.42)')); g.addColorStop(1, col.replace('1)', '0)'));
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(q);
    }
    function halo(tex, w, x, y, z, par) {
      var q = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
      q.scale.set(w, w, 1); q.position.set(x, y, z); par.add(q); return q;
    }
    var warm = soft('rgba(255,212,126,1)'), cool = soft('rgba(130,205,255,1)'), teal = soft('rgba(62,216,198,1)');

    function dots(n, f, size, col, op) {
      var a = []; for (var i = 0; i < n; i++) a.push.apply(a, f());
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
      var q = new T.Points(g, new T.PointsMaterial({ size: size, color: col, transparent: true, opacity: op, sizeAttenuation: size < 1, depthWrite: false, fog: false }));
      sc.add(q); return q;
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    var stars = dots(520, function () { var a = rnd(0, 6.283), h = rnd(.02, 1), q = Math.sqrt(1 - h * h); return [Math.cos(a) * q * 1800, h * 1800, Math.sin(a) * q * 1800]; }, 1.7, '#d8e7ff', .85);
    dots(650, function () { var q = at(rnd(-60, LEN), rnd(-55, 55), rnd(-24, 36)); return [q.x, q.y, q.z]; }, .2, '#9fcaff', .65);

    // Lighting (morphs cleanly between Night and KL Golden Hour)
    var hemi = new T.HemisphereLight('#bfd6f8', '#1f3056', .88);
    var sun = new T.DirectionalLight('#fff2dc', .75); sun.position.set(-.6, .8, .5);
    var rimLight = new T.DirectionalLight('#7cc4ff', .45); rimLight.position.set(.8, .4, -.6);
    sc.add(hemi, sun, rimLight);

    // Helper: auto-normalize any Blender model so its height = targetH and its bottom rests at y = 0
    function fitModel(src, targetH) {
      var c = src.clone();
      c.updateMatrixWorld(true);
      var bb = new T.Box3().setFromObject(c);
      var sz = new T.Vector3(), ctr = new T.Vector3();
      bb.getSize(sz); bb.getCenter(ctr);
      var k = targetH / Math.max(.001, sz.y);
      c.scale.setScalar(k);
      c.position.set(-ctr.x * k, -bb.min.y * k, -ctr.z * k);
      c.traverse(function (o) {
        if (o.isMesh && o.material && /^win|^lamp/i.test(o.material.name || '')) {
          o.material = o.material.clone();
          o.material.emissive = new T.Color('#ffc974');
          o.material.emissiveIntensity = .85;
        }
      });
      var holder = new T.Group(); holder.add(c); return holder;
    }

    // 4 Era Stations: each has a curved archival screen + a glowing 3D physical monument beside it!
    var eraAccents = ['#2dd4bf', '#7cc4ff', '#ffd27a', '#8fd3ff'];
    var spinners = [];
    var scr = stops.map(function (e, i) {
      var g = new T.Group(), imgEl = e.querySelector('img');
      sc.add(g);
      var w = 24, h = 14, pg = new T.PlaneGeometry(w, h, 24, 1), pa = pg.attributes.position;
      for (var k = 0; k < pa.count; k++) { var x = pa.getX(k) / (w / 2); pa.setZ(k, x * x * 1.6); }
      var tex = new T.TextureLoader().load(imgEl.getAttribute('src'));
      tex.encoding = T.sRGBEncoding; tex.minFilter = T.LinearFilter;
      var mt = new T.MeshBasicMaterial({ map: tex, fog: false, side: T.DoubleSide });
      var screenGrp = new T.Group(); screenGrp.position.set(5, 1.5, 0);
      screenGrp.add(new T.Mesh(pg, mt));
      var fr = [], b = function (x, y) { x *= 1.03; fr.push(new T.Vector3(x * w / 2, y * h / 2 * 1.05, x * x * 1.6)); }, q;
      for (q = -1; q <= 1.001; q += .1) b(q, 1);
      for (q = 1; q >= -1.001; q -= .1) b(q, -1);
      b(-1, 1);
      screenGrp.add(new T.Line(new T.BufferGeometry().setFromPoints(fr), new T.LineBasicMaterial({ color: eraAccents[i], fog: false })));
      var hl = halo(i === 0 ? teal : i === 2 ? warm : cool, 44, 0, 0, -5, screenGrp); hl.material.opacity = .26; hl.scale.y = 28;
      g.add(screenGrp);

      // Luminous pedestal beside the screen for each Era's 3D monument
      var mon = new T.Group(); mon.position.set(-14.5, -8.5, 4);
      var plinth = new T.Mesh(new T.CylinderGeometry(7.2, 8.2, 1.2, 6), new T.MeshStandardMaterial({ color: '#0f2042', roughness: .4, metalness: .55 }));
      plinth.position.y = -.6; mon.add(plinth);
      var ringP = new T.Mesh(new T.TorusGeometry(7.6, .09, 6, 48), new T.MeshBasicMaterial({ color: eraAccents[i], transparent: true, opacity: .75 }));
      ringP.rotation.x = Math.PI / 2; ringP.position.y = .15; mon.add(ringP);
      var spinGrp = new T.Group(); mon.add(spinGrp);
      g.add(mon);

      // Era 1.x monument (built procedurally: glowing wireframe web-card monolith + blueprint cube)
      if (i === 0) {
        var slab = new T.Mesh(new T.BoxGeometry(6.8, 9.6, .45), new T.MeshStandardMaterial({ color: '#0b2d3c', roughness: .25, metalness: .6 }));
        slab.position.y = 5.6; spinGrp.add(slab);
        var wire = new T.Mesh(new T.BoxGeometry(7.4, 10.2, .9), new T.MeshBasicMaterial({ color: '#2dd4bf', wireframe: true, transparent: true, opacity: .6 }));
        wire.position.y = 5.6; spinGrp.add(wire);
        var bar1 = new T.Mesh(new T.BoxGeometry(4.4, .55, .65), new T.MeshBasicMaterial({ color: '#ffd27a' }));
        bar1.position.set(-.6, 8.2, .35); spinGrp.add(bar1);
        var bar2 = new T.Mesh(new T.BoxGeometry(5.2, .25, .55), new T.MeshBasicMaterial({ color: '#8fd3ff' }));
        bar2.position.set(0, 6.8, .35); spinGrp.add(bar2);
        var bar3 = new T.Mesh(new T.BoxGeometry(3.8, .25, .55), new T.MeshBasicMaterial({ color: '#8fd3ff' }));
        bar3.position.set(-.7, 5.9, .35); spinGrp.add(bar3);
      }

      // Era 2.x monument extra: golden orbital gyroscope rings around Merdeka 118!
      var gyro = null;
      if (i === 1) {
        gyro = new T.Group(); gyro.position.y = 9.5;
        var g1 = new T.Mesh(new T.TorusGeometry(6.2, .08, 6, 64), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .7 }));
        var g2 = new T.Mesh(new T.TorusGeometry(7.5, .06, 6, 64), new T.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: .55 }));
        g1.rotation.x = .9; g2.rotation.y = .7; g2.rotation.x = -.6;
        gyro.add(g1, g2); mon.add(gyro);
      }

      // Era 3.x monument extra: crisp orbital scan ring below the NASA GPM satellite
      if (i === 2) {
        var scanRing = new T.Mesh(new T.TorusGeometry(5.2, .08, 6, 64), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .65 }));
        scanRing.rotation.x = Math.PI / 2; scanRing.position.y = 1.6; mon.add(scanRing);
      }

      spinners.push({ grp: spinGrp, gyro: gyro, idx: i });
      var lamp = new T.PointLight(eraAccents[i], 1.1, 68); lamp.position.set(-8, 6, 10); g.add(lamp);
      return { g: g, screen: screenGrp, on: 0, lamp: lamp, has: true };
    });

    // Load Alif's real Blender models into Eras 2.x, 3.x and 4.x!
    MK.load('m118').then(function (g) {
      spinners[1].grp.add(fitModel(g.scene, 19.5));
    }).catch(function () {});

    MK.load('gpm-lite').then(function (g) {
      var m = fitModel(g.scene, 8.2);
      m.position.y = 5.4;
      m.rotation.set(.25, -.4, .18);
      spinners[2].grp.add(m);
    }).catch(function () {});

    Promise.all([MK.load('sas'), MK.load('reactor'), MK.load('street/bus')]).then(function (all) {
      var sasM = fitModel(all[0].scene, 6.2); sasM.position.set(-2.6, 0, .8);
      var rxM = fitModel(all[1].scene, 7.4); rxM.position.set(3.2, 0, -1.6);
      var busM = fitModel(all[2].scene, 2.2); busM.position.set(.4, 0, 3.8); busM.rotation.y = Math.PI * .35;
      spinners[3].grp.add(sasM, rxM, busM);
    }).catch(function () {});

    // A sleek glowing cursor comet gliding along the skyway ahead of the camera
    var comet = new T.Group();
    halo(warm, 9, 0, 0, 0, comet);
    halo(cool, 16, 0, 0, -2, comet);
    sc.add(comet);

    function view(m) {
      var f = {};
      if (tall) { f.p = at(m - 8, -7, 9.2); f.l = at(m + 56, 6, 5.5); }
      else { f.p = at(m - 6, -10.5, 6.4); f.l = at(m + 48, 8.5, 5.2); }
      return f;
    }
    function place() {
      scr.forEach(function (q, i) {
        var c = view(AT[i]);
        at(AT[i] + (tall ? 62 : 50), tall ? 6 : 19, tall ? 14 : 11, q.g.position);
        q.g.lookAt(c.p);
        q.sc = tall ? .72 : 1;
      });
    }

    var goldVal = 0;
    W = {
      size: function () {
        measure();
        var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
        tall = w / h < .9;
        r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 1.5));
        r.setSize(w, h, false);
        cam.aspect = w / h;
        place();
      },
      frame: function (now, dt) {
        time.value = now;
        goldVal += ((golden ? 1 : 0) - goldVal) * Math.min(1, dt * 3.5);
        gMix.value = goldVal;
        sc.background.copy(bgNight).lerp(bgGold, goldVal);
        sc.fog.color.copy(sc.background);
        sun.color.set('#fff2dc').lerp(new T.Color('#ffb860'), goldVal);
        sun.intensity = .75 + goldVal * .95;
        hemi.intensity = .88 + goldVal * .35;
        stars.material.opacity = .85 * (1 - goldVal * .68);

        var a = Math.min(1, Math.abs(v) / 115), f = view(s), sway = Math.sin(now * .35) * .45;
        f.p.y += sway * .5 + a * 4.5;
        f.p.addScaledVector(R, -a * 4.2);
        cam.position.copy(f.p);
        cam.lookAt(f.l.x, f.l.y - a * 1.8, f.l.z);
        cam.fov = (tall ? 57 : 45) + a * 13;
        cam.updateProjectionMatrix();

        var hd = s + (tall ? 40 : 38) + a * 14;
        head.value = hd;
        at(hd, 0, .9 + Math.sin(now * 2) * .25, comet.position);

        stars.position.copy(cam.position);
        spinners.forEach(function (sp) {
          sp.grp.rotation.y = now * .32 + sp.idx;
          if (sp.gyro) { sp.gyro.rotation.y = -now * .45; sp.gyro.rotation.z = Math.sin(now * .5) * .25; }
        });

        scr.forEach(function (q, i) {
          var nr = Math.abs(s - AT[i]), w = nr < 150 ? 1 : 0;
          q.on += (w - q.on) * Math.min(1, dt * 6);
          q.g.visible = q.on > .01;
          if (q.g.visible) {
            var e = q.on * q.on * (3 - 2 * q.on);
            q.g.scale.set(q.sc * e, q.sc * Math.max(.02, Math.pow(e, 1.6)), q.sc);
            q.lamp.intensity = (1.1 + goldVal * .45) * e;
          }
        });

        // Clickable screen hitbox
        var q = scr[cur];
        if (q && q.on > .9 && a < .05) {
          var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, w = cv.clientWidth, h = cv.clientHeight;
          q.screen.updateMatrixWorld();
          [[-12, 7], [12, 7], [-12, -7], [12, -7]].forEach(function (c) {
            P.set(c[0], c[1], 1.6).applyMatrix4(q.screen.matrixWorld).project(cam);
            var x = (P.x + 1) / 2 * w, y = (1 - P.y) / 2 * h;
            x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
          });
          hit.style.cssText = 'display:block;left:' + x0.toFixed(0) + 'px;top:' + y0.toFixed(0) + 'px;width:' + (x1 - x0).toFixed(0) + 'px;height:' + (y1 - y0).toFixed(0) + 'px';
          if (hit._i !== cur) {
            hit._i = cur;
            var lnk = stops[cur].querySelector('.nr-open');
            hit.href = lnk.href;
            hit.setAttribute('aria-label', lnk.textContent.trim());
          }
        } else hit.style.display = 'none';

        r.render(sc, cam);
      }
    };
    W.size();
    box.classList.add('ready');
  }

  function loop(ts) {
    raf = 0; if (!seen) return;
    var now = ts / 1000, dt = Math.min(.05, now - last || .016); last = now;
    var p = prog(), to = want(p), b = s;
    mark(p);
    s += (to - s) * (1 - Math.exp(-dt * 5));
    v += ((s - b) / dt - v) * Math.min(1, dt * 6);
    if (W) W.frame(now, dt);
    raf = requestAnimationFrame(loop);
  }
  function go() { if (seen && !raf && !d.hidden) { last = 0; raf = requestAnimationFrame(loop); } }

  var asked = false;
  new IntersectionObserver(function (es) {
    if (es[es.length - 1].isIntersecting && !asked) {
      asked = true;
      MK.ready().then(build).then(go).catch(function (e) { console.warn('story-skyway:', e); box.classList.remove('fly', 'ready'); });
    }
  }, { rootMargin: '120% 0px' }).observe(box);
  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting;
    if (seen) go();
  }).observe(box);

  var skyBtn = box.querySelector('.sr-sky');
  if (skyBtn) {
    skyBtn.addEventListener('click', function () {
      golden = !golden;
      skyBtn.setAttribute('aria-pressed', String(golden));
      skyBtn.textContent = golden ? 'Back to Night' : 'Golden Hour';
      box.classList.toggle('is-gold', golden);
      try { if (window.SFX && SFX.on) (SFX.chime ? SFX.chime() : SFX.tick()); } catch (e) { /* fine */ }
    });
  }

  addEventListener('resize', function () { if (W) W.size(); });
  d.addEventListener('visibilitychange', go);
  addEventListener('scroll', night, { passive: true });
  night(); mark(prog());
})();
