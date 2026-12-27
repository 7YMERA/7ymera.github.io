/* sat-scan.js: the satellite act of the descent (front page, chapter 01). A NASA satellite (GPM) glides in over the Earth, fires a scan beam, and
 * Malaysia's night lights, coast and rail lines appear only where the beam has passed. Then it locks on Kuala Lumpur, the light drains into the city, and we fall.
 *
 * It has no loop and no scroll listener of its own: descent.js calls SatScan.under(ctx, p, ...) before its map lines and SatScan.over(p, ...) after them.
 *   under   darkens the scanned strip on the 2D canvas and clips the lines to it, so the beam seems to draw them
 *   over    renders one WebGL canvas (above the 2D one): night lights and beam (additive, alpha 0) and the satellite (solid)
 * Every point on the ground goes through OrbitStage.project, so it stays on the real map.
 * Timeline (p, the descent's progress): 0-.21 we fly up to the satellite and past it (it never moves; the owner did not want it stuck to the screen), .1 beam on,
 * .12-.29 scan north to south, the beam now coming from above and behind us, .29-.36 it closes on KL, .345-.41 it drains into the city, .42-.6 we fall. Past .72 the context is freed. Model: assets/models/gpm-lite.glb (NASA 3D Resources, simplified). Light maps: assets/lab-orbit/ (NASA).
 * No WebGL, no textures or Save-Data: SatScan.on stays false and the descent draws itself the way it used to. */
(function () {
  'use strict';
  var d = document, KL = [3.139, 101.687], LO0 = 94, LO1 = 121.5, LA0 = -2.5, LA1 = 14, NX = 44, NY = 34;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ss(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function cue(n) { try { d.dispatchEvent(new CustomEvent('sfx-cue', { detail: { name: n } })); } catch (e) { /* no sound */ } }
  var X = window.SatScan = { on: false, pct: 0 }, T, cv, gl, img = [], root = null, ground, beam, ring, sat, scene, cam, flat, fcam, W = 0, H = 0, t0 = 0, born = 0, dead = 0, lastP = 0, scr = { x: 0, y: 0, r: 1 }, U, tip, AX;

  /* where the beam's front is: latitude from north to south */
  function front(p) { return calm ? (p > .12 ? LA0 : LA1) : mix(LA1, LA0, clamp((p - .12) / .17, 0, 1)); }
  var PATH = [[0, 3.1, 1.9, -13], [.05, 2.35, 1.15, -8.2], [.1, 1.65, .5, -4.3], [.14, 1.4, .22, -2.5], [.175, 1.45, .3, -1.25], [.21, 1.6, .8, .3], [.25, 1.9, 1.8, 2]];   // it passes on the right (the owner tried the left and went back, 27 Dec)
  function where(p) {   // Catmull-Rom through PATH, so the pass has no corners
    var n = PATH.length, i = 0; p = clamp(p, 0, PATH[n - 1][0]); while (i < n - 2 && p > PATH[i + 1][0]) i++;
    var a = PATH[Math.max(0, i - 1)], b = PATH[i], c = PATH[i + 1], e = PATH[Math.min(n - 1, i + 2)], d1 = c[0] - b[0], t = (p - b[0]) / d1;
    function v(j) { var m0 = (c[j] - a[j]) / (c[0] - a[0]) * d1, m1 = (e[j] - b[j]) / (e[0] - b[0]) * d1, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[j] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * c[j] + (t3 - t2) * m1; }
    return { x: v(1), y: v(2), z: v(3) };
  }
  X.fade = function (p) { return 1 - ss(.5, .64, p); };

  /* ---- load: the light maps first (the scan works with those alone), then the model ---- */
  function pic(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  function again() { var D = window.OrbitStage && OrbitStage.descent; if (D && D.kick) D.kick(); }
  function plain() { [].forEach.call(d.querySelectorAll('#descent [data-plain]'), function (e) { e.textContent = e.getAttribute('data-plain'); }); }   // no satellite here: the captions say so
  function load() {
    if (navigator.connection && navigator.connection.saveData || !window.THREE || !window.OrbitStage || !OrbitStage.intent) { plain(); return; }
    T = window.THREE;
    Promise.all([pic('/assets/lab-orbit/asia.webp'), pic('/assets/lab-orbit/malaysia.webp')]).then(function (m) {
      img = m; if (build()) X.on = true; else plain(); again();
      return window.MK ? MK.load('gpm-lite') : null;
    }).then(function (g) { if (g) { root = dress(g.scene); if (sat) sat.add(root); if (gl) gl.compile(scene, cam); born = 0; again(); } })['catch'](function (e) { if (!X.on) plain(); if (window.console) console.warn('sat-scan:', e && e.message); });
  }

  /* ---- the satellite's materials: the model only carries flat colours ---- */
  function dress(s) {
    s.traverse(function (o) {
      if (!o.isMesh) return; o.castShadow = o.receiveShadow = false; o.frustumCulled = false;
      var m = o.material, n = m.name; m.side = T.DoubleSide; m.envMapIntensity = 1; m.metalness = .3; m.roughness = .52;
      if (/^Solar/.test(n)) { m.color.setRGB(.012, .035, .2); m.metalness = .35; m.roughness = .34; m.envMapIntensity = .8; cells(m); }
      else if (/Gold|Bronze|bottombox/i.test(n)) { m.color.setRGB(.95, .5, .11); m.metalness = .95; m.roughness = .34; m.envMapIntensity = 1.3; }
      else if (/Silver|Reflector|Rails/i.test(n)) { m.color.multiplyScalar(.55); m.metalness = .85; m.roughness = .34; }
      else if (/Dark|Black|Grey/i.test(n)) { m.color.multiplyScalar(.45); m.metalness = .55; m.roughness = .45; }
      else m.color.multiplyScalar(.62);
    });
    return s;
  }
  function cells(m) {
    m.onBeforeCompile = function (sh) {
      sh.vertexShader = 'varying vec3 vO;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=(modelMatrix*vec4(position,1.)).xyz;vO=position;');
      sh.fragmentShader = 'varying vec3 vO;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 q=fract(vO*CELL);vec3 w=fwidth(vO*CELL);vec3 l=smoothstep(vec3(.0),w*1.5+.03,min(q,1.-q));vec3 nn=abs(normalize(cross(dFdx(vO),dFdy(vO))));float g=mix(mix(l.x,1.,step(.8,nn.x))*mix(l.y,1.,step(.8,nn.y))*mix(l.z,1.,step(.8,nn.z)),.8,smoothstep(.25,.7,max(w.x,max(w.y,w.z))));diffuseColor.rgb=mix(vec3(.30,.38,.6),diffuseColor.rgb,g);'.replace(/CELL/g, 'float(' + X.cell + ')'));
    };
    m.extensions = { derivatives: true };
  }
  X.cell = 22; X.att = [.3, .85, .3];   // both panels and the dish in view as it goes by on the right

  /* ---- the canvas ---- */
  var ADD = { transparent: true, depthTest: false, depthWrite: false };
  function additive(m) { m.blending = T.CustomBlending; m.blendEquation = T.AddEquation; m.blendSrc = T.OneFactor; m.blendDst = T.OneFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; return m; }
  var PX = 'uniform vec2 uR;vec4 px(vec2 p){return vec4(p.x/uR.x*2.-1.,1.-p.y/uR.y*2.,0.,1.);}';
  function shader(vs, fs, u) { return additive(new T.ShaderMaterial(Object.assign({ vertexShader: vs, fragmentShader: fs, uniforms: Object.assign({ uR: U.uR, uT: U.uT }, u), side: T.DoubleSide }, ADD))); }
  function tex(i) { var x = new T.Texture(i); x.format = T.RGBFormat; x.generateMipmaps = false; x.minFilter = x.magFilter = T.LinearFilter; x.needsUpdate = true; return x; }
  function build() {
    var host = d.getElementById('ds-stage'), base = host && host.querySelector('canvas'); if (!base) return false;
    cv = d.createElement('canvas'); cv.className = 'ds-sat'; cv.setAttribute('aria-hidden', 'true');
    try { gl = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch (e) { return false; }
    base.parentNode.insertBefore(cv, base.nextSibling);
    cv.addEventListener('webglcontextlost', function () { if (gl) { X.on = false; cv.remove(); gl = null; } });
    gl.setClearColor(0, 0); gl.autoClear = false; gl.outputEncoding = T.sRGBEncoding; gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = .8;
    U = { uR: { value: new T.Vector2(1, 1) }, uT: { value: 0 } };
    flat = new T.Scene(); fcam = new T.Camera();
    // the ground: a grid whose corners are put on the screen by the stage's own projection
    var g = new T.BufferGeometry(), n = (NX + 1) * (NY + 1), idx = [], i, j;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('ll', new T.BufferAttribute(new Float32Array(n * 2), 2));
    for (j = 0; j < NY; j++) for (i = 0; i < NX; i++) { var a = j * (NX + 1) + i; idx.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); }
    g.setIndex(idx);
    ground = new T.Mesh(g, shader(PX + 'attribute vec2 ll;varying vec2 g;varying float v;void main(){g=ll;v=position.z;gl_Position=px(position.xy);}',
      'precision highp float;uniform sampler2D uA,uM;uniform float uF,uK,uE,uT,uN;varying vec2 g;varying float v;\n' +
      'float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}\n' +
      // up close the light map is one bright patch, so it is broken into street lights
      'float dots(vec2 q){vec2 i=floor(q),f=fract(q)-.5;float a=h(i);vec2 o=(vec2(h(i+3.7),h(i+9.1))-.5)*.8;return exp(-dot(f-o,f-o)*18.)*(.25+a*a*1.9);}\n' +
      'void main(){if(v<.5||g.y<uF)discard;vec2 a=vec2((g.x-82.)/40.,(26.-g.y)/40.),b=vec2((g.x-98.5)/7.,(7.5-g.y)/7.),ca=clamp(a,.003,.997),cb=clamp(b,.003,.997);' +
      'vec2 m=vec2(texture2D(uA,vec2(ca.x,1.-ca.y*.5)).r,texture2D(uA,vec2(ca.x,.5-ca.y*.5)).r),w=vec2(texture2D(uM,vec2(cb.x,1.-cb.y*.5)).r,texture2D(uM,vec2(cb.x,.5-cb.y*.5)).r);' +
      'vec2 e=smoothstep(vec2(.5),vec2(.44),abs(b-.5));m=mix(m,w,e.x*e.y);float land=smoothstep(.30,.36,m.y),coast=smoothstep(.2,.33,m.y)*(1.-smoothstep(.36,.5,m.y));' +
      'float L=m.x,back=g.y-uF;vec3 c=vec3(.03,.07,.15)*land+vec3(.05,.14,.24)*coast;c+=vec3(1.,.70,.34)*pow(L,1.1+1.5*uN)*mix(1.2,.85,uN)*mix(1.,.16+dots(g*42.)*.8+dots(g*97.+5.)*.6,uN)+vec3(1.,.93,.78)*pow(L,3.+5.*uN)*mix(1.3,dots(g*42.)*.75+dots(g*97.+5.)*.45,uN);' +
      'c+=vec3(1.,.8,.5)*L*exp(-back*1.1)*uE*2.;c+=vec3(.2,.72,1.)*(exp(-back*back*90.)*1.2+exp(-back*1.5)*(.16+.3*land)*(.7+.3*sin(back*40.)))*uE;' +
      'vec2 gr=abs(fract(g)-.5);c+=vec3(.1,.3,.5)*(1.-smoothstep(.0,.03,.5-max(gr.x,gr.y)))*.18;gl_FragColor=vec4(c*uK,0.);}',
      { uA: { value: tex(img[0]) }, uM: { value: tex(img[1]) }, uF: { value: LA1 }, uK: { value: 0 }, uE: { value: 0 }, uN: { value: 0 } }));
    ground.frustumCulled = false; flat.add(ground);
    // the beam: a sheet of light from the satellite's dish to the front line (it closes to a cone on KL)
    var q = new T.BufferGeometry(), M = 40; q.setAttribute('position', new T.BufferAttribute(new Float32Array((M + 1) * 6), 3)); q.setAttribute('uv', new T.BufferAttribute(new Float32Array((M + 1) * 4), 2)); idx = [];
    for (i = 0; i <= M; i++) { q.attributes.uv.setXY(i * 2, i / M, 0); q.attributes.uv.setXY(i * 2 + 1, i / M, 1); if (i < M) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    q.setIndex(idx); q.userData = { m: M };
    beam = new T.Mesh(q, shader(PX + 'varying vec2 u;void main(){u=uv;gl_Position=px(position.xy);}',
      'precision highp float;uniform float uK,uT,uC;varying vec2 u;void main(){float s=abs(u.x*2.-1.),e=smoothstep(1.,.82,s),r=.5+.5*sin(u.x*90.+uT*1.7)*sin(u.x*37.-uT*2.3);float pulse=exp(-pow((fract(u.y-uT*.55)-.5)*7.,2.));' +
      'float a=e*(.10+.16*r*(1.-uC)+.10*uC)*mix(1.3,.8,u.y)+smoothstep(.86,.985,s)*smoothstep(1.,.985,s)*.55+pulse*.09*e;gl_FragColor=vec4(vec3(.26,.70,1.)*a*uK,0.);}', { uK: { value: 0 }, uC: { value: 0 } }));
    beam.frustumCulled = false; flat.add(beam);
    // the satellite
    scene = new T.Scene(); cam = new T.PerspectiveCamera(40, 1, .05, 60); tip = new T.Quaternion(); AX = new T.Vector3(1, 0, 0); sat = new T.Group(); scene.add(sat); if (root) sat.add(root);
    var key = new T.DirectionalLight(0xfff0dc, 1.7), rim = new T.DirectionalLight(0x5aa8ff, 1.5), up = new T.DirectionalLight(0x3f78ff, .45); key.position.set(-3.2, 3.4, 4); rim.position.set(4.2, -.6, -3.4); up.position.set(-.5, -4, 2); scene.add(key, rim, up);
    try { var P = new T.PMREMGenerator(gl), room = new T.Scene(); room.background = new T.Color('#070d1e'); [['#fff1da', 7, 4, 4, -7, 6, 5], ['#6fb2ff', 5, 1.5, 9, 9, 1, -4], ['#2f64d8', 2.4, 14, .6, 0, -7, 0]].forEach(function (b) { var m = new T.Mesh(new T.BoxGeometry(b[2], b[3], 4), new T.MeshBasicMaterial({ color: new T.Color(b[0]).multiplyScalar(b[1]) })); m.position.set(b[4], b[5], b[6]); room.add(m); }); scene.environment = P.fromScene(room, .03).texture; P.dispose(); } catch (e) { /* the lights alone */ }
    W = 0; dead = 0; return true;
  }
  function size(w, h) {
    if (w === W && h === H) return; W = w; H = h; var phone = W < 720;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.6)); gl.setSize(W, H, false); U.uR.value.set(W, H); cam.aspect = W / H; cam.updateProjectionMatrix();
  }
  function free() { dead = 0; if (!gl) return; var g = gl; gl = null; if (root && sat) sat.remove(root); cv.remove(); try { g.dispose(); g.forceContextLoss(); } catch (e) { /* gone */ } }

  /* ---- under the map lines ---- */
  function edge(la, from, to, out) { var S = OrbitStage, n = 26; for (var i = 0; i <= n; i++) { var q = S.project(la, mix(from, to, i / n)); if (q.visible) out.push(q); } }
  X.under = function (ctx, p, w, h) {
    if (!X.on || p < .1 || p > .66) return false;
    var f = front(p), a = [], i, k = ss(.11, .15, p) * X.fade(p); edge(LA1, LO0, LO1, a); edge(f, LO1, LO0, a);
    X.pct = clamp((LA1 - f) / (LA1 - LA0), 0, 1);
    if (a.length < 4) return false;
    var path = function () { ctx.beginPath(); a.forEach(function (q, i) { if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath(); };
    path(); ctx.globalAlpha = k * .93; ctx.fillStyle = '#030a1c'; ctx.fill();
    ctx.globalAlpha = k * .6; ctx.strokeStyle = '#58c4ff'; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
    ctx.save(); path(); ctx.clip(); return true;   // descent.js restores after its lines
  };

  /* ---- over the map lines: the light, the beam, the satellite ---- */
  X.over = function (p, now, w, h, mx, my) {
    if (!X.on) return;
    if (p > .72) { if (gl) { cv.style.visibility = 'hidden'; if (!dead) dead = setTimeout(free, 2500); } lastP = p; return; }
    if (!gl && !build()) { X.on = false; return; }
    if (dead) { clearTimeout(dead); dead = 0; } cv.style.visibility = 'visible'; size(w, h);
    var S = OrbitStage, t = now / 1000, phone = W < 720, f = front(p), on = ss(.095, .13, p), lock = ss(.29, .36, p), i, q; U.uT.value = calm ? 0 : t % 1000;
    if (!born && root) born = now;
    if (lastP < .1 && p >= .1) cue('sat-xray'); if (lastP < .37 && p >= .37) cue('sat-on'); lastP = p;
    var kl = S.project(KL[0], KL[1]), kd = S.project(KL[0], KL[1] + .1), deg = Math.max(.1, Math.hypot(kd.x - kl.x, kd.y - kl.y) * 10);

    // the satellite hangs still in space and the camera flies past it: PATH is where it is seen from the camera (x right, y up, -z ahead)
    var seen = root ? (calm ? 1 : ss(0, 1300, now - born)) : 0, c = where(calm ? .07 : p), k = Math.tan(cam.fov * Math.PI / 360), near = Math.max(.9, -c.z);
    c.x = c.x * (phone ? .37 : 1) - (calm ? 0 : mx * .22); c.y += calm ? 0 : my * .14;
    scr.x = clamp(W * (.5 + c.x / (near * k * cam.aspect) * .5), 0, W * 1.2); scr.y = clamp(H * (.5 - c.y / (near * k) * .5), -H * .9, H); scr.r = H / 2 / (near * k) * (phone ? .6 : 1);

    // the ground, only as wide as the screen needs
    var gk = ss(.1, .13, p) * X.fade(p); ground.visible = gk > .003;
    if (ground.visible) {
      var sx = Math.max(1.2, W / deg * .9), sy = Math.max(1.2, H / deg * .9), wide = p < .3, x0 = wide ? LO0 : Math.max(LO0, KL[1] - sx), x1 = wide ? LO1 : Math.min(LO1, KL[1] + sx), y0 = wide ? LA0 : Math.max(LA0, KL[0] - sy), y1 = wide ? LA1 : Math.min(LA1, KL[0] + sy);
      var P = ground.geometry.attributes.position, L = ground.geometry.attributes.ll, n = 0, j;
      for (j = 0; j <= NY; j++) for (i = 0; i <= NX; i++, n++) { var lo = mix(x0, x1, i / NX), la = mix(y0, y1, j / NY); q = S.project(la, lo); P.setXYZ(n, q.x, q.y, q.visible ? 1 : 0); L.setXY(n, lo, la); }
      P.needsUpdate = L.needsUpdate = true; var gu = ground.material.uniforms; gu.uF.value = f; gu.uK.value = gk; gu.uN.value = ss(.24, .4, p); gu.uE.value = 1 - ss(.28, .31, p);
    }

    // the beam's foot: the front line while it scans, a ring round KL once it has locked
    var drain = ss(.345, .405, p), bk = on * (1 - ss(.375, .41, p));   // then the light drains down into KL and is gone before the title (the owner found the long beam stuffy, 27 Dec)
    beam.visible = bk > .003 && !(calm && lock < .5);
    if (beam.visible) {
      var B = beam.geometry.attributes.position, M = beam.geometry.userData.m, rr = 46, open = ss(.1, .125, p), ox = mix(scr.x, kl.x, drain), oy = mix(scr.y, kl.y, drain), mouth = Math.min(scr.r * .22, 60), last = null;
      for (i = 0; i <= M; i++) {
        var u = i / M, lon = mix(97.5, 119.5, .5 + (u - .5) * open); q = S.project(f, lon); if (!q.visible && last) q = last; last = q;
        var an = Math.PI * (1 - u), fx = mix(q.x, kl.x + Math.cos(an) * rr, lock), fy = mix(q.y, kl.y + Math.sin(an) * rr * .5, lock);
        B.setXYZ(i * 2, ox + (u - .5) * mouth, oy, 0); B.setXYZ(i * 2 + 1, fx, fy, 0);
      }
      B.needsUpdate = true; beam.material.uniforms.uK.value = bk; beam.material.uniforms.uC.value = lock;
    }
    X.foot = beam.visible ? lock : 0;

    if (root) {
      sat.visible = seen > .01 && c.z < .9 && !(calm && p > .12);
      if (sat.visible) {
        sat.position.set(c.x, c.y, c.z); sat.scale.setScalar((phone ? .6 : 1) * (.6 + .4 * seen));
        // its own attitude never changes; only our view of it does, as the camera tips down towards the ground
        sat.rotation.set(X.att[0], X.att[1], X.att[2], 'YXZ'); tip.setFromAxisAngle(AX, 1.05 * ss(0, .5, clamp((p - .05) / .8, 0, 1) * 1.35)); sat.quaternion.premultiply(tip);
      }
    }
    gl.clear(); gl.render(flat, fcam); gl.clearDepth(); if (root && sat.visible) gl.render(scene, cam);
  };
  X.info = function () { return { on: X.on, model: !!root, calls: gl && gl.info.render.calls, tri: gl && gl.info.render.triangles, scr: [scr.x | 0, scr.y | 0, scr.r | 0], gl: !!gl }; };
  X.root = function () { return root; };

  // after the entry gate has opened, so it never competes with it
  function boot() { var go = function () { (window.requestIdleCallback || setTimeout)(load, { timeout: 1500 }); }; if (window.__gate && !window.__gate.open && window.__gate.then) window.__gate.then(go); else go(); }
  if (d.readyState === 'complete') boot(); else addEventListener('load', boot, { once: true });
})();
