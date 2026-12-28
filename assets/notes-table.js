/* notes-table.js: /notes/ — The Architect's Light Table.
 * An interactive 3D drafting studio where Alif's projects sit as physical 3D scale models on a glowing blueprint table.
 * - Click any 3D model directly on the table (Raycaster) or its dock chip to swoop the studio camera & spotlight onto it
 *   and open its Architect's Spec Sheet drawer with links to its notes, demos, and repos.
 * - Drag anywhere on the table to orbit the camera.
 * - Pull the "Explode layers" lever to lift each scale model apart into floating architectural strata.
 * - Flip "Desk Lamp / Blueprint UV" to peel every model into glowing cyan-blue CAD wireframes.
 * - Hit "Pick one for me" to spin the studio spotlight roulette onto an unread note's scale model! */
(function () {
  'use strict';
  var d = document, studio = d.getElementById('notes-studio'); if (!studio || !window.MK) return;
  var cv = d.getElementById('nt-cv'); if (!cv) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var hasGL = false;
  if (!saveData) {
    try { var t0 = d.createElement('canvas'), g0 = t0.getContext('webgl'); if (g0) { hasGL = true; var lose = g0.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } } catch (e) {}
  }

  // The 6 physical scale-model clusters sitting on the Architect's Light Table
  var MODELS = [
    {
      id: 'site', num: '01', name: 'This site', tag: 'Side project · Three.js',
      pos: [-7.4, 0, -3.2], color: '#ffd27a',
      img: '/assets/notes/site/v3-flight-golden.webp',
      summary: 'From one flat static page to a 3D Kuala Lumpur with trains, satellites, a coastal reactor and a live Web Audio score — no framework, no build step.',
      primary: { label: 'Read: Building this site', href: '/notes/portfolio-site.html' },
      links: [
        { label: 'The story so far (31 versions)', href: '/story/' },
        { label: 'Mirage study (virtual AI shell)', href: '/notes/mirage-study.html' }
      ],
      noteIds: ['portfolio-site', 'mirage-study']
    },
    {
      id: 'streets', num: '02', name: 'KakiLima & Jumaat', tag: 'Civic · Malaysia',
      pos: [0.0, 0, -4.4], color: '#7cc4ff',
      img: '/assets/kaki.webp',
      summary: 'Safe streets in Malaysia with Jalan Kita, accessible-first design in four languages, plus JumaatFinder with 565 geocoded mosques and JAKIM prayer times.',
      primary: { label: 'Read: Accessible first (KakiLima)', href: '/notes/kakilima.html' },
      links: [
        { label: 'Read: Where can I solat Jumaat?', href: '/notes/jumaatfinder.html' },
        { label: 'Open KakiLima live ↗', href: 'https://kakilima-my.vercel.app', ext: true }
      ],
      noteIds: ['kakilima', 'jumaatfinder']
    },
    {
      id: 'sql', num: '03', name: 'SQL Playgrounds', tag: 'Databases · 105 tables',
      pos: [7.4, 0, -3.0], color: '#5be3c8',
      img: '/assets/notes/db/jom-cover.webp',
      summary: 'Two complete UTP enterprise databases brought back from Oracle and runnable right inside your browser with live SQL queries and an interactive Join Atlas.',
      primary: { label: 'Run: Jom Al-Quran (56 tables)', href: '/notes/jom-al-quran.html' },
      links: [
        { label: 'Run: Whole company (49 tables)', href: '/notes/database.html' }
      ],
      noteIds: ['jom-al-quran', 'database']
    },
    {
      id: 'systems', num: '04', name: 'SMK Subang & SLB', tag: 'Real users · Enterprise',
      pos: [-6.8, 0, 4.0], color: '#ffd27a',
      img: '/assets/smk.webp',
      summary: 'Real operational tools: a daily mobile hub for ~150 teachers at SMK Subang with row-level security, plus a 26-screen Power Apps disposal workflow built at SLB.',
      primary: { label: 'Read: 150 teachers open it', href: '/notes/smk-dashboard.html' },
      links: [
        { label: 'Click through 26 SLB screens', href: '/notes/slb-screens.html' },
        { label: 'Nine charts & 3NF ERD (SLB)', href: '/notes/slb-design.html' },
        { label: 'From reply-all to Power Apps', href: '/notes/slb-power-apps.html' }
      ],
      noteIds: ['smk-dashboard', 'slb-screens', 'slb-design', 'slb-power-apps']
    },
    {
      id: 'rebuilds', num: '05', name: 'TaskMatch & Events', tag: 'Rebuilds · Full stack',
      pos: [0.4, 0, 3.8], color: '#8fd3ff',
      img: '/assets/tm-dashboard-v2.webp',
      summary: 'Taking student projects to production standard: TaskMatch v2 (100-point transparent fit scoring, FastAPI, CI) and MyLokalEvent v2 (BM-first, WCAG AA audited).',
      primary: { label: 'Read: Rebuilding my FYP', href: '/notes/taskmatch-v2.html' },
      links: [
        { label: 'Read: Coursework to trust (MLE)', href: '/notes/mylokalevent-v2.html' },
        { label: 'Try TaskMatch demo ↗', href: 'https://taskmatch-umber.vercel.app', ext: true }
      ],
      noteIds: ['taskmatch-v2', 'mylokalevent-v2']
    },
    {
      id: 'utp', num: '06', name: 'Graduation & AWS', tag: 'UTP · Cloud & Life',
      pos: [7.2, 0, 3.8], color: '#ffbe6b',
      img: '/assets/notes/convocation-cover-2.webp',
      summary: 'Four years of Computer Science at UTP, walking across the convocation stage in Nov 2026, and the $56 multi-department isolated AWS VPC architecture that started my cloud path.',
      primary: { label: 'Read: Four years, one walk', href: '/notes/convocation-2026.html' },
      links: [
        { label: 'Read: One VPC, two departments', href: '/notes/aws-two-departments.html' }
      ],
      noteIds: ['convocation-2026', 'aws-two-departments']
    }
  ];

  // Spec sheet DOM refs
  var sheet = d.getElementById('nt-sheet');
  var shNum = d.getElementById('nt-sh-num'), shTag = d.getElementById('nt-sh-tag');
  var shTitle = d.getElementById('nt-sh-title'), shImg = d.getElementById('nt-sh-img');
  var shDesc = d.getElementById('nt-sh-desc'), shPrimary = d.getElementById('nt-sh-primary');
  var shLinks = d.getElementById('nt-sh-links'), shClose = d.getElementById('nt-sh-close');
  var chips = [].slice.call(studio.querySelectorAll('[data-model]'));
  var uvBtn = d.getElementById('nt-uv');
  var explodeInp = d.getElementById('nt-explode');
  var explodeOut = d.getElementById('nt-explode-out');
  var pickBtn = d.getElementById('ni-pick');
  var statusEl = d.getElementById('nt-status');

  var selected = -1, uvOn = false, explodeVal = 0, spinTimer = 0;
  var bar = d.querySelector('.top'), hh = 61;

  function nightHeader() {
    hh = bar ? Math.ceil(bar.getBoundingClientRect().height) : 61;
    var r = studio.getBoundingClientRect();
    d.documentElement.classList.toggle('lo-top', r.bottom > hh);
  }
  addEventListener('scroll', nightHeader, { passive: true });
  addEventListener('resize', nightHeader);
  nightHeader();

  function openSheet(idx, quiet) {
    selected = idx;
    var m = MODELS[idx];
    chips.forEach(function (c, i) {
      var on = i === idx;
      c.setAttribute('aria-pressed', String(on));
      c.classList.toggle('is-on', on);
    });
    if (!m) {
      if (sheet) sheet.classList.remove('is-open');
      if (statusEl) statusEl.textContent = 'Overview · Click any 3D scale model on the table to inspect';
      if (G3) G3.focus(-1);
      return;
    }
    if (shNum) shNum.textContent = 'MODEL ' + m.num;
    if (shTag) shTag.textContent = m.tag;
    if (shTitle) shTitle.textContent = m.name;
    if (shImg) { shImg.src = m.img; shImg.alt = m.name; }
    if (shDesc) shDesc.textContent = m.summary;
    if (shPrimary) { shPrimary.href = m.primary.href; shPrimary.querySelector('span').textContent = m.primary.label; }
    if (shLinks) {
      shLinks.innerHTML = m.links.map(function (l) {
        return '<a href="' + l.href + '"' + (l.ext ? ' target="_blank" rel="noopener"' : '') + '>' + l.label + '</a>';
      }).join('');
    }
    if (sheet) sheet.classList.add('is-open');
    if (statusEl) statusEl.textContent = 'Inspecting ' + m.num + ' · ' + m.name + ' — drag table to orbit, or pull Explode layers';
    if (G3) G3.focus(idx);
    if (!quiet) { try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) {} }
  }

  chips.forEach(function (c, i) {
    c.addEventListener('click', function () {
      openSheet(selected === i ? -1 : i, false);
    });
  });
  if (shClose) shClose.addEventListener('click', function () { openSheet(-1, false); });

  // Spotlight Roulette: "Pick one for me" spins across the models and lands on an unread cluster!
  if (pickBtn) {
    pickBtn.addEventListener('click', function () {
      clearInterval(spinTimer);
      var read = [];
      try { read = JSON.parse(localStorage.getItem('notes-read') || '[]'); } catch (e) {}
      var unread = MODELS.map(function (m, i) {
        var hasUnread = m.noteIds.some(function (id) { return read.indexOf(id) < 0; });
        return hasUnread ? i : -1;
      }).filter(function (i) { return i >= 0; });
      var pool = unread.length ? unread : MODELS.map(function (_, i) { return i; });
      var target = pool[Math.floor(Math.random() * pool.length)];
      if (calm || !G3) { openSheet(target, false); return; }
      var step = 0, totalSteps = 8 + target;
      spinTimer = setInterval(function () {
        var idx = step % MODELS.length;
        if (G3) G3.focus(idx);
        chips.forEach(function (c, i) { c.classList.toggle('is-on', i === idx); });
        try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) {}
        step++;
        if (step > totalSteps) {
          clearInterval(spinTimer);
          openSheet(target, false);
          try { if (window.SFX && SFX.on && SFX.chime) SFX.chime(); } catch (e) {}
        }
      }, 120);
    });
  }

  if (uvBtn) {
    uvBtn.addEventListener('click', function () {
      uvOn = !uvOn;
      uvBtn.setAttribute('aria-pressed', String(uvOn));
      uvBtn.textContent = uvOn ? 'Warm Study Lamp' : 'Blueprint UV';
      studio.classList.toggle('is-uv', uvOn);
      if (G3) G3.uv(uvOn);
      try { if (window.SFX && SFX.on) (SFX.chime ? SFX.chime() : SFX.tick()); } catch (e) {}
    });
  }

  if (explodeInp) {
    explodeInp.addEventListener('input', function () {
      explodeVal = +explodeInp.value / 100;
      explodeInp.style.setProperty('--v', explodeInp.value + '%');
      if (explodeOut) explodeOut.textContent = explodeInp.value + '%';
      if (G3) G3.explode(explodeVal);
    });
  }

  // ---------- 3D Architect's Light Table (Three.js) ----------
  var G3 = null;
  if (!hasGL) { studio.classList.add('no-gl'); openSheet(0, true); return; }

  function build() {
    var T = THREE;
    var r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = T.sRGBEncoding;
    var sc = new T.Scene();
    var bgWarm = new T.Color('#071022'), bgUV = new T.Color('#030c24');
    sc.background = bgWarm.clone();
    sc.fog = new T.Fog(bgWarm.clone(), 30, 88);

    var cam = new T.PerspectiveCamera(36, 1, .3, 220);
    var hemi = new T.HemisphereLight('#c8dcff', '#1b2848', .75);
    var lamp = new T.DirectionalLight('#ffe4b8', 1.15); lamp.position.set(12, 24, 14);
    var fill = new T.DirectionalLight('#6cb8ff', .55); fill.position.set(-16, 14, -12);
    var spot = new T.PointLight('#ffd27a', 1.8, 22); spot.position.set(0, 7.5, 0);
    sc.add(hemi, lamp, fill, spot);

    var uTime = { value: 0 }, uUV = { value: 0 }, uSpot = { value: new T.Vector2(0, 0) };

    // Architectural drafting light-table surface (custom shader: engraved metric ruler, compass rings, warm pool)
    var tableGeo = new T.PlaneGeometry(34, 22, 1, 1);
    var tableMat = new T.ShaderMaterial({
      uniforms: { t: uTime, uvMode: uUV, sp: uSpot },
      vertexShader: 'varying vec3 w;varying vec2 vUv;void main(){vUv=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader:
        'uniform float t,uvMode;uniform vec2 sp;varying vec3 w;varying vec2 vUv;' +
        'void main(){' +
        '  vec2 g1=abs(fract(w.xz/2.0)-0.5); float maj=smoothstep(0.475,0.5,max(g1.x,g1.y));' +
        '  vec2 g2=abs(fract(w.xz/0.5)-0.5); float minG=smoothstep(0.47,0.5,max(g2.x,g2.y));' +
        '  float edge=smoothstep(0.46,0.495,max(abs(vUv.x-0.5),abs(vUv.y-0.5)));' +
        '  float d=length(w.xz-sp); float pool=exp(-d*d/24.0);' +
        '  float ring=smoothstep(0.06,0.0,abs(d-3.2));' +
        '  vec3 base=mix(vec3(0.035,0.068,0.145),vec3(0.015,0.075,0.22),uvMode);' +
        '  vec3 gridC=mix(vec3(0.28,0.52,0.85),vec3(0.32,0.82,1.0),uvMode);' +
        '  vec3 col=base + gridC*maj*(0.24+uvMode*0.55) + gridC*minG*(0.06+uvMode*0.18);' +
        '  col += mix(vec3(1.0,0.80,0.45),vec3(0.45,0.88,1.0),uvMode)*pool*(0.32+uvMode*0.2);' +
        '  col += vec3(1.0,0.82,0.48)*ring*(0.45+0.15*sin(t*3.0));' +
        '  col += vec3(0.55,0.82,1.0)*edge*0.35;' +
        '  gl_FragColor=vec4(col,1.0);' +
        '}'
    });
    var table = new T.Mesh(tableGeo, tableMat);
    table.rotation.x = -Math.PI / 2; sc.add(table);

    // Sleek dark-navy table bevel frame underneath
    var slab = new T.Mesh(new T.BoxGeometry(34.6, .9, 22.6), new T.MeshStandardMaterial({ color: '#050b18', roughness: .6, metalness: .4 }));
    slab.position.y = -.48; sc.add(slab);

    // Subtle floating drafting dust motes
    var dustA = []; for (var di = 0; di < 180; di++) dustA.push((Math.random() - .5) * 32, .5 + Math.random() * 10, (Math.random() - .5) * 20);
    var dustG = new T.BufferGeometry(); dustG.setAttribute('position', new T.Float32BufferAttribute(dustA, 3));
    sc.add(new T.Points(dustG, new T.PointsMaterial({ size: .09, color: '#9fd0ff', transparent: true, opacity: .45, depthWrite: false })));

    // Shared UV wireframe materials
    var wireBlue = new T.MeshBasicMaterial({ color: '#6cd0ff', wireframe: true, transparent: true, opacity: .78 });
    var wireGold = new T.MeshBasicMaterial({ color: '#ffd27a', wireframe: true, transparent: true, opacity: .88 });

    var stations = [], pickables = [], allTrack = [];
    function registerMesh(root, gold) {
      root.traverse(function (o) {
        if (o.isMesh && o.material) {
          o.userData._orig = o.material;
          o.userData._wire = gold ? wireGold : wireBlue;
          allTrack.push(o);
        }
      });
    }
    function fit(src, h) {
      var c = src.clone(); c.updateMatrixWorld(true);
      var bb = new T.Box3().setFromObject(c), sz = new T.Vector3(), ctr = new T.Vector3();
      bb.getSize(sz); bb.getCenter(ctr);
      var k = h / Math.max(.001, sz.y);
      c.scale.setScalar(k);
      c.position.set(-ctr.x * k, -bb.min.y * k, -ctr.z * k);
      c.traverse(function (o) {
        if (o.isMesh && o.material && /^win|^lamp/i.test(o.material.name || '')) {
          o.material = o.material.clone();
          o.material.emissive = new T.Color('#ffc974');
          o.material.emissiveIntensity = .9;
        }
      });
      var g = new T.Group(); g.add(c); return g;
    }

    // Create the 6 clickable plinths & procedural architectural scale models immediately (Blender GLBs upgrade them cleanly)
    MODELS.forEach(function (m, i) {
      var root = new T.Group();
      root.position.set(m.pos[0], 0, m.pos[2]);
      sc.add(root);

      // Plinth pad + glowing perimeter rim
      var pad = new T.Mesh(new T.CylinderGeometry(2.65, 2.85, .22, 6), new T.MeshStandardMaterial({ color: '#0e1d3d', roughness: .42, metalness: .55 }));
      pad.position.y = .11; root.add(pad);
      var rim = new T.Mesh(new T.TorusGeometry(2.75, .045, 6, 48), new T.MeshBasicMaterial({ color: m.color, transparent: true, opacity: .7 }));
      rim.rotation.x = Math.PI / 2; rim.position.y = .24; root.add(rim);

      // Invisible generous raycast cylinder for easy clicking
      var hit = new T.Mesh(new T.CylinderGeometry(2.8, 2.8, 5.2, 12), new T.MeshBasicMaterial({ visible: false }));
      hit.position.y = 2.6; hit.userData.modelIdx = i; root.add(hit); pickables.push(hit);

      // Layer groups (for the Explode Layers lever!)
      var layers = [new T.Group(), new T.Group(), new T.Group()];
      layers.forEach(function (lg) { lg.position.y = .22; root.add(lg); });

      // Model-specific sculptural builds (models 2, 3, 4 are rich architectural sculptures; 0, 1, 5 get Blender GLBs too)
      if (m.id === 'sql') {
        // 3 stacked glowing relational database glass discs + vertical join beams
        [0, 1, 2].forEach(function (k) {
          var cyl = new T.Mesh(new T.CylinderGeometry(1.5 - k * .18, 1.5 - k * .18, .48, 24),
            new T.MeshStandardMaterial({ color: k === 1 ? '#1c4d7a' : '#12335e', roughness: .25, metalness: .6 }));
          cyl.position.y = .35 + k * .82;
          var r2 = new T.Mesh(new T.TorusGeometry(1.55 - k * .18, .04, 6, 36), new T.MeshBasicMaterial({ color: k === 2 ? '#ffd27a' : '#5be3c8' }));
          r2.rotation.x = Math.PI / 2; r2.position.y = .58 + k * .82;
          layers[k].add(cyl, r2);
          registerMesh(cyl, k === 2);
        });
        for (var j = 0; j < 6; j++) {
          var ang = j * Math.PI / 3;
          var node = new T.Mesh(new T.BoxGeometry(.28, .28, .28), new T.MeshBasicMaterial({ color: '#ffd27a' }));
          node.position.set(Math.cos(ang) * 2.05, 1.3 + (j % 2) * .6, Math.sin(ang) * 2.05);
          layers[2].add(node);
        }
      } else if (m.id === 'systems') {
        // SMK Subang + SLB 26-screen glass terminal stack
        var baseB = new T.Mesh(new T.BoxGeometry(2.6, .5, 2.0), new T.MeshStandardMaterial({ color: '#172b52', roughness: .4, metalness: .5 }));
        baseB.position.y = .25; layers[0].add(baseB); registerMesh(baseB, false);
        for (var s = 0; s < 4; s++) {
          var card = new T.Mesh(new T.BoxGeometry(2.1, .16, 1.35), new T.MeshStandardMaterial({ color: s === 3 ? '#2c5a9e' : '#1b396c', roughness: .3, metalness: .55 }));
          card.position.set((s - 1.5) * .18, .75 + s * .55, (s - 1.5) * -.12);
          layers[s < 2 ? 1 : 2].add(card); registerMesh(card, s === 3);
        }
        var beacon = new T.Mesh(new T.TorusGeometry(1.4, .035, 6, 36), new T.MeshBasicMaterial({ color: '#ffd27a' }));
        beacon.rotation.x = Math.PI / 2; beacon.position.y = 2.85; layers[2].add(beacon);
      } else if (m.id === 'rebuilds') {
        // TaskMatch & MyLokalEvent: twin interlocking prisms & fit-score arc
        var pA = new T.Mesh(new T.BoxGeometry(1.25, 2.6, 1.25), new T.MeshStandardMaterial({ color: '#1b3e76', roughness: .3, metalness: .55 }));
        pA.position.set(-.75, 1.3, 0); layers[0].add(pA); registerMesh(pA, false);
        var pB = new T.Mesh(new T.BoxGeometry(1.15, 1.9, 1.15), new T.MeshStandardMaterial({ color: '#265c9a', roughness: .3, metalness: .55 }));
        pB.position.set(.85, .95, .25); layers[1].add(pB); registerMesh(pB, false);
        var arc = new T.Mesh(new T.TorusGeometry(1.65, .045, 6, 42), new T.MeshBasicMaterial({ color: '#8fd3ff' }));
        arc.position.y = 2.2; arc.rotation.x = .85; layers[2].add(arc);
        var dot = new T.Mesh(new T.OctahedronGeometry(.42, 0), new T.MeshBasicMaterial({ color: '#ffd27a' }));
        dot.position.set(0, 3.25, 0); layers[2].add(dot); registerMesh(dot, true);
      }

      stations.push({ root: root, rim: rim, layers: layers, data: m, hover: 0 });
    });

    // Load Alif's real Blender scale models onto Models 01, 02, and 06!
    MK.load('m118').then(function (g) {
      var m = fit(g.scene, 4.9);
      stations[0].layers[0].add(m); registerMesh(m, false);
      var g1 = new T.Mesh(new T.TorusGeometry(1.85, .04, 6, 48), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .82 }));
      g1.position.y = 2.6; g1.rotation.x = 1.0; stations[0].layers[2].add(g1);
      var g2 = new T.Mesh(new T.TorusGeometry(2.25, .03, 6, 48), new T.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: .65 }));
      g2.position.y = 2.6; g2.rotation.x = -.8; g2.rotation.y = .7; stations[0].layers[1].add(g2);
      if (uvOn) G3.uv(true);
    }).catch(function () {});

    Promise.all([MK.load('street/shophouse_row'), MK.load('street/bus'), MK.load('street/rain_tree'), MK.load('street/lrt')]).then(function (a) {
      var sh = fit(a[0].scene, 1.9); sh.position.set(0, 0, -.85);
      var bu = fit(a[1].scene, .85); bu.position.set(.4, 0, .95); bu.rotation.y = Math.PI / 2;
      var tr = fit(a[2].scene, 1.5); tr.position.set(-1.45, 0, .65);
      var lrt = fit(a[3].scene, .85); lrt.position.set(0, 2.25, -1.2); lrt.rotation.y = Math.PI / 2;
      stations[1].layers[0].add(sh); registerMesh(sh, false);
      stations[1].layers[1].add(bu, tr); registerMesh(bu, true); registerMesh(tr, false);
      stations[1].layers[2].add(lrt); registerMesh(lrt, true);
      if (uvOn) G3.uv(true);
    }).catch(function () {});

    MK.load('sas').then(function (g) {
      var m = fit(g.scene, 1.55);
      stations[5].layers[0].add(m); registerMesh(m, false);
      var ring = new T.Mesh(new T.TorusGeometry(1.9, .04, 6, 48), new T.MeshBasicMaterial({ color: '#ffbe6b', transparent: true, opacity: .75 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 2.4; stations[5].layers[2].add(ring);
      if (uvOn) G3.uv(true);
    }).catch(function () {});

    // Camera orbit & smooth focus target
    var tgt = new T.Vector3(0, 1.1, .3), wantTgt = tgt.clone();
    var az = .28, wantAz = .28, el = .56, wantEl = .56, dist = 24.5, wantDist = 24.5;
    var uvCur = 0, exCur = 0, exWant = 0;
    var ray = new T.Raycaster(), ptr = new T.Vector2(), drag = null, moved = false;
    var seen = true, raf = 0, last = 0;

    function size() {
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.5 : 1.5));
      r.setSize(w, h, false);
      cam.aspect = w / h; cam.updateProjectionMatrix();
      if (selected < 0) wantDist = w / h < 1.0 ? 31 : 23.5;
    }

    function pickAt(e) {
      var rect = cv.getBoundingClientRect();
      ptr.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      ptr.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      ray.setFromCamera(ptr, cam);
      var hits = ray.intersectObjects(pickables, false);
      return hits.length ? hits[0].object.userData.modelIdx : -1;
    }

    cv.addEventListener('pointerdown', function (e) {
      drag = { x: e.clientX, y: e.clientY }; moved = false;
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', function (e) {
      if (drag) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        wantAz -= dx * .0065;
        wantEl = Math.max(.22, Math.min(1.18, wantEl + dy * .0045));
        drag.x = e.clientX; drag.y = e.clientY;
        return;
      }
      var idx = pickAt(e);
      cv.style.cursor = idx >= 0 ? 'pointer' : 'grab';
      stations.forEach(function (st, i) { st.hover = i === idx ? 1 : 0; });
    });
    cv.addEventListener('pointerup', function (e) {
      var wasDrag = moved; drag = null;
      if (!wasDrag) {
        var idx = pickAt(e);
        if (idx >= 0) openSheet(idx, false);
      }
    });
    cv.addEventListener('pointercancel', function () { drag = null; });

    function frame(now) {
      raf = 0; if (!seen || d.hidden) return;
      var t = now / 1000, dt = last ? Math.min(.05, t - last) : .016; last = t;
      uTime.value = t;

      // Smoothly interpolate UV mode & Explode layers
      uvCur += ((uvOn ? 1 : 0) - uvCur) * Math.min(1, dt * 5.5);
      uUV.value = uvCur;
      sc.background.copy(bgWarm).lerp(bgUV, uvCur);
      sc.fog.color.copy(sc.background);
      lamp.intensity = 1.15 * (1 - uvCur * .7);
      fill.intensity = .55 + uvCur * 1.05;
      spot.color.set('#ffd27a').lerp(new T.Color('#6cd0ff'), uvCur);

      exCur += (exWant - exCur) * Math.min(1, dt * 7);

      // Gentle ambient drift when not dragging
      if (!drag && !calm) wantAz += dt * (selected >= 0 ? .12 : .035);
      az += (wantAz - az) * Math.min(1, dt * 6);
      el += (wantEl - el) * Math.min(1, dt * 6);
      dist += (wantDist - dist) * Math.min(1, dt * 5.5);
      tgt.lerp(wantTgt, Math.min(1, dt * 5.5));

      var ce = Math.cos(el);
      cam.position.set(tgt.x + Math.sin(az) * ce * dist, Math.max(2.2, tgt.y + Math.sin(el) * dist), tgt.z + Math.cos(az) * ce * dist);
      cam.lookAt(tgt);

      // Spotlight glides cleanly over the focused model (or sweeps gently in overview)
      var sx = selected >= 0 ? MODELS[selected].pos[0] : Math.sin(t * .45) * 6;
      var sz = selected >= 0 ? MODELS[selected].pos[2] : Math.cos(t * .35) * 3;
      spot.position.x += (sx - spot.position.x) * Math.min(1, dt * 5);
      spot.position.z += (sz - spot.position.z) * Math.min(1, dt * 5);
      uSpot.value.set(spot.position.x, spot.position.z);

      // Animate scale model layers (explode + gentle levitation on selected/hover)
      stations.forEach(function (st, i) {
        var on = i === selected ? 1 : 0;
        var lift = (on * .38 + st.hover * .18);
        st.layers[0].position.y = .22 + lift;
        st.layers[1].position.y = .22 + lift + exCur * 1.45;
        st.layers[2].position.y = .22 + lift + exCur * 2.95;
        if (!calm) {
          st.layers[2].rotation.y = t * (on ? .55 : .22) + i;
          if (st.data.id === 'sql') st.layers[1].rotation.y = -t * .3;
        }
        st.rim.scale.setScalar(1 + on * .08 + st.hover * .04);
        st.rim.material.opacity = .52 + on * .48 + st.hover * .25;
      });

      r.render(sc, cam);
      raf = requestAnimationFrame(frame);
    }

    function wake() { if (seen && !raf && !d.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

    G3 = {
      focus: function (idx) {
        var tall = cv.clientWidth / Math.max(1, cv.clientHeight) < 1.0;
        if (idx < 0) {
          wantTgt.set(0, 1.1, .3);
          wantEl = .56;
          wantDist = tall ? 31 : 23.5;
        } else {
          var p = MODELS[idx].pos;
          wantTgt.set(p[0] + (tall ? 0 : 1.8), 1.75, p[2]);
          wantEl = .38;
          wantDist = tall ? 13.5 : 10.6;
        }
      },
      uv: function (on) {
        allTrack.forEach(function (o) { o.material = on ? o.userData._wire : o.userData._orig; });
      },
      explode: function (v) { exWant = v; }
    };

    if (window.ResizeObserver) new ResizeObserver(size).observe(cv); else addEventListener('resize', size);
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; wake(); }).observe(studio);
    d.addEventListener('visibilitychange', wake);
    size();
    studio.classList.add('ready');
    wake();
  }

  MK.ready().then(build).catch(function () { studio.classList.add('no-gl'); });
})();
