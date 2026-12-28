/* portfolio-showcase.js: /portfolio/ only.
 * 1. Drives the full-bleed Midnight Flagship Showcase (#websites): switches between Alif's four main sites
 *    (halcyon, KakiLima, Mind the Train, 7ymera.github.io), updating the video clip, trailer button, links,
 *    and a live draggable 3D Blender artifact pedestal (paused off-screen via IntersectionObserver).
 * 2. Animates the KL Express Transit Rail indicator in the hero and keeps it in sync with scroll position. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);

  // ---------- 1. Flagship Showcase (#websites) ----------
  var box = d.getElementById('websites');
  if (box) {
    var SITES = {
      halcyon: {
        name: 'halcyon',
        tag: '01 · Interactive 3D lab',
        desc: 'Fly behind a kingfisher from orbit, through a storm over Kuala Lumpur and past a nuclear plant, to a nest at sunrise. Every stop is a skill you can play with, and you can look inside the train, the plant and its core.',
        clip: '/assets/clips/halcyon-flight-2',
        href: 'https://halcyon-xy.vercel.app',
        cta: 'Fly halcyon',
        external: true,
        trailer: 'halcyon',
        tlen: '1:02',
        modelLabel: 'NASA GPM Satellite · Orbit stage'
      },
      kakilima: {
        name: 'KakiLima',
        tag: '02 · Safer Malaysian streets',
        desc: 'My ideas for safer streets in Malaysia, with Jalan Kita, the plan to get there by 2036. Drive the bus lane into KL or redesign a Malaysian street metre by metre in 3D.',
        clip: '/assets/clips/kakilima-drive-3',
        href: 'https://kakilima-my.vercel.app',
        cta: 'Visit KakiLima',
        external: true,
        trailer: 'kakilima',
        tlen: '0:38',
        modelLabel: 'Malaysian shophouse, bus & rain tree'
      },
      train: {
        name: 'Mind the Train',
        tag: '03 · Six concept railways',
        desc: 'Six railways Malaysia could have — from the Strait of Melaka to Borneo, plus LRTs, a Melaka tram and Putrajaya monorail — each with stations in 3D. Independent concepts, not official projects.',
        clip: '/assets/clips/train-sky-ride-2',
        href: 'https://mindthetrain-my.vercel.app',
        cta: 'Ride Mind the Train',
        external: true,
        trailer: 'mind-the-train',
        tlen: '0:40',
        modelLabel: 'Elevated LRT & guideway concept'
      },
      home: {
        name: '7ymera.github.io',
        tag: '04 · This website',
        desc: 'Fall from orbit past a scanning NASA satellite, drop through the clouds into a 3D Kuala Lumpur with four towers and a coastal reactor, and stay for the arcade and lab. Plain HTML, CSS and JS.',
        clip: '/assets/clips/city-flight-2',
        href: '/',
        cta: 'Start from orbit',
        external: false,
        trailer: '',
        tlen: '0:42',
        modelLabel: 'Merdeka 118 · 678.9 m landmark'
      }
    };

    var tabs = [].slice.call(box.querySelectorAll('[data-show]'));
    var vid = box.querySelector('#mw-vid');
    var titleEl = d.getElementById('mw-title');
    var tagEl = d.getElementById('mw-tag');
    var descEl = d.getElementById('mw-desc');
    var goEl = d.getElementById('mw-go');
    var trBtn = d.getElementById('mw-tr');
    var trLen = d.getElementById('mw-tlen');
    var trLink = d.getElementById('mw-tr-link');
    var modCap = d.getElementById('mw-mod-cap');
    var cv = d.getElementById('mw-3d');
    var xrayBtn = d.getElementById('mw-xray');
    var curKey = 'halcyon', seen = false, xray = false;

    function loadClip(clipBase) {
      if (!vid) return;
      vid.poster = clipBase + '.webp';
      if (calm || saveData) { vid.pause(); return; }
      var src = clipBase + (vid.canPlayType('video/mp4; codecs="avc1.42E01E"') ? '.mp4' : '.webm');
      if (vid.getAttribute('data-loaded') !== src) {
        vid.src = src;
        vid.setAttribute('data-loaded', src);
      }
      if (seen) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    }

    // 3D Blender Artifact Pedestal (lazy loaded via MK.ready(), paused off-screen)
    var G3 = null;
    function init3D() {
      if (!cv || !window.MK || calm || saveData) return;
      try { var t0 = d.createElement('canvas'), g0 = t0.getContext('webgl'); if (!g0) return; var lose = g0.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); } catch (e) { return; }
      MK.ready().then(function () {
        var T = THREE;
        var r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
        r.outputEncoding = T.sRGBEncoding;
        var sc = new T.Scene();
        var cam = new T.PerspectiveCamera(34, 1, .2, 300);
        cam.position.set(0, 5.4, 17.2);
        cam.lookAt(0, 2.1, 0);

        sc.add(new T.HemisphereLight('#bfd8ff', '#16284d', 1.15));
        var key = new T.DirectionalLight('#fff2dc', 1.2); key.position.set(8, 14, 10); sc.add(key);
        var rim = new T.DirectionalLight('#7cc4ff', .78); rim.position.set(-10, 6, -8); sc.add(rim);

        // Glowing hexagonal pedestal + blueprint ring
        var base = new T.Mesh(new T.CylinderGeometry(4.2, 4.7, .45, 6), new T.MeshStandardMaterial({ color: '#0d1d3d', roughness: .35, metalness: .6 }));
        base.position.y = -.25; sc.add(base);
        var ring1 = new T.Mesh(new T.TorusGeometry(4.45, .055, 6, 64), new T.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: .75 }));
        ring1.rotation.x = Math.PI / 2; ring1.position.y = .04; sc.add(ring1);
        var ring2 = new T.Mesh(new T.TorusGeometry(5.1, .03, 6, 64), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .45 }));
        ring2.rotation.x = Math.PI / 2; ring2.position.y = -.05; sc.add(ring2);

        var stage = new T.Group(); sc.add(stage);
        var xMat = new T.MeshBasicMaterial({ color: '#7cc4ff', wireframe: true, transparent: true, opacity: .78 });
        var built = {}, active = null, raf = 0, last = 0, acc = 0, az = .4, drag = null;

        function fit(src, h) {
          var c = src.clone(); c.updateMatrixWorld(true);
          var bb = new T.Box3().setFromObject(c), sz = new T.Vector3(), ctr = new T.Vector3();
          bb.getSize(sz); bb.getCenter(ctr);
          var k = h / Math.max(.001, sz.y);
          c.scale.setScalar(k);
          c.position.set(-ctr.x * k, -bb.min.y * k, -ctr.z * k);
          c.traverse(function (o) {
            if (o.isMesh && o.material) {
              if (/^win|^lamp/i.test(o.material.name || '')) {
                o.material = o.material.clone();
                o.material.emissive = new T.Color('#ffc974');
                o.material.emissiveIntensity = .9;
              }
              o.userData._orig = o.material;
            }
          });
          var grp = new T.Group(); grp.add(c); return grp;
        }

        function setXray(grp, on) {
          if (!grp) return;
          grp.traverse(function (o) { if (o.isMesh && o.userData._orig) o.material = on ? xMat : o.userData._orig; });
        }

        function loadModel(k) {
          if (built[k]) return Promise.resolve(built[k]);
          if (k === 'halcyon') {
            return MK.load('gpm-lite').then(function (g) {
              var grp = new T.Group(), m = fit(g.scene, 4.0); m.position.y = 1.6; m.rotation.set(.25, -.3, .15); grp.add(m);
              var orbit = new T.Mesh(new T.TorusGeometry(3.4, .035, 6, 48), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .6 }));
              orbit.rotation.x = Math.PI / 2; orbit.position.y = .8; grp.add(orbit);
              return (built[k] = grp);
            });
          }
          if (k === 'kakilima') {
            return Promise.all([MK.load('street/shophouse_row'), MK.load('street/bus'), MK.load('street/rain_tree')]).then(function (a) {
              var grp = new T.Group();
              var sh = fit(a[0].scene, 2.7); sh.position.set(0, .05, -1.0);
              var bu = fit(a[1].scene, 1.15); bu.position.set(.2, .05, 1.35); bu.rotation.y = Math.PI / 2;
              var tr = fit(a[2].scene, 2.1); tr.position.set(-2.1, .05, .9);
              grp.add(sh, bu, tr);
              return (built[k] = grp);
            });
          }
          if (k === 'train') {
            return MK.load('street/lrt').then(function (g) {
              var grp = new T.Group();
              var via = new T.Mesh(new T.BoxGeometry(6.4, .38, 1.4), new T.MeshStandardMaterial({ color: '#1b315d', roughness: .5 }));
              via.position.y = 1.4; grp.add(via);
              var railGlow = new T.Mesh(new T.BoxGeometry(6.5, .08, .22), new T.MeshBasicMaterial({ color: '#ffd27a' }));
              railGlow.position.y = 1.62; grp.add(railGlow);
              var lrt = fit(g.scene, 1.35); lrt.position.y = 1.64; lrt.rotation.y = Math.PI / 2; grp.add(lrt);
              return (built[k] = grp);
            });
          }
          return MK.load('m118').then(function (g) {
            var grp = new T.Group();
            var m = fit(g.scene, 5.8); m.position.y = .05; grp.add(m);
            var gyro = new T.Mesh(new T.TorusGeometry(2.5, .045, 6, 48), new T.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: .72 }));
            gyro.position.y = 3.0; gyro.rotation.x = 1.05; grp.add(gyro);
            return (built[k] = grp);
          });
        }

        function size() {
          var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
          r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25));
          r.setSize(w, h, false);
          cam.aspect = w / h; cam.updateProjectionMatrix();
        }
        function show(k) {
          loadModel(k).then(function (grp) {
            if (curKey !== k) return;
            if (active) stage.remove(active);
            active = grp; setXray(active, xray);
            stage.add(active);
            cv.classList.add('on');
            r.render(sc, cam);
          }).catch(function () {});
        }
        function frame(now) {
          raf = 0; if (!seen || d.hidden) return;
          var dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now;
          acc += dt;
          if (!drag && acc < .032) { raf = requestAnimationFrame(frame); return; }
          var step = drag ? dt : acc; acc = 0;
          if (!drag) az += step * .48;
          stage.rotation.y = az;
          ring2.rotation.z = -now * .00025;
          r.render(sc, cam);
          raf = requestAnimationFrame(frame);
        }
        function wake() { if (seen && !raf && !d.hidden) { last = 0; raf = requestAnimationFrame(frame); } }

        cv.addEventListener('pointerdown', function (e) { drag = { x: e.clientX }; cv.setPointerCapture(e.pointerId); });
        cv.addEventListener('pointermove', function (e) { if (!drag) return; az += (e.clientX - drag.x) * .01; drag.x = e.clientX; });
        ['pointerup', 'pointercancel'].forEach(function (ev) { cv.addEventListener(ev, function () { drag = null; }); });
        if (window.ResizeObserver) new ResizeObserver(size).observe(cv); else addEventListener('resize', size);
        d.addEventListener('visibilitychange', wake);
        size();
        G3 = { show: show, wake: wake, xray: function (on) { setXray(active, on); } };
        show(curKey); wake();
      }).catch(function () {});
    }

    function select(k, quiet) {
      var s = SITES[k]; if (!s) return;
      curKey = k;
      tabs.forEach(function (b) {
        var on = b.dataset.show === k;
        b.setAttribute('aria-selected', String(on));
        b.classList.toggle('is-on', on);
      });
      if (titleEl) titleEl.textContent = s.name;
      if (tagEl) tagEl.textContent = s.tag;
      if (descEl) descEl.textContent = s.desc;
      if (goEl) {
        goEl.href = s.href;
        goEl.target = s.external ? '_blank' : '';
        goEl.rel = s.external ? 'noopener' : '';
        var span = goEl.querySelector('span');
        if (span) span.textContent = s.cta;
      }
      if (trBtn && trLink) {
        if (s.trailer) {
          trBtn.hidden = false; trLink.hidden = true;
          trBtn.setAttribute('data-trailer', s.trailer);
          if (trLen) trLen.textContent = s.tlen;
        } else {
          trBtn.hidden = true; trLink.hidden = false;
        }
      }
      if (modCap) modCap.textContent = s.modelLabel;
      loadClip(s.clip);
      if (G3) G3.show(k);
      if (!quiet) { try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) {} }
    }

    tabs.forEach(function (b) { b.addEventListener('click', function () { select(b.dataset.show, false); }); });
    if (xrayBtn) {
      xrayBtn.addEventListener('click', function () {
        xray = !xray;
        xrayBtn.setAttribute('aria-pressed', String(xray));
        xrayBtn.textContent = xray ? 'Solid model' : 'Blueprint X-Ray';
        if (G3) G3.xray(xray);
        try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) {}
      });
    }

    var asked = false;
    new IntersectionObserver(function (es) {
      if (es[es.length - 1].isIntersecting && !asked) { asked = true; init3D(); }
    }, { rootMargin: '80% 0px' }).observe(box);

    new IntersectionObserver(function (es) {
      seen = es[es.length - 1].isIntersecting;
      if (seen) {
        loadClip(SITES[curKey].clip);
        if (G3) G3.wake();
      } else if (vid) {
        vid.pause();
      }
    }).observe(box);

    select('halcyon', true);
  }

  // ---------- 2. KL Express Transit Rail (hero station map & scroll highlight) ----------
  var rail = d.getElementById('pf-transit');
  if (rail) {
    var stops = [].slice.call(rail.querySelectorAll('a[href^="#"]'));
    var targets = stops.map(function (a) { return d.getElementById(a.getAttribute('href').slice(1)); });
    var fill = rail.querySelector('.pf-rail-fill');
    var q = false;
    function updateRail() {
      q = false;
      var h = parseFloat(getComputedStyle(root).getPropertyValue('--pf-head')) || 110;
      var line = h + innerHeight * .3, at = 0;
      targets.forEach(function (el, i) { if (el && el.offsetHeight > 0 && el.getBoundingClientRect().top <= line) at = i; });
      if (innerHeight + scrollY >= d.documentElement.scrollHeight - 8) at = stops.length - 1;
      stops.forEach(function (a, i) { a.classList.toggle('is-at', i <= at); a.classList.toggle('is-now', i === at); });
      if (fill) fill.style.transform = 'scaleX(' + (stops.length > 1 ? at / (stops.length - 1) : 1).toFixed(3) + ')';
    }
    addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(updateRail); } }, { passive: true });
    addEventListener('resize', updateRail);
    updateRail();
  }
})();
