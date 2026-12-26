/* The lab's first screen: a NASA satellite (assets/home/sat/satellite.js) over a true-to-scale Earth, and one lever that lights up Malaysia.
   The Earth is one full-screen shader: each pixel's ray meets a 6,371 km sphere and reads NASA's maps there (assets/lab-orbit/: night lights on the top half,
   land and sea on the bottom half; asia.webp is 82-122 E, 14 S-26 N, malaysia.webp is 98.5-105.5 E, 0.5-7.5 N; mine.png marks whose lights the reactor feeds).
   Light spreads out from the plant on the Selat Melaka coast. The lens is the satellite's camera: it follows the pointer, or tours the towns by itself.
   The lever is the same lever as the reactor's further down (#nk-rods): move one and the other follows. */
(function () {
  'use strict';
  var d = document, hero = d.getElementById('satellite'), cv = d.getElementById('lo-earth'), lever = d.getElementById('lo-rods'), rx = d.getElementById('nk-rods'); if (!hero || !cv || !lever) return;
  var say = d.getElementById('lo-say'), btn = d.getElementById('lo-light'), tag = d.getElementById('lo-tag'), pct = d.getElementById('lo-pct'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover: none)').matches;
  var gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) { hero.classList.add('lo-flat'); }
  var R = 6371, PLANT = [100.82, 3.72], TOWNS = [['Kuala Lumpur', 101.69, 3.14], ['Ipoh', 101.08, 4.6], ['George Town', 100.33, 5.41], ['Kota Bharu', 102.24, 6.12], ['Kuala Terengganu', 103.13, 5.33], ['Kuantan', 103.33, 3.82], ['Melaka', 102.25, 2.2], ['Johor Bahru', 103.74, 1.49], ['Alor Setar', 100.37, 6.12], ['Seremban', 101.94, 2.73], ['Putrajaya', 101.69, 2.93], ['Klang', 101.45, 3.04], ['Cameron Highlands', 101.38, 4.47], ['Taman Negara', 102.4, 4.7], ['Kuching', 110.34, 1.55], ['Singapore', 103.82, 1.33], ['Medan', 98.67, 3.59], ['Hat Yai', 100.47, 7.01], ['Phuket', 98.39, 7.89], ['Ho Chi Minh City', 106.7, 10.78], ['Pekanbaru', 101.45, .51], ['Muar', 102.57, 2.04], ['Taiping', 100.74, 4.85], ['Batu Pahat', 102.93, 1.85], ['Kluang', 103.32, 2.03], ['Temerloh', 102.42, 3.45], ['Langkawi', 99.8, 6.35], ['my reactor', PLANT[0], PLANT[1]]], TOUR = [0, 1, 2, 3, 5, 6, 7];
  var LINES = ['Malaysia is dark. The neighbours have their own power.', 'The core is awake. The coast is first.', 'Kuala Lumpur is back.', 'Up to Ipoh, down to Melaka.', 'Penang, Kuantan, Johor Bahru.', 'The whole country! In real life it takes a lot more than one reactor.'];
  var want = 0, pow = 0, lock = 0, hot = 0, stage = -1, W = 0, H = 0, dpr = 1, t = 0, raf = 0, last = 0, vis = true, ready = false, U = {}, cam = {}, lens = { x: 0, y: 0, r: 0, tx: 0, ty: 0, on: 0, ll: null }, ptr = 0, tour = 0, tourT = 0, dive = 0, diveT = 0;
  var V = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var F = 'precision highp float;uniform vec2 uR;uniform vec3 uP,uX,uY,uZ;uniform float uF,uT,uW,uOn,uHot;uniform vec2 uS;uniform vec4 uL;uniform vec3 uLg;uniform vec3 uB;uniform vec2 uPl;uniform sampler2D uA,uM,uK;\n' +
    'const float RE=6371.;const float D=57.29578;\n' +
    'float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}\n' +
    'float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}\n' +
    'vec2 maps(vec2 g,out float mine){vec2 a=vec2((g.x-82.)/40.,(26.-g.y)/40.);vec2 b=vec2((g.x-98.5)/7.,(7.5-g.y)/7.);' +
    'vec2 ca=clamp(a,.003,.997),cb=clamp(b,.003,.997);vec2 v=vec2(texture2D(uA,vec2(ca.x,ca.y*.5)).r,texture2D(uA,vec2(ca.x,.5+ca.y*.5)).r);' +
    'vec2 w=vec2(texture2D(uM,vec2(cb.x,cb.y*.5)).r,texture2D(uM,vec2(cb.x,.5+cb.y*.5)).r);vec2 e=smoothstep(vec2(.5),vec2(.44),abs(b-.5));v=mix(v,w,e.x*e.y);' +
    'vec2 o=smoothstep(vec2(.5),vec2(.38),abs(a-.5));v.x*=o.x*o.y;mine=texture2D(uK,ca).r;return v;}\n' +
    'float lit(vec2 g,float mine){float r=length((g-uPl)*vec2(cos(g.y/D),1.))*111.;float f=n2(g*9.)*.5+n2(g*27.)*.3;float on=smoothstep(0.,1.,(uW-r-f*70.)/38.);float edge=exp(-pow((r-uW+20.)/26.,2.))*step(1.,uW);return mix(1.,on+edge*.9*on,mine);}\n' +
    'vec3 ground(vec2 g,float fine){float mine;vec2 m=maps(g,mine);float land=smoothstep(.30,.36,m.y);vec3 sea=mix(vec3(.006,.018,.052),vec3(.016,.05,.125),smoothstep(0.,.28,m.y));' +
    'vec3 c=mix(sea,mix(vec3(.028,.052,.098),vec3(.105,.165,.25),smoothstep(.36,.95,m.y)),land);c+=vec3(.05,.12,.2)*mine*land*.32;' +
    'float L=m.x*lit(g,mine);c+=vec3(1.,.70,.34)*pow(L,1.15)*1.25+vec3(1.,.93,.78)*pow(L,3.2)*1.7;' +
    'float r=length((g-uPl)*vec2(cos(g.y/D),1.))*111.;float ring=exp(-pow((r-uW)/7.,2.))*smoothstep(4.,40.,uW)*(1.-smoothstep(650.,900.,uW));c+=vec3(.25,.75,1.)*ring*(.25+.5*land)*mine;' +
    'float pk=exp(-r*r/30.)*(.35+.65*uOn)+exp(-r*r/420.)*.5*uOn;c+=mix(vec3(.25,.8,1.),vec3(1.,.25,.1),uHot)*pk*1.5;return c;}\n' +
    'void main(){vec2 q=(gl_FragCoord.xy-.5*uR)/uR.y-uS;vec3 r=normalize(uX*q.x+uY*q.y+uZ*uF);float b=dot(uP,r),cc=dot(uP,uP)-RE*RE,k=b*b-cc;vec3 c;' +
    'float peri=length(uP-r*b);' +
    'if(k>0.&&b<0.){float s=-b-sqrt(k);vec3 w=(uP+r*s)/RE;vec2 g=vec2(atan(w.z,w.x)*D,asin(clamp(w.y,-1.,1.))*D);c=ground(g,0.);float fz=1.-max(dot(w,-r),0.);c=mix(c,vec3(.10,.27,.60),pow(fz,3.4)*.72);' +
    'float cl=smoothstep(.56,.86,n2(g*.9+vec2(uT*.012,0.))*.6+n2(g*2.6+vec2(uT*.02,3.))*.4);c=mix(c,vec3(.10,.15,.25),cl*.30);}' +
    'else{float a=(peri-RE);c=vec3(.004,.008,.024)+vec3(.16,.42,.95)*exp(-max(a,0.)/34.)*.95+vec3(.5,.72,1.)*exp(-max(a,0.)/7.)*.5;vec2 sg=floor(gl_FragCoord.xy/2.);float st=step(.9986,h(sg*.731));c+=vec3(.75,.85,1.)*st*(.3+.7*h(sg+3.))*smoothstep(20.,200.,a);}' +
    // the satellite's camera: a beam, and a round lens that shows the ground enlarged, north up
    'vec2 px=gl_FragCoord.xy;if(uL.w>.01){vec2 ab=uL.xy-uB.xy;float ln=length(ab);vec2 u=ab/max(ln,1.);float al=dot(px-uB.xy,u),ac=abs(dot(px-uB.xy,vec2(-u.y,u.x)));float wd=mix(uB.z,uL.z,clamp(al/ln,0.,1.));float dl=length(px-uL.xy);' +
    'float beam=step(0.,al)*step(al,ln)*(1.-smoothstep(wd*.96,wd,ac))*step(uL.z,dl);c+=vec3(.30,.72,1.)*beam*uL.w*(.05+.07*smoothstep(.55,1.,ac/wd))*(1.-.55*al/ln);' +
    'if(dl<uL.z+3.){vec2 o=(px-uL.xy)*uLg.z;vec2 g=uLg.xy+vec2(o.x/cos(uLg.y/D),o.y)/111.;vec3 z=ground(g,1.)*1.12;float sw=fract(uT*.16)*2.4-1.2;z+=vec3(.2,.7,1.)*exp(-pow((px.y-uL.y)/uL.z-sw,2.)*260.)*.22;vec2 cr=abs(px-uL.xy);z+=vec3(1.,.82,.48)*step(min(cr.x,cr.y),.8*uR.y/900.)*step(uL.z*.07,max(cr.x,cr.y))*step(max(cr.x,cr.y),uL.z*.16);' +
    'float e=dl/uL.z;z*=1.-.45*pow(e,6.);c=mix(c,z,uL.w*(1.-smoothstep(uL.z-1.5,uL.z,dl)));c=mix(c,vec3(1.,.82,.48),uL.w*(1.-smoothstep(1.,2.6,abs(dl-uL.z+1.)))*.95);}}' +
    'c+=(h(px+uT)-.5)*.012;gl_FragColor=vec4(pow(max(c,0.),vec3(.82)),1.);}';

  function v3(lo, la, r) { lo /= 57.29578; la /= 57.29578; return [r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), r * Math.cos(la) * Math.sin(lo)]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; } function nrm(a) { var l = Math.sqrt(dot(a, a)); return [a[0] / l, a[1] / l, a[2] / l]; }
  function mix(a, b, k) { return a + (b - a) * k; } function ease(k) { return k * k * (3 - 2 * k); }
  // the view: from high over the Selat Melaka, looking north-east along the peninsula. dive: the way down to Kuala Lumpur
  function view() {
    var tall = W < H * .95, k = ease(dive), sw = calm ? 0 : Math.sin(t * .05), O = hero._view || (tall ? { lo: 101.6, la: -5.4, alt: 1500, tlo: 102, tla: 4.2, f: 1.42, x: .0, y: .012 } : { lo: 99.4, la: -5.5, alt: 1100, tlo: 102.2, tla: 4, f: 1.72, x: .19 * W / H, y: .035 });
    var P = v3(mix(O.lo + sw * .8, 101.6, k), mix(O.la + sw * .25, 2.6, k), R + mix(O.alt, 60, k)), T = v3(mix(O.tlo, 101.69, k), mix(O.tla, 3.14, k), R), up = nrm(P), z = nrm(sub(T, P)), x = nrm(cross(up, z)), y = cross(z, x); // longitude runs along +z here, so the usual cross products would mirror the map
    cam = { P: P, X: x, Y: y, Z: z, f: O.f, sx: O.x * (1 - k), sy: O.y * (1 - k) };
  }
  function project(lo, la) { var w = sub(v3(lo, la, R), cam.P), z = dot(w, cam.Z); return [W / 2 + (dot(w, cam.X) / z * cam.f + cam.sx) * H, H / 2 - (dot(w, cam.Y) / z * cam.f + cam.sy) * H]; }
  function pick(px, py) { var a = (px - W / 2) / H - cam.sx, b = (H / 2 - py) / H - cam.sy, r = nrm([0, 1, 2].map(function (i) { return cam.X[i] * a + cam.Y[i] * b + cam.Z[i] * cam.f; })), B = dot(cam.P, r), k = B * B - dot(cam.P, cam.P) + R * R; if (k < 0 || B > 0) return null; var s = -B - Math.sqrt(k), w = [0, 1, 2].map(function (i) { return (cam.P[i] + r[i] * s) / R; }); return [Math.atan2(w[2], w[0]) * 57.29578, Math.asin(w[1]) * 57.29578]; }
  function near(ll) { var b = null, m = 1e9; TOWNS.forEach(function (q) { var e = Math.hypot((q[1] - ll[0]) * Math.cos(ll[1] / 57.3), q[2] - ll[1]) * 111; if (e < m) { m = e; b = q; } }); return [b[0], m]; }

  function tell() { var s = lock > 0 ? -2 : pow < .03 ? 0 : pow < .2 ? 1 : pow < .36 ? 2 : pow < .56 ? 3 : pow < .8 ? 4 : 5; if (s !== stage) { stage = s; if (s >= 0) say.textContent = LINES[s]; hero.classList.toggle('lo-lit', s === 5); } }
  new IntersectionObserver(function (es) { d.documentElement.classList.toggle('lo-top', es[es.length - 1].isIntersecting); }, { rootMargin: '-70px 0px 0px 0px' }).observe(d.getElementById('satellite')); // the header turns to dark glass over the planet
  function face() { lever.style.setProperty('--v', lever.value + '%'); pct.textContent = lever.value + '%'; lever.setAttribute('aria-valuetext', lever.value + ' percent out'); btn.textContent = lever.value > 50 ? 'Turn it off' : 'Light up Malaysia'; }
  function set(v, quiet) { v = Math.round(v); want = v / 100; lever.value = v; face(); if (!quiet && rx && +rx.value !== v && !rx.disabled) { rx.value = v; rx.dispatchEvent(new Event('input')); } if (calm) { pow = want; tell(); frame(); } else wake(); }
  function trip() { lock = 2.8; hot = 0; stage = -2; set(0); lever.disabled = btn.disabled = true; say.textContent = 'Too far. It shut itself down, like it should.'; try { if (window.SFX && SFX.on) SFX.lock(); } catch (e) { /* fine */ } }
  lever.addEventListener('input', function () { set(+lever.value); });
  btn.addEventListener('click', function () { set(want > .5 ? 0 : 86); });
  if (rx) { rx.addEventListener('input', function () { if (lock <= 0) set(+rx.value, true); }); ['nk-auto', 'nk-scram'].forEach(function (i) { var b = d.getElementById(i); if (b) b.addEventListener('click', function () { setTimeout(function () { set(+rx.value, true); }, 0); }); }); }
  var down = d.getElementById('lo-down'); if (down) down.addEventListener('click', function (e) { e.preventDefault(); var go = function () { d.getElementById('reactor').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }; if (want < .5) set(86); if (calm || !ready) return go(); diveT = 1; wake(); setTimeout(go, 1500); setTimeout(function () { diveT = 0; dive = 0; }, 3200); });

  function step(dt) {
    t += dt; if (lock > 0) { lock -= dt; if (lock <= 0) { lever.disabled = btn.disabled = false; tell(); } }
    pow += (want - pow) * Math.min(1, dt * (want < pow ? 2.6 : .85)); if (Math.abs(want - pow) < .002) pow = want; hot = Math.max(0, hot + (pow > .955 ? dt / 2.2 : -dt)); if (hot > 1 && lock <= 0) trip(); tell();
    dive += (diveT - dive) * Math.min(1, dt * 1.9); if (dive < .001) dive = 0;
  }
  function aim(dt) {
    var S = window.SatelliteStage, a = S && S.scr, small = W < 760, r = small ? 62 : Math.min(118, H * .145), A = a ? { x: a.x, y: a.y, r: a.r } : null, idle = t - ptr > 5 || !ptr;
    if (idle) { if (t - tourT > 5.2) { tourT = t; tour = (tour + 1) % TOUR.length; } var q = TOWNS[TOUR[tour]], p = project(q[1], q[2]); lens.tx = p[0]; lens.ty = p[1]; }
    var over = !idle && A && Math.hypot(lens.tx - A.x, lens.ty - A.y) < A.r * .9, k = calm ? 1 : Math.min(1, dt * (idle ? 2.2 : 9)); if (!lens.x) { lens.x = lens.tx; lens.y = lens.ty; }
    lens.x += (lens.tx - lens.x) * k; lens.y += (lens.ty - lens.y) * k; lens.ll = pick(lens.x, lens.y); var on = lens.ll && !over && dive < .05 && S && S.eT < .5 ? 1 : 0; lens.on += (on - lens.on) * (calm ? 1 : Math.min(1, dt * 7)); lens.r = r; lens.A = A || { x: W * .3, y: H * .4, r: 60 };
    if (lens.ll) { var b = near(lens.ll); tag.style.transform = 'translate(' + lens.x.toFixed(1) + 'px,' + (small || lens.y + r + 190 > H ? lens.y - r - 40 : lens.y + r + 12).toFixed(1) + 'px) translateX(-50%)'; tag.style.opacity = lens.on; var s = b[1] < 45 ? b[0] : b[1] < 160 ? Math.round(b[1] / 10) * 10 + ' km from ' + b[0] : 'Open sea'; if (tag.textContent !== s) tag.textContent = s; if (S && S.slewTarget && !calm) S.slewTarget((lens.x / W - .3) * 1.4, (lens.y / H - .4) * 1.1); }
  }
  function draw() {
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uR, cv.width, cv.height); [['uP', 'P'], ['uX', 'X'], ['uY', 'Y'], ['uZ', 'Z']].forEach(function (k) { gl.uniform3fv(U[k[0]], cam[k[1]]); });
    gl.uniform1f(U.uF, cam.f); gl.uniform2f(U.uS, cam.sx, cam.sy); gl.uniform1f(U.uT, t % 1000); gl.uniform1f(U.uW, pow < .015 ? 0 : 30 + Math.pow(pow / .86, 1.25) * 640 + (pow > .8 ? (pow - .8) / .06 * 700 : 0)); gl.uniform1f(U.uOn, Math.min(1, pow * 3)); gl.uniform1f(U.uHot, Math.min(1, hot));
    var q = dpr; gl.uniform4f(U.uL, lens.x * q, cv.height - lens.y * q, lens.r * q, lens.on); var g = lens.ll || [101.7, 3.1]; gl.uniform3f(U.uLg, g[0], g[1], 115 / (lens.r * q)); gl.uniform3f(U.uB, lens.A.x * q, cv.height - lens.A.y * q, 5 * q); gl.uniform2f(U.uPl, PLANT[0], PLANT[1]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(dt) { if (!ready || !W) return; view(); aim(dt || .016); draw(); }
  function loop(n) { raf = 0; var dt = Math.min(.05, (n - last) / 1000 || .016); last = n; step(dt); frame(dt); if (vis && !d.hidden && !calm) raf = requestAnimationFrame(loop); }
  function wake() { if (!raf && vis && !d.hidden && !calm && ready) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function size() { var r = cv.parentNode.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(devicePixelRatio || 1, W < 760 ? 1.5 : 1.25); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); if (window.SatelliteStage && SatelliteStage.place) SatelliteStage.place(W < H * .95 ? { x: 0, y: .34, s: .66 } : { x: -.48, y: -.03, s: .74 }); if (calm) { frame(); } }
  function boot() {
    function sh(k, s) { var o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, V)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, F)); gl.linkProgram(p); gl.useProgram(p); var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); var a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ['uR', 'uP', 'uX', 'uY', 'uZ', 'uF', 'uT', 'uW', 'uOn', 'uHot', 'uS', 'uL', 'uLg', 'uB', 'uPl', 'uA', 'uM', 'uK'].forEach(function (n) { U[n] = gl.getUniformLocation(p, n); });
    return Promise.all([['asia.webp', 'uA'], ['malaysia.webp', 'uM'], ['mine.png', 'uK']].map(function (f, i) { return new Promise(function (res, rej) { var m = new Image(); m.onload = function () { gl.activeTexture(gl.TEXTURE0 + i); var x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, m); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k[0], k[1]); }); gl.uniform1i(U[f[1]], i); res(); }; m.onerror = rej; m.src = '/assets/lab-orbit/' + f[0]; }); }));
  }
  function at(e) { var r = cv.getBoundingClientRect(); lens.tx = e.clientX - r.left; lens.ty = e.clientY - r.top; if (lens.tx >= 0 && lens.ty >= 0 && lens.tx <= W && lens.ty <= H) { ptr = t || .01; if (calm) frame(); } }
  hero.addEventListener('pointermove', function (e) { if (!e.target.closest('.lo-dock,.lo-head')) at(e); }, { passive: true }); hero.addEventListener('pointerdown', function (e) { if (!e.target.closest('button,input,a,.lo-dock')) at(e); }, { passive: true });
  hero.addEventListener('pointerdown', function () { if (window.FlightLog) window.FlightLog.unlock('satellite'); }, { once: true, passive: true });
  face(); tell(); if (!gl) return;
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ready = false; }); cv.addEventListener('webglcontextrestored', function () { boot().then(function () { ready = true; wake(); }); });
  new IntersectionObserver(function (e) { vis = e[e.length - 1].isIntersecting; wake(); }).observe(hero); d.addEventListener('visibilitychange', wake); d.addEventListener('DOMContentLoaded', size); new ResizeObserver(size).observe(cv.parentNode); size();
  boot().then(function () { ready = true; hero.classList.add('lo-on'); if (calm) { step(0); frame(); setTimeout(frame, 2500); } wake(); }).catch(function (e) { hero.classList.add('lo-flat'); if (window.console) console.warn('lab orbit:', e); });
  hero._orbit = { set: set, state: function () { return { pow: pow, want: want, lens: lens, W: W, H: H }; } };
})();
