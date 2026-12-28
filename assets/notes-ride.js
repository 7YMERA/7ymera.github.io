/* notes-ride.js: /notes/ only. A midnight ride along a Malaysian shophouse street under an elevated LRT viaduct,
 * stopping at four luminous glass drafting boards for the featured build notes. Toggle "Blueprint X-Ray" to peel
 * the street down to glowing architectural wireframes. Reuses Jalan Kita's Blender street models via MK.load().
 * Without WebGL, or with reduced motion or data saver on, nothing here runs and the page keeps its plain cards. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('notes-ride'); if (!box || !window.MK) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
  try { var t0 = d.createElement('canvas'), g0 = t0.getContext('webgl'); if (!g0) return; var lose = g0.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (e) { return; }

  var stops = [].slice.call(box.querySelectorAll('.nt-stop')), jump = [].slice.call(box.querySelectorAll('.nt-nav a'));
  var cv = box.querySelector('canvas'), hit = box.querySelector('.nt-hit'), intro = box.querySelector('.nt-in');
  var bar = d.querySelector('.top'), N = stops.length;
  box.classList.add('fly');

  var AT = stops.map(function (_, i) { return 90 + i * 190; }), LEN = AT[N - 1] + 280;
  var cur = -1, seen = false, raf = 0, W = null, s = AT[0] - 68, v = 0, lead = 0, hh = 61, last = 0;
  var xray = false, paused = false;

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
    if (p < 0) return AT[0] - 68 * ease(-p);
    var u = p * (N - 1), i = Math.min(N - 2, Math.floor(u)), f = u - i;
    return AT[i] + (AT[i + 1] - AT[i]) * ease((f - .24) / .52);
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
  var goBtn = box.querySelector('.nt-go');
  if (goBtn) goBtn.addEventListener('click', function (e) { e.preventDefault(); jump[0].click(); });
  measure();
  if (window.ResizeObserver && intro) new ResizeObserver(measure).observe(intro);

  function build() {
    var T = THREE, r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = T.sRGBEncoding;
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, .5, 1600), tall = false;
    sc.background = new T.Color('#030817');
    sc.fog = new T.Fog('#030817', 70, 560);

    var up = new T.Vector3(0, 1, 0), pts = [];
    for (var z = -140; z <= LEN + 180; z += 55) pts.push(new T.Vector3(Math.sin(z / 210) * 14, 0, -z));
    var line = new T.CatmullRomCurve3(pts), total = line.getLength();
    var P = new T.Vector3(), G = new T.Vector3(), R = new T.Vector3();
    function at(m, side, h, out) {
      var u = Math.max(0, Math.min(1, (m + 140) / total));
      line.getPointAt(u, P); line.getTangentAt(u, G); R.crossVectors(G, up).normalize();
      return (out || new T.Vector3()).copy(P).addScaledVector(R, side).addScaledVector(up, h);
    }
    function sweep(pr, n) {
      var a = [], uv = [], ix = [], q = new T.Vector3(), k = pr.length;
      for (var i = 0; i <= n; i++) {
        var m = -140 + total * i / n;
        pr.forEach(function (c, j) { at(m, c[0], c[1], q); a.push(q.x, q.y, q.z); uv.push(j / (k - 1), m); });
        if (i < n) for (var j = 0; j < k - 1; j++) { var o = i * k + j; ix.push(o, o + k, o + 1, o + 1, o + k, o + k + 1); }
      }
      var g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      g.setIndex(ix); g.computeVertexNormals(); return g;
    }

    var time = { value: 0 }, head = { value: 0 }, xMix = { value: 0 };

    // Architectural drafting floor + wet midnight asphalt street
    var floorMat = new T.ShaderMaterial({
      uniforms: { t: time, h: head, x: xMix },
      vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: 'uniform float t,h,x;varying vec3 w;void main(){vec2 g1=abs(fract(w.xz/12.)-.5);float major=smoothstep(.478,.5,max(g1.x,g1.y));vec2 g2=abs(fract(w.xz/2.)-.5);float minor=smoothstep(.482,.5,max(g2.x,g2.y));vec3 base=mix(vec3(.012,.031,.09),vec3(.018,.062,.16),x);vec3 col=base+vec3(.09,.28,.55)*major*(.45+x*1.15)+vec3(.06,.19,.4)*minor*(.12+x*.45);float pulse=exp(-abs(-w.z-h)/42.);col+=vec3(.98,.76,.36)*major*pulse*(.35+x*.5);float fade=1.-smoothstep(90.,520.,distance(w,cameraPosition));gl_FragColor=vec4(mix(vec3(.012,.031,.09),col,fade),1.);}'
    });
    var floor = new T.Mesh(new T.PlaneGeometry(1800, 1800), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -.08, -LEN * .45); sc.add(floor);

    // Street carriageway & blue dedicated bus lane + warm amber curb guide
    sc.add(new T.Mesh(sweep([[-7.4, .01], [7.4, .01]], 220), new T.MeshStandardMaterial({ color: '#0d1a34', roughness: .62, metalness: .25 })));
    function ribbon(side, w, h, col, spd) {
      var g = sweep([[side - w, h], [side + w, h]], 320);
      sc.add(new T.Mesh(g, new T.ShaderMaterial({
        side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        uniforms: { t: time, h: head, c: { value: new T.Color(col) }, sp: { value: spd } },
        vertexShader: 'varying vec2 u;varying float z;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);z=-p.z;gl_Position=projectionMatrix*p;}',
        fragmentShader: 'uniform float t,h,sp;uniform vec3 c;varying vec2 u;varying float z;void main(){float a=1.-abs(u.x-.5)*2.;float d=fract(u.y/34.-t*sp);float p=smoothstep(.76,1.,d);float k=.38+p*1.1+exp(-abs(u.y-h)/24.)*.85;gl_FragColor=vec4(c*k,a*k*exp(-z/420.));}'
      })));
    }
    ribbon(-2.2, 1.55, .05, '#2b7de9', .32); // dedicated bus lane glow
    ribbon(-7.2, .12, .08, '#ffd27a', .18);  // five-foot way curb glow (left)
    ribbon(7.2, .12, .08, '#7cc4ff', .24);   // right curb guide

    // Elevated LRT viaduct running on the left side above the shophouses
    var viaMat = new T.MeshStandardMaterial({ color: '#1b2d52', roughness: .55, metalness: .35 });
    sc.add(new T.Mesh(sweep([[-18.5, 11.4], [-13.5, 11.4], [-14.2, 10.2], [-17.8, 10.2], [-18.5, 11.4]], 200), viaMat));
    ribbon(-16, .28, 11.52, '#8fd3ff', .65);
    var pierG = new T.BoxGeometry(1.15, 10.6, 1.15), pierM = new T.MeshStandardMaterial({ color: '#162646', roughness: .7 });
    for (var pm = -80; pm <= LEN + 80; pm += 26) {
      var pr = new T.Mesh(pierG, pierM);
      at(pm, -16, 5.2, pr.position); pr.lookAt(at(pm + 2, -16, 5.2)); sc.add(pr);
    }

    // Soft sprite halos & night stars
    function soft(col) {
      var q = d.createElement('canvas'); q.width = q.height = 128;
      var x = q.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, col); g.addColorStop(.28, col.replace('1)', '.42)')); g.addColorStop(1, col.replace('1)', '0)'));
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(q);
    }
    function halo(tex, w, x, y, z, par) {
      var q = new T.Sprite(new T.SpriteMaterial({ map: tex, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }));
      q.scale.set(w, w, 1); q.position.set(x, y, z); par.add(q); return q;
    }
    var warm = soft('rgba(255,210,122,1)'), cool = soft('rgba(130,205,255,1)'), red = soft('rgba(255,96,68,1)');

    function dots(n, f, size, col, op) {
      var a = []; for (var i = 0; i < n; i++) a.push.apply(a, f());
      var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
      var q = new T.Points(g, new T.PointsMaterial({ size: size, color: col, transparent: true, opacity: op, sizeAttenuation: size < 1, depthWrite: false, fog: false }));
      sc.add(q); return q;
    }
    function rnd(a, b) { return a + Math.random() * (b - a); }
    var stars = dots(420, function () { var a = rnd(0, 6.283), h = rnd(.04, 1), q = Math.sqrt(1 - h * h); return [Math.cos(a) * q * 1100, h * 1100, Math.sin(a) * q * 1100]; }, 1.6, '#cfe0ff', .82);
    dots(520, function () { var q = at(rnd(-40, LEN), rnd(-35, 35), rnd(1, 28)); return [q.x, q.y, q.z]; }, .18, '#9fcaff', .58);

    // Architectural blueprint ring portals between stops
    var ringGeo = new T.TorusGeometry(11.5, .07, 6, 64);
    var ringMat = new T.MeshBasicMaterial({ color: '#7cc4ff', transparent: true, opacity: .34, blending: T.AdditiveBlending, depthWrite: false });
    for (var i = 0; i < N - 1; i++) {
      for (var k = 0; k < 3; k++) {
        var rm = AT[i] + 72 + k * 24, rg = new T.Mesh(ringGeo, ringMat);
        at(rm, 0, 5.5, rg.position); rg.lookAt(at(rm + 1, 0, 5.5)); sc.add(rg);
      }
    }

    // Lights
    sc.add(new T.HemisphereLight('#9fbef2', '#17284a', .78));
    var moon = new T.DirectionalLight('#dfeaff', .62); moon.position.set(18, 42, 24); sc.add(moon);
    var busLamp = new T.PointLight('#ffd27a', 1.4, 55); sc.add(busLamp);

    // X-ray material registry so Blueprint X-Ray swaps every 3D mesh cleanly
    var xMat = new T.MeshBasicMaterial({ color: '#6cc8ff', wireframe: true, transparent: true, opacity: .68 });
    var xAccent = new T.MeshBasicMaterial({ color: '#ffd27a', wireframe: true, transparent: true, opacity: .82 });
    var swapMeshes = [];
    function trackXray(root, accent) {
      root.traverse(function (o) {
        if (o.isMesh && o.material) swapMeshes.push({ m: o, orig: o.material, x: accent ? xAccent : xMat });
      });
    }
    function applyXray(on) {
      swapMeshes.forEach(function (it) { it.m.material = on ? it.x : it.orig; });
    }

    // Dynamic actors: Hero Bus & Overhead LRT (start with clean placeholders, upgraded seamlessly by Blender GLBs)
    var busGroup = new T.Group(), lrtGroup = new T.Group(), streetGroup = new T.Group();
    sc.add(busGroup, lrtGroup, streetGroup);
    halo(warm, 5.5, -.85, 1.1, 4.6, busGroup); halo(warm, 5.5, .85, 1.1, 4.6, busGroup);
    halo(warm, 13, 0, .9, 6.2, busGroup);
    halo(red, 2.6, -.9, 1.2, -4.6, busGroup); halo(red, 2.6, .9, 1.2, -4.6, busGroup);

    // Load real Jalan Kita Blender models lazily
    Promise.all([
      MK.load('street/shophouse_row'),
      MK.load('street/kopitiam'),
      MK.load('street/rain_tree'),
      MK.load('street/lamp_post'),
      MK.load('street/bus'),
      MK.load('street/lrt')
    ]).then(function (all) {
      var shop = all[0].scene, kopi = all[1].scene, tree = all[2].scene, lamp = all[3].scene, busM = all[4].scene, lrtM = all[5].scene;
      // Place shophouses & kopitiams along the left five-foot way (facing the street)
      for (var m = -110; m <= LEN + 40; m += 26) {
        var isKopi = ((Math.round(m / 28) % 3) === 0);
        var b = (isKopi ? kopi : shop).clone();
        var holder = new T.Group(); holder.add(b);
        at(m, -14.5, 0, holder.position);
        var ahead = at(m + 2, -14.5, 0);
        holder.lookAt(ahead);
        b.rotation.y = Math.PI / 2; // face inward toward the road
        // Warm glow on five-foot way windows
        b.traverse(function (o) {
          if (o.isMesh && o.material && /win|glass|lamp|sign|light/i.test(o.material.name || '')) {
            o.material = o.material.clone();
            o.material.emissive = new T.Color('#ffc974');
            o.material.emissiveIntensity = .7;
          }
        });
        streetGroup.add(holder); trackXray(holder, false);
        // Streetlamp & rain tree rhythm
        var lp = lamp.clone(), lh = new T.Group(); lh.add(lp);
        at(m + 6, -8.2, 0, lh.position); lh.lookAt(at(m + 8, -8.2, 0));
        halo(warm, 7.5, 0, 5.6, 0, lh);
        streetGroup.add(lh); trackXray(lh, false);
        if (Math.round(m / 28) % 2 === 0) {
          var tr = tree.clone(), th = new T.Group(); tr.scale.setScalar(.72); th.add(tr);
          at(m + 14, -9.2, 0, th.position); th.rotation.y = m * .3;
          streetGroup.add(th); trackXray(th, false);
        }
        // Right side lamps & occasional rain trees (leaving space clear for the giant glass drafting boards!)
        var lp2 = lamp.clone(), lh2 = new T.Group(); lh2.add(lp2);
        at(m + 12, 8.2, 0, lh2.position); lh2.lookAt(at(m + 10, 8.2, 0));
        halo(cool, 6.2, 0, 5.6, 0, lh2);
        streetGroup.add(lh2); trackXray(lh2, false);
      }
      // Hero Bus (facing +z inside busGroup because lookAt points +z forward)
      var bm = busM.clone();
      bm.rotation.y = Math.PI;
      busGroup.add(bm); trackXray(bm, true);
      // Elevated 2-car LRT on the viaduct
      [0, -21].forEach(function (oz) {
        var lm = lrtM.clone(); lm.position.set(0, 0, oz);
        lrtGroup.add(lm); trackXray(lm, true);
      });
      halo(cool, 7, 0, 1.4, 10.5, lrtGroup);
      if (xray) applyXray(true);
    }).catch(function () { /* keep minimal geometric street if models fail */ });

    // 4 giant curved glass drafting screens (one per featured note)
    var scr = stops.map(function (e, i) {
      var g = new T.Group(), imgEl = e.querySelector('img');
      sc.add(g);
      if (!imgEl) { g.visible = false; return { g: g, on: 0 }; }
      var w = 26, h = 15, pg = new T.PlaneGeometry(w, h, 24, 1), pa = pg.attributes.position;
      for (var k = 0; k < pa.count; k++) { var x = pa.getX(k) / (w / 2); pa.setZ(k, x * x * 1.8); }
      var tex = new T.TextureLoader().load(imgEl.getAttribute('src'));
      tex.encoding = T.sRGBEncoding; tex.minFilter = T.LinearFilter;
      var mt = new T.MeshBasicMaterial({ map: tex, fog: false, side: T.DoubleSide });
      g.add(new T.Mesh(pg, mt));
      // Glowing architectural drafting border + corner ticks
      var fr = [], b = function (x, y) { x *= 1.03; fr.push(new T.Vector3(x * w / 2, y * h / 2 * 1.05, x * x * 1.8)); }, q;
      for (q = -1; q <= 1.001; q += .1) b(q, 1);
      for (q = 1; q >= -1.001; q -= .1) b(q, -1);
      b(-1, 1);
      g.add(new T.Line(new T.BufferGeometry().setFromPoints(fr), new T.LineBasicMaterial({ color: i % 2 ? '#ffd27a' : '#8fd3ff', fog: false })));
      var hl = halo(i % 2 ? warm : cool, 48, 0, 0, -5, g); hl.material.opacity = .28; hl.scale.y = 32;
      var lamp = new T.PointLight(i % 2 ? '#ffd27a' : '#8fd3ff', .85, 60); lamp.position.set(-6, -3, 7); g.add(lamp);
      return { g: g, on: 0, lamp: lamp, has: true };
    });

    function view(m) {
      var f = {};
      if (tall) { f.p = at(m - 12, -5.5, 8.8); f.l = at(m + 48, 6.5, 5.6); }
      else { f.p = at(m - 10, -7.2, 6.4); f.l = at(m + 44, 7.2, 5.8); }
      return f;
    }
    function place() {
      scr.forEach(function (q, i) {
        var c = view(AT[i]);
        at(AT[i] + (tall ? 54 : 44), tall ? 7.5 : 16.5, tall ? 13.5 : 10.2, q.g.position);
        q.g.lookAt(c.p);
        q.sc = tall ? .76 : 1;
      });
    }

    var lrtPos = 0, xrayVal = 0;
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
        if (!paused) time.value += dt;
        var t = time.value;
        xrayVal += ((xray ? 1 : 0) - xrayVal) * Math.min(1, dt * 5);
        xMix.value = xrayVal;
        ringMat.opacity = .32 + xrayVal * .45;

        var a = Math.min(1, Math.abs(v) / 110), f = view(s), sway = Math.sin(t * .4) * .35;
        f.p.y += sway * .4 + a * 3.2;
        cam.position.copy(f.p);
        cam.lookAt(f.l.x, f.l.y - a * 1.4, f.l.z);
        cam.fov = (tall ? 56 : 44) + a * 11;
        cam.updateProjectionMatrix();

        // Bus paces ahead in its blue bus lane
        var hd = s + (tall ? 30 : 28) + a * 10 + Math.sin(t * .7) * .4;
        head.value = hd;
        at(hd, -2.2, .12, busGroup.position);
        busGroup.lookAt(at(hd + 3, -2.2, .12));
        busLamp.position.copy(busGroup.position).add(new T.Vector3(0, 4, 2));

        // Overhead LRT glides smoothly down the elevated viaduct
        if (!paused) lrtPos = (lrtPos + dt * 26) % (LEN + 180);
        var lm = -80 + lrtPos;
        at(lm, -16, 11.7, lrtGroup.position);
        lrtGroup.lookAt(at(lm + 3, -16, 11.7));

        stars.position.copy(cam.position);
        scr.forEach(function (q, i) {
          var nr = Math.abs(s - AT[i]), w = nr < 135 ? 1 : 0;
          q.on += (w - q.on) * Math.min(1, dt * 6.5);
          q.g.visible = !!q.has && q.on > .01;
          if (q.g.visible) {
            var e = q.on * q.on * (3 - 2 * q.on);
            q.g.scale.set(q.sc * e, q.sc * Math.max(.02, Math.pow(e, 1.8)), q.sc);
            q.lamp.intensity = .9 * e;
          }
        });

        // Clickable screen hitbox
        var q = scr[cur];
        if (q && q.has && q.on > .9 && a < .05) {
          var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, w = cv.clientWidth, h = cv.clientHeight;
          q.g.updateMatrixWorld();
          [[-13, 7.5], [13, 7.5], [-13, -7.5], [13, -7.5]].forEach(function (c) {
            P.set(c[0], c[1], 1.8).applyMatrix4(q.g.matrixWorld).project(cam);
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
      },
      xray: function (on) { xray = on; applyXray(on); }
    };
    W.size();
    box.classList.add('ready');
  }

  function loop(ts) {
    raf = 0; if (!seen) return;
    var now = ts / 1000, dt = Math.min(.05, now - last || .016); last = now;
    var p = prog(), to = want(p), b = s;
    mark(p);
    s += (to - s) * (1 - Math.exp(-dt * 5.2));
    v += ((s - b) / dt - v) * Math.min(1, dt * 6);
    if (W) W.frame(now, dt);
    raf = requestAnimationFrame(loop);
  }
  function go() { if (seen && !raf && !d.hidden) { last = 0; raf = requestAnimationFrame(loop); } }

  var asked = false;
  new IntersectionObserver(function (es) {
    if (es[es.length - 1].isIntersecting && !asked) {
      asked = true;
      MK.ready().then(build).then(go).catch(function (e) { console.warn('notes-ride:', e); box.classList.remove('fly', 'ready'); });
    }
  }, { rootMargin: '120% 0px' }).observe(box);
  new IntersectionObserver(function (es) {
    seen = es[es.length - 1].isIntersecting;
    if (seen) go();
  }).observe(box);

  var xrayBtn = box.querySelector('.nt-xray');
  if (xrayBtn) {
    xrayBtn.addEventListener('click', function () {
      var on = !xray;
      xrayBtn.setAttribute('aria-pressed', String(on));
      xrayBtn.textContent = on ? 'Exit X-Ray' : 'Blueprint X-Ray';
      box.classList.toggle('is-xray', on);
      if (W) W.xray(on);
      try { if (window.SFX && SFX.on) (SFX.chime ? SFX.chime() : SFX.tick()); } catch (e) { /* fine */ }
    });
  }
  var pauseBtn = box.querySelector('.nt-pause');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', function () {
      paused = !paused;
      pauseBtn.setAttribute('aria-pressed', String(paused));
      pauseBtn.textContent = paused ? 'Resume street' : 'Pause street';
    });
  }

  addEventListener('resize', function () { if (W) W.size(); });
  d.addEventListener('visibilitychange', go);
  addEventListener('scroll', night, { passive: true });
  night(); mark(prog());
})();
