/* gate.js: the entry gate for the front page. Plain JS, no libraries. Pair with gate.css.
 *
 * Why it exists: browsers only start audio after a click, tap or key. The visitor presses once, so the sound can start the instant they enter.
 *
 * One idea: THE MARK IS THE GATE. The owner's \7 hangs over the live Earth, lit from behind; the pointer moves the light, and the light coming up
 * is the loading bar. Press (anywhere) and the light is sucked in, there is a beat of dark and silence, then it strikes: the mark turns to light, a
 * shock ring bends the Earth, and the glass tile (glass-reveal.js) condenses around that same mark, in the same place at the same size. Nothing cuts.
 *
 * Load this file in <head> WITHOUT defer: it must mark <html> and publish window.__gate before the deferred scripts run.
 *   window.__gate = { open: false, then(fn) }   fn runs when the gate opens (at once if it already has). Absent when the gate is not shown
 *                                               (other pages, a #hash, ?gate=0; ?gate=1 forces it), so callers start as before.
 *   'gate-open' is fired on document at the hand-off.     'sfx-cue' {name:'gate-launch'} is fired once, at t = 0 of the timeline below.
 *
 * The timeline, in seconds. The 'gate-launch' cue in sfx.js is composed to these numbers: change both or neither.
 *   0 press    0 to IN .62 the light is drawn in    to HIT .78 dark, silent    HIT the strike    OPEN 1.6 hand-off, the glass starts; it melts the mark from 1.95 to 3.05
 *
 * The way back: gate.back() (the glass logo is a button, see home.js) plays it in reverse over the page's own Earth: the glass un-melts and opens until
 * only the bare mark is left (BACK), the light drops back behind it, and the gate waits again. 'gate-back' is fired on document at its start.
 *
 * The light: volumetric scattering as a radial blur toward the light (Mitchell, GPU Gems 3, ch. 13), 40 taps into a small buffer, seeded by the
 * mark's own shape; the crisp mark, its rim, the ring and the dimming are a second pass at full resolution. Reduced motion: one still frame, a fade.
 */
(function () {
  'use strict';
  var d = document, root = d.documentElement, w = window, me = d.currentScript, VER = '';
  try { VER = (me && me.src.match(/[?&]v=([^&]+)/) || [])[1] || ''; } catch (e) { /* ignore */ }

  /* ---- should it show? ---- */
  function ls(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  var q = '';
  try { q = new URLSearchParams(location.search).get('gate'); } catch (e) { /* old browser */ }
  var forced = q === '1';
  var path = location.pathname.replace(/index\.html$/, '');
  var onFront = path === '/' || path === '';
  // every load of the front page starts at the gate (owner, 22 Nov): it is also the gesture that lets the sound play
  if (!(forced || (onFront && !location.hash)) || q === '0') return;
  if (!d.addEventListener || !w.requestAnimationFrame) return;
  // a refresh lands back at the top, at the gate, not mid-flight where the browser would restore the scroll
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { /* ignore */ }
  w.scrollTo(0, 0);

  var reduce = !!(w.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var touch = !!(w.matchMedia && matchMedia('(hover: none)').matches);
  var waiting = [], gate = { open: false, then: function (fn) { if (gate.open) { try { fn(); } catch (e) { /* ignore */ } } else waiting.push(fn); } };
  w.__gate = gate;
  root.classList.add('gate-on');

  var IN = .62, HIT = .78, OPEN = 1.6, END = 3.2, BACK = .95;
  var LOAD = 1.5;                               // the light takes at least this long to come up, s
  var MARK = 'M12 8H40L81 108H53Z M94 8H154V29L122 108H96L127 31H94Z', MX = 83, MY = 58, HALF = 73;   // centre and half width with its 2-unit rounded edge (home.js LOGO)

  function el(tag, cls, html) { var n = d.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function ss(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

  /* ================= the light ================= */
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var HEAD = 'precision highp float;uniform vec2 uRes,uBuf,uMc,uLight;uniform float uU,uT;';
  /* pass 1, small buffer: march from the pixel toward the light and add up the mark. Each colour fades at its own rate, so a shaft leaves the
     edge white, passes gold and ends in the site's blue. */
  var RAYS = HEAD + 'uniform sampler2D uMask;uniform float uLen,uSeed;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}' +
    'void main(){vec2 p=vec2(gl_FragCoord.x,uBuf.y-gl_FragCoord.y)/uBuf*uRes;vec2 q=(p-uMc)/uU,l=uLight,v=l-q;' +
    'float j=h(gl_FragCoord.xy+uSeed);vec3 c=vec3(0.);' +
    'for(int i=0;i<40;i++){float k=(float(i)+j)/40.;vec2 s=(q+v*k*uLen)/220.+.5;float m=texture2D(uMask,s).r;' +
    'c+=m*(vec3(exp(-k*4.6),exp(-k*3.3),exp(-k*1.75))+vec3(1.,.62,.2)*exp(-k*8.)*.8);}' +
    'c/=40.;float r=length(v);vec2 dir=v/max(r,1e-3);' +
    'float n=vn(dir*5.+uT*.06)*.6+vn(dir*15.-uT*.09)*.4;c*=mix(1.,.25+n*1.5,smoothstep(40.,190.,r));' +
    'gl_FragColor=vec4(sqrt(c),1.);}';
  /* pass 2, full resolution: the light, the bent Earth in the ring, then the mark in front */
  var COMP = HEAD + 'uniform sampler2D uRays,uEarth;uniform float uInt,uIgn,uMk,uRim,uRingR,uRingA,uDim,uHasE,uAll;' +
    'float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}' +
    'void sg(vec2 p,vec2 a,vec2 b,inout float dd,inout float s){vec2 e=b-a,w=p-a,r=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);dd=min(dd,dot(r,r));' +
    'bool x=p.y>=a.y,y=p.y<b.y,z=e.x*w.y>e.y*w.x;if((x&&y&&z)||(!x&&!y&&!z))s=-s;}' +
    'float mark(vec2 p){float a=1e9,s=1.,b=1e9,t=1.;' +
    'sg(p,vec2(12.,8.),vec2(53.,108.),a,s);sg(p,vec2(40.,8.),vec2(12.,8.),a,s);sg(p,vec2(81.,108.),vec2(40.,8.),a,s);sg(p,vec2(53.,108.),vec2(81.,108.),a,s);' +
    'sg(p,vec2(94.,8.),vec2(94.,31.),b,t);sg(p,vec2(154.,8.),vec2(94.,8.),b,t);sg(p,vec2(154.,29.),vec2(154.,8.),b,t);sg(p,vec2(122.,108.),vec2(154.,29.),b,t);' +
    'sg(p,vec2(96.,108.),vec2(122.,108.),b,t);sg(p,vec2(127.,31.),vec2(96.,108.),b,t);sg(p,vec2(94.,31.),vec2(127.,31.),b,t);' +
    'return min(s*sqrt(a),t*sqrt(b))-2.;}' +
    'void main(){vec2 f=vec2(gl_FragCoord.x,uBuf.y-gl_FragCoord.y)/uBuf,p=f*uRes,o=p-uMc,q=o/uU;' +
    'vec4 c=vec4(0.,0.,0.,uDim);' +
    // the ring: a lens travelling outward, the Earth canvas read through it with the colours pulled slightly apart
    'if(uRingA>.004){float r=length(o),wd=uRingR*.13+14.,x=(r-uRingR)/wd,b=exp(-x*x);vec2 n=o/max(r,1.);' +
    'if(uHasE>.5&&b>.02){vec2 g=n*x*b*wd*.95*uRingA/uRes;vec3 e;e.r=texture2D(uEarth,f+g*.8).r;e.g=texture2D(uEarth,f+g).g;e.b=texture2D(uEarth,f+g*1.25).b;' +
    'float m=smoothstep(.02,.2,b);c=mix(c,vec4(e,1.),m);}' +
    'float cr=exp(-pow((r-uRingR)/(wd*.16),2.));c.rgb+=(vec3(.8,.9,1.)*cr*.55+vec3(.2,.42,1.)*b*.22)*uRingA;}' +
    'vec3 y=texture2D(uRays,vec2(f.x,1.-f.y)).rgb;y=1.-exp(-y*y*uInt);c.rgb+=y*(1.-c.rgb*.5);c.a=max(c.a,max(y.r,max(y.g,y.b))*.72);' +
    'vec2 k=q+vec2(83.,58.);' +
    'if(uMk>.002&&abs(q.x)<120.&&abs(q.y)<100.){float s=mark(k),aa=.75/uU*(uRes.x/uBuf.x);' +
    'vec2 n=vec2(mark(k+vec2(.6,0.))-s,mark(k+vec2(0.,.6))-s)/.6;' +
    'vec2 ld=normalize(q-uLight+vec2(.001));float face=clamp(dot(n,ld)*.5+.5,0.,1.);' +
    'float gl=exp(-max(s,0.)/3.2)*.55*uIgn*uMk;c.rgb+=vec3(1.,.9,.72)*gl*(1.-c.rgb);c.a=max(c.a,gl);' +
    // the face: near-black glass, a slow sheen that answers the light, a bevel line, and the rim where the light spills round the edge
    'float sh=exp(-pow((q.x*.8+q.y*.6+uLight.x*1.7)/26.,2.));' +
    'vec3 m=mix(vec3(.012,.022,.055),vec3(.03,.06,.15),clamp(.5-q.y/110.,0.,1.));m+=vec3(.22,.36,.72)*sh*.2*uRim;' +
    'float bv=exp(-pow((s+3.4)/.55,2.));m+=vec3(.5,.7,1.)*bv*(.08+.3*(1.-face))*uRim;' +
    'm+=mix(vec3(.55,.76,1.),vec3(1.,.95,.86),face)*exp(s/.62)*(.35+1.1*face)*uRim;' +
    'm=mix(m,vec3(1.),uIgn);float a=(1.-smoothstep(-aa,aa,s))*uMk;c=mix(c,vec4(min(m,1.),1.),a);}' +
    'c.rgb+=(h(gl_FragCoord.xy+uT)-.5)/255.*c.a;c=clamp(c,0.,1.);gl_FragColor=c*uAll;}';

  function Light(cv) {
    var gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return null;
    function prog(fs) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].forEach(function (s) {
        var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) || 'gate shader'); gl.attachShader(p, o);
      });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('gate program');
      var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS), i, a; for (i = 0; i < n; i++) { a = gl.getActiveUniform(p, i).name; u[a] = gl.getUniformLocation(p, a); }
      return { p: p, u: u };
    }
    function tex(unit) {
      var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); });
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); }); return t;
    }
    var A = prog(RAYS), B = prog(COMP), b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // the mark as a mask, 220 units across, centred
    var mc = d.createElement('canvas'), S = 256, mg; mc.width = mc.height = S; mg = mc.getContext('2d'); mg.fillStyle = '#000'; mg.fillRect(0, 0, S, S);
    mg.scale(S / 220, S / 220); mg.translate(110 - MX, 110 - MY); mg.fillStyle = mg.strokeStyle = '#fff'; mg.lineWidth = 4; mg.lineJoin = 'round'; var pth = new Path2D(MARK); mg.fill(pth); mg.stroke(pth);
    tex(0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mc);
    var rt = tex(1), fb = gl.createFramebuffer(), et = tex(2), rw = 1, rh = 1, W = 1, H = 1; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    return {
      size: function (cw, ch) {
        W = cw; H = ch; var dpr = Math.min(w.devicePixelRatio || 1, cw < 640 ? 2 : 1.5), k = Math.min(1, 520 / Math.max(cw, ch));
        cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); rw = Math.max(2, Math.round(cw * k)); rh = Math.max(2, Math.round(ch * k));
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, rw, rh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, rt, 0);
      },
      /* s: x, y, u (px per mark unit), lx, ly (light, mark units), len, int, ign, mk, rim, ringR, ringA, dim, all, t; earth: a canvas drawn in this same task, or null */
      draw: function (s, earth) {
        if (gl.isContextLost()) return;
        function com(P, bw, bh) {
          gl.useProgram(P.p); var u = P.u; gl.uniform2f(u.uRes, W, H); gl.uniform2f(u.uBuf, bw, bh); gl.uniform2f(u.uMc, s.x, s.y); gl.uniform2f(u.uLight, s.lx, s.ly); gl.uniform1f(u.uU, s.u); gl.uniform1f(u.uT, s.t % 600); return u;
        }
        var u, e = 0;
        if (s.int > .003) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, rw, rh); u = com(A, rw, rh);
          gl.uniform1i(u.uMask, 0); gl.uniform1f(u.uLen, s.len); gl.uniform1f(u.uSeed, (s.t * 60 % 61) | 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, rt);
        }
        if (earth && s.ringA > .004) { try { gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, et); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, earth); e = 1; } catch (x) { e = 0; } }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); u = com(B, cv.width, cv.height);
        gl.uniform1i(u.uRays, 1); gl.uniform1i(u.uEarth, 2); gl.uniform1f(u.uHasE, e);
        gl.uniform1f(u.uInt, s.int > .003 ? s.int : 0); gl.uniform1f(u.uIgn, s.ign); gl.uniform1f(u.uMk, s.mk); gl.uniform1f(u.uRim, s.rim); gl.uniform1f(u.uRingR, s.ringR); gl.uniform1f(u.uRingA, s.ringA); gl.uniform1f(u.uDim, s.dim); gl.uniform1f(u.uAll, s.all);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      dispose: function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
    };
  }

  /* ================= the gate ================= */
  var built = false;
  /* again: the visitor pressed the glass logo. Same gate, but the Earth stays with the page (OrbitStage) and is only steered from here */
  gate.back = function () {
    var st = w.OrbitStage;
    if (!gate.open || built) return false;
    if (!st || !st.live || !st.hold) { location.assign('/'); return true; }
    gate.open = false; safe(true); return true;
  };
  function build(again) {
    if (built || !d.body) return; built = true;
    var rootEl = el('div', 'gate' + (reduce ? ' reduce' : '') + (again ? ' again earth-in' : ''),
      '<div class="gate-live"></div>' +
      '<svg class="gate-flat" viewBox="10 6 146 104" aria-hidden="true"><path d="' + MARK + '"/></svg>' +
      '<button class="gate-btn" type="button" aria-label="Loading" aria-describedby="gate-desc"><span class="gb-fill" aria-hidden="true"><i></i></span><span class="gb-rim" aria-hidden="true"><i></i></span><span class="gb-word" aria-hidden="true"></span></button>' +
      '<p class="gate-credit" aria-hidden="true">Earth: NASA</p>' +
      '<p class="gate-sr" id="gate-desc">Entry screen. Press to enter the site. This turns the sound on.</p>');
    rootEl.id = 'gate'; rootEl.setAttribute('role', 'dialog'); rootEl.setAttribute('aria-modal', 'true'); rootEl.setAttribute('aria-label', '7YMERA, entry screen'); rootEl.tabIndex = -1;
    var live = rootEl.querySelector('.gate-live'), btn = rootEl.querySelector('.gate-btn'), word = btn.querySelector('.gb-word'), fill = btn.querySelector('.gb-fill i'), glint = btn.querySelector('.gb-rim i'), chars = [], cv = el('canvas', 'gate-light'); cv.setAttribute('aria-hidden', 'true');

    /* the page behind: unreachable until the gate opens */
    var behind = [];
    [].slice.call(d.body.children).forEach(function (n) {
      if (/^(SCRIPT|NOSCRIPT|STYLE)$/.test(n.tagName)) return;
      behind.push({ n: n, a: n.getAttribute('aria-hidden'), i: n.hasAttribute('inert') }); n.setAttribute('aria-hidden', 'true'); n.setAttribute('inert', '');
    });
    rootEl.insertBefore(cv, btn); d.body.appendChild(rootEl);   // the light, under the button; it outlives the gate (finish moves it to the page), so the hand-off has no seam
    root.classList.remove('gate-in'); root.classList.add('gate-lock'); root.classList.remove('gate-on');   // the overlay covers the page now; the pre-paint cover can go
    try { rootEl.focus({ preventScroll: true }); } catch (e) { /* ignore */ }

    var L = null, E = null, earthOn = false, earthDone = false, handed = null, W = 1, H = 1, base = { x: 0, y: 0, u: 1 }, idle = base, now0b = 0;
    var glass = again ? w.__revealGlass : null, st = w.OrbitStage, relit = 0;
    if (again && !(glass && glass.rewind && glass.renderer)) glass = null;
    var state = again && glass && !reduce ? 'back' : 'boot', raf = 0, dead = false, gone = false, queued = false, t0 = performance.now(), last = t0, now0 = 0, glassAt = 0, openAt = 0;
    var loaded = d.readyState === 'complete', up = 0, down = 0, downT = 0, lx = 0, ly = -6, tx = 0, ty = -6, moved = -1e9, px = 0, py = 0;
    if (!loaded) w.addEventListener('load', function () { loaded = true; }, { once: true });
    var fail = setTimeout(function () { loaded = earthDone = true; }, 5000);   // never hang the gate on a stuck asset
    try { L = Light(cv); } catch (e) { L = null; if (w.console) console.warn(e); }
    if (!L) { rootEl.classList.add('flat'); cv.remove(); }

    /* the button is a small sibling of the glass tile: its rim and its letters answer the same light, and the press draws it up into the mark */
    var btnY = 0, btnW = 1;
    function say(txt, label) { word.innerHTML = txt.replace(/./g, '<b>$&</b>'); chars = [].slice.call(word.children); btn.setAttribute('aria-label', label || txt); }
    function capsule(t) {
      var i, n = chars.length, x = clamp(lx * idle.u / btnW, -1.1, 1.1), k = clamp(t / IN, 0, 1), e = k * k * k;   // x: where the light stands over the button, -.5 to .5 is inside it
      glint.style.transform = 'translate3d(' + (x * btnW).toFixed(1) + 'px,0,0)';
      for (i = 0; i < n; i++) { var g = ((i + .5) / n - .5) - x * .8; chars[i].style.opacity = (.74 + .26 * Math.exp(-g * g * 9)).toFixed(3); }
      if (state === 'boot') fill.style.transform = 'scaleX(' + up.toFixed(3) + ')';
      var p = 1 - down * .05;
      btn.style.transform = 'translate3d(-50%,' + ((idle.y - btnY) * e).toFixed(1) + 'px,0) scale(' + (p * (1 - .93 * e)).toFixed(3) + ',' + (p * (1 - .8 * e)).toFixed(3) + ')';
      btn.style.opacity = t > 0 ? (1 - ss(.72, 1, k)).toFixed(3) : '';
    }
    /* where the glass will draw this same mark on its first frame, so the two are one object. Its own numbers when it is up, else the same sum */
    function place() {
      var g = w.__revealGlass, m = g && g.markBox ? g.markBox() : null;
      if (!m) { var s = W < 720; m = { x: W / 2, y: H * (s ? .46 : .44), half: Math.min(560, Math.min(W, H) / 1.75) / 2 * .72 * 1.6 }; }
      return { x: m.x, y: m.y, u: m.half / HALF, t: m.t || 0 };
    }
    function resize() {
      W = Math.max(1, rootEl.clientWidth || innerWidth); H = Math.max(1, rootEl.clientHeight || innerHeight); base = place();
      // while it waits the mark leaves room for the words (a phone on its side has none otherwise); the strike throws it to its real size
      idle = { x: base.x, y: base.y, u: base.u }; if (base.y + base.u * 52 > H - 112) { idle.u = (H - 130) / 116; idle.y = 18 + idle.u * 52; }
      var y = clamp(idle.y + idle.u * 52 + Math.max(24, H * (W < 640 ? .06 : .09)), 0, H - 84);
      btn.style.top = y.toFixed(0) + 'px'; btnW = btn.offsetWidth || 1; btnY = y + btn.offsetHeight / 2; if (L) L.size(W, H); if (reduce) still();
    }
    function still() { if (!dead && L) { if (E && earthOn) { E.setView({ spin: 0 }); E.render(0); } L.draw(pose(0, 0), null); } }

    /* one state in, one picture out */
    function pose(now, t) {
      var a = ss(0, .2, t - HIT), s = { x: base.x, y: mix(idle.y, base.y, a), u: mix(idle.u, base.u, a), lx: lx, ly: ly, len: .93, int: 0, ign: 0, mk: 1, rim: 1, ringR: 0, ringA: 0, dim: 0, all: 1, t: now };
      if (state === 'back') {   // the glass still has the mark; here the lights go down around it
        var z = now0b ? now - now0b : 0; s.x = base.x; s.y = base.y; s.u = base.u; s.ign = 1; s.mk = s.rim = ss(.72, .84, z / BACK); s.dim = .55 * ss(.62, 1, z / BACK); return s;   // once the warp is out, this mark lies on that one and stays bright
      }
      if (t <= 0) {   // waiting: the light comes up with the load, then breathes
        var l = reduce ? 1 : ss(0, 1, up), br = 1 + .07 * Math.sin(now * .9) + .04 * Math.sin(now * 2.3);
        s.int = mix(.25, 3.4, l * l) * br * (1 - down * .3); s.len = mix(.35, .93, l) - down * .12; s.rim = mix(.25, 1, l); s.u *= 1 - down * .035; s.dim = (1 - l) * .55;
        if (relit) { var r = now - relit; s.ign = 1 - ss(0, .55, r); s.int += 9 * Math.exp(-r * 4); s.x = mix(base.x, idle.x, ss(0, .7, r)); s.y = mix(base.y, idle.y, ss(0, .7, r)); s.u *= mix(base.u / idle.u, 1, ss(0, .7, r)) * (1 - .05 * Math.sin(Math.min(r / .5, 1) * Math.PI)); }
        return s;
      }
      if (t < HIT) {   // drawn in, steeply, then nothing but a thread of rim light
        var k = clamp(t / IN, 0, 1), e = k * k * k, off = ss(IN - .05, IN + .02, t);
        s.lx = lx * (1 - e); s.ly = ly * (1 - e); s.len = mix(.81, .04, 1 - Math.pow(1 - k, 2.2)); s.int = mix(2.4, 9, e) * (1 - off);
        s.ign = e * .16 * (1 - off); s.u *= mix(.965, .86, e); s.rim = mix(1, .3, off); s.dim = ss(0, IN, t) * .8 + off * .16; return s;
      }
      var x = t - HIT, R = Math.hypot(W, H) * .62;   // the strike
      s.lx = s.ly = 0; s.ign = 1; s.len = mix(.55, .97, ss(0, .1, x));
      s.int = 30 * Math.exp(-x * 5) + 7 * Math.exp(-x * 1.7);
      s.u *= 1 + .16 * Math.exp(-x * 5.5) * Math.cos(x * 7) * ss(0, .05, x) - .14 * (1 - ss(0, .05, x));
      s.dim = .96 * (1 - ss(0, .12, x)); s.ringR = 20 + R * 1.25 * (1 - Math.exp(-x * 2.6)); s.ringA = ss(0, .05, x) * (1 - ss(.3, OPEN - HIT, x));
      if (t > OPEN) {   // the glass has the mark now: follow it exactly and let go
        var g = place(), f = glassAt ? (now - glassAt) / .16 : 0;
        s.x = g.x; s.y = g.y; s.u = g.u; s.mk = 1 - clamp(f, 0, 1); s.int *= 1 - ss(0, END - OPEN - .1, t - OPEN); s.ign = 1; s.ringA = 0;
      }
      return s;
    }
    function frame(ms) {
      raf = 0; if (gone) return;
      var now = (ms - t0) / 1000, dt = clamp((ms - last) / 1000, 0, .1), t = now0 ? (ms - now0) / 1000 : 0; last = ms;
      try {   // one bad frame must never stop the loop
        if (state === 'back') {
          if (!now0b) { now0b = now; cue('gate-back'); }
          var bk = clamp((now - now0b) / BACK, 0, 1); glass.rewind(1 - bk * bk * (3 - 2 * bk)); base = place();
          if (bk >= 1) { w.scrollTo(0, 0); glass.again(); base = place(); root.classList.add('gate-away'); state = 'boot'; relit = now; resize(); }
        }
        if (state === 'boot') {
          var cap = loaded && earthDone ? 1 : .82; up = Math.min(up + dt / (again ? .9 : LOAD), cap);
          if (up >= 1) ready();
        }
        if (state === 'boot' || state === 'ready') {
          if (ms - moved > 2600) { tx = Math.sin(now * .42) * 34; ty = -6 + Math.sin(now * .31 + 1) * 16; }   // nobody is steering: the light drifts by itself
          lx += (tx - lx) * Math.min(1, dt * 3.2); ly += (ty - ly) * Math.min(1, dt * 3.2); down += (downT - down) * Math.min(1, dt * 16);
        }
        if (!dead && t < HIT) capsule(t);
        if (t < OPEN) {
          var ax = now0 ? 1 - ss(0, IN, t) : 1; px = lx / 60 * ax; py = ly / 60 * ax;
          if (E && earthOn && state !== 'back') { E.setView({ arc: W < 640 ? .24 : .33, px: px, py: py, warp: t > HIT ? .5 * Math.exp(-(t - HIT) * 4) * ss(0, .06, t - HIT) : 0, spin: 1 }); E.render(dt); }
        } else {
          if (!openAt) { openAt = now; open(); finish(); base = place(); }
          if (!glassAt && (!w.__revealGlass || place().t > 0 || now - openAt > .9)) glassAt = now;
        }
        if (t >= END) { bye(); return; }
        if (L) L.draw(pose(now, t), E && earthOn ? E.canvas : null);
      } catch (e) { if (w.console && !frame.warned) { frame.warned = 1; console.warn('gate frame', e); } if (t >= END) { bye(); return; } }
      raf = requestAnimationFrame(frame);
    }

    function ready() {
      if (state !== 'boot') return; state = 'ready'; clearTimeout(fail); rootEl.classList.add('ready'); say('ENTER', 'Enter');
      if (!touch) { try { btn.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      if (queued) go();
    }

    /* ---------------- the press ---------------- */
    function go() {
      if (state === 'boot' || state === 'back') { queued = true; rootEl.classList.add('queued'); return; }   // pressed while it is still loading: remember it
      if (state !== 'ready') return; state = 'leaving'; if (!again) ls('sfx-on', '1');   // the first press turns the sound on; after that the visitor's own choice stands
      if (!again && w.SFX && !w.SFX.on) { try { w.SFX.set(true); } catch (e) { /* no sound */ } }
      rootEl.classList.add('leaving'); btn.disabled = true; try { if (navigator.vibrate) navigator.vibrate(12); } catch (e) { /* ignore */ }
      var asked = performance.now();
      if (reduce) { cue('gate-soft'); setTimeout(function () { open(); finish(); bye(); }, 420); return; }
      (function wait() {   // the audio context wakes a few ms after the gesture: give it a moment so sound and picture start together
        if (w.SFX && w.SFX.on && w.SFX.ready && !w.SFX.ready() && performance.now() - asked < 260) { setTimeout(wait, 8); return; }
        cue('gate-launch'); now0 = performance.now() + 30;   // the cue is scheduled 30 ms ahead
        setTimeout(function () { try { if (navigator.vibrate) navigator.vibrate([26, 30, 60]); } catch (e) { /* ignore */ } }, HIT * 1000 + 30);
        setTimeout(function () { if (!openAt) { openAt = 1; open(); finish(); bye(); } }, (OPEN + 2) * 1000);   // if frames stop, the page still opens
      })();
    }
    function cue(n) { try { d.dispatchEvent(new CustomEvent('sfx-cue', { detail: { name: n } })); } catch (e) { /* no sound */ } }
    rootEl.addEventListener('pointerdown', function (e) { if (e.button > 0) return; downT = 1; aim(e, true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { rootEl.addEventListener(n, function () { downT = 0; }); });
    rootEl.addEventListener('click', go);   // anywhere; a release, because phones only unlock audio on one. The button is for keys and screen readers
    rootEl.addEventListener('contextmenu', function (e) { if (touch) e.preventDefault(); });
    rootEl.addEventListener('keydown', function (e) {
      if (e.key === 'Tab') { e.preventDefault(); try { btn.focus(); } catch (x) { /* ignore */ } return; }   // one control: focus stays on it
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!e.repeat) { downT = 1; setTimeout(function () { downT = 0; }, 120); go(); } }
    });
    function aim(e, hard) { if (reduce || (e.pointerType === 'touch' && !hard && !downT)) return; moved = performance.now(); tx = clamp((e.clientX - idle.x) / idle.u, -150, 150) * .55; ty = clamp((e.clientY - idle.y) / idle.u, -110, 110) * .55; }
    w.addEventListener('pointermove', aim, { passive: true });
    function keepFocus(e) { if (!dead && !rootEl.contains(e.target)) { try { btn.focus({ preventScroll: true }); } catch (x) { /* ignore */ } } }
    d.addEventListener('focusin', keepFocus);

    /* ---------------- the hand-off ---------------- */
    function open() {
      if (gate.open) return; gate.open = true; root.classList.remove('gate-away', 'gate-back');
      /* hand the live Earth to the page (assets/home/orbit.js takes it in its gate.then callback below): same instance, same view, same stars */
      if (E && earthOn && !again && !w.__orbitEarth) { handed = E; w.__orbitEarth = E; E = null; earthOn = false; }
      behind.forEach(function (b) { if (b.a == null) b.n.removeAttribute('aria-hidden'); else b.n.setAttribute('aria-hidden', b.a); if (!b.i) b.n.removeAttribute('inert'); });
      if (!reduce) { root.classList.add('gate-in'); setTimeout(function () { root.classList.remove('gate-in'); }, 2600); }   // the header and corner text fade in after the mark
      try { d.dispatchEvent(new CustomEvent('gate-open')); } catch (e) { /* ignore */ }
      waiting.splice(0).forEach(function (fn) { try { fn(); } catch (e) { if (w.console) console.warn(e); } });
    }
    function finish() {
      if (dead) return; dead = true; clearTimeout(fail);
      w.removeEventListener('pointermove', aim); d.removeEventListener('focusin', keepFocus);
      if (L) d.body.appendChild(cv);   // still shining: it now belongs to the page
      rootEl.remove(); root.classList.remove('gate-lock', 'gate-on');   // unlock first: nothing below may keep the page shut
      try { if (E) E.dispose(); if (handed && w.__orbitEarth === handed) { w.__orbitEarth = null; handed.dispose(); } } catch (e) { /* the Earth was not taken and is already gone */ }
      E = null;
      try { if (d.activeElement && d.activeElement !== d.body) d.activeElement.blur(); } catch (e) { /* ignore */ }
    }
    function bye() { if (gone) return; gone = true; cancelAnimationFrame(raf); w.removeEventListener('resize', resize); if (L) { L.dispose(); L = null; } cv.remove(); built = false; }

    w.addEventListener('resize', resize);
    try {
      if (again) {   // the page's Earth, on loan: same calls, its own camera
        root.classList.add('gate-back'); loaded = earthDone = earthOn = true; st.hold(true); try { w.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { w.scrollTo(0, 0); }
        E = { canvas: st.canvas, setView: function (v) { st.steer(v); }, render: function () { st.frame(performance.now(), true); }, dispose: function () { st.hold(false); } };
        d.dispatchEvent(new CustomEvent('gate-back'));
        if (reduce) { w.scrollTo(0, 0); if (glass) glass.again(); root.classList.add('gate-away'); }
      } else if (w.OrbitEarth && w.THREE) {
        E = w.OrbitEarth.mount(live, { autoStart: false, space: true, className: 'gate-earth', v: VER, arc: innerWidth < 640 ? .24 : .33, spin: reduce ? 0 : 1 });
        if (E) E.ready.then(function (ok) {
          earthDone = true; if (dead || !E) return;
          if (!ok) { E.dispose(); E = null; return; }
          earthOn = true; rootEl.classList.add('earth-in'); if (reduce) still();
        });
      }
    } catch (e) { E = null; if (w.console) console.warn(e); }
    if (!E) earthDone = true;
    say('LOADING', 'Loading'); resize();
    if (reduce) { ready(); still(); } else raf = requestAnimationFrame(frame);
  }

  function safe(again) {
    try { build(again === true); } catch (e) {
      if (w.console) console.warn('gate failed, opening', e);
      root.classList.remove('gate-on', 'gate-lock', 'gate-away', 'gate-back'); gate.open = true; built = false; if (w.OrbitStage && w.OrbitStage.hold) w.OrbitStage.hold(false); [].slice.call(d.querySelectorAll('.gate, .gate-light')).forEach(function (n) { n.remove(); });
      [].slice.call(d.body.children).forEach(function (n) { n.removeAttribute('inert'); });
      waiting.splice(0).forEach(function (fn) { try { fn(); } catch (x) { /* ignore */ } });
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', safe, { once: true }); else safe();
})();
