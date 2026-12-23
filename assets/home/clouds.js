/* clouds.js: the front page's way into Kuala Lumpur. One WebGL layer between the Earth (#orbit) and the page: a deck of cloud we fall into, a white-out,
 * and a break that opens on KL. Plain JS, no libraries. Used by descent.js (skips its flat sky), home.js, scene.js (the plunge) and sfx.js (the drop).
 *
 * u is the depth: 0..1 is the scroll through #descent, and it runs on past 1 (1.2 = top of #enter).
 *   .24 - .40  the Earth's imagery gives way to blue air, the deck far below     .40 - .95  falling into it, faster and thicker     .95 - 1  inside
 *   1.00       THE BREAK. From here it plays by the clock, not the scroll, so it lands the same for everyone: AIR s of white, then the hole tears open.
 *              'sky-break' is fired on document at its start; the sound's own half second of air and its boom (E.descend in sfx.js) are timed to AIR.
 *   to 1.25    the last cloud leaves the edges as the drone comes down. Scrolling back above CLOSE shuts the sky again ('sky-close').
 *
 *   SkyDive.active   the layer runs here (not with reduced motion, no WebGL or no orbit stage: descent.js then draws its old sky)
 *   SkyDive.covered  the city is completely behind cloud: scene.js hardly draws it, so the clouds have the frame budget
 *   SkyDive.broken   the sky is open      SkyDive.open   0..1, the camera's plunge after the break      SkyDive.bright()  pale cloud behind the page chrome
 *
 * The clouds: up to 8 flat sheets of noise at successive depths, composited front to back, each growing as we pass through it; a second tap toward the sun
 * gives them relief. Drawn at about half resolution (clouds are soft). Nothing runs outside the range.
 */
(function () {
  'use strict';
  var w = window, d = document, root = d.documentElement, ds = d.getElementById('descent'), main = d.getElementById('main');
  var FROM = .22, TO = 1.3, BREAK = 1, CLOSE = .93, AIR = .52;
  var S = w.SkyDive = { active: false, broken: false, open: 0, u: 0, covered: false, bright: function () { var u = S.active ? depth() : 0; return u > .85 && u < 1.1 && root.getAttribute('data-theme') !== 'dark'; } };
  if (!ds || !main || !w.requestAnimationFrame || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }

  var phone = Math.min(innerWidth, innerHeight) < 640, LAYERS = phone ? 6 : 8;
  var VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS = 'precision highp float;uniform vec2 R;uniform sampler2D N;uniform float T,K,H,B,F,S,tm;uniform vec3 cL,cS,cD,cG;\n' +
    'vec2 h2(float n){return fract(sin(vec2(n*12.9898,n*78.233))*43758.5453);}\n' +
    'void main(){vec2 p=(gl_FragCoord.xy*2.-R)/min(R.x,R.y);float r=length(p);\n' +
    // the hole: a ragged circle, its edge eaten by the same noise
    ' float e=texture2D(N,p*.21+.3).r*.75+texture2D(N,p*.62).g*.45;float q=r+(e-.6)*1.15;\n' +
    ' float m=H>0.?smoothstep(H-.22,H+.3,q):1.;\n' +
    ' vec3 C=vec3(0.);float A=0.;float ft=fract(T),it=floor(T);\n' +
    ' for(int i=0;i<' + LAYERS + ';i++){float z=float(i)+1.-ft,id=it+float(i);vec2 o=h2(mod(id,97.));float an=o.x*6.2832,c=cos(an),s=sin(an);\n' +
    '  float sc=.035+z*.105;vec2 v=mat2(c,-s,s,c)*p*sc+o+tm*vec2(.0022,.0013);\n' +
    '  float n=texture2D(N,v).r,g=texture2D(N,v*3.1+o.yx).g,dn=n*.74+g*.26;\n' +
    '  float th=mix(.70,.30,K),a=smoothstep(th,th+.2,dn);\n' +
    '  a*=smoothstep(.0,.55,z)*(1.-smoothstep(' + (LAYERS - 2) + '.,' + LAYERS + '.,z));\n' +
    '  a*=H>0.?smoothstep(H-.3,H+.25,q+(dn-.5)*.8-z*.02):1.;\n' +
    '  vec2 sun=mat2(c,-s,s,c)*vec2(.55,.83)*.02;float l=clamp(.56+(dn-texture2D(N,v+sun).r*.74-texture2D(N,v*3.1+o.yx+sun*1.6).g*.26)*3.6,0.,1.);\n' +
    '  vec3 k=mix(cS,cL,l);k=mix(k,cD,smoothstep(1.,' + LAYERS + '.,z)*.55*(1.-K*.6));a*=.94;C+=(1.-A)*a*k;A+=(1.-A)*a;}\n' +
    // the air under the deck
    ' float b=B*m;vec3 deep=mix(cD,cS,.25*K+.1*p.y);C+=(1.-A)*b*deep;A+=(1.-A)*b;\n' +
    // light on the torn edge, vapour streaking past, the white-out
    ' if(H>0.){float rim=smoothstep(H-.25,H+.05,q)*(1.-smoothstep(H+.05,H+.5,q));C+=cG*rim*.5*A;}\n' +
    ' if(S>.01){float an=atan(p.y,p.x);float sx=texture2D(N,vec2(an*1.9,r*.05-tm*.9)).g*texture2D(N,vec2(an*4.7+.4,.2-tm*.5+r*.03)).g;float st=smoothstep(.3,.52,sx)*smoothstep(.25,1.1,r)*S;C=mix(C,cL,st*.55);A=max(A,st*.55);}\n' +
    ' float f=clamp(F*(1.25-r*.35),0.,1.);C=mix(C,mix(cL,cG,.35*(1.-smoothstep(0.,1.1,r))),f);A=mix(A,1.,f);\n' +
    ' gl_FragColor=vec4(C,A);}';

  /* tileable cloud noise, 256 px: R billowed (lumps), G finer */
  function noise() {
    var n = 256, o = new Uint8Array(n * n * 4), seed = 5;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function field(f0, oct, gain, billow) {
      var out = new Float32Array(n * n), amp = 1, tot = 0;
      for (var k = 0, f = f0; k < oct; k++, f *= 2, amp *= gain) {
        var g = new Float32Array(f * f), i, x, y; for (i = 0; i < f * f; i++) g[i] = rnd(); tot += amp;
        for (y = 0; y < n; y++) {
          var fy = y / n * f, y0 = fy | 0, ty = fy - y0, a = y0 * f, b = ((y0 + 1) % f) * f; ty = ty * ty * (3 - 2 * ty);
          for (x = 0; x < n; x++) {
            var fx = x / n * f, x0 = fx | 0, x1 = (x0 + 1) % f, tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
            var v = (g[a + x0] * (1 - tx) + g[a + x1] * tx) * (1 - ty) + (g[b + x0] * (1 - tx) + g[b + x1] * tx) * ty;
            out[y * n + x] += amp * (billow ? 1 - Math.abs(v * 2 - 1) : v);
          }
        }
      }
      var lo = 1e9, hi = -1e9; for (i = 0; i < out.length; i++) { if (out[i] < lo) lo = out[i]; if (out[i] > hi) hi = out[i]; }
      for (i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo); return out;
    }
    var A = field(4, 6, .55, false), B = field(8, 5, .6, true);
    for (var i = 0; i < n * n; i++) { o[i * 4] = A[i] * 255; o[i * 4 + 1] = B[i] * 255; o[i * 4 + 3] = 255; }
    return o;
  }

  var cv = null, gl = null, U = {}, ok = false, W = 0, Hh = 0;
  function init() {
    cv = d.createElement('canvas'); cv.className = 'sky-dive'; cv.setAttribute('aria-hidden', 'true'); cv.hidden = true;
    gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) return false;
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('clouds shader: ' + gl.getShaderInfoLog(o)); return o; }
    var P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.bindAttribLocation(P, 0, 'a'); gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error('clouds program'); gl.useProgram(P);
    ['R', 'N', 'T', 'K', 'H', 'B', 'F', 'S', 'tm', 'cL', 'cS', 'cD', 'cG'].forEach(function (n) { U[n] = gl.getUniformLocation(P, n); });
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise()); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.uniform1i(U.N, 0);
    cv.addEventListener('webglcontextlost', function () { ok = S.active = false; S.open = 1; cv.remove(); });   // the page goes on without it: descent.js draws its old sky again
    main.parentNode.insertBefore(cv, main); return true;
  }
  function size() {
    var cw = cv.clientWidth || innerWidth, ch = cv.clientHeight || innerHeight, k = Math.min(1, (phone ? 620 : 900) * res / Math.max(cw, ch));
    W = Math.max(2, Math.round(cw * k)); Hh = Math.max(2, Math.round(ch * k)); if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; } gl.viewport(0, 0, W, Hh);
  }

  /* day, golden hour, night: lit side, shaded side, the air below, the glow in the break. One blue family by day; no pink */
  var PAL = [
    [[1, 1, 1], [.64, .77, .93], [.13, .34, .66], [1, 1, 1]],
    [[1, .93, .80], [.62, .60, .66], [.14, .27, .47], [1, .82, .52]],
    [[.50, .64, .88], [.07, .13, .29], [.02, .055, .15], [.62, .78, 1]]
  ];
  function pal(j) { var t = w.SceneTime ? clamp(+w.SceneTime.get() || 0, 0, 2) : (root.getAttribute('data-theme') === 'dark' ? 2 : 0), i = Math.min(1, Math.floor(t)), f = t - i, a = PAL[i][j], b = PAL[i + 1][j]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; }

  var top = 0, span = 1, raf = 0, last = 0, us = -1, run = 0, tb = -1e9, hole = 0, vel = 0, whiteS = 0;
  var res = 1, slow = 0;   // a device that cannot hold about 40 fps in the clouds gets them drawn smaller (twice at most)
  function depth() { return ((w.pageYOffset || 0) - top) / span; }
  function geom() { var r = ds.getBoundingClientRect(); top = r.top + (w.pageYOffset || 0); span = Math.max(1, r.height - innerHeight); }
  function say(n) { try { d.dispatchEvent(new CustomEvent(n)); } catch (e) { /* ignore */ } }
  function state(u, now) {
    if (!S.broken && u >= BREAK) {
      S.broken = true; var far = u > 1.6 || us < 0; tb = far ? -1e9 : now; if (far) { hole = 9; S.open = 1; } else say('sky-break');   // arrived from elsewhere (a link, a refresh): already open
    } else if (S.broken && u < CLOSE) { S.broken = false; tb = now; say('sky-close'); }
  }
  function frame(now) {
    raf = 0; if (!ok || d.hidden) { S.covered = false; return; }
    var u = depth(), dt = last ? Math.min(.05, (now - last) / 1000) : .016; last = now; state(u, now);
    var prev = us; us = us < 0 ? u : us + (u - us) * (1 - Math.exp(-dt * 8)); S.u = us; vel += (Math.abs(us - prev) / Math.max(dt, .001) - vel) * Math.min(1, dt * 6);
    var x = (now - tb) / 1000, white = 0, kick = 0, k = clamp(x - AIR, 0, 9);
    if (S.broken) {
      white = x < AIR ? ss(0, AIR, x) : Math.exp(-k * 3.2); kick = ss(0, AIR, x) * (1 - ss(AIR + .5, AIR + 2, x));
      hole = k <= 0 ? 0 : Math.max(.001, Math.min(3.2 * (1 - Math.pow(1 - clamp(k / 1.7, 0, 1), 2.4)), 1.02 + Math.max(0, us - 1) * 11));   // the clock tears it open, the scroll clears the edges
      S.open = k <= 0 ? 0 : 1 - Math.pow(2, -10 * clamp(k / 3, 0, 1)) * (k < 3 ? 1 : 0);
    } else { hole = Math.max(0, hole > 2 ? 2 : hole - dt * 5); S.open = Math.max(0, S.open - dt * 2.5); }
    S.covered = !S.broken && hole === 0 && us > FROM && us < BREAK;
    whiteS += (white - whiteS) * Math.min(1, dt * 30);
    run += dt * (.05 + 5.5 * kick);
    var on = us > FROM && (us < TO || (S.broken && x < 2.4));
    if (cv.hidden === on) { cv.hidden = !on; if (on) size(); }
    if (on) {
      var dim = 1 - ss(.79, .9, us);   // high up the cloud stays blue and dusky, so the white chapter text reads; it turns bright as we go in
      var y = clamp((us - .24) / .96, 0, 1);
      gl.uniform2f(U.R, W, Hh); gl.uniform1f(U.T, 2.2 * y + 17 * Math.pow(y, 2.4) + run); gl.uniform1f(U.K, .04 + .3 * ss(.4, .8, us) + .66 * ss(.8, .95, us));
      gl.uniform1f(U.H, hole); gl.uniform1f(U.B, ss(.24, .4, us)); gl.uniform1f(U.F, Math.max(whiteS, .55 * ss(.9, 1, us) * (S.broken ? 0 : 1)));
      gl.uniform1f(U.S, clamp(vel * 1.6, 0, .7) * ss(.5, .75, us) * (1 - ss(1.12, 1.25, us)) + .9 * kick); gl.uniform1f(U.tm, now / 1000 % 1000);
      ['cL', 'cS', 'cD', 'cG'].forEach(function (n, j) { var c = pal(j), q = j < 2 ? dim : 0; gl.uniform3f(U[n], c[0] * (1 - .5 * q), c[1] * (1 - .38 * q), c[2] * (1 - .2 * q)); });
      cv.style.opacity = us < .3 ? ss(FROM, .3, us).toFixed(3) : '1';
      slow = dt > .026 ? slow + 1 : Math.max(0, slow - 1); if (slow > 24 && res > .5) { res *= .72; slow = 0; size(); gl.uniform2f(U.R, W, Hh); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (on || (u > FROM - .15 && u < TO) || S.open % 1 > 0) raf = requestAnimationFrame(frame); else { last = 0; us = -1; S.covered = false; hole = S.broken ? 9 : 0; }
  }
  function kick() {
    if (!ok) return; var u = depth();
    if (!raf && u > FROM - .15 && (u < TO || !S.broken)) raf = requestAnimationFrame(frame); else if (!raf && S.broken && u < CLOSE) state(u, performance.now());
  }
  function boot() {
    if (!(w.OrbitStage && w.OrbitStage.intent)) return;
    try { ok = init(); } catch (e) { ok = false; if (cv) cv.remove(); if (w.console) console.warn('clouds', e); }
    if (!ok) return; S.active = true; geom(); size();
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', function () { geom(); size(); kick(); });
    if ('ResizeObserver' in w) new ResizeObserver(geom).observe(main);
    d.addEventListener('visibilitychange', function () { if (!d.hidden) { last = 0; kick(); } });
    d.addEventListener('orbit-state', function () { if (!w.OrbitStage.intent) { ok = S.active = false; S.open = 1; cv.remove(); } });
    kick();
  }
  // after the entry, when there is time: compiling must not disturb the gate
  function soon() { setTimeout(boot, 1200); }
  if (w.__gate && !w.__gate.open && w.__gate.then) { var once = 0; w.__gate.then(function () { if (!once++) setTimeout(boot, 3400); }); }
  else if (d.readyState === 'complete') soon(); else addEventListener('load', soon, { once: true });
})();
