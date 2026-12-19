/* gate.js: the "Get started" entry gate for the front page. Plain JS, no libraries. Pair with gate.css.
 *
 * Why it exists: browsers only start audio after a click, tap or key. The visitor presses a button first, so the score can start the
 * instant they enter. Two ways in: "Get started" (with sound) and "Enter without sound" (stores sfx-on = 0 before sfx.js can arm).
 *
 * Load this file in <head> WITHOUT defer: it must mark <html> and publish window.__gate before the deferred scripts run.
 *   window.__gate = { open: false, then(fn) }   fn runs when the gate opens (at once if it already has). Absent when the gate is not
 *                                               shown (same session, other pages, ?gate=1 forces it), so callers start as before.
 *   'gate-open' is fired on document at the moment the curtain starts to part.
 *   'sfx-cue' {name:'gate'} is fired on enter (the button click is the audio gesture; nothing here stops propagation).
 *
 * Sequence: starfield + Earth limb + comets (canvas) -> `\7` mark and 7YMERA assemble (staggered clip) -> mono boot lines type in,
 * 1 px progress line, eased 000..100 counter (waits near 90 until window load) -> the button -> on enter: flash + ring pulses, warp,
 * boot text glitches out, the screen splits on a horizontal seam (Halcyon curtain) and the halves part, then everything is removed.
 * Reduced motion: no motion at all, button at once, a plain fade out. Only transform and opacity are animated.
 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, w = window, me = d.currentScript, VER = '';
  try { VER = (me && me.src.match(/[?&]v=([^&]+)/) || [])[1] || ''; } catch (e) { /* ignore */ }

  /* ---- should it show? ---- */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var q = '';
  try { q = new URLSearchParams(location.search).get('gate'); } catch (e) { /* old browser */ }
  var forced = q === '1';
  var path = location.pathname.replace(/index\.html$/, '');
  var onFront = path === '/' || path === '';
  // every load of the front page starts at the gate (owner, 22 Nov): it is also the gesture that lets the sound play
  if (!(forced || (onFront && !location.hash)) || q === '0') return;
  if (!d.addEventListener || !w.requestAnimationFrame) return;
  // a refresh lands back at the top, at the gate, not mid-flight where the browser would restore the scroll
  try { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; } catch (e) { /* ignore */ }
  w.scrollTo(0, 0);

  var reduce = !!(w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var waiting = [], gate = { open: false, then: function (fn) { if (gate.open) { try { fn(); } catch (e) { /* ignore */ } } else waiting.push(fn); } };
  w.__gate = gate;
  root.classList.add('gate-on');

  var MARK = 'M12 8H40L81 108H53Z M94 8H154V29L122 108H96L127 31H94Z';
  var GLY = '#%&/\\<>=+*7YMERA01';
  var DUR = 2000;                   // the counter's eased run, ms
  var BOOT = ['> acquiring orbit', '> locking on Kuala Lumpur', '> score armed'];


  var HOLD = 1.15, PRESS = .4;      // one press: the orb charges itself in PRESS seconds (HOLD is only the length the rise is first scheduled for)
  var SEGS = 72;
  var touch = !!(w.matchMedia && matchMedia('(hover: none)').matches);
  /* the launch dial: four stacked layers so the page can spin them (transform only): [A] text ring, [B] 72 segments that light up as you hold,
     [C] inner reticle ring, [D] the \7 mark. */
  function dialSVG() {
    var i, dim = '', on = '', ld = '';
    for (i = 0; i < SEGS; i++) {
      var an = i * Math.PI * 2 / SEGS, x = (160 + Math.sin(an) * 148).toFixed(2), y = (160 - Math.cos(an) * 148).toFixed(2), r = i % 6 === 0 ? 3.1 : 2;
      var c = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '"';
      dim += c + ' style="--i:' + i + '"/>'; on += c + ' style="--i:' + i + '"/>'; ld += c + '/>';
    }
    function poly(n, R, a0) { var k, pts = []; for (k = 0; k < n; k++) { var a = a0 + k * Math.PI * 2 / n; pts.push((160 + Math.cos(a) * R).toFixed(1) + ',' + (160 + Math.sin(a) * R).toFixed(1)); } return pts.join(' '); }
    var geo = '<svg class="gd gd-geo" viewBox="0 0 320 320" aria-hidden="true"><polygon class="g1" points="' + poly(6, 134, -Math.PI / 2) + '"/><polygon class="g2" points="' + poly(3, 142, -Math.PI / 2) + '"/><polygon class="g3" points="' + poly(4, 126, Math.PI / 4) + '"/></svg>';
    var wv = '<svg class="gd-wv" viewBox="0 0 400 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 10q25-10 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V20H0z"/></svg>';
    return geo + '<svg class="gd gd-b" viewBox="0 0 320 320" aria-hidden="true"><g class="gd-dim">' + dim + '</g><g class="gd-ld">' + ld + '</g><g class="gd-on">' + on + '</g></svg>' +
      '<div class="gd-orb" aria-hidden="true"><div class="gd-liq">' + wv + wv.replace('gd-wv', 'gd-wv w2') + '</div><span class="gd-spec"></span></div>' +
      '<svg class="gd gd-d" viewBox="0 0 320 320" aria-hidden="true"><defs><linearGradient id="gate-lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#e6f0ff"/><stop offset="1" stop-color="#a9c8ff"/></linearGradient></defs>' +
        '<g transform="translate(160 160) scale(.62) translate(-83 -58)"><path class="gm-fill" d="' + MARK + '" fill="url(#gate-lg)"/><path class="gm-line" d="' + MARK + '" pathLength="1"/></g></svg>';
  }

  function el(tag, cls, html) { var n = d.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }

  var G = null;                     // the running gate
  function build() {
    if (G || !d.body) return;
    var tpl =
      '<div class="gate-live">' +
        '<canvas class="gate-cv" aria-hidden="true"></canvas>' +
        '<div class="gate-grain" aria-hidden="true"></div><div class="gate-vig" aria-hidden="true"></div><div class="gate-chg" aria-hidden="true"></div>' +
        '<div class="gate-kl" aria-hidden="true"><i class="gate-kl-ring"></i><i class="gate-kl-dot"></i><span>KUALA LUMPUR<br>3.14&deg;N 101.69&deg;E</span></div>' +
        '<div class="gate-hud tl" aria-hidden="true"><i></i>[ 7YMERA ]</div>' +
        '<div class="gate-hud tr" aria-hidden="true">[ <b class="gate-status">BOOTING</b> ]<i></i></div>' +
        '<div class="gate-hud bl" aria-hidden="true"><i></i>[ <b class="gate-clock">--:--:--</b> MYT ]</div>' +
        '<div class="gate-hud br" aria-hidden="true">[ ENTRY 001 ]<i></i></div>' +
        '<div class="gate-core">' +
          '<div class="gate-stage">' +
            '<div class="gate-boot" aria-hidden="true">' +
              '<div class="gate-lines"><p></p><p></p><p></p></div>' +
              '<div class="gate-bar"><i></i></div>' +
            '</div>' +
            '<div class="gate-cta">' +
              '<div class="gate-dial-wrap">' +
                '<i class="gate-ign" aria-hidden="true"></i>' +
                '<div class="gate-dial">' + dialSVG() +
                  '<button class="gate-btn" type="button" aria-label="Launch. Press, or press Enter."></button>' +
                '</div>' +
                '<p class="gate-hold" aria-hidden="true"><b>' + (touch ? 'Tap to launch' : 'Press to launch') + '</b><span class="gate-read">CALIBRATING 000%</span></p>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="gate-credit" aria-hidden="true">Earth: NASA 3D Resources · NASA Blue Marble</p>' +
      '</div>' +
      '<p class="gate-sr" id="gate-desc">Entry screen. Press the launch button, or press Enter, to start the experience.</p>';

    var rootEl = el('div', 'gate' + (reduce ? ' reduce' : ''), tpl);
    rootEl.id = 'gate'; rootEl.setAttribute('role', 'dialog'); rootEl.setAttribute('aria-modal', 'true');
    rootEl.setAttribute('aria-labelledby', 'gate-title'); rootEl.setAttribute('aria-describedby', 'gate-desc'); rootEl.tabIndex = -1;
    function $(s) { return rootEl.querySelector(s); }
    try {   // film grain tile
      var gc = d.createElement('canvas'); gc.width = gc.height = 128; var gx = gc.getContext('2d'), id = gx.createImageData(128, 128), gi;
      for (gi = 0; gi < id.data.length; gi += 4) { var gv = Math.random() * 255; id.data[gi] = id.data[gi + 1] = id.data[gi + 2] = gv; id.data[gi + 3] = 255; }
      gx.putImageData(id, 0, 0); rootEl.querySelector('.gate-grain').style.backgroundImage = 'url(' + gc.toDataURL('image/png') + ')';
    } catch (e) { /* no grain */ }

    /* the page behind: unreachable until the gate opens */
    var behind = [];
    [].slice.call(d.body.children).forEach(function (n) {
      if (n.tagName === 'SCRIPT' || n.tagName === 'NOSCRIPT' || n.tagName === 'STYLE') return;
      behind.push({ n: n, a: n.getAttribute('aria-hidden'), i: n.hasAttribute('inert') });
      n.setAttribute('aria-hidden', 'true'); n.setAttribute('inert', '');
    });
    d.body.appendChild(rootEl);
    root.classList.add('gate-lock');
    root.classList.remove('gate-on');   // the overlay covers the page now; the pre-paint cover can go
    try { rootEl.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

    var live = $('.gate-live'), cv = $('.gate-cv'), ctx = cv.getContext('2d'), kl = $('.gate-kl'), E = null, earthDone = false, earthOn = false, handed = null;
    var bar = $('.gate-bar i'), lines = [].slice.call(rootEl.querySelectorAll('.gate-lines p'));
    var status = $('.gate-status'), clock = $('.gate-clock'), cta = $('.gate-cta'), btn = $('.gate-btn'), dial = $('.gate-dial'), core = $('.gate-core'), readEl = $('.gate-read'), segLd = [].slice.call(rootEl.querySelectorAll('.gd-ld circle')), ldLit = 0;
    var layA = $('.gd-b'), segOn = [].slice.call(rootEl.querySelectorAll('.gd-on circle')), word = [].slice.call(rootEl.querySelectorAll('.gw i'));
    var state = 'boot', raf = 0, dead = false, timers = [];
    function later(fn, ms) { var t = setTimeout(function () { if (!dead) fn(); }, ms); timers.push(t); return t; }

    /* ---------------- the canvas: stars, comets, Earth's limb ---------------- */
    var W = 0, H = 0, dpr = 1, M = 24, earth = null, klPos = { x: 0, y: 0 };
    var stars = [], comets = [], nextComet = 1.4, px = 0, py = 0, tpx = 0, tpy = 0, warp = 0, tWarp = 0, t0 = performance.now(), last = t0;

    function rnd(a, b) { return a + Math.random() * (b - a); }
    function seed() {
      stars = [];
      var n = Math.round(clamp(W * H / 4200, 120, 340)), i;
      for (i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H * .92, z: Math.pow(Math.random(), 1.6) * .85 + .15, tw: rnd(.6, 2.4), ph: rnd(0, 6.28), k: Math.random() < .14 ? 1 : Math.random() < .16 ? 2 : 0 });
    }
    function paintEarth() {
      if (E) { return; }
      var mobile = W < 640, ah = H * (mobile ? .2 : .3), R = Math.max(W * (mobile ? 2.1 : 1.3), 640), cx = W / 2 + M, cy = H + M + R - ah;
      var c = d.createElement('canvas'); c.width = Math.round((W + 2 * M) * dpr); c.height = Math.round((H + 2 * M) * dpr);
      var g = c.getContext('2d'); g.scale(dpr, dpr);
      var gr = g.createRadialGradient(cx, cy, R * .93, cx, cy, R * 1.2);   // atmosphere haze
      gr.addColorStop(0, 'rgba(60,140,255,.0)'); gr.addColorStop(.1, 'rgba(110,185,255,.5)'); gr.addColorStop(.2, 'rgba(70,140,255,.22)'); gr.addColorStop(.5, 'rgba(40,90,220,.07)'); gr.addColorStop(1, 'rgba(20,50,160,0)');
      g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height);
      g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.clip();   // the planet
      var b = g.createRadialGradient(cx, cy, R * .5, cx, cy, R);
      b.addColorStop(0, '#010309'); b.addColorStop(.82, '#03091a'); b.addColorStop(.94, '#0a1d3f'); b.addColorStop(.985, '#1f4f8e'); b.addColorStop(1, '#5aa0e6');
      g.fillStyle = b; g.fillRect(0, 0, c.width, c.height);
      var sun = g.createLinearGradient(cx + R * .35, cy - R, cx - R * .3, cy - R * .8);   // sunlit limb, upper right
      sun.addColorStop(0, 'rgba(170,215,255,.42)'); sun.addColorStop(1, 'rgba(120,180,255,0)');
      g.fillStyle = sun; g.fillRect(0, 0, c.width, c.height);
      var i, a, r, x, y, s;
      for (i = 0; i < 260; i++) {   // soft cloud streaks, tangent to the limb
        a = -1.5708 + rnd(-.42, .42) * (mobile ? .55 : 1) + (W * .02 / R); r = R * rnd(.8, .992); x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r; s = rnd(30, 130);
        g.save(); g.translate(x, y); g.rotate(a + 1.5708 + rnd(-.25, .25)); g.scale(1, rnd(.07, .2));
        var cg = g.createRadialGradient(0, 0, 0, 0, 0, s); var al = rnd(.03, .1) * (1 - (R - r) / (R * .2));
        cg.addColorStop(0, 'rgba(190,220,255,' + al.toFixed(3) + ')'); cg.addColorStop(1, 'rgba(190,220,255,0)');
        g.fillStyle = cg; g.beginPath(); g.arc(0, 0, s, 0, 6.2832); g.fill(); g.restore();
      }
      for (i = 0; i < 90; i++) {   // night-side city lights
        a = -1.5708 + rnd(-.5, .5); r = R * rnd(.9, .975); g.fillStyle = 'rgba(255,205,120,' + rnd(.15, .55).toFixed(2) + ')';
        g.fillRect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, rnd(.8, 1.8), rnd(.8, 1.8));
      }
      g.restore();
      var rim = g.createLinearGradient(0, 0, c.width / dpr, 0);   // the bright rim line
      rim.addColorStop(0, 'rgba(150,200,255,.15)'); rim.addColorStop(.62, 'rgba(210,235,255,.95)'); rim.addColorStop(1, 'rgba(150,200,255,.5)');
      g.strokeStyle = rim; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, cy, R, 0, 6.2832); g.stroke();
      g.strokeStyle = 'rgba(110,180,255,.28)'; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R + 2, 0, 6.2832); g.stroke();
      earth = c;
      var kx = W * (mobile ? .66 : .6), s2 = (kx - W / 2) / (R * .965);   // Kuala Lumpur sits on the sunlit limb
      klPos.x = kx; klPos.y = cy - M - Math.sqrt(Math.max(0, 1 - s2 * s2)) * R * .965;
      kl.style.transform = 'translate3d(' + klPos.x.toFixed(1) + 'px,' + klPos.y.toFixed(1) + 'px,0)';
    }
    function resize() {
      W = Math.max(1, live.clientWidth || innerWidth); H = Math.max(1, live.clientHeight || innerHeight); dpr = Math.min(w.devicePixelRatio || 1, 1.5);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      seed(); paintEarth(); rect = null; draw(0, performance.now());
    }
    function draw(dt, now) {
      var t = (now - t0) / 1000, i, s, k;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var ax = px * 14, ay = py * 9, cx0 = W / 2, cy0 = H * .46;
      var tint = ['rgba(255,255,255,', 'rgba(190,215,255,', 'rgba(255,224,170,'];
      for (k = 0; k < 3; k++) {
        if (warp > .02) ctx.strokeStyle = tint[k] + (.55 + warp * .4) + ')';
        ctx.beginPath();
        for (i = 0; i < stars.length; i++) {
          s = stars[i]; if (s.k !== k) continue;
          var x = s.x + ax * s.z - (reduce ? 0 : t * 2.2 * s.z), y = s.y + ay * s.z;
          x = ((x % W) + W) % W;
          var tw = reduce ? .8 : .6 + .4 * Math.sin(t * s.tw + s.ph);
          if (warp > .02) {
            var dx = x - cx0, dy = y - cy0, L = warp * (.18 + s.z * .5);
            ctx.lineWidth = .6 + s.z * 1.1; ctx.moveTo(x, y); ctx.lineTo(x + dx * L, y + dy * L);
          } else { ctx.fillStyle = tint[k] + (tw * (.35 + s.z * .65)).toFixed(2) + ')'; ctx.fillRect(x, y, s.z * 1.7 + .3, s.z * 1.7 + .3); }
        }
        if (warp > .02) ctx.stroke();
      }
      if (!reduce && warp < .4) {
        nextComet -= dt;
        if (nextComet <= 0 && comets.length < 2) { nextComet = rnd(3, 6.5); var a = rnd(.35, .6); comets.push({ x: rnd(W * .1, W * .95), y: rnd(-20, H * .25), vx: -Math.cos(a) * rnd(620, 980), vy: Math.sin(a) * rnd(380, 600), life: 0, len: rnd(110, 200) }); }
        for (i = comets.length - 1; i >= 0; i--) {
          var c = comets[i]; c.life += dt; c.x += c.vx * dt; c.y += c.vy * dt;
          var fade = Math.min(1, c.life * 5) * Math.max(0, 1 - c.life / 1.5), sp = Math.hypot(c.vx, c.vy), ux = c.vx / sp, uy = c.vy / sp;
          var gr = ctx.createLinearGradient(c.x, c.y, c.x - ux * c.len, c.y - uy * c.len);
          gr.addColorStop(0, 'rgba(255,240,215,' + (.9 * fade).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(120,170,255,0)');
          ctx.strokeStyle = gr; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x - ux * c.len, c.y - uy * c.len); ctx.stroke();
          if (c.life > 1.5 || c.y > H) comets.splice(i, 1);
        }
      }
      if (earth && !E) ctx.drawImage(earth, -M + px * -6, -M + py * -4 + warp * 34, W + 2 * M, H + 2 * M);
    }
    function frame(now) {
      raf = 0; if (dead) return;
      var dtr = clamp((now - last) / 1000, 0, .3), dt = Math.min(.05, dtr); last = now;   // the hold runs on real time: a slow phone must not stretch it
      try {   // one bad frame must never stop the loop (that would freeze the loader at 0%)
        px += (tpx - px) * Math.min(1, dt * 3); py += (tpy - py) * Math.min(1, dt * 3);
        warp += (tWarp - warp) * Math.min(1, dt * 5);
        if (state === 'boot') counter(now);
        charging(dtr); dial_(dt);
        drawEarth(dt);
        draw(dt, now);
      } catch (e) { if (w.console && !frame.warned) { frame.warned = 1; console.warn('gate frame', e); } }
      raf = requestAnimationFrame(frame);
    }
    var ce = 0;   // how far the hold has pulled the Earth up (eases back to 0 once the launch fires)
    function drawEarth(dt) {
      if (!E || !earthOn) return;
      var mobile = W < 640;
      E.setView({ arc: (mobile ? .24 : .33) + ce * .07, px: px, py: py, warp: warp, spin: reduce ? 0 : 1 });
      E.render(dt);
      var k = E.klScreen(); kl.style.transform = 'translate3d(' + k.x.toFixed(1) + 'px,' + k.y.toFixed(1) + 'px,0)'; kl.style.opacity = k.visible ? '' : '0';
    }
    var still = reduce;   // reduced motion: one frame, redrawn only when needed
    function kick() { if (!raf && !dead && !still) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    /* ---------------- boot: typed lines, counter, progress ---------------- */
    var loaded = d.readyState === 'complete', cur = 0, bootT = performance.now(), readyAt = 0;
    if (!loaded) w.addEventListener('load', function () { loaded = true; }, { once: true });
    later(function () { loaded = true; earthDone = true; }, 5000);   // failsafe: never hang the gate on a stuck asset
    function counter(now) {
      var t = clamp((now - bootT) / DUR, 0, 1), p = 1 - Math.pow(1 - t, 2.4),   // (a first frame on a slow phone can carry a timestamp from before bootT)
           cap = earthDone ? 1 : .9 + Math.min(.09, Math.max(0, now - bootT - DUR) / 60000), target = Math.min(p, cap);
      cur += (target - cur) * .35; if (target >= 1 && cur > .996) cur = 1; cur = clamp(cur, 0, 1);
      var v = Math.round(cur * 100), k, nl = clamp(Math.floor(cur * SEGS), 0, SEGS); bar.style.transform = 'scaleX(' + cur.toFixed(4) + ')';
      if (nl !== ldLit) { for (k = Math.min(nl, ldLit); k < Math.max(nl, ldLit); k++) segLd[k].classList.toggle('on', k < nl); ldLit = nl; }
      readEl.textContent = 'CALIBRATING ' + ('00' + v).slice(-3) + '%';
      if (cur >= 1 && !readyAt) { readyAt = now; later(ready, 320); }
    }
    function type(p, text, done) {
      var i = 0; p.textContent = '';
      (function step() { if (dead) return; if (state !== 'boot') { p.textContent = text; return; } i++; p.textContent = text.slice(0, i); if (i < text.length) later(step, 22); else if (done) done(); })();
    }
    function startBoot() {
      status.textContent = 'ACQUIRING';
      BOOT.forEach(function (s, i) { later(function () { type(lines[i], s); if (i === 1) kl.classList.add('lock'); if (i === 2) status.textContent = 'ARMED'; }, 160 + i * 620); });
      var tick = function () { try { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour12: false }); } catch (e) { clock.textContent = '--:--:--'; } };
      tick(); var ci = setInterval(function () { if (dead) clearInterval(ci); else tick(); }, 1000); timers.push(ci);
    }
    function ready() {
      if (state !== 'boot') return;
      state = 'ready'; status.textContent = 'READY';
      lines.forEach(function (p, i) { p.textContent = BOOT[i]; });   // typing can lag behind the counter on a slow machine: the log is complete when it docks
      kl.classList.add('lock');
      rootEl.classList.add('ready'); rect = null; segLd.forEach(function (n) { n.classList.remove('on'); }); lastRead = ''; readEl.textContent = 'SEQ 001 \u00b7 CLEARED';
      if (!touch) { try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }   // no focus ring on phones (it sat beside the pulse ring)
      if (queued) { queued = false; if (reduce) { done = true; enter(); } else { holding = false; latched = true; holdT = performance.now(); riseStart(); riseRetime(PRESS); kick(); } }
    }

    /* ---------------- the dial: hold to launch ---------------- */
    var launchRect = null, queued = false, rose = false, rect = null, charge = 0, holding = false, latched = false, holdT = 0, done = false, lit = 0, spin = 0, abortAt = 0, buzz = 0, suppress = false, lastRead = '';
    var AC = w.AudioContext || w.webkitAudioContext, ac = null, rs = null;
    function riseStart() {   // a rising drone while you hold: the pointerdown is the gesture that unlocks audio
      try {
        if (!AC || reduce) return; if (!ac) ac = new AC(); if (ac.state === 'suspended') ac.resume();
        var t = ac.currentTime, o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o2.type = 'sine';
        o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(520, t + HOLD);
        o2.frequency.setValueAtTime(34, t); o2.frequency.exponentialRampToValueAtTime(120, t + HOLD);
        f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(3600, t + HOLD);
        var vk = (w.SFX && w.SFX.volume ? w.SFX.volume() : .75) / .75; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05 * vk, t + .18); g.gain.exponentialRampToValueAtTime(.15 * vk, t + HOLD);
        o.connect(f); f.connect(g); o2.connect(g); g.connect(ac.destination); o.start(t); o2.start(t); rs = { o: o, o2: o2, g: g, f: f, vk: vk };
      } catch (e) { rs = null; }
    }
    function riseRetime(rem) {   // a quick tap runs the charge faster: bring the rise's pitch, filter and level to the same finish time
      if (!rs || !ac) return;
      try {
        var t = ac.currentTime, r = rs;
        [[r.o.frequency, 520], [r.o2.frequency, 120], [r.f.frequency, 3600]].forEach(function (p) { var v = Math.max(p[0].value, 20); p[0].cancelScheduledValues(t); p[0].setValueAtTime(v, t); p[0].exponentialRampToValueAtTime(p[1], t + rem); });
        var gv = Math.max(r.g.gain.value, .0002); r.g.gain.cancelScheduledValues(t); r.g.gain.setValueAtTime(gv, t); r.g.gain.exponentialRampToValueAtTime(.15 * r.vk, t + rem);
      } catch (e) { /* ignore */ }
    }
    function riseStop(tail) {
      if (!rs || !ac) return; var r = rs; rs = null;
      try { var t = ac.currentTime, v = Math.max(r.g.gain.value, .0002); r.g.gain.cancelScheduledValues(t); r.g.gain.setValueAtTime(v, t); r.g.gain.exponentialRampToValueAtTime(.0001, t + tail); r.o.stop(t + tail + .05); r.o2.stop(t + tail + .05); } catch (e) { /* ignore */ }
    }
    function buzzNow(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* ignore */ } }
    function unlockAudio() { try { if (AC && !reduce) { if (!ac) ac = new AC(); if (ac.state === 'suspended') ac.resume(); } } catch (e) { /* ignore */ } }
    function grab(src) {
      if (state === 'boot' && !done) {   // pressed while it is still loading: remember it and launch the moment it is ready
        unlockAudio(); queued = true; if (!reduce) { readEl.textContent = 'LAUNCH QUEUED \u00b7 STAND BY'; buzzNow(8); } return;
      }
      if (state !== 'ready' || done) return;
      if (reduce) { done = true; enter(); return; }
      if (holding || latched) return;
      latched = true; holdT = performance.now(); rootEl.classList.add('firing'); if (src === 'key') suppress = true;
      riseStart(); riseRetime(PRESS); buzzNow([10, 30, 14]); kick();
    }
    function release() {
      if (!holding) return; holding = false; rootEl.classList.remove('holding');
      if (performance.now() - holdT < 380 && charge < 1) { latched = true; riseRetime(Math.max(.1, (1 - charge) * HOLD * .6)); return; }   // a quick tap still launches: the charge runs itself out
      riseStop(.14);
    }
    function complete() {
      done = true; holding = false; latched = false; charge = 1; rootEl.classList.remove('holding'); rootEl.classList.add('armed');
      rose = !!rs; riseStop(.45); buzzNow(40); enter();
    }
    function charging(dt) {
      var e, i, n, txt;
      if (state === 'ready') {
        if (holding) charge += dt / HOLD; else if (latched) charge += dt / PRESS; else if (charge > 0) charge -= dt * 2.6;
        charge = clamp(charge, 0, 1);
        if (!holding && !latched && charge === 0 && lastRead.indexOf('IGNITION') === 0) { abortAt = performance.now(); }
        if (charge >= 1 && !done) complete();
      }
      e = charge * charge * (3 - 2 * charge);
      ce += ((state === 'leaving' ? 0 : e) - ce) * Math.min(1, dt * (state === 'leaving' ? 5 : 12));
      if (state === 'ready') tWarp = e * .5;
      rootEl.style.setProperty('--c', e.toFixed(3));
      n = Math.min(SEGS, Math.floor(charge * SEGS));
      if (n !== lit) { for (i = Math.min(n, lit); i < Math.max(n, lit); i++) segOn[i].classList.toggle('lit', i < n); lit = n; }
      var b = Math.floor(charge * 4); if (state === 'ready' && b > buzz && b < 4 && holding) buzzNow(10); buzz = b;
      if (state === 'ready') {
        if (charge > .01 && (holding || latched)) txt = 'IGNITION ' + ('00' + Math.round(charge * 100)).slice(-3) + '% &middot; T&minus;' + (Math.max(0, 1 - charge) * PRESS).toFixed(1) + 's';
        else if (charge > .01) txt = 'IGNITION ' + ('00' + Math.round(charge * 100)).slice(-3) + '%';
        else txt = (performance.now() - abortAt < 900 && abortAt) ? 'ABORTED &middot; HOLD AGAIN' : 'SEQ 001 &middot; CLEARED';
        if (txt !== lastRead) { lastRead = txt; readEl.innerHTML = txt; }
        var sn = (holding || latched) && charge > .02 ? 'CHARGING' : 'READY'; if (status.textContent !== sn) status.textContent = sn;
        if (e > .12 && !reduce) core.style.transform = 'translate3d(' + ((Math.random() - .5) * 5 * e).toFixed(2) + 'px,' + ((Math.random() - .5) * 5 * e).toFixed(2) + 'px,0)'; else if (core.style.transform) core.style.transform = '';
      }
    }
    function dial_(dt) {   // tilt toward the pointer, spin the rings up as the charge builds
      if (state !== 'ready' && state !== 'leaving') return;
      var e = charge * charge * (3 - 2 * charge);
      spin += dt * (4 + 240 * e * e);
      layA.style.transform = 'rotate(' + (spin * .35).toFixed(2) + 'deg)';
      dial.style.transform = 'perspective(760px) rotateX(' + (-py * 8).toFixed(2) + 'deg) rotateY(' + (px * 10).toFixed(2) + 'deg) scale(' + (1 + e * .06).toFixed(3) + ')';
    }
    btn.addEventListener('pointerdown', function (e) { if (e.button > 0) return; e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } grab('ptr'); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { btn.addEventListener(n, release); });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    btn.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) grab('key'); } });
    btn.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); release(); setTimeout(function () { suppress = false; }, 500); } });
    btn.addEventListener('blur', release);
    btn.addEventListener('click', function (e) { if (e.detail === 0 && !suppress && state === 'ready' && !done) { done = true; enter(); } });   // a screen reader's "activate": no hold needed
    w.addEventListener('pointermove', onMove, { passive: true });
    function onMove(e) { if (e.pointerType === 'touch') return; mx = e.clientX; my = e.clientY; tpx = (e.clientX / Math.max(1, W)) * 2 - 1; tpy = (e.clientY / Math.max(1, H)) * 2 - 1; }
    var mx = -1e4, my = -1e4;
    if (reduce) { tpx = tpy = 0; }
    /* focus trap while the gate is up */
    rootEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = state === 'ready' ? [btn] : [];
      if (!f.length) { e.preventDefault(); rootEl.focus(); return; }
      var i = f.indexOf(d.activeElement);
      if (e.shiftKey) { if (i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } }
      else if (i === -1 || i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    function keepFocus(e) { if (dead) { d.removeEventListener('focusin', keepFocus); return; } if (!rootEl.contains(e.target)) { try { (state === 'ready' ? btn : rootEl).focus({ preventScroll: true }); } catch (x) { /* ignore */ } } }
    d.addEventListener('focusin', keepFocus);

    /* ---------------- enter: flash, rings, warp, glitch, split ---------------- */
    function ringPulse() {
      var r = btn.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, i;
      var f = el('i', 'gate-flash'); f.style.left = cx + 'px'; f.style.top = cy + 'px'; live.appendChild(f);
      for (i = 0; i < 3; i++) { var n = el('i', 'gate-pulse'); n.style.left = cx + 'px'; n.style.top = cy + 'px'; n.style.animationDelay = (i * 130) + 'ms'; live.appendChild(n); }
    }
    function glitchWord() {
      if (reduce) return; var s = performance.now();
      (function step() {
        if (dead) return; var k = (performance.now() - s) / 380;
        word.forEach(function (n, i) { n.textContent = k > .55 + i * .06 ? '' : GLY.charAt((Math.random() * GLY.length) | 0); });
        if (k < 1) requestAnimationFrame(step);
      })();
    }
    function enter() {
      if (state !== 'ready') return;
      state = 'leaving';
      ls('sfx-on', '1');
      if (w.SFX && !w.SFX.on) { try { w.SFX.set(true); } catch (e) {} }
      ss('gate-seen', '1');
      try { if (reduce) d.dispatchEvent(new CustomEvent('sfx-cue', { detail: { name: 'gate' } })); else { d.dispatchEvent(new CustomEvent('sfx-cue', { detail: { name: 'gate-hit' } })); d.dispatchEvent(new CustomEvent('sfx-cue', { detail: { name: 'gate-tunnel' } })); } } catch (e) { /* no sound */ }   // after a held rise only the impact; a plain press keeps the all-in-one cue
      var lr = btn.getBoundingClientRect(); launchRect = { x: lr.left + lr.width / 2, y: lr.top + lr.height / 2, r: lr.width / 2 }; rootEl.classList.add('leaving', 'diving'); btn.disabled = true; status.textContent = 'WARP'; core.style.transform = ''; rootEl.style.setProperty('--c', '1');
      if (reduce) { rootEl.classList.add('fade'); later(function () { opened(); finish(); }, 420); return; }
      ringPulse(); tWarp = 1; kick();
      later(glitchWord, 90);
      later(hyperLaunch, 160);
    }
    /* Hypergate launch (about 3.5 s). The dial's ring opens into a hypergate, the camera flies through a radial code tunnel (falling glyphs, data readouts,
       gate rings streaming past), a flash at 2.5 s hands the live Earth to the page and the glass \7 zooms in as the tunnel dissolves. One 2D canvas. */
    function hyperLaunch() {
      var wc = d.createElement('canvas');
      wc.className = 'gate-warp'; wc.setAttribute('aria-hidden', 'true');
      wc.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:1002;pointer-events:none;';
      d.body.appendChild(wc);
      var small = innerWidth <= 820, wdpr = Math.min(w.devicePixelRatio || 1, small ? 1.2 : 1.5);
      var ww = Math.max(1, innerWidth), wh = Math.max(1, innerHeight);
      wc.width = Math.round(ww * wdpr); wc.height = Math.round(wh * wdpr);
      var g = wc.getContext('2d'), lrc = launchRect || { x: innerWidth / 2, y: innerHeight / 2, r: 110 }, ox = lrc.x, oy = lrc.y, dr = Math.max(40, lrc.r);
      var cx = ww / 2, cy = wh / 2, maxR = Math.hypot(cx, cy) * 1.1, minD = Math.min(ww, wh), CL = 2200, TOTAL = 3100, i, j;
      var PAL = ['#ffd27a', '#8fc0ff', '#3b7cff', '#27e0c8', '#ffffff'], SIDES = [6, 4, 3, 8, 5], shards = [], MONO = 'ui-monospace, Menlo, Consolas, "Courier New", monospace', TAU = Math.PI * 2;
      var GL = '01\uff71\uff72\uff73\uff74\uff75\uff76\uff77\uff78\uff79\uff7a\uff7b\uff7c\uff7d\uff7e\uff7f7YMERA<>/+#%23456789ABCDEF';
      var FONTS = []; for (i = 0; i < 16; i++) FONTS.push((6 + i * 2) + 'px ' + MONO);
      var K = small ? 5 : 7, NL = small ? 36 : 70, lanes = [], streaks = [], labels = [], rings = [], nextRing = .95;
      function rr(a, b2) { return a + Math.random() * (b2 - a); }
      function ch() { return GL.charAt((Math.random() * GL.length) | 0); }
      for (i = 0; i < NL; i++) { var c = []; for (j = 0; j < K; j++) c.push(ch()); lanes.push({ a: rr(0, TAU), r: rr(0, maxR * .55), sp: rr(.6, 1.5), c: c, gold: Math.random() < .14 }); }
      for (i = 0; i < (small ? 90 : 170); i++) { var tier = Math.random(); streaks.push({ a: rr(0, TAU), r: rr(10, maxR * .7), sp: rr(.55, 2), w: tier > .85 ? 2.4 : tier > .45 ? 1.4 : .8, col: tier > .88 ? '#ffffff' : tier > .7 ? '#bfe4ff' : tier > .16 ? '#3b7cff' : '#ffd27a' }); }
      var TOK = ['ALT 408 KM', 'VEL 7.66 KM/S', 'SEQ 001', 'LAT 3.139\u00b0N', 'LON 101.687\u00b0E', '\\7YMERA', 'HYPERGATE 03', 'MYT 01:43', 'LOCK \u00b7 KUL', '\u0394V +0.42', 'SCORE ARMED', 'ENTRY 001'];
      for (i = 0; i < (small ? 3 : 6); i++) labels.push({ a: rr(0, TAU), r: rr(30, maxR * .5), t: TOK[i % TOK.length], sp: rr(.8, 1.4) });
      function polyAt(x, y, R, rot, n, col, lw, a) {
        if (a < .01 || R < 4) return; var k, ang;
        g.globalAlpha = clamp(a, 0, 1); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath();
        for (k = 0; k <= n; k++) { ang = rot + k * TAU / n - Math.PI / 2; if (k) g.lineTo(x + Math.cos(ang) * R, y + Math.sin(ang) * R); else g.moveTo(x + Math.cos(ang) * R, y + Math.sin(ang) * R); }
        g.stroke();
      }
      for (i = 0; i < (small ? 46 : 84); i++) { var sa = rr(0, TAU), sr = Math.sqrt(Math.random()) * dr * .9; shards.push({ x: ox + Math.cos(sa) * sr, y: oy + Math.sin(sa) * sr, vx: Math.cos(sa) * rr(120, 520), vy: Math.sin(sa) * rr(120, 520), rot: rr(0, TAU), vr: rr(-6, 6), s: rr(5, small ? 12 : 17), col: PAL[(Math.random() * PAL.length) | 0] }); }
      function ease(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
      function ringAt(x, y, R, t, a, col, lw, dir, n) {
        if (a < .01 || R < 4) return;
        g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke();
        g.lineWidth = Math.max(1, lw * .7); g.beginPath();
        var k, ang, r1 = R * .93, rot = t * dir;
        for (k = 0; k < n; k++) { ang = rot + k * TAU / n; var ca = Math.cos(ang), sa = Math.sin(ang), r2 = k % 6 === 0 ? R * .86 : r1; g.moveTo(x + ca * r2, y + sa * r2); g.lineTo(x + ca * R, y + sa * R); }
        g.stroke();
      }
      var start = performance.now(), last2 = start, swapped = false, flashK = 0;
      function step(now) {
        var el = now - start, t = el / 1000, dt = Math.min(.05, (now - last2) / 1000); last2 = now;
        var out = clamp((el - CL) / (TOTAL - CL), 0, 1), A = el < CL ? 1 : Math.pow(1 - out, 2);
        var mv = ease(t / .95), px2 = ox + (cx - ox) * mv, py2 = oy + (cy - oy) * mv;
        var sk = (.35 + ease(t / 1.6) * 2.2) * (el < CL ? 1 : 1 - out * .6);
        g.setTransform(wdpr, 0, 0, wdpr, 0, 0); g.clearRect(0, 0, ww, wh); g.lineCap = 'round';
        // tunnel wall: deep cobalt, closing in around the vanishing point
        var bgA = ease(t / 1.15) * .95 * A;
        if (bgA > .01) {
          var bg = g.createRadialGradient(px2, py2, 6, px2, py2, maxR);
          bg.addColorStop(0, 'rgba(10,26,80,' + (bgA * .55).toFixed(3) + ')'); bg.addColorStop(.5, 'rgba(8,24,96,' + (bgA * .78).toFixed(3) + ')'); bg.addColorStop(1, 'rgba(1,3,14,' + bgA.toFixed(3) + ')');
          g.fillStyle = bg; g.fillRect(0, 0, ww, wh);
        }
        // hyperspace streaks
        for (i = 0; i < streaks.length; i++) {
          var st = streaks[i]; st.r += st.sp * sk * (14 + st.r * .07) * dt * 60 * .5; if (st.r > maxR) st.r = rr(8, 70);
          var ln = Math.min(st.r * .8, (18 + st.sp * 60) * (.4 + sk * .5)), ca = Math.cos(st.a), sa = Math.sin(st.a);
          g.globalAlpha = clamp(A * ease(t / .8) * (.25 + st.r / maxR * .6), 0, 1); g.strokeStyle = st.col; g.lineWidth = st.w * (.6 + st.r / maxR);
          g.beginPath(); g.moveTo(px2 + ca * (st.r - ln), py2 + sa * (st.r - ln)); g.lineTo(px2 + ca * st.r, py2 + sa * st.r); g.stroke();
        }
        // the code tunnel: columns of glyphs rushing outward, growing as they come at you
        var lanesA = ease((t - .5) / .9) * A, lf = -1, fs;
        if (lanesA > .01) {
          g.textAlign = 'center'; g.textBaseline = 'middle';
          for (i = 0; i < lanes.length; i++) {
            var L = lanes[i]; L.r += (50 + L.r * 1.7) * L.sp * sk * dt; if (L.r > maxR * 1.05) { L.r = rr(10, 60); L.a = rr(0, TAU); }
            if (Math.random() < .12) L.c[(Math.random() * K) | 0] = ch();
            var lca = Math.cos(L.a), lsa = Math.sin(L.a), gap = 9 + L.r * .075;
            for (j = 0; j < K; j++) {
              var rj = L.r - j * gap; if (rj < 8) break;
              fs = clamp(((rj * .034) / 2) | 0, 0, 15); if (fs !== lf) { g.font = FONTS[fs]; lf = fs; }
              var al = clamp(rj / maxR * 1.8, 0, 1) * (1 - j / K) * lanesA;
              g.fillStyle = j === 0 ? (L.gold ? 'rgba(255,214,130,' + al.toFixed(2) + ')' : 'rgba(235,246,255,' + al.toFixed(2) + ')') : 'rgba(' + (L.gold ? '255,200,110' : '110,170,255') + ',' + (al * .8).toFixed(2) + ')';
              g.fillText(L.c[j], px2 + lca * rj, py2 + lsa * rj);
            }
          }
        }
        // the hypergate: opens around the dial, then you fly through it
        var gateA = ease((t - .1) / .4) * (t < 1.15 ? 1 : 1 - ease((t - 1.15) / .9));
        if (gateA > .01) {
          var open1 = ease((t - .15) / .95), R = dr + (minD * .36 - dr) * open1;
          if (t > 1.15) R = minD * .36 * Math.exp((t - 1.15) * 2.6);
          var hg = g.createRadialGradient(px2, py2, 0, px2, py2, R * .8);
          hg.addColorStop(0, 'rgba(235,246,255,' + (.9 * open1 * gateA).toFixed(3) + ')'); hg.addColorStop(.5, 'rgba(70,130,255,' + (.5 * open1 * gateA).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(10,30,110,0)');
          g.globalAlpha = 1; g.fillStyle = hg; g.beginPath(); g.arc(px2, py2, R * .8, 0, TAU); g.fill();
          polyAt(px2, py2, R, t * .5, 6, PAL[0], 3.2, gateA);
          polyAt(px2, py2, R * .9, -t * .7, 6, PAL[1], 1.4, gateA * .8);
          polyAt(px2, py2, R * .72, -t * .9 + .5, 3, PAL[3], 2, gateA * .9);
          polyAt(px2, py2, R * .5, t * 1.1, 4, PAL[2], 1.6, gateA * .8);
          g.globalAlpha = gateA; g.fillStyle = PAL[0];
          for (j = 0; j < 6; j++) { var pa = j * TAU / 6 - Math.PI / 2 + t * .5; g.beginPath(); g.arc(px2 + Math.cos(pa) * R, py2 + Math.sin(pa) * R, 3.6, 0, TAU); g.fill(); }
        }
        // gate rings streaming past
        if (el < CL - 200 && t > nextRing) { rings.push({ t0: t, sides: SIDES[rings.length % SIDES.length], col: PAL[rings.length % PAL.length], dir: rings.length % 2 ? 1 : -1 }); nextRing = t + .24; }
        for (i = rings.length - 1; i >= 0; i--) {
          var rg = rings[i], u = t - rg.t0, Rr = maxR * .035 * Math.exp(u * 3.6);
          if (Rr > maxR * 1.6) { rings.splice(i, 1); continue; }
          polyAt(px2, py2, Rr, u * rg.dir * 1.3, rg.sides, rg.col, 1.2 + Rr * .009, Math.sin(Math.PI * clamp(Rr / (maxR * 1.6), 0, 1)) * .95 * A);
        }
        // data readouts flung outward
        g.font = '11px ' + MONO; g.textAlign = 'left'; g.textBaseline = 'middle';
        for (i = 0; i < labels.length; i++) {
          var lb = labels[i]; lb.r += (30 + lb.r * 1.6) * lb.sp * sk * dt; if (lb.r > maxR * 1.05) { lb.r = rr(40, 120); lb.a = rr(0, TAU); lb.t = TOK[(Math.random() * TOK.length) | 0]; }
          g.globalAlpha = clamp(lb.r / maxR * 1.6, 0, 1) * ease((t - .7) / .6) * A * .9; g.fillStyle = '#ffd27a';
          g.fillText(lb.t, px2 + Math.cos(lb.a) * lb.r, py2 + Math.sin(lb.a) * lb.r);
        }
        // the orb's debris: blocks flung outward as the gate opens
        if (shards.length) {
          for (i = shards.length - 1; i >= 0; i--) {
            var sh = shards[i]; sh.x += sh.vx * dt; sh.y += sh.vy * dt; sh.vx *= 1.015; sh.vy *= 1.015; sh.rot += sh.vr * dt;
            var sal = clamp(1 - t / 1.3, 0, 1); if (sal <= 0 || sh.x < -40 || sh.x > ww + 40 || sh.y < -40 || sh.y > wh + 40) { shards.splice(i, 1); continue; }
            g.save(); g.translate(sh.x, sh.y); g.rotate(sh.rot); g.globalAlpha = sal * A; g.fillStyle = sh.col; g.fillRect(-sh.s / 2, -sh.s / 2, sh.s, sh.s); g.restore();
          }
        }
        // block wipe into the handoff: a wave of lit squares crosses the screen from the centre
        if (el > CL - 380 && el < CL + 520) {
          var wf = (el - (CL - 380)) / 900, cs = Math.max(34, Math.round(ww / (small ? 9 : 16))), c0, r0, dcx, dcy, dd, wa;
          for (c0 = 0; c0 * cs < ww; c0++) for (r0 = 0; r0 * cs < wh; r0++) {
            dcx = c0 * cs + cs / 2 - cx; dcy = r0 * cs + cs / 2 - cy; dd = Math.hypot(dcx, dcy) / maxR; wa = clamp(1 - Math.abs(dd - wf * 1.25) * 4.2, 0, 1) * .9;
            if (wa > .02) { g.globalAlpha = wa; g.fillStyle = PAL[(c0 + r0) % PAL.length]; g.fillRect(c0 * cs + 2, r0 * cs + 2, cs - 4, cs - 4); }
          }
          g.globalAlpha = 1;
        }
        // caption and progress line
        var capA = ease((t - .35) / .4) * A;
        if (capA > .01) {
          var cap = t < .9 ? 'HYPERGATE \u00b7 OPENING' : t < 1.7 ? 'ROUTE LOCKED \u00b7 3.14\u00b0N 101.69\u00b0E' : 'ENTERING KUALA LUMPUR';
          g.globalAlpha = capA * (.8 + .2 * Math.sin(t * 22)); g.fillStyle = '#ffd27a'; g.textAlign = 'center'; g.font = '600 ' + (small ? 11 : 13) + 'px ' + MONO;
          try { g.letterSpacing = small ? '3px' : '5px'; } catch (e) { /* no letterSpacing */ }
          g.fillText(cap, cx, wh - Math.max(64, wh * .14));
          try { g.letterSpacing = '0px'; } catch (e) { /* ignore */ }
          var pw = Math.min(220, ww * .5); g.globalAlpha = capA * .35; g.fillStyle = '#fff'; g.fillRect(cx - pw / 2, wh - Math.max(64, wh * .14) + 16, pw, 1.5);
          g.globalAlpha = capA; g.fillStyle = '#ffd27a'; g.fillRect(cx - pw / 2, wh - Math.max(64, wh * .14) + 16, pw * clamp(el / CL, 0, 1), 1.5);
        }
        g.globalAlpha = 1;
        // the flash at the end of the tunnel
        var flash = Math.exp(-Math.pow((el - CL) / 190, 2)) + (el > CL ? 0 : Math.max(0, (el - (CL - 450)) / 450) * .35);
        if (flash > .02) {
          var fg = g.createRadialGradient(cx, cy, 0, cx, cy, maxR * .8);
          fg.addColorStop(0, 'rgba(255,248,232,' + clamp(flash * .98, 0, 1).toFixed(3) + ')'); fg.addColorStop(.4, 'rgba(255,214,140,' + clamp(flash * .55, 0, 1).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(20,50,140,0)');
          g.fillStyle = fg; g.fillRect(0, 0, ww, wh);
          if (el >= CL - 60 && el < CL + 90) { g.fillStyle = 'rgba(255,250,240,' + clamp(flash * .8, 0, .85).toFixed(3) + ')'; g.fillRect(0, 0, ww, wh); }
        }
        if (!swapped && el >= CL) {
          swapped = true;
          var rvGl = d.getElementById('rv-gl');
          if (rvGl) { rvGl.classList.remove('warp-zoom'); void rvGl.offsetWidth; rvGl.classList.add('warp-zoom'); }
          try { drawEarth(0); } catch (e) { /* ignore */ }
          opened(); finish();
        }
        if (el < TOTAL) requestAnimationFrame(step); else { wc.width = wc.height = 0; wc.remove(); }
      }
      requestAnimationFrame(step);
    }
    function opened() {
      if (gate.open) return;
      gate.open = true; root.classList.remove('gate-lock');
      /* hand the live Earth to the page (assets/home/orbit.js picks it up in its gate.then callback below): the reveal behind the warp is the
         same instance, same view, so the shot does not cut. If nobody takes it, finish() disposes it as before. */
      if (E && earthOn && !w.__orbitEarth) { drawEarth(0); handed = E; w.__orbitEarth = E; E = null; earthOn = false; }
      behind.forEach(function (b) { if (b.a == null) b.n.removeAttribute('aria-hidden'); else b.n.setAttribute('aria-hidden', b.a); if (!b.i) b.n.removeAttribute('inert'); });
      try { d.dispatchEvent(new CustomEvent('gate-open')); } catch (e) { /* ignore */ }
      var f = waiting.splice(0); f.forEach(function (fn) { try { fn(); } catch (e) { if (w.console) console.warn(e); } });
    }
    function onVis() { if (!d.hidden) { last = performance.now(); } }
    function finish() {
      if (dead) return; dead = true; cancelAnimationFrame(raf); timers.forEach(function (t) { clearTimeout(t); clearInterval(t); });
      w.removeEventListener('pointermove', onMove);
      d.removeEventListener('focusin', keepFocus);
      d.removeEventListener('visibilitychange', onVis);
      if (ro) { ro.disconnect(); ro = null; } else w.removeEventListener('resize', resize);
      if (E) { E.dispose(); E = null; }
      if (handed && w.__orbitEarth === handed) { handed.dispose(); w.__orbitEarth = null; }   // not taken: free it
      cv.width = cv.height = 0; earth = null; stars = [];
      [].slice.call(rootEl.querySelectorAll('canvas')).forEach(function (c) { c.width = c.height = 0; });
      rootEl.remove(); root.classList.remove('gate-lock', 'gate-on'); G = null;
      try { if (d.activeElement && d.activeElement !== d.body) d.activeElement.blur(); } catch (e) { /* ignore */ }
    }

    var ro = w.ResizeObserver ? new ResizeObserver(function () { if (!dead) { resize(); if (still) draw(0, performance.now()); } }) : null;
    if (ro) ro.observe(live); else w.addEventListener('resize', resize);
    try {
      if (w.OrbitEarth && w.THREE) {
        E = w.OrbitEarth.mount(live, { autoStart: false, className: 'gate-earth', v: VER, arc: innerWidth < 640 ? .24 : .33, spin: reduce ? 0 : 1 });
        if (E) {
          live.insertBefore(E.canvas, cv.nextSibling);
          E.ready.then(function (ok) {
            earthDone = true;
            if (dead) return;
            if (!ok) { E.dispose(); E = null; paintEarth(); draw(0, performance.now()); return; }
            earthOn = true; rootEl.classList.add('earth-in'); drawEarth(0); if (still) { draw(0, performance.now()); }
          });
        }
      }
    } catch (e) { E = null; if (w.console) console.warn(e); }
    if (!E) earthDone = true;
    resize();
    G = { root: rootEl, enter: enter };
    if (reduce) { status.textContent = 'READY'; bar.style.transform = 'scaleX(1)'; lines.forEach(function (p, i) { p.textContent = BOOT[i]; }); state = 'boot'; ready(); tick0(); }
    else { startBoot(); kick(); }
    function tick0() { try { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour12: false }); } catch (e) { /* ignore */ } }
    d.addEventListener('visibilitychange', onVis);
  }

  try {
    if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', build, { once: true }); else build();
  } catch (e) {
    if (w.console) console.warn('gate failed, opening', e);
    root.classList.remove('gate-on', 'gate-lock'); gate.open = true; waiting.splice(0).forEach(function (fn) { try { fn(); } catch (x) { /* ignore */ } });
  }
})();
