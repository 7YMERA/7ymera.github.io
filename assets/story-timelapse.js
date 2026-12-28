/* story-timelapse.js: /story/ — The Living 3D City Timelapse.
 * Drag the big Version Scrubber (1.0 -> 4.8) or press "Play evolution" and watch the website physically
 * assemble itself in 3D: one flat teal card (v1.0) -> Merdeka 118 rises (v1.5) -> gyroscope rings & LRT train
 * loop (v2.5) -> KL Golden Hour & NASA GPM Satellite (v3.5) -> Sultan Abdul Samad, shophouse street + bus &
 * coastal nuclear reactor with steam (v4.2) -> KL Night & kingfisher light trail (v4.8).
 * Toggle "Show cut ideas" to summon the deleted light-dragon and orbiting ghost screens! */
(function () {
  'use strict';
  var d = document, box = d.getElementById('story-studio'); if (!box || !window.MK) return;
  var cv = d.getElementById('st-cv'); if (!cv) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var hasGL = false;
  if (!saveData) {
    try { var t0 = d.createElement('canvas'), g0 = t0.getContext('webgl'); if (g0) { hasGL = true; var lose = g0.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } } catch (e) {}
  }

  var STAGES = [
    { p: 0.00, ver: '1.0', date: '25 Oct 2026', title: 'One flat page',
      desc: 'Nothing here yet — just one teal-and-gold static page with a user-story card called REQ-001: Hire Alif.',
      img: '/assets/notes/site/2026-10-first-version.webp', anchor: '#v1-0' },
    { p: 0.20, ver: '1.6', date: '10 Nov 2026', title: 'The side experiment rises',
      desc: 'Low-poly boxes sprout into a real Kuala Lumpur. Merdeka 118 climbs out of the floor and takes over the whole site.',
      img: '/assets/story/v1-6-towers.webp', anchor: '#v1-5' },
    { p: 0.40, ver: '2.7', date: '13 Nov 2026', title: 'Rings, stations & trains',
      desc: 'Golden gyroscope rings spin around the tower, an elevated rail loop snaps in, and trains begin circling the city.',
      img: '/assets/story/v2-12-night.webp', anchor: '#v2-7' },
    { p: 0.60, ver: '3.7', date: '23 Dec 2026', title: 'Golden hour & orbit',
      desc: 'The sky warms into Kuala Lumpur golden hour, clouds roll in, and the NASA GPM satellite locks onto KL from 408 km up.',
      img: '/assets/notes/site/v3-flight-golden.webp', anchor: '#v3-0' },
    { p: 0.80, ver: '4.2', date: '25 Dec 2026', title: 'Streets, brick & a hot rock',
      desc: 'The things I actually care about move in: a Malaysian shophouse street with a bus, Bangunan Sultan Abdul Samad, and a coastal nuclear reactor.',
      img: '/assets/buildings/reactor-coast.webp', anchor: '#v4-0' },
    { p: 1.00, ver: '4.8', date: '27 Dec 2026', title: 'Night lights & a kingfisher',
      desc: 'Night falls over KL, windows glow gold, and halcyon\'s kingfisher arcs past the cooling towers and skyline.',
      img: '/assets/story/v4-8-halcyon.webp', anchor: '#v4-8' }
  ];

  var range = d.getElementById('st-range');
  var verEl = d.getElementById('st-ver'), dateEl = d.getElementById('st-date');
  var titleEl = d.getElementById('st-title'), descEl = d.getElementById('st-desc');
  var thumbEl = d.getElementById('st-thumb'), jumpEl = d.getElementById('st-jump');
  var playBtn = d.getElementById('st-play'), ghostBtn = d.getElementById('st-ghosts');
  var stopsBtns = [].slice.call(box.querySelectorAll('[data-stage]'));
  var bar = d.querySelector('.top'), hh = 61;

  function nightHeader() {
    hh = bar ? Math.ceil(bar.getBoundingClientRect().height) : 61;
    var r = box.getBoundingClientRect();
    d.documentElement.classList.toggle('lo-top', r.bottom > hh);
  }
  addEventListener('scroll', nightHeader, { passive: true });
  addEventListener('resize', nightHeader);
  nightHeader();

  // Start at 4.8 (1.00) so visitors immediately see the full living 3D city — or press Play to rewind & watch it build!
  var pWant = 1.0, pCur = 1.0, playing = false, ghosts = false, curIdx = -1;

  function stageFor(p) {
    var best = 0;
    for (var i = 0; i < STAGES.length; i++) if (p >= STAGES[i].p - .08) best = i;
    return best;
  }

  function syncUI(p) {
    if (range) {
      var val = Math.round(p * 100);
      if (+range.value !== val) range.value = val;
      range.style.setProperty('--v', val + '%');
    }
    var idx = stageFor(p);
    if (idx !== curIdx) {
      curIdx = idx;
      var s = STAGES[idx];
      if (verEl) verEl.textContent = 'v' + s.ver;
      if (dateEl) dateEl.textContent = s.date;
      if (titleEl) titleEl.textContent = s.title;
      if (descEl) descEl.textContent = s.desc;
      if (thumbEl) { thumbEl.src = s.img; thumbEl.alt = s.title; }
      if (jumpEl) jumpEl.href = s.anchor;
      stopsBtns.forEach(function (b, k) {
        var on = k === idx;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('is-on', on);
      });
      if (playing) { try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) {} }
    }
  }

  if (range) {
    range.addEventListener('input', function () {
      playing = false;
      if (playBtn) { playBtn.setAttribute('aria-pressed', 'false'); playBtn.textContent = 'Play evolution'; }
      pWant = +range.value / 100;
      syncUI(pWant);
    });
  }
  stopsBtns.forEach(function (b, i) {
    b.addEventListener('click', function () {
      playing = false;
      if (playBtn) { playBtn.setAttribute('aria-pressed', 'false'); playBtn.textContent = 'Play evolution'; }
      pWant = STAGES[i].p;
      syncUI(pWant);
      try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) {}
    });
  });
  if (playBtn) {
    playBtn.addEventListener('click', function () {
      playing = !playing;
      if (playing) {
        if (pWant > .94) { pWant = 0; pCur = 0; }
        playBtn.setAttribute('aria-pressed', 'true');
        playBtn.textContent = 'Pause evolution';
      } else {
        playBtn.setAttribute('aria-pressed', 'false');
        playBtn.textContent = 'Play evolution';
      }
      try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) {}
    });
  }
  if (ghostBtn) {
    ghostBtn.addEventListener('click', function () {
      ghosts = !ghosts;
      ghostBtn.setAttribute('aria-pressed', String(ghosts));
      ghostBtn.textContent = ghosts ? 'Hide cut ideas' : 'Show cut ideas';
      box.classList.toggle('has-ghosts', ghosts);
      try { if (window.SFX && SFX.on) (SFX.chime ? SFX.chime() : SFX.tick()); } catch (e) {}
    });
  }

  syncUI(pWant);
  if (!hasGL) { box.classList.add('no-gl'); return; }

  // ---------- 3D Living KL Timelapse World ----------
  function ss(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function build() {
    var T = THREE;
    var r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = T.sRGBEncoding;
    var sc = new T.Scene();
    var cStart = new T.Color('#04151c'), cBlue = new T.Color('#051026'), cGold = new T.Color('#273a64'), cNight = new T.Color('#030817');
    sc.background = cNight.clone();
    sc.fog = new T.Fog(cNight.clone(), 28, 95);

    var cam = new T.PerspectiveCamera(38, 1, .3, 240);
    var hemi = new T.HemisphereLight('#c4daff', '#1b2c50', .85);
    var sun = new T.DirectionalLight('#fff2dc', 1.0); sun.position.set(16, 22, 14);
    var rim = new T.DirectionalLight('#7cc4ff', .6); rim.position.set(-16, 12, -14);
    sc.add(hemi, sun, rim);

    // Circular island diorama platter
    var platter = new T.Group(); sc.add(platter);
    var disc = new T.Mesh(new T.CylinderGeometry(12.2, 12.8, .7, 64), new T.MeshStandardMaterial({ color: '#0b1834', roughness: .52, metalness: .35 }));
    disc.position.y = -.35; platter.add(disc);
    var outerRing = new T.Mesh(new T.TorusGeometry(12.35, .08, 6, 96), new T.MeshBasicMaterial({ color: '#7cc4ff', transparent: true, opacity: .65 }));
    outerRing.rotation.x = Math.PI / 2; outerRing.position.y = .04; platter.add(outerRing);

    // Subtle sea wedge for the coastal nuclear reactor + grid surface on top of the disc
    var uNight = { value: 0 }, uTime = { value: 0 };
    var topDisc = new T.Mesh(new T.CircleGeometry(12.1, 64), new T.ShaderMaterial({
      uniforms: { n: uNight, t: uTime },
      vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'uniform float n,t;varying vec3 p;' +
        'void main(){' +
        '  vec2 g=abs(fract(p.xy/1.6)-0.5); float line=smoothstep(0.47,0.5,max(g.x,g.y));' +
        '  float sea=smoothstep(4.2,5.6,p.x-p.y*0.35);' +
        '  vec3 land=mix(vec3(0.03,0.075,0.16),vec3(0.02,0.045,0.11),n);' +
        '  vec3 water=mix(vec3(0.02,0.11,0.25),vec3(0.015,0.06,0.16),n);' +
        '  vec3 col=mix(land,water,sea)+vec3(0.14,0.36,0.68)*line*0.35;' +
        '  float lights=fract(sin(dot(floor(p.xy*2.5),vec2(12.9898,78.233)))*43758.5453);' +
        '  col += vec3(1.0,0.78,0.38)*step(0.84,lights)*(1.0-sea)*n*0.75;' +
        '  gl_FragColor=vec4(col,1.0);' +
        '}'
    }));
    topDisc.rotation.x = -Math.PI / 2; topDisc.position.y = .02; platter.add(topDisc);

    // Stars dome
    var stA = []; for (var si = 0; si < 320; si++) { var a = Math.random() * 6.283, h = .12 + Math.random() * .88, q = Math.sqrt(1 - h * h); stA.push(Math.cos(a) * q * 95, h * 95, Math.sin(a) * q * 95); }
    var stG = new T.BufferGeometry(); stG.setAttribute('position', new T.Float32BufferAttribute(stA, 3));
    var stars = new T.Points(stG, new T.PointsMaterial({ size: 1.4, color: '#d8e8ff', transparent: true, opacity: .75, sizeAttenuation: false, depthWrite: false, fog: false }));
    sc.add(stars);

    function fit(src, h) {
      var c = src.clone(); c.updateMatrixWorld(true);
      var bb = new T.Box3().setFromObject(c), sz = new T.Vector3(), ctr = new T.Vector3();
      bb.getSize(sz); bb.getCenter(ctr);
      var k = h / Math.max(.001, sz.y);
      c.scale.setScalar(k);
      c.position.set(-ctr.x * k, -bb.min.y * k, -ctr.z * k);
      var g = new T.Group(); g.add(c); return g;
    }

    // --- ERA 1.0: Single flat teal webpage slab (REQ-001) ---
    var era1 = new T.Group(); platter.add(era1);
    var cardSlab = new T.Mesh(new T.BoxGeometry(5.6, 3.6, .18), new T.MeshStandardMaterial({ color: '#137d74', roughness: .32, metalness: .35 }));
    cardSlab.position.y = 2.6; era1.add(cardSlab);
    var cardFrame = new T.Mesh(new T.BoxGeometry(6.0, 4.0, .35), new T.MeshBasicMaterial({ color: '#2dd4bf', wireframe: true, transparent: true, opacity: .6 }));
    cardFrame.position.y = 2.6; era1.add(cardFrame);
    var reqPill = new T.Mesh(new T.BoxGeometry(2.2, .42, .28), new T.MeshBasicMaterial({ color: '#ffd27a' }));
    reqPill.position.set(-1.1, 3.4, .12); era1.add(reqPill);

    // --- ERA 1.5–1.7: Low-poly skyline + Real Merdeka 118 ---
    var eraSky = new T.Group(); platter.add(eraSky);
    var towerMat = new T.MeshStandardMaterial({ color: '#1b386b', roughness: .45, metalness: .4 });
    var blockDefs = [[-3.4, 2.8, -2.6, 1.3], [-4.8, 1.9, -1.0, 1.1], [2.4, 3.2, -3.2, 1.2], [3.6, 2.2, -1.5, 1.0], [-2.2, 4.2, 2.4, 1.2], [2.6, 2.6, 2.8, 1.3], [-4.6, 2.5, 2.2, 1.1]];
    blockDefs.forEach(function (b) {
      var m = new T.Mesh(new T.BoxGeometry(b[3], b[1], b[3]), towerMat);
      m.position.set(b[0], b[1] / 2, b[2]); eraSky.add(m);
    });
    var m118Slot = new T.Group(); eraSky.add(m118Slot);

    // --- ERA 2.5–2.7: Golden Gyroscope Rings + Elevated LRT Loop + Train ---
    var eraRail = new T.Group(); platter.add(eraRail);
    var gyro = new T.Group(); gyro.position.set(0, 6.2, 0);
    var gr1 = new T.Mesh(new T.TorusGeometry(3.4, .065, 6, 64), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .82 }));
    var gr2 = new T.Mesh(new T.TorusGeometry(4.3, .05, 6, 64), new T.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: .68 }));
    gr1.rotation.x = 1.0; gr2.rotation.x = -.75; gr2.rotation.y = .6;
    gyro.add(gr1, gr2); eraRail.add(gyro);

    var railY = 2.0, railR = 7.4;
    var viaduct = new T.Mesh(new T.TorusGeometry(railR, .32, 8, 72), new T.MeshStandardMaterial({ color: '#1b2f58', roughness: .55, metalness: .4 }));
    viaduct.rotation.x = Math.PI / 2; viaduct.position.y = railY; eraRail.add(viaduct);
    var railGlow = new T.Mesh(new T.TorusGeometry(railR, .07, 6, 72), new T.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: .85 }));
    railGlow.rotation.x = Math.PI / 2; railGlow.position.y = railY + .3; eraRail.add(railGlow);
    for (var pi = 0; pi < 12; pi++) {
      var pa = pi * Math.PI * 2 / 12;
      var pier = new T.Mesh(new T.CylinderGeometry(.18, .22, railY, 8), new T.MeshStandardMaterial({ color: '#142444', roughness: .7 }));
      pier.position.set(Math.cos(pa) * railR, railY / 2, Math.sin(pa) * railR); eraRail.add(pier);
    }
    var lrtCar = new T.Group(); eraRail.add(lrtCar);

    // --- ERA 3.5: NASA GPM Satellite + Target Scan Ring + Soft Clouds ---
    var eraSat = new T.Group(); platter.add(eraSat);
    var satHolder = new T.Group(); satHolder.position.set(4.6, 11.4, -3.2); eraSat.add(satHolder);
    var targetRing = new T.Mesh(new T.TorusGeometry(2.6, .06, 6, 48), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .78 }));
    targetRing.rotation.x = Math.PI / 2; targetRing.position.y = .15; eraSat.add(targetRing);

    // --- ERA 4.2: Malaysian Shophouse Street + Bus + Sultan Abdul Samad + Coastal Nuclear Reactor + Steam ---
    var eraPassions = new T.Group(); platter.add(eraPassions);
    var sasSlot = new T.Group(); sasSlot.position.set(-5.8, 0, 5.2); sasSlot.rotation.y = .6; eraPassions.add(sasSlot);
    var streetSlot = new T.Group(); streetSlot.position.set(-5.6, 0, -4.6); streetSlot.rotation.y = .45; eraPassions.add(streetSlot);
    var busSlot = new T.Group(); eraPassions.add(busSlot);
    var reactorSlot = new T.Group(); reactorSlot.position.set(7.6, 0, 2.2); reactorSlot.rotation.y = -.7; eraPassions.add(reactorSlot);
    // Blue Cherenkov glow + rising steam puffs over the coastal nuclear reactor!
    var coreGlow = new T.PointLight('#4cc6ff', 1.4, 14); coreGlow.position.set(7.6, 2.2, 2.2); eraPassions.add(coreGlow);
    var steam = [];
    var steamGeo = new T.SphereGeometry(.55, 10, 8), steamMat = new T.MeshBasicMaterial({ color: '#e6f0ff', transparent: true, opacity: .34 });
    for (var sm = 0; sm < 7; sm++) {
      var sp = new T.Mesh(steamGeo, steamMat.clone());
      eraPassions.add(sp);
      steam.push({ m: sp, off: sm / 7 });
    }

    // --- ERA 4.8: Luminous halcyon Kingfisher figure-8 light trail ---
    var eraKing = new T.Group(); platter.add(eraKing);
    var kTrail = [], kDotGeo = new T.SphereGeometry(.18, 8, 8);
    for (var ki = 0; ki < 18; ki++) {
      var km = new T.Mesh(kDotGeo, new T.MeshBasicMaterial({ color: ki < 6 ? '#ffd27a' : '#6ce0ff', transparent: true, opacity: 1 - ki / 19 }));
      km.scale.setScalar(1.3 - ki * .055);
      eraKing.add(km); kTrail.push(km);
    }

    // --- CUTTING ROOM GHOSTS: The Deleted Light Dragon (v2.5) + Orbiting Screen Ring (v2.2)! ---
    var ghostGrp = new T.Group(); ghostGrp.visible = false; platter.add(ghostGrp);
    var dragonSegs = [], dGeo = new T.OctahedronGeometry(.48, 0);
    var dMatHead = new T.MeshBasicMaterial({ color: '#ffd27a', wireframe: true, transparent: true, opacity: .9 });
    var dMatBody = new T.MeshBasicMaterial({ color: '#ffbe6b', wireframe: true, transparent: true, opacity: .65 });
    for (var di = 0; di < 22; di++) {
      var dm = new T.Mesh(dGeo, di === 0 ? dMatHead : dMatBody);
      dm.scale.setScalar(di === 0 ? 1.45 : Math.max(.35, 1.15 - di * .038));
      ghostGrp.add(dm); dragonSegs.push(dm);
    }
    var screenRing = new T.Group(); screenRing.position.y = 4.6; ghostGrp.add(screenRing);
    var scGhostGeo = new T.BoxGeometry(2.6, 1.5, .08);
    var scGhostMat = new T.MeshBasicMaterial({ color: '#8fd3ff', wireframe: true, transparent: true, opacity: .55 });
    for (var gi = 0; gi < 6; gi++) {
      var ga = gi * Math.PI * 2 / 6;
      var sg = new T.Mesh(scGhostGeo, scGhostMat);
      sg.position.set(Math.cos(ga) * 6.2, 0, Math.sin(ga) * 6.2);
      sg.lookAt(0, 0, 0); screenRing.add(sg);
    }

    // Collect window materials so night mode switches all building windows on!
    var glowMats = [];
    function prepGlow(obj) {
      obj.traverse(function (o) {
        if (o.isMesh && o.material && /^win|^lamp/i.test(o.material.name || '')) {
          o.material = o.material.clone();
          o.material.emissive = new T.Color('#ffc974');
          o.material.emissiveIntensity = 0;
          glowMats.push(o.material);
        }
      });
    }

    // Load Alif's real Blender models lazily!
    MK.load('m118').then(function (g) { var m = fit(g.scene, 11.4); prepGlow(m); m118Slot.add(m); }).catch(function () {});
    MK.load('street/lrt').then(function (g) { var m = fit(g.scene, 1.15); m.rotation.y = Math.PI / 2; lrtCar.add(m); }).catch(function () {});
    MK.load('gpm-lite').then(function (g) { var m = fit(g.scene, 3.2); m.rotation.set(.2, -.4, .18); satHolder.add(m); }).catch(function () {});
    MK.load('sas').then(function (g) { var m = fit(g.scene, 3.1); prepGlow(m); sasSlot.add(m); }).catch(function () {});
    MK.load('reactor').then(function (g) { var m = fit(g.scene, 3.8); prepGlow(m); reactorSlot.add(m); }).catch(function () {});
    Promise.all([MK.load('street/shophouse_row'), MK.load('street/rain_tree'), MK.load('street/bus')]).then(function (a) {
      var sh = fit(a[0].scene, 2.2); prepGlow(sh); streetSlot.add(sh);
      var tr = fit(a[1].scene, 1.9); tr.position.set(2.3, 0, 1.6); streetSlot.add(tr);
      var bu = fit(a[2].scene, .92); busSlot.add(bu);
    }).catch(function () {});

    // Orbit camera controls
    var az = .52, wantAz = .52, el = .44, wantEl = .44, dist = 29, drag = null;
    var seen = true, raf = 0, last = 0;

    function size() {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
      r.setSize(w, h, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      dist = w / h < 1.0 ? 37 : 27.5;
    }

    cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) return;
      wantAz -= (e.clientX - drag.x) * .0065;
      wantEl = Math.max(.18, Math.min(1.05, wantEl + (e.clientY - drag.y) * .0045));
      drag.x = e.clientX; drag.y = e.clientY;
    });
    ['pointerup', 'pointercancel'].forEach(function (ev) { cv.addEventListener(ev, function () { drag = null; }); });

    function rise(grp, f, depth) {
      grp.visible = f > .005;
      if (!grp.visible) return;
      var s = Math.max(.001, f);
      grp.scale.set(s, s, s);
      grp.position.y = (1 - f) * (depth || -2.4);
    }

    function frame(now) {
      raf = 0; if (!seen || d.hidden) return;
      var t = now / 1000, dt = last ? Math.min(.05, t - last) : .016; last = t;
      uTime.value = t;

      if (playing && !calm) {
        pWant = Math.min(1, pWant + dt / 15);
        syncUI(pWant);
        if (pWant >= 1) {
          playing = false;
          if (playBtn) { playBtn.setAttribute('aria-pressed', 'false'); playBtn.textContent = 'Replay evolution'; }
        }
      }
      pCur += (pWant - pCur) * Math.min(1, dt * 6);

      // Stage activation envelopes (continuous growth from v1.0 -> v4.8!)
      var fCard = 1 - ss(.14, .28, pCur);
      var fSky = ss(.12, .26, pCur);
      var fRail = ss(.30, .46, pCur);
      var fSat = ss(.50, .66, pCur);
      var fPas = ss(.68, .86, pCur);
      var fKing = ss(.86, .98, pCur);
      var goldPhase = ss(.48, .64, pCur) * (1 - ss(.82, .96, pCur));
      var nightPhase = ss(.80, .96, pCur);
      uNight.value = nightPhase;

      // Sky & lighting morph across the eras (Teal v1 -> Midnight v2 -> KL Golden Hour v3 -> KL Night v4.8)
      sc.background.copy(cStart).lerp(cBlue, fSky).lerp(cGold, goldPhase).lerp(cNight, nightPhase);
      sc.fog.color.copy(sc.background);
      sun.color.set('#fff2dc').lerp(new T.Color('#ffb95c'), goldPhase);
      sun.intensity = .85 + goldPhase * .95 - nightPhase * .35;
      stars.material.opacity = .85 * (1 - goldPhase * .6);
      glowMats.forEach(function (m) { m.emissiveIntensity = nightPhase * .95 + goldPhase * .35; });

      // Apply physical construction transforms
      era1.visible = fCard > .01;
      if (era1.visible) {
        era1.scale.setScalar(.35 + .65 * fCard);
        era1.position.y = Math.sin(t * 1.4) * .22;
        era1.rotation.y = Math.sin(t * .6) * .22;
      }
      rise(eraSky, fSky, -3.5);
      rise(eraRail, fRail, -2.5);
      eraSat.visible = fSat > .01;
      if (eraSat.visible) {
        satHolder.position.y = 11.4 + (1 - fSat) * 7 + Math.sin(t * .9) * .35;
        satHolder.rotation.y = t * .25;
        targetRing.scale.setScalar(fSat * (1 + Math.sin(t * 2.5) * .05));
      }
      rise(eraPassions, fPas, -2.8);
      coreGlow.intensity = fPas * (1.2 + nightPhase * 1.1);
      eraKing.visible = fKing > .01;

      // Animate LRT train circling the elevated loop
      if (fRail > .05) {
        gyro.rotation.y = t * .42;
        gyro.rotation.z = Math.sin(t * .5) * .22;
        var la = -t * .48;
        lrtCar.position.set(Math.cos(la) * railR, railY + .32, Math.sin(la) * railR);
        lrtCar.rotation.y = -la;
      }
      // Animate Bus cruising along the shophouse street + nuclear cooling tower steam
      if (fPas > .05) {
        var ba = ((t * .45) % 1) * 6 - 3;
        busSlot.position.set(-4.6 + Math.cos(.45) * ba, .05, -2.5 - Math.sin(.45) * ba);
        busSlot.rotation.y = .45 + Math.PI / 2;
        steam.forEach(function (sp) {
          var u = (t * .26 + sp.off) % 1;
          sp.m.position.set(7.6 + Math.sin(u * 5 + sp.off * 6) * .35 + u * .9, 3.6 + u * 4.4, 2.2);
          sp.m.scale.setScalar(.45 + u * 1.35);
          sp.m.material.opacity = .38 * (1 - u) * fPas;
        });
      }
      // Animate Kingfisher figure-8 trail around cooling towers & Merdeka 118
      if (fKing > .05) {
        kTrail.forEach(function (km, i) {
          var a = t * 1.15 - i * .09;
          km.position.set(Math.sin(a) * 8.6, 5.2 + Math.sin(a * 2) * 2.4, Math.sin(a * 2) * 4.6);
        });
      }
      // Animate Cutting Room Ghosts (Light Dragon + Orbiting Screen Ring)!
      ghostGrp.visible = ghosts;
      if (ghosts) {
        dragonSegs.forEach(function (dm, i) {
          var a = t * 1.05 - i * .14;
          dm.position.set(Math.cos(a) * 5.6, 7.2 + Math.sin(a * 3) * 1.35, Math.sin(a) * 5.6);
          dm.rotation.y = -a; dm.rotation.x = t * 1.2 + i * .2;
        });
        screenRing.rotation.y = -t * .35;
      }

      // Smooth orbit camera
      if (!drag && !calm) wantAz += dt * (playing ? .16 : .07);
      az += (wantAz - az) * Math.min(1, dt * 6);
      el += (wantEl - el) * Math.min(1, dt * 6);
      var ce = Math.cos(el);
      cam.position.set(Math.sin(az) * ce * dist, Math.max(3, 3.6 + Math.sin(el) * dist), Math.cos(az) * ce * dist);
      cam.lookAt(0, 3.8, 0);

      r.render(sc, cam);
      raf = requestAnimationFrame(frame);
    }

    function wake() { if (seen && !raf && !d.hidden) { last = 0; raf = requestAnimationFrame(frame); } }
    if (window.ResizeObserver) new ResizeObserver(size).observe(cv); else addEventListener('resize', size);
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; wake(); }).observe(box);
    d.addEventListener('visibilitychange', wake);
    size();
    box.classList.add('ready');
    wake();
  }

  MK.ready().then(build).catch(function () { box.classList.add('no-gl'); });
})();
