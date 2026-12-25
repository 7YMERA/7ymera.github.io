/* sfx.js: the site's sound, all synthesised in the browser (Web Audio only, no audio files, no libraries).
   Off until the visitor asks (autoplay rules); the header meter button #sfx-btn switches it, hover or focus it for a volume popover.

   THE SCORE: "Night Drive over Kuala Lumpur", a through-composed piece of about 3 minutes 40 seconds that loops:
     Intro (8 bars) > A (16) > B (16) > Bridge (8) > A' (16) > Outro (8)     (72 bars, tempo 88 / 80 / 70 BPM by time of day)
   Harmony is written per mood (day / golden hour / night) and voice-led by search, so each chord moves the pad the shortest way.
   One 4-bar motif returns and develops: stated in A, ornamented, shifted up in B, inverted, stretched to double length in the bridge,
   doubled in a third in A', and reduced to its head in the intro and outro. A counter-line fills the gaps in B and A'.
   Layers: gliding saw pad, sub, walking bass, FM electric piano arpeggio, glass lead, bells, synthesised kick / brushed hat / rim and clap
   (they come in and leave with the form), a sidechain duck on every kick, a city-hum noise bed at night, a train in the bridge.
   Chain: instruments > buses > (duck) > mix > saturation > tape wow and flutter > shelf > compressor > limiter > fade > soft clip.
   Sends: one long generated reverb and a ping-pong delay that follows the tempo.

   THE FRONT PAGE is one piece: the gate, the logo and the orbit are in E and share one pad (the orbit only opens it up). The descent is played by the
   scroll (diveStep): the old orbit notes as a running line, bass and drums that build, chords that climb E C#m A B C#, and the city drops in on the
   beat a whole step higher, in F# (HOMEKEY). Its signature is three station chimes, E B F# (sig, ding), moved to the chord of the moment: as the logo sets, on arriving at 408 km, on landing in KL,
   and now and then in between. Since 26 Dec the old hyperdrive jingle leads the intro and the rest follows its pitch: the press, the signature, each new orbit
   chord and the dive all ring with its glass bell (glassBell, echoJingle) around E6 to F#7.

   TIME OF DAY: the `scenetime` event (detail.t 0 day, 1 golden hour, 2 night) morphs harmony (open major 9ths, warm suspensions, minor 9ths),
   tempo, brightness, bass depth, reverb and the city hum. PAGE: loudest and busiest during the 3D flight (#enter), quieter under reading.

   Scheduling is a lookahead clock (setTimeout plus AudioContext.currentTime). The whole engine takes a context, so the same code renders
   offline: with ?sfxdebug, SFX.render(seconds, {T:2}) returns an AudioBuffer (see tools in the sound agent's notes).

   Public API (kept from the old sfx.js, also on window.SFX): on, toggle, beep, tick, glyph, lock, done, chime, ripple, _train; new: set, volume, state. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, Ctx = window.AudioContext || window.webkitAudioContext, OCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  var btn = d.getElementById('sfx-btn');
  var DEBUG = /[?&]sfxdebug/.test(location.search);

  /* ================= theory ================= */
  var NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function pcOf(n) { var p = NOTE[n.charAt(0)]; if (n.charAt(1) === 'b') p -= 1; else if (n.charAt(1) === '#') p += 1; return (p + 12) % 12; }
  var Q = {
    maj9: [0, 4, 7, 11, 14], m9: [0, 3, 7, 10, 14], maj7s11: [0, 4, 7, 11, 18], m11: [0, 3, 7, 10, 17], '69': [0, 4, 7, 9, 14],
    sus4: [0, 5, 7, 10, 14], m7: [0, 3, 7, 10], add9: [0, 4, 7, 14], sus2: [0, 2, 7, 9], '7sus': [0, 5, 7, 10, 13]
  };
  function chord(s) { var p = s.split(':'); return { r: pcOf(p[0]), q: Q[p[1]], name: p[0] + p[1] }; }
  // mood 0 day, 1 golden hour, 2 night. Every mood has the same number of chords (two bars each) so the form never moves.
  var PROG = {
    intro: ['C:maj9 F:maj9 C:maj9 G:69', 'C:add9 F:sus2 C:add9 G:sus4', 'A:m9 F:maj7s11 A:m9 E:m11'],
    A: ['C:maj9 E:m7 F:maj9 G:69 A:m9 D:m9 F:maj9 G:sus4', 'C:add9 G:sus4 A:m11 F:maj9 C:add9 F:sus2 D:m11 G:sus4', 'A:m9 F:maj7s11 C:maj9 E:m11 A:m9 F:maj9 D:m9 E:7sus'],
    B: ['F:maj9 G:69 E:m7 A:m9 D:m9 G:sus4 C:maj9 F:maj7s11', 'F:maj7s11 C:add9 D:m11 G:sus4 A:m11 F:sus2 G:sus4 C:sus2', 'D:m9 Bb:maj7s11 F:maj9 G:sus4 A:m9 Bb:maj7s11 D:m11 E:7sus'],
    bridge: ['F:maj9 E:m7 D:m9 G:sus4', 'F:sus2 A:m11 D:m11 G:sus4', 'F:maj7s11 D:m11 Bb:maj7s11 E:7sus'],
    outro: ['F:maj9 E:m7 F:maj9 C:maj9', 'F:sus2 G:sus4 F:sus2 C:add9', 'F:maj7s11 E:m11 D:m9 A:m9']
  };
  var FORM = [
    { n: 'Intro', p: 'intro', b: 8 }, { n: 'A', p: 'A', b: 16 }, { n: 'B', p: 'B', b: 16 },
    { n: 'Bridge', p: 'bridge', b: 8 }, { n: "A'", p: 'A', b: 16 }, { n: 'Outro', p: 'outro', b: 8 }
  ];
  var TOTAL = 0; FORM.forEach(function (s) { s.s0 = TOTAL; TOTAL += s.b; });
  var TRACK_ID = (function () {
    var p = (location.pathname || '/').toLowerCase();
    if (p.indexOf('/portfolio') === 0 || p.indexOf('/resume') === 0) return 'portfolio';
    if (p.indexOf('/play') === 0) return 'play';
    if (p.indexOf('/lab') === 0) return 'lab';
    if (p.indexOf('/notes') === 0) return 'notes';
    if (p.indexOf('/sites') === 0) return 'sites';
    if (p.indexOf('/story') === 0) return 'story';
    if (p.indexOf('/buildings') === 0) return 'build';
    return 'home';
  })();
  var TRACK_META = {
    home:      { title: 'Night Drive over KL',     sub: 'Cosmic skyline score · 70–88 bpm' },
    portfolio: { title: 'Executive Lounge · KLCC', sub: 'Warm Neo-Soul Rhodes · 78 bpm' },
    play:      { title: 'Arcade Pulse · 124 BPM',  sub: 'Retro Chiptune × Synthwave' },
    lab:       { title: 'The Grid · Lab Pulse',    sub: 'Dark analog sci-fi synth · 118 bpm' },
    notes:     { title: 'Quiet Study · 64 BPM',    sub: 'Felt piano & warm ambient air' },
    sites:     { title: 'Next Stop · 104 BPM',     sub: 'Rolling train groove & station chimes' },
    story:     { title: 'Version History · 92 BPM', sub: 'Starts as one chip voice, ends as a band' },
    build:     { title: 'Kota Lama · 84 BPM',       sub: 'Bronze bells, hand drums & old brick' }
  };
  var TAB_PROG = {
    portfolio: 'D:m9 G:69 C:maj9 A:m11 F:maj9 E:m7 D:m9 G:sus4'.split(' ').map(chord),
    play:      'A:m9 F:maj9 C:maj9 G:69 D:m9 F:maj9 G:sus4 E:7sus'.split(' ').map(chord),
    lab:       'D:m9 Bb:maj9 F:maj9 C:add9 D:m9 G:m9 Bb:maj9 A:7sus'.split(' ').map(chord),
    notes:     'C:maj9 A:m9 F:maj9 G:69 E:m7 A:m9 D:m9 G:sus4'.split(' ').map(chord),
    sites:     'E:maj9 C#:m9 A:maj9 B:sus4 E:maj9 G#:m7 A:maj9 B:69'.split(' ').map(chord),
    story:     'G:maj9 D:69 E:m9 C:maj9 G:add9 B:m7 C:maj9 D:sus4'.split(' ').map(chord),
    build:     'A:m9 F:maj9 C:add9 G:sus4 A:m9 D:m9 F:maj9 E:7sus'.split(' ').map(chord)
  };
  var HOMEKEY = 6;   // the city score is written in C (A minor) and sounds in F# (D# minor): a lift of a whole step over the orbit, set up by the dive's last chord
  var progCache = {};
  function progOf(name, mood) { var k = name + mood; return progCache[k] || (progCache[k] = PROG[name][mood].split(' ').map(function (c) { var h = chord(c); h.r = (h.r + HOMEKEY) % 12; h.name = h.name + '+' + HOMEKEY; return h; })); }
  function locate(bar) { var b = ((bar % TOTAL) + TOTAL) % TOTAL; for (var i = 0; i < FORM.length; i++) if (b < FORM[i].s0 + FORM[i].b) return { seg: FORM[i], bo: b - FORM[i].s0, i: i }; }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function lerp(a, b, x) { return a + (b - a) * x; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function rngFor(seed) { var s = (seed * 2654435761) >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  // voice leading: four upper voices, every chord tone present once, smallest total movement from the previous voicing
  var VR = [[52, 66], [57, 71], [62, 76], [66, 81]];
  function voice(ch, prev, up) {   // up: moves the whole register, in semitones
    var tones = [], i;
    ch.q.slice(1).forEach(function (iv) { var p = (ch.r + iv) % 12; if (tones.indexOf(p) < 0) tones.push(p); });
    if (tones.length < 4) tones.push(ch.r);
    var cand = VR.map(function (r) { var a = []; for (var m = r[0] + (up || 0); m <= r[1] + (up || 0); m++) if (tones.indexOf(m % 12) >= 0) a.push(m); return a; });
    prev = prev || [55, 60, 64, 69];
    var best = null, bc = 1e9;
    cand[0].forEach(function (a) { cand[1].forEach(function (b) { if (b < a + 2) return; cand[2].forEach(function (c) { if (c < b + 2) return; cand[3].forEach(function (e) {
      if (e < c + 2) return;
      var u = {}; u[a % 12] = u[b % 12] = u[c % 12] = u[e % 12] = 1; if (Object.keys(u).length < Math.min(4, tones.length)) return;
      var cost = Math.abs(a - prev[0]) + Math.abs(b - prev[1]) + Math.abs(c - prev[2]) + 1.6 * Math.abs(e - prev[3]) + (e - c > 9 ? 3 : 0) + (b - a > 9 ? 2 : 0);
      if (cost < bc) { bc = cost; best = [a, b, c, e]; }
    }); }); }); });
    return best || prev;
  }

  // the motif, in steps of a sixteenth over four bars; pitches are indexes into a C pentatonic (A minor pentatonic) ladder
  var P = [57, 60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84].map(function (m) { return m + HOMEKEY; });
  var CALL = [[0, 5, 6], [6, 4, 2], [8, 3, 4], [12, 4, 4], [16, 5, 8], [24, 6, 4], [28, 5, 4]];
  var RESP = [[32, 5, 4], [36, 4, 2], [38, 3, 2], [40, 2, 6], [46, 1, 2], [48, 2, 14]];
  var motifCache = {};
  function motif(kind) {
    if (motifCache[kind]) return motifCache[kind];
    var base = CALL.concat(RESP), out;
    function m(a, f) { return a.map(f); }
    if (kind === 'head') out = m(CALL.slice(0, 4), function (n) { return [n[0], P[n[1]], n[2]]; });
    else if (kind === 'dev1') out = m(base, function (n) { return [n[0], P[clamp(n[1] + 2, 0, 11)], n[2]]; });
    else if (kind === 'dev2') out = m(base, function (n) { return [n[0], P[clamp(10 - n[1], 0, 11)], n[2]]; });
    else if (kind === 'aug') out = m(base, function (n) { return [n[0] * 2, P[n[1]] - 12, n[2] * 2]; });
    else if (kind === 'motif2') { out = []; base.forEach(function (n) { if (n[2] >= 6) { out.push([n[0], P[n[1]], n[2] - 2]); out.push([n[0] + n[2] - 2, P[clamp(n[1] + 1, 0, 11)], 1]); out.push([n[0] + n[2] - 1, P[n[1]], 1]); } else out.push([n[0], P[n[1]], n[2]]); }); }
    else out = m(base, function (n) { return [n[0], P[n[1]], n[2]]; });
    return (motifCache[kind] = out);
  }

  /* ================= shared buffers: noise and reverb impulses, generated once ================= */
  var bufCache = {};
  function sharedBuffers(ac) {
    var rate = ac.sampleRate, B = bufCache[rate]; if (B) return B;
    B = bufCache[rate] = {}; var i, last = 0;
    B.white = ac.createBuffer(1, rate * 2, rate); var wd = B.white.getChannelData(0);
    for (i = 0; i < wd.length; i++) wd[i] = Math.random() * 2 - 1;
    B.brown = ac.createBuffer(1, rate * 6, rate); var bd = B.brown.getChannelData(0);
    for (i = 0; i < bd.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; bd[i] = last * 3.5; }
    // Main reverb: a long, dark, wide impulse. 3.4 s (was 6.4 s: the old tail sat below -40 dB for its last two seconds, and
    // convolution cost is linear in length). Same recipe, decay shape rescaled so the first second matches the old one within ~1.5 dB,
    // and the damping is a little darker. Pre-delay, a few early taps, then a tail that darkens as it decays.
    B.ir = impulse(ac, 3.4, .6, .04, .45, 1.5, .8, 3.0, true);
    // Shared brighter reverb for the airy zones and the cues: 3.0 s (was 5 s)
    B.irE = impulse(ac, 3.0, .85, .15, .5, 1.4, .8, 2.0, false);
    return B;
  }
  function impulse(ac, len, k0, k1, kp, ea, eb, gain, taps) {
    var rate = ac.sampleRate, n = Math.floor(rate * len), buf = ac.createBuffer(2, n, rate), pre = taps ? Math.floor(rate * .028) : 0;
    for (var c = 0; c < 2; c++) {
      var ch = buf.getChannelData(c), lp = 0;
      for (var i = pre; i < n; i++) { var t = (i - pre) / n, k = lerp(k0, k1, Math.pow(t, kp)); lp += ((Math.random() * 2 - 1) - lp) * k; ch[i] = lp * Math.pow(1 - t, ea) * Math.exp(-t * eb) * gain; }
      if (taps) [.011, .017, .023, .031, .043, .057].forEach(function (s, j) { var p = Math.floor(rate * (.028 + s + c * .0037)); ch[p] += (j % 2 ? -.5 : .6) * (1 - j * .1); });
    }
    return buf;
  }
  /* a gated noise loop: a fresh source is started when its zone becomes audible and faded out then stopped when it is not,
     so silent zones cost nothing. `head` is the first node of the chain the source feeds. */
  function mkLoop(ac, buf, head, span) {
    var L = { on: false, src: null, sg: ac.createGain() }; L.sg.gain.value = 0; L.sg.connect(head);
    L.start = function (t) {
      if (L.on) return; L.on = true; var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(L.sg); L.src = s;
      L.sg.gain.cancelScheduledValues(t); L.sg.gain.setValueAtTime(0, t); L.sg.gain.linearRampToValueAtTime(1, t + .04); s.start(t, Math.random() * (span || 1));
    };
    L.stop = function (t) {
      if (!L.on) return; L.on = false; var s = L.src; L.src = null;
      L.sg.gain.cancelScheduledValues(t); L.sg.gain.setValueAtTime(L.sg.gain.value, t); L.sg.gain.linearRampToValueAtTime(0, t + .05);
      try { s.stop(t + .08); } catch (e) {} s.onended = function () { try { s.disconnect(); } catch (e) {} };
    };
    return L;
  }

  /* ================= the engine (works on a realtime or an offline context) ================= */
  function Engine(ac, env, opts) {
    opts = opts || {};
    var rate = ac.sampleRate, E = {}, live = 0, MAXLIVE = opts.maxLive || 30, dlive = 0, DMAX = opts.power ? 40 : 1e9;   // dlive: drum one-shots in flight (offline renders have no onended while building, so no cap there)
    function g(v) { var n = ac.createGain(); n.gain.value = v; return n; }
    function flt(type, f, q) { var n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q != null) n.Q.value = q; return n; }
    function pan(v) { if (!ac.createStereoPanner) return g(1); var p = ac.createStereoPanner(); p.pan.value = v; return p; }
    function osc(type, f) { var o = ac.createOscillator(); o.type = type; o.frequency.value = f; return o; }

    /* buffers: built once per page and sample rate (see sharedBuffers), never per engine */
    var SB = sharedBuffers(ac), white = SB.white, brown = SB.brown, ir = SB.ir, i;

    /* master chain */
    var mix = g(1), preSat = g(1), sat = ac.createWaveShaper(), curve = new Float32Array(2048);
    for (i = 0; i < 2048; i++) { var x = i / 1024 - 1; curve[i] = Math.tanh(1.7 * x) / Math.tanh(1.7); }
    sat.curve = curve; sat.oversample = '2x';
    var satTrim = g(.3), tape = ac.createDelay(.05); tape.delayTime.value = .014;
    [[.55, .00065], [6.2, .00004], [.13, .00045]].forEach(function (p) { var o = osc('sine', p[0]), og = g(p[1]); o.connect(og); og.connect(tape.delayTime); o.start(); });
    var hp = flt('highpass', 28, .7), shelf = flt('highshelf', 8500); shelf.gain.value = -3.5;
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -22; comp.knee.value = 14; comp.ratio.value = 3; comp.attack.value = .03; comp.release.value = .28;
    var lim = ac.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .002; lim.release.value = .09;
    mix.connect(preSat); preSat.connect(sat); sat.connect(satTrim); satTrim.connect(tape); tape.connect(hp); hp.connect(shelf); shelf.connect(comp); comp.connect(lim);
    var outG = g(1); lim.connect(outG); E.out = outG;

    /* routing */
    var ctxG = g(env.ctx), cityLP = flt('lowpass', 20000, .5), cityZ = g(0); ctxG.connect(cityLP); cityLP.connect(cityZ); cityZ.connect(mix);
    var duck = g(1); duck.connect(ctxG);
    var conv = ac.createConvolver(); conv.buffer = ir; var revRet = g(.55); conv.connect(revRet); revRet.connect(ctxG);
    var dIn = g(1), dL = ac.createDelay(2), dR = ac.createDelay(2), fbL = g(.4), fbR = g(.4), lpL = flt('lowpass', 2600), lpR = flt('lowpass', 2600), pL = pan(-.8), pR = pan(.8), dRet = g(.6);
    dIn.connect(dL); dL.connect(pL); dR.connect(pR); dL.connect(lpL); lpL.connect(fbL); fbL.connect(dR); dR.connect(lpR); lpR.connect(fbR); fbR.connect(dL); pL.connect(dRet); pR.connect(dRet); dRet.connect(ctxG);
    function bus(rev, dly) {
      var b = { in: g(1) }, dry = g(1); b.in.connect(dry); dry.connect(duck);
      if (rev) { b.r = g(rev); b.in.connect(b.r); b.r.connect(conv); }
      if (dly) { b.d = g(dly); b.in.connect(b.d); b.d.connect(dIn); }
      return b;
    }
    var bPad = bus(.5, .06), bBass = bus(.02, 0), bKeys = bus(.42, .34), bLead = bus(.55, .46), bAir = bus(.9, .1);
    var bDr = g(.72); bDr.connect(ctxG); var drRev = g(.3); bDr.connect(drRev); drRev.connect(conv);
    var STEMS = { pad: { n: bPad.in, base: 1, on: true }, bass: { n: bBass.in, base: 1, on: true }, keys: { n: bKeys.in, base: 1, on: true }, lead: { n: bLead.in, base: 1, on: true }, air: { n: bAir.in, base: 1, on: true }, drums: { n: bDr, base: .72, on: true } };
    E.stems = function () { var o = {}; for (var k in STEMS) o[k] = STEMS[k].on; return o; };
    E.setStem = function (k, v, t) { var s = STEMS[k]; if (!s) return; s.on = !!v; var p = s.n.gain, now = t || ac.currentTime; p.cancelScheduledValues(now); p.setTargetAtTime(s.on ? s.base : .0001, now, .04); };
    function duckAt(t, depth) { var p = duck.gain; p.setValueAtTime(1, t); p.linearRampToValueAtTime(1 - depth, t + .012); p.setTargetAtTime(1, t + .012, .115); }

    /* pad: four voices, two detuned saws each, one slow filter, gliding between voicings; swell layer for the flight */
    var padF = flt('lowpass', 1400, .55), padSw = g(.085), padV = [];
    padF.connect(padSw); padSw.connect(bPad.in);
    var lfo = osc('sine', .045), lg = g(420); lfo.connect(lg); lg.connect(padF.frequency); lfo.start();
    [-.55, -.2, .2, .55].forEach(function (pv, v) {
      var a = osc('sawtooth', 220), b = osc('sawtooth', 220), va = g(.2), vb = g(.2), pa = pan(clamp(pv - .42, -1, 1)), pb = pan(clamp(pv + .42, -1, 1)); a.detune.value = -8; b.detune.value = 8;
      a.connect(va); va.connect(pa); pa.connect(padF); b.connect(vb); vb.connect(pb); pb.connect(padF); a.start(); b.start(); padV.push([a, b]);
    });
    var sub = osc('sine', 55), subG = g(.1); sub.connect(subG); subG.connect(bBass.in); sub.start();
    var swF = flt('lowpass', 900, .4), swG = g(.0), swO = []; swF.connect(swG); swG.connect(bAir.in);
    [0, 1, 2].forEach(function (k) { var o = osc('sawtooth', 110), o2 = osc('sawtooth', 110); o.detune.value = -9 + k * 3; o2.detune.value = 9 - k * 3; o.connect(swF); o2.connect(swF); o.start(); o2.start(); swO.push([o, o2]); });
    // city: distant traffic (brown noise, low pass) and a faint breathing "air" band
    var humF = flt('lowpass', 170), humG = g(0), humL = mkLoop(ac, brown, humF, 5); humF.connect(humG); humG.connect(ctxG);
    var cityF = flt('bandpass', 1500, .45), cityG = g(0), cl = osc('sine', .09), clg = g(.5), cgate = g(.5), cityL = mkLoop(ac, white, cityF, 1.5);
    cityF.connect(cgate); cl.connect(clg); clg.connect(cgate.gain); cgate.connect(cityG); cityG.connect(ctxG); cl.start();

    function padTo(t, vl, glide) { for (var v = 0; v < 4; v++) { var f = hz(vl[v]); padV[v][0].frequency.setTargetAtTime(f, t, glide); padV[v][1].frequency.setTargetAtTime(f, t, glide); } }
    function swTo(t, root, glide) { [0, 7, 16].forEach(function (iv, k) { var f = hz(root + 12 + iv); swO[k][0].frequency.setTargetAtTime(f, t, glide); swO[k][1].frequency.setTargetAtTime(f, t, glide); }); }

    /* instruments (all take an explicit time) — tuned for a lush cosmic-cinematic Kuala Lumpur skyline vibe */
    function epiano(t, m, vel, pn, dur, b, soft) {
      if (live > MAXLIVE) return; live++; var f = hz(m), cr = osc('triangle', f), md = osc('sine', f * 2), mg = g(0), tn = osc('sine', f * 3), tg = g(0), e = g(0), p = pan(pn);
      var idx = f * (soft ? .45 : .95) * (.5 + .5 * (1 - env.T / 2.6)) * (.5 + vel);
      mg.gain.setValueAtTime(idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, idx * .05), t + .32);
      tg.gain.setValueAtTime(.09 * vel, t); tg.gain.exponentialRampToValueAtTime(.0004, t + .22);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .24, t + .004); e.gain.exponentialRampToValueAtTime(vel * .08, t + .42); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      md.connect(mg); mg.connect(cr.frequency); cr.connect(e); tn.connect(tg); tg.connect(e); e.connect(p); p.connect(b.in);
      cr.onended = function () { live--; }; cr.start(t); md.start(t); tn.start(t); cr.stop(t + dur + .05); md.stop(t + dur + .05); tn.stop(t + .28);
    }
    var vib = osc('sine', 4.6), vibG = g(7); vib.connect(vibG); vib.start();
    function lead(t, m, dur, vel, pn) {
      if (live > MAXLIVE) return; live++; var f = hz(m), a = osc('sawtooth', f), b = osc('triangle', f * 2), bg = g(.16), lp = flt('lowpass', 620, .85), e = g(0), p = pan(pn || 0);
      a.detune.value = -7; b.detune.value = 7; var br = 1200 + 2800 * (1 - env.T / 2.4);
      lp.frequency.setValueAtTime(br * .38, t); lp.frequency.linearRampToValueAtTime(br, t + .22); lp.frequency.linearRampToValueAtTime(br * .55, t + dur);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .21, t + .07); e.gain.setTargetAtTime(vel * .16, t + .09, .55); e.gain.setTargetAtTime(0, t + dur, .26);
      vibG.connect(a.detune); vibG.connect(b.detune); a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(e); e.connect(p); p.connect(bLead.in);
      a.onended = function () { live--; try { vibG.disconnect(a.detune); vibG.disconnect(b.detune); } catch (x) {} }; a.start(t); b.start(t); a.stop(t + dur + 1.4); b.stop(t + dur + 1.4);
    }
    function bell(t, m, vel, pn, dur, b) {
      if (live > MAXLIVE) return; live++; var f = hz(m), e = g(0), p = pan(pn); dur = dur || 3.4;
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .18, t + .006); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      [1, 2, 3.01].forEach(function (r, k) { var o = osc('sine', f * r), og = g([1, .35, .12][k]); o.connect(og); og.connect(e); if (k === 0) o.onended = function () { live--; }; o.start(t); o.stop(t + dur + .1); });
      e.connect(p); p.connect(b ? b.in : bKeys.in);
    }
    function bassNote(t, m, dur, vel) {
      if (live > MAXLIVE) return; live++; var f = hz(m), a = osc('sawtooth', f), s = osc('sine', f * .5), sg = g(.55), lp = flt('lowpass', 340 + 420 * (1 - env.T / 2), .7), e = g(0);
      lp.frequency.setValueAtTime(680, t); lp.frequency.exponentialRampToValueAtTime(260 + 260 * (1 - env.T / 2), t + .28);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .26, t + .01); e.gain.setTargetAtTime(vel * .16, t + .02, .14); e.gain.setTargetAtTime(0, t + dur, .07);
      a.connect(lp); s.connect(sg); sg.connect(e); lp.connect(e); e.connect(bBass.in); a.onended = function () { live--; }; a.start(t); s.start(t); a.stop(t + dur + .45); s.stop(t + dur + .45);
    }
    // Portfolio & Notes: warm felt piano / mellow Rhodes voice
    function felt(t, m, dur, vel, pn, busOut) {
      if (live > MAXLIVE) return; live++; var f = hz(m), a = osc('sine', f), b = osc('triangle', f * 2), bg = g(.14), lp = flt('lowpass', 1500, .5), e = g(0), p = pan(pn || 0);
      lp.frequency.setValueAtTime(1900, t); lp.frequency.exponentialRampToValueAtTime(520, t + dur * .85);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .22, t + .009); e.gain.exponentialRampToValueAtTime(vel * .06, t + Math.min(.6, dur * .5)); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(e); e.connect(p); p.connect((busOut || bKeys).in);
      a.onended = function () { live--; }; a.start(t); b.start(t); a.stop(t + dur + .06); b.stop(t + dur + .06);
    }
    // Play / Arcade: crisp 8-bit/16-bit square chiptune voice
    function chip(t, m, dur, vel, pn, busOut, wave) {
      if (live > MAXLIVE) return; live++; var f = hz(m), o = osc(wave || 'square', f), lp = flt('lowpass', 3600, .9), e = g(0), p = pan(pn || 0);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .14, t + .003); e.gain.setTargetAtTime(vel * .08, t + .01, .06); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      o.connect(lp); lp.connect(e); e.connect(p); p.connect((busOut || bKeys).in);
      o.onended = function () { live--; }; o.start(t); o.stop(t + dur + .04);
    }
    // Lab / The Grid: fat detuned dual-saw Moog analog bass & arp pulse (warm resonant filter, zero harshness)
    function tronPulse(t, m, dur, vel, cut, pn, busOut) {
      if (live > MAXLIVE) return; live++; var f = hz(m), a = osc('sawtooth', f), b = osc('sawtooth', f), lp = flt('lowpass', cut || 900, 3.1), e = g(0), p = pan(pn || 0);
      a.detune.value = -9; b.detune.value = 9;
      lp.frequency.setValueAtTime((cut || 900) * 1.9, t); lp.frequency.exponentialRampToValueAtTime(Math.max(180, (cut || 900) * .38), t + Math.max(.09, dur * .85));
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .16, t + .005); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      a.connect(lp); b.connect(lp); lp.connect(e); e.connect(p); p.connect((busOut || bBass).in);
      a.onended = function () { live--; }; a.start(t); b.start(t); a.stop(t + dur + .05); b.stop(t + dur + .05);
    }
    function noiseHit(t, dur, dest, filt, vol, atk) {
      var s = ac.createBufferSource(); s.buffer = white; var e = g(0); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + (atk || .002)); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      s.connect(e); e.connect(filt || dest); if (filt) filt.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + .02);
    }
    var hatF = flt('highpass', 7200, .5), hatG = g(1), hatP = pan(.22); hatF.connect(hatG); hatG.connect(hatP); hatP.connect(bDr);
    var hatB = flt('bandpass', 10200, .85); hatB.connect(hatF);
    function hat(t, vel, open) { if (dlive > DMAX) return; dlive++; var s = ac.createBufferSource(); s.buffer = white; var e = g(0); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .2, t + .005); e.gain.exponentialRampToValueAtTime(.0002, t + (open ? .24 : .05)); s.connect(e); e.connect(hatB); s.onended = function () { dlive--; }; s.start(t, Math.random() * 1.5); s.stop(t + (open ? .28 : .09)); }
    var clapF = flt('bandpass', 1500, .9), clapG = g(1); clapF.connect(clapG); clapG.connect(bDr); clapG.connect(drRev);
    function clap(t, vel) { if (dlive > DMAX) return; dlive++; [0, .011, .022].forEach(function (o, k) { var s = ac.createBufferSource(); s.buffer = white; var e = g(0); e.gain.setValueAtTime(0, t + o); e.gain.linearRampToValueAtTime(vel * .24, t + o + .002); e.gain.exponentialRampToValueAtTime(.0002, t + o + (k === 2 ? .2 : .02)); s.connect(e); e.connect(clapF); if (k === 2) s.onended = function () { dlive--; }; s.start(t + o, Math.random() * 1.5); s.stop(t + o + .24); }); }
    function rim(t, vel) { if (dlive > DMAX) return; dlive++; var o = osc('triangle', 1750), e = g(0), bp = flt('bandpass', 2400, 2); o.frequency.setValueAtTime(1750, t); o.frequency.exponentialRampToValueAtTime(1180, t + .04); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .16, t + .001); e.gain.exponentialRampToValueAtTime(.0002, t + .07); o.connect(bp); bp.connect(e); e.connect(bDr); e.connect(drRev); o.onended = function () { dlive--; }; o.start(t); o.stop(t + .1); }
    function kick(t, vel) {
      if (dlive > DMAX) return; dlive++; var o = osc('sine', 155), e = g(0); o.frequency.setValueAtTime(155, t); o.frequency.exponentialRampToValueAtTime(42, t + .12);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .66, t + .003); e.gain.exponentialRampToValueAtTime(.0003, t + .46); o.connect(e); e.connect(bDr); o.onended = function () { dlive--; }; o.start(t); o.stop(t + .49);
      var cf = flt('highpass', 2200); noiseHit(t, .01, bDr, cf, vel * .05); duckAt(t, .56 * vel);
    }
    function riser(t, dur) {
      var s = ac.createBufferSource(); s.buffer = white; s.loop = true; var bp = flt('bandpass', 300, 1.2), e = g(0);
      bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(7200, t + dur); bp.Q.setValueAtTime(1.2, t); bp.Q.linearRampToValueAtTime(.5, t + dur);
      e.gain.setValueAtTime(.0002, t); e.gain.exponentialRampToValueAtTime(.2 * (.6 + env.flight * .5), t + dur); e.gain.linearRampToValueAtTime(0, t + dur + .06);
      s.connect(bp); bp.connect(e); e.connect(bAir.in); s.start(t); s.stop(t + dur + .1);
    }
    function impact(t, vel) {
      var o = osc('sine', 78), e = g(0); o.frequency.exponentialRampToValueAtTime(34, t + .9); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .5, t + .01); e.gain.exponentialRampToValueAtTime(.0003, t + 1.6); o.connect(e); e.connect(bBass.in); o.start(t); o.stop(t + 1.7);
      var cf = flt('lowpass', 2400); noiseHit(t, 1.8, bAir.in, cf, vel * .2, .01);
    }
    function train(t, dur, dirn) {
      var s = ac.createBufferSource(); s.buffer = white; s.loop = true; var bp = flt('bandpass', 260, 1.4), e = g(.0002), p = pan(-.9 * dirn);
      bp.frequency.setValueAtTime(260, t); bp.frequency.exponentialRampToValueAtTime(900, t + dur * .5); bp.frequency.exponentialRampToValueAtTime(240, t + dur);
      e.gain.setValueAtTime(.0002, t); e.gain.exponentialRampToValueAtTime(.07, t + dur * .5); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      if (p.pan) { p.pan.setValueAtTime(-.9 * dirn, t); p.pan.linearRampToValueAtTime(.9 * dirn, t + dur); }
      s.connect(bp); bp.connect(e); e.connect(p); p.connect(bAir.in); s.start(t); s.stop(t + dur + .1);
      for (var k = 0; k * .17 < dur; k++) { var en = Math.sin(Math.PI * k * .17 / dur), cf = flt('bandpass', 1500, 3); noiseHit(t + k * .17, .04, bAir.in, cf, .05 * en * en + .001); }
    }


    /* ================= ZONES: glass (airy bed), cosmos (orbit), city (the score) + one-shot cues ================= */
    var hasZones = opts.zones !== false;
    var zlog = [], zconn = { g: hasZones, c: hasZones, y: true };
    function act(z, t) {
      if (!hasZones && z !== 'y') return false;
      var cur = false, off = -1;
      for (var k = 0; k < zlog.length; k++) { var ev = zlog[k]; if (ev.t > t + .001) break; if (ev.z === z) cur = true; else if (cur) { cur = false; off = ev.t + ev.tc * 5 + .5; } }
      return cur || t < off;
    }
    // a shared, brighter reverb for the airy zones and the cues (on non-zone pages, reuse main conv to save a full stereo ConvolverNode)
    var convE = conv;
    if (hasZones) {
      var irE = SB.irE;
      convE = ac.createConvolver(); convE.buffer = irE; var eRet = g(.7); convE.connect(eRet); eRet.connect(mix);
    }
    function zbus(rev) { var z = { src: g(1), zin: g(0) }; z.src.connect(z.zin); z.zin.connect(mix); z.rs = g(rev); z.zin.connect(z.rs); z.rs.connect(convE); return z; }
    var Zc = hasZones ? zbus(.8) : null, Zg = hasZones ? zbus(1) : null;
    var zNode = { g: Zg ? Zg.zin : null, c: Zc ? Zc.zin : null, y: cityZ }, zLevel = { g: 1.55, c: .62, y: 1 };
    var Cue = g(1.5), cueRev = g(.45); Cue.connect(mix); Cue.connect(cueRev); cueRev.connect(convE);
    /* the ding: a station chime, the kind that comes before an announcement on a KL platform. A struck metal bar (vibraphone tuning: 1, 4, 10), a soft
       felt hit, a warm body, no pitch slide (the owner found the bent-glass one too sci-fi), and two quick reflections off a concourse wall */
    function ding(t, m, vel, pn, dur, dest) {
      if (live > MAXLIVE + 14) return; live++;   // the signature goes first when voices run short
      var f = hz(m), out = g(1), p = pan((pn || 0) * .6); dur = dur || 3;
      [['sine', 1, .15, 1], ['triangle', 1, .05, .45], ['sine', .5, .04, .6], ['sine', 4, .03, .2], ['sine', 10, .007, .035]].forEach(function (q, j) {
        if (f * q[1] > 12000) return;
        var o = osc(q[0], f * q[1]), e = g(0), len = dur * q[3];
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * q[2], t + .003); e.gain.exponentialRampToValueAtTime(vel * q[2] * .45, t + len * .16); e.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(e); e.connect(out); if (!j) o.onended = function () { live--; }; o.start(t); o.stop(t + len + .02);
      });
      noiseHit(t, .016, out, flt('bandpass', 1900, .8), vel * .05, .001);
      out.connect(p); p.connect(dest);
      [[.047, .2, -.7], [.083, .13, .7]].forEach(function (w) { var dl = ac.createDelay(.2), dg = g(w[1]), lp = flt('lowpass', 2400, .5), dp = pan(w[2]); dl.delayTime.value = w[0]; out.connect(dl); dl.connect(lp); lp.connect(dg); dg.connect(dp); dp.connect(dest); });
    }
    function crystal(t, m, vel, pn, dur, dest, ratio) {
      if (live > MAXLIVE) return; live++; var f = hz(m), cr = osc('sine', f), md = osc('sine', f * (ratio || 3.5)), mg = g(0), h2 = osc('sine', f * 2), hg = g(.18), e = g(0), p = pan(pn);
      mg.gain.setValueAtTime(f * 1.1 * vel, t); mg.gain.exponentialRampToValueAtTime(f * .01 + 1, t + dur * .35);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .13, t + .004); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      md.connect(mg); mg.connect(cr.frequency); cr.connect(e); h2.connect(hg); hg.connect(e); e.connect(p); p.connect(dest);
      cr.onended = function () { live--; }; cr.start(t); md.start(t); h2.start(t); cr.stop(t + dur + .05); md.stop(t + dur + .05); h2.stop(t + dur + .05);
    }
    /* the jingle's own glass bell (the old hyperdrive's). The logo, the orbit and the city's signature all use it, so the music answers the intro at its height */
    function glassBell(t, f, vol, pn, dest, dur) {
      if (live > MAXLIVE + 14) return; live++; dur = dur || 2.2;
      var cr = osc('sine', f), md = osc('sine', f * 3.5), mg = g(0), h = osc('sine', f * 2.76), hg = g(.1), en = cueEnv(t, .004, vol, 0, dur), pn2 = pan(pn || 0), k = vol / .085;
      mg.gain.setValueAtTime(f * 1.8 * Math.min(1, .35 + .65 * k), t); mg.gain.exponentialRampToValueAtTime(f * .02, t + .9); md.connect(mg); mg.connect(cr.frequency); cr.connect(en); h.connect(hg); hg.connect(en); en.connect(pn2); pn2.connect(dest);
      cr.onended = function () { live--; }; cr.start(t); md.start(t); h.start(t); cr.stop(t + dur + .2); md.stop(t + dur + .2); h.stop(t + dur + .2);
    }
    // the jingle's shape on each orbit chord, quiet: the same seven strikes' rise, as the chord arrives. The first row is the jingle's own notes
    var JIN = [[88, 95, 92, 99, 102], [85, 92, 88, 97, 99], [88, 93, 92, 97, 100], [87, 95, 90, 97, 102]];
    function echoJingle(t, ci) { JIN[ci].forEach(function (m, j) { glassBell(t + [0, .07, .15, .24, .36][j], hz(m), .075 - j * .005, [-.5, .35, -.2, .55, -.6][j], sigBus, 2.4); }); }
    /* the signature: three dings, up a fifth and a half, then settling between. Same shape on each of the four orbit chords */
    var SIG = [[76, 83, 78], [76, 83, 80], [76, 85, 83], [75, 83, 78]], SIGGAP = .55, lastSig = -1e9;
    function sig(t, ci, vel, dest, gap, up) {
      lastSig = t; SIG[ci || 0].forEach(function (m, j) { ding(t + j * (gap || SIGGAP), m + (up || 0), vel * [.8, .9, 1][j] * .7, [-.35, .35, 0][j], j === 2 ? 3.6 : 2.2, dest); if (up !== -1) glassBell(t + j * (gap || SIGGAP), hz(m + 12), .085 * vel, [.35, -.35, 0][j], dest, 2.4); });
    }
    var cArp = null, cSub = null, cDr = null, cPad = null, cCh = null, cForm = null, cAtmL = null, cGlL = null, gAirL = null, sigBus = null, cPadD = null, dvBus = null, dvDuck = null, dvRise = null, dvRiseG = null, dvRiseF = null, dvF = null;
    // the logo and orbit chords, 16 seconds each: E add9, C#m7, A maj9, B. [root, pad voices, choir voices, vowel]. The gate lands on the first
    var VOW = [[800, 1150, 2900], [450, 800, 2830], [325, 700, 2530], [530, 1840, 2480]];
    var COS = [[40, [56, 59, 64, 66], [76, 80, 83], 0], [37, [56, 59, 61, 64], [76, 80, 85], 1], [45, [57, 59, 64, 68], [76, 81, 85], 2], [47, [54, 59, 63, 66], [78, 83, 87], 3]];   // the choir sits an octave up (26 Dec), under the bells
    if (hasZones) {
      /* cosmos: sub drone, orbit pad with a slow sweep, choir formants, the signature into a long ping-pong, thin atmosphere */
      cArp = g(1); var cdIn = g(.7), cdL = ac.createDelay(4), cdR = ac.createDelay(4), cfL = g(.58), cfR = g(.58), clL = flt('lowpass', 3600), clR = flt('lowpass', 3600), cpL = pan(-.85), cpR = pan(.85);
      cdL.delayTime.value = SIGGAP * 2; cdR.delayTime.value = SIGGAP * 2; cArp.connect(Zc.src); cArp.connect(cdIn); cdIn.connect(cdL); cdL.connect(cpL); cdR.connect(cpR); cdL.connect(clL); clL.connect(cfL); cfL.connect(cdR); cdR.connect(clR); clR.connect(cfR); cfR.connect(cdL); cpL.connect(Zc.src); cpR.connect(Zc.src);
      cSub = osc('sine', 41.2); var cSubG = g(.04); cSub.connect(cSubG); cSubG.connect(Zc.src); cSub.start();
      var cDrF = flt('lowpass', 170, .7), cDrG = g(.028); cDr = [osc('sawtooth', 82.4), osc('sawtooth', 82.4)]; cDr[0].detune.value = -7; cDr[1].detune.value = 7; cDr.forEach(function (o) { o.connect(cDrF); o.start(); }); cDrF.connect(cDrG); cDrG.connect(Zc.src);
      var cdl = osc('sine', .021), cdlg = g(70); cdl.connect(cdlg); cdlg.connect(cDrF.frequency); cdl.start();
      var cPadF = flt('lowpass', 2400, .9), cPadG = g(.15); cPad = []; cPadF.connect(cPadG); cPadD = g(1); cPadG.connect(cPadD); cPadD.connect(Zc.src);
      /* the dive: its instruments, a duck for the pump, and a wind that the scroll opens */
      dvBus = g(1.5); dvDuck = g(1); dvDuck.connect(dvBus); dvBus.connect(Zc.src); dvRiseF = flt('bandpass', 400, .8); dvRiseG = g(0); dvRise = mkLoop(ac, white, dvRiseF, 1.5); dvRiseF.connect(dvRiseG); dvRiseG.connect(Zc.src);
      var orb1 = osc('sine', .037), orb1g = g(900), orb2 = osc('sine', .0113), orb2g = g(520); orb1.connect(orb1g); orb1g.connect(cPadF.frequency); orb2.connect(orb2g); orb2g.connect(cPadF.frequency); orb1.start(); orb2.start();
      [-.6, -.2, .2, .6].forEach(function (pv) { var a = osc('sawtooth', 220), b = osc('sawtooth', 220), va = g(.22), vb = g(.22), pa = pan(clamp(pv - .35, -1, 1)), pb = pan(clamp(pv + .35, -1, 1)); a.detune.value = -9; b.detune.value = 9; a.connect(va); va.connect(pa); pa.connect(cPadF); b.connect(vb); vb.connect(pb); pb.connect(cPadF); a.start(); b.start(); cPad.push([a, b]); });
      var cChIn = g(1), cChSw = g(.55), cChOut = g(.9); cForm = [[800, 10, 1], [1150, 12, .55], [2900, 14, .22]].map(function (fq) { var f = flt('bandpass', fq[0], fq[1]), fg = g(fq[2]); cChIn.connect(f); f.connect(fg); fg.connect(cChSw); return f; });
      cChSw.connect(cChOut); cChOut.connect(Zc.src); cChOut.connect(Zc.rs);
      var chSwL = osc('sine', .055), chSwG = g(.4); chSwL.connect(chSwG); chSwG.connect(cChSw.gain); chSwL.start();
      var chVib = osc('sine', 5.2), chVibG = g(11); chVib.connect(chVibG); chVib.start(); cCh = [];
      [0, 1, 2].forEach(function (v) { var a = osc('sawtooth', 220), b = osc('sawtooth', 220), vg = g(.085); a.detune.value = -6; b.detune.value = 6; chVibG.connect(a.detune); chVibG.connect(b.detune); a.connect(vg); b.connect(vg); vg.connect(cChIn); a.start(); b.start(); cCh.push([a, b]); });
      var cAtmF = flt('bandpass', 520, .6), cAtmG = g(.03), cAtmP = pan(0); cAtmL = mkLoop(ac, brown, cAtmF, 5); cAtmF.connect(cAtmG); cAtmG.connect(cAtmP); cAtmP.connect(Zc.src);
      var atL = osc('sine', .03), atG = g(280); atL.connect(atG); atG.connect(cAtmF.frequency); atL.start(); if (cAtmP.pan) { var apL = osc('sine', .045), apG = g(.7); apL.connect(apG); apG.connect(cAtmP.pan); apL.start(); }
      var cGlF = flt('bandpass', 6200, 1), cGlG = g(.006); cGlL = mkLoop(ac, white, cGlF, 1.5); cGlF.connect(cGlG); cGlG.connect(Zc.src);
      /* glass (the resting mark): the orbit's own pad through a darker, breathing filter, so scrolling into orbit opens the music instead of changing it */
      var gLP = flt('lowpass', 2600, .5), gTr = g(.8), gSh = g(1.1); cPadG.connect(gLP); gLP.connect(gTr); gTr.connect(gSh); gSh.connect(Zg.src);
      var gtl = osc('sine', .13), gtg = g(.2); gtl.connect(gtg); gtg.connect(gTr.gain); gtl.start();
      sigBus = g(1); var sigG = g(.5); sigBus.connect(cArp); sigBus.connect(sigG); sigG.connect(Zg.src);   // heard in whichever of the two zones is open
      var gAirF = flt('bandpass', 7000, .9), gAirG = g(.004); gAirL = mkLoop(ac, white, gAirF, 1.5); gAirF.connect(gAirG); gAirG.connect(Zg.src);
    }
    function applyCos(t, c, glide) {
      if (!hasZones) return;
      var gl = glide || .55; cSub.frequency.setTargetAtTime(hz(c[0]), t, gl); cDr[0].frequency.setTargetAtTime(hz(c[0] + 12), t, gl); cDr[1].frequency.setTargetAtTime(hz(c[0] + 12), t, gl);
      for (var v = 0; v < 4; v++) { cPad[v][0].frequency.setTargetAtTime(hz(c[1][v] + 12), t, gl); cPad[v][1].frequency.setTargetAtTime(hz(c[1][v] + 12), t, gl); }
      for (v = 0; v < 3; v++) { cCh[v][0].frequency.setTargetAtTime(hz(c[2][v]), t, gl); cCh[v][1].frequency.setTargetAtTime(hz(c[2][v]), t, gl); }
      for (v = 0; v < 3; v++) cForm[v].frequency.setTargetAtTime(VOW[c[3]][v], t, 2.2);
    }
    /* the ambient clock: one "bar" is four seconds; the chord changes every four bars */
    var AMB = 4, amb = { nextT: 0, bar: 0, cosC: -1, };
    /* THE DIVE: scrolling from orbit down to KL plays this. x (0..1) is how deep, `push` how recently the page moved. The chords belong to the depth, not to
       the clock: E, C#m, A, B (the orbit's own, in their old voicings and notes) and then C#, the way into the city's F#. Stop scrolling and the drums step
       back, leaving the line and the bass; scroll up and it all unbuilds */
    var DIVE = [[40, [59, 63, 66, 71], [76, 80, 83], 0], [37, [56, 64, 68, 71], [76, 80, 87], 1], [45, [57, 64, 68, 73], [81, 85, 88], 2], [47, [59, 66, 71, 73], [78, 83, 90], 3], [37, [56, 61, 65, 68], [80, 85, 89], 0]];
    var RUN = [0, 2, 1, 3, 2, 4, 3, 5], dv = { x: 0, on: false, last: -1e9, next: 0, n: 0, ch: -1 };
    function pushAt(t) { return clamp(1.25 - (t - dv.last) / 4, .25, 1); }
    E.dive = function (p, t) {
      if (!hasZones) return;
      var x = clamp((p - .04) / .92, 0, 1), was = dv.on; dv.x = x; dv.last = t; dv.on = x > 0 && x < 1.01 && p > 0;
      if (dv.on && !was) { dv.next = t + .06; dv.n = 0; dv.ch = -1; }
      if (!dv.on && was) { amb.cosC = -1; amb.nextT = Math.min(amb.nextT, t + .1); cPadF.frequency.setTargetAtTime(2400, t, .6); cPadG.gain.setTargetAtTime(.15, t, .6); }
      if (dv.on) { cPadF.frequency.setTargetAtTime(2400 + 1800 * x * x, t, .25); cPadG.gain.setTargetAtTime(.15 + .06 * x, t, .3); }
      dvRiseF.frequency.setTargetAtTime(350 * Math.pow(16, x), t, .12);
      var rg = dvRiseG.gain; rg.cancelScheduledValues(t); rg.setTargetAtTime(dv.on ? .015 + .15 * x * x : 0, t, .15); rg.setTargetAtTime(dv.on ? .02 * x : 0, t + .5, .9);
    };
    function dvHit(t, len, f0, q, vol, type) { var s = ac.createBufferSource(), f = flt(type || 'bandpass', f0, q), e = g(0); s.buffer = white; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vol, t + .002); e.gain.exponentialRampToValueAtTime(.0002, t + len); s.connect(f); f.connect(e); e.connect(dvBus); s.start(t, Math.random()); s.stop(t + len + .02); }
    function dvKick(t, vel) {
      var o = osc('sine', 170), e = g(0); o.frequency.setValueAtTime(170, t); o.frequency.exponentialRampToValueAtTime(48, t + .1);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(vel * .6, t + .003); e.gain.exponentialRampToValueAtTime(.0003, t + .32); o.connect(e); e.connect(dvBus); o.start(t); o.stop(t + .34); dvHit(t, .012, 2600, .7, vel * .12);
      [dvDuck, cPadD].forEach(function (n) { n.gain.setValueAtTime(1, t); n.gain.linearRampToValueAtTime(1 - .5 * vel, t + .012); n.gain.setTargetAtTime(1, t + .012, .1); });
    }
    function diveStep(t, n, sd) {
      var x = dv.x, a = pushAt(t), q = n % 16, ci = Math.min(4, Math.floor(x * 5)), c = DIVE[ci], fast = x > .3;
      if (dv.ch !== ci) { dv.ch = ci; applyCos(t, c, .12); if (ci) { ding(t, c[1][3] + 12, .4, 0, 3, sigBus); glassBell(t, hz(c[1][3] + 24), .08, 0, sigBus, 2.8); } }
      // the line: the old orbit notes, two octaves over the pad; eighths, then sixteenths, climbing as it deepens
      if (fast || !(n & 1)) {
        var k = fast ? n : n >> 1, m = c[1][RUN[k % 8] % 4] + 12 + 12 * (RUN[k % 8] > 3) + (x > .55 && k % 16 > 7 ? 12 : 0);
        crystal(t, m > 100 ? m - 12 : m, (q % 4 ? .5 : .8) * (.55 + .45 * x), (k % 2 ? .5 : -.5) * (.4 + .6 * x), 1.1, dvDuck); if (k % 4 === 0) glassBell(t, hz(m > 88 ? m : m + 12), .04 + .02 * x, (k % 8 ? .6 : -.6), cArp, 1.6); if (q % 8 === 0) crystal(t, m > 100 ? m - 12 : m, .35, 0, 2.4, cArp);
      }
      // the bass: an octave pulse from a fifth of the way down, its filter opening
      if (x > .16 && (fast || !(n & 1))) tronPulse(t, c[0] + (q % 4 === 2 ? 12 : 0), sd * (fast ? .9 : 1.6), (q % 4 ? .6 : 1) * smooth(.14, .4, x) * (.6 + .4 * a), 320 + 1900 * x * x, 0, { in: dvDuck });
      // the drums: heartbeat, then four on the floor, backbeat, hats, and a roll at the end
      var dr = smooth(.35, .7, a);
      if (dr > .05) {
        if (x > .34 && (x > .5 ? q % 4 === 0 : q % 8 === 0)) dvKick(t, (.7 + .3 * x) * dr);
        if (x > .5 && q % 8 === 4) { dvHit(t, .2, 1700, .7, .3 * dr); dvHit(t, .1, 220, 1, .25 * dr); }
        if (x > .42) dvHit(t, q % 4 === 2 ? .09 : .035, 8200, .6, (q % 4 === 2 ? .13 : .06) * dr * (.5 + x * .5), 'highpass');
        if (x > .84) { dvHit(t, .07, 1500 + 1600 * (x - .84) / .16, .8, (.1 + .16 * (q % 8) / 8) * dr); if (x > .92) dvHit(t + sd / 2, .06, 2600, .8, .13 * dr); }
      }
    }
    function divePump(until) {
      if (!dv.on || !act('c', until)) { dv.next = 0; return; }
      if (dv.next < until - 1) { dv.next = until - .1; dv.n = 0; }
      for (var i = 0; dv.next < until && i < 16; i++) { var sd = 15 / (tempoFor(env.T) * (1 + .28 * dv.x) + 8); diveStep(dv.next, dv.n++, sd); dv.next += sd; }
    }
    function ambBar(t0, bar) {
      if (!hasZones || dv.on) return;
      var q = bar % 4, ci = Math.floor(bar / 4) % COS.length, turn = Math.floor(bar / 4) % 2;
      if (amb.cosC !== ci) { amb.cosC = ci; applyCos(t0, COS[ci]); }   // both zones, heard or not: they never disagree
      if (!act('c', t0) && !act('g', t0)) return;
      if (q === 0 && bar) echoJingle(t0, ci);
      if (q === 2 && !turn && t0 - lastSig > 7) sig(t0, ci, .85, sigBus);
      else if (q === 3 && turn) { [2, 0].forEach(function (k, j) { ding(t0 + j * SIGGAP, SIG[ci][k], .3, j ? .3 : -.3, 3.6, sigBus); glassBell(t0 + j * SIGGAP, hz(SIG[ci][k] + 12), .07, j ? -.3 : .3, sigBus, 2.6); }); }   // the answer, coming back down
    }
    /* cues */
    function cueEnv(t, a, pk, hold, rel) { var e = g(0); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(pk, t + a); if (hold > 0) e.gain.setValueAtTime(pk, t + a + hold); e.gain.exponentialRampToValueAtTime(.0002, t + a + hold + rel); return e; }
    function sweepNoise(t, dur, f0, f1, q, vol, att, pn) {
      var s = ac.createBufferSource(); s.buffer = white; s.loop = true; var bp = flt('bandpass', f0, q), e = g(.0002), p = pan(pn || 0);
      bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      e.gain.setValueAtTime(.0002, t); e.gain.exponentialRampToValueAtTime(vol, t + dur * att); e.gain.exponentialRampToValueAtTime(.0002, t + dur);
      s.connect(bp); bp.connect(e); e.connect(p); p.connect(Cue); s.start(t, Math.random()); s.stop(t + dur + .05);
    }
    function chirp(t, f0, f1, len, vol, type) { var o = osc(type || 'sine', f0), e = cueEnv(t, .006, vol, 0, len); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); o.connect(e); e.connect(Cue); o.start(t); o.stop(t + len + .05); }
    function click(t, vol, f) { var cf = flt('bandpass', f || 3200, 3.5); noiseHit(t, .02, Cue, cf, vol, .001); var o = osc('triangle', 1400), e = cueEnv(t, .001, vol * .3, 0, .03); o.frequency.setValueAtTime(1400, t); o.frequency.exponentialRampToValueAtTime(500, t + .03); o.connect(e); e.connect(Cue); o.start(t); o.stop(t + .06); }
    function thunk(t, vol, f) { var o = osc('sine', f || 120), e = cueEnv(t, .004, vol, 0, .35); o.frequency.setValueAtTime(f || 120, t); o.frequency.exponentialRampToValueAtTime(42, t + .3); o.connect(e); e.connect(Cue); o.start(t); o.stop(t + .4); }
    /* the entry gate's launch sound has its own buses straight to the output: no tape delay or compressors, so it lands on the picture and the
       silence before the strike stays silent. gDry is dry only; gWet and gAir also feed the cue reverb. */
    var gDry = g(.76), gWet = g(.76), gAir = g(.76), gWetS = g(.2), gAirS = g(.7); gDry.connect(E.out); gWet.connect(E.out); gAir.connect(E.out);
    gWet.connect(gWetS); gWetS.connect(convE); gAir.connect(gAirS); gAirS.connect(convE);
    var gDing = g(.8), gDingS = g(.55), gDingE = ac.createDelay(1), gDingF = g(.3), gDingP = pan(.5); gDing.connect(gDry); gDing.connect(gDingS); gDingS.connect(convE);
    gDingE.delayTime.value = .16; gDing.connect(gDingE); gDingE.connect(gDingF); gDingF.connect(gDingP); gDingP.connect(gDry); gDingP.connect(gDingS);
    var softW = null, subCurve = null;
    function softSaw() {   // a rounded saw: twelve harmonics falling faster than a real one
      if (!softW) { var re = new Float32Array(13), im = new Float32Array(13); for (var n = 1; n < 13; n++) im[n] = Math.pow(n, -1.7); softW = ac.createPeriodicWave(re, im); }
      return softW;
    }
    function noiseTo(buf, t0, t1, dest) { var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(dest); s.start(t0, Math.random()); s.stop(t1); }
    // wide warm Emaj9: E2 B2 F#3 G#3 D#4 B4 as detuned pairs; the low pass opens fast to `top`, then closes; silent at t0 + dur
    function bloom(t0, dur, vol, att, top) {
      var lp = flt('lowpass', 350, .5), e = g(0);
      lp.frequency.setValueAtTime(350, t0); lp.frequency.exponentialRampToValueAtTime(top, t0 + att + .1); lp.frequency.exponentialRampToValueAtTime(420, t0 + dur);
      e.gain.setValueAtTime(0, t0); e.gain.linearRampToValueAtTime(vol, t0 + att); e.gain.setTargetAtTime(vol * .04, t0 + att, dur * .27); e.gain.setTargetAtTime(0, t0 + dur - .5, .11); e.gain.linearRampToValueAtTime(0, t0 + dur);
      lp.connect(e); e.connect(gWet);
      [[40, .85, .2], [47, .7, .4], [54, .6, .6], [56, .6, .7], [63, .5, .85], [71, .32, .95], [76, .22, .5], [80, .16, .8]].forEach(function (n, j) {
        [-1, 1].forEach(function (side) {
          var o = osc('triangle', hz(n[0])), a = g(n[1] * .5), p = pan(side * n[2] * (j % 2 ? -1 : 1));
          if (n[0] > 45) o.setPeriodicWave(softSaw());
          o.detune.value = side * (5 + j); o.connect(a); a.connect(p); p.connect(lp); o.start(t0); o.stop(t0 + dur + .02);
        });
      });
    }
    function hyperdrive(t) {
        var tw = osc('sawtooth', 180), tw2 = osc('sawtooth', 181.5), tlp2 = flt('lowpass', 400, 1), te2 = g(0);
        tw.frequency.setValueAtTime(180, t + .2); tw.frequency.exponentialRampToValueAtTime(1100, t + 2.3); tw2.frequency.setValueAtTime(181.5, t + .2); tw2.frequency.exponentialRampToValueAtTime(1106, t + 2.3);
        tlp2.frequency.setValueAtTime(400, t + .2); tlp2.frequency.exponentialRampToValueAtTime(6000, t + 2.3);
        te2.gain.setValueAtTime(0, t + .2); te2.gain.linearRampToValueAtTime(.1, t + 2.2); te2.gain.linearRampToValueAtTime(0, t + 2.38);
        tw.connect(tlp2); tw2.connect(tlp2); tlp2.connect(te2); te2.connect(Cue); tw.start(t + .2); tw2.start(t + .2); tw.stop(t + 2.45); tw2.stop(t + 2.45);
        sweepNoise(t + .15, 2.2, 500, 9500, .8, .14, .9, 0);
        [.55, .95, 1.3, 1.6, 1.85, 2.08].forEach(function (d0, j) { chirp(t + d0, 1800 + j * 300, 3200 + j * 350, .05, .02 + j * .004); });   // gate rings going past
        var L0 = t + 2.36;
        thunk(L0, .36, 82); thunk(L0, .14, 46);
        sweepNoise(L0, 1.8, 9000, 260, .9, .12, .04, 0);
        var lc = osc('sine', 1318.5), lm = osc('sine', 1318.5 * 3.5), lg = g(0), lp3 = cueEnv(L0, .004, .09, 0, 2);
        lg.gain.setValueAtTime(1318.5 * 1.4, L0); lg.gain.exponentialRampToValueAtTime(30, L0 + 1.9); lm.connect(lg); lg.connect(lc.frequency); lc.connect(lp3); lp3.connect(Cue);
        lc.start(L0); lm.start(L0); lc.stop(L0 + 3); lm.stop(L0 + 3);
    }
    function jingle(t) {
        [[1318.5, 0, -.5], [1975.5, .07, .35], [1661.2, .15, -.2], [2489, .24, .55], [2960, .36, -.6], [3951, .5, .3], [659.3, .02, 0]].forEach(function (n) {
          var f = n[0], tt = t + n[1], cr = osc('sine', f), md = osc('sine', f * 3.5), mg = g(0), h = osc('sine', f * 2.76), hg = g(.1), en = cueEnv(tt, .004, .085, 0, 2.2), pn = pan(n[2]);
          mg.gain.setValueAtTime(f * 1.8, tt); mg.gain.exponentialRampToValueAtTime(f * .02, tt + .9); md.connect(mg); mg.connect(cr.frequency); cr.connect(en); h.connect(hg); hg.connect(en); en.connect(pn); pn.connect(Cue);
          cr.start(tt); md.start(tt); h.start(tt); cr.stop(tt + 2.4); md.stop(tt + 2.4); h.stop(tt + 2.4);
        });
        sweepNoise(t, 2.2, 300, 4800, 1.2, .1, .5, 0);
        [64, 68, 71, 75, 78].forEach(function (m, j) {
          var a = osc('triangle', hz(m)), b = osc('sine', hz(m + 12)), en = g(0), pn = pan(j / 2 - 1), l = flt('lowpass', 500, .5), bg = g(.4);
          l.frequency.setValueAtTime(500, t + .1); l.frequency.linearRampToValueAtTime(5200, t + 1.3); en.gain.setValueAtTime(0, t + .1); en.gain.linearRampToValueAtTime(.035, t + 1.1); en.gain.linearRampToValueAtTime(0, t + 2.9);
          a.connect(l); b.connect(bg); bg.connect(l); l.connect(en); en.connect(pn); pn.connect(Cue); a.start(t + .1); b.start(t + .1); a.stop(t + 3); b.stop(t + 3);
        });
    }
    function gateLaunch(t) {
      var i;
      // 0.00 press: a small dry thock for the finger, and two quick glass taps at the jingle's height (E7, B7)
      [[2637, 0, .17, -.2], [3951, .06, .12, .25]].forEach(function (n) { glassBell(t + n[1], n[0], n[2], n[3], gDry, .5); });
      var th = osc('sine', 90), te = g(0); th.frequency.setValueAtTime(90, t); th.frequency.exponentialRampToValueAtTime(48, t + .06);
      te.gain.setValueAtTime(0, t); te.gain.linearRampToValueAtTime(.2, t + .004); te.gain.exponentialRampToValueAtTime(.002, t + .075); te.gain.linearRampToValueAtTime(0, t + .09);
      th.connect(te); te.connect(gDry); th.start(t); th.stop(t + .1);
      noiseHit(t, .018, gDry, flt('bandpass', 2500, 1.4), .11, .001);
      // 0.00 to 0.62 inhale: a reversed pad on B7sus4 (B3 F#4 A4 E5) and reversed air, steep at the end, cut dead over 18 ms
      var cut = g(1), swell = g(0), lp = flt('lowpass', 260, .7), end = t + .62;
      cut.gain.setValueAtTime(1, t); cut.gain.setValueAtTime(1, end - .018); cut.gain.linearRampToValueAtTime(0, end);
      swell.gain.setValueAtTime(0, t); swell.gain.linearRampToValueAtTime(.006, t + .06); swell.gain.exponentialRampToValueAtTime(.3, end - .018);
      lp.frequency.setValueAtTime(260, t); lp.frequency.exponentialRampToValueAtTime(5200, end);
      lp.connect(swell); swell.connect(cut); cut.connect(gWet);
      [59, 66, 69, 76].forEach(function (m, j) {
        [-1, 1].forEach(function (side) {
          var o = osc('triangle', hz(m)), a = g(.3), p = pan(0), s = side * (j % 2 ? -1 : 1);
          if (j < 3) o.setPeriodicWave(softSaw());
          o.detune.value = side * 9;
          if (p.pan) { p.pan.setValueAtTime(s * .08, t); p.pan.linearRampToValueAtTime(s * .9, end); }
          o.connect(a); a.connect(p); p.connect(lp); o.start(t); o.stop(end + .01);
        });
      });
      [-1, 1].forEach(function (side) {
        var bp = flt('bandpass', 1400, .6), e = g(0), p = pan(side * .2);
        bp.frequency.setValueAtTime(1400, t); bp.frequency.exponentialRampToValueAtTime(7500, end);
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.0015, t + .1); e.gain.exponentialRampToValueAtTime(.13, end - .018);
        if (p.pan) { p.pan.setValueAtTime(side * .2, t); p.pan.linearRampToValueAtTime(side * .85, end); }
        bp.connect(e); e.connect(p); p.connect(cut); noiseTo(white, t, end + .01, bp);
      });
      // 0.62 to 0.78: nothing but the reverb tail
      var s0 = t + .78;
      // 0.78 strike. transient
      noiseHit(s0, .03, gDry, flt('highpass', 1800, .5), .26, .001);
      var tk = osc('sine', 1100), tke = g(0); tk.frequency.setValueAtTime(1100, s0); tk.frequency.exponentialRampToValueAtTime(110, s0 + .03);
      tke.gain.setValueAtTime(0, s0); tke.gain.linearRampToValueAtTime(.2, s0 + .002); tke.gain.exponentialRampToValueAtTime(.001, s0 + .045); tke.gain.linearRampToValueAtTime(0, s0 + .05);
      tk.connect(tke); tke.connect(gDry); tk.start(s0); tk.stop(s0 + .06);
      // sub 95 Hz down to E1, saturated so phone speakers get its harmonics
      if (!subCurve) { subCurve = new Float32Array(1024); for (i = 0; i < 1024; i++) { var x = i / 511.5 - 1; subCurve[i] = Math.tanh(2.6 * (x + .18 * x * x)) / Math.tanh(2.6 * 1.18); } }
      var sb = osc('sine', 95), sh = ac.createWaveShaper(), shp = flt('highpass', 30, .5), slp = flt('lowpass', 420, .5), se = g(0);
      sh.curve = subCurve; sh.oversample = '2x';
      sb.frequency.setValueAtTime(95, s0); sb.frequency.exponentialRampToValueAtTime(41.2, s0 + .22);
      se.gain.setValueAtTime(0, s0); se.gain.linearRampToValueAtTime(.28, s0 + .006); se.gain.setTargetAtTime(.0, s0 + .09, .34); se.gain.setTargetAtTime(0, s0 + 1.1, .08); se.gain.linearRampToValueAtTime(0, s0 + 1.45);
      sb.connect(sh); sh.connect(shp); shp.connect(slp); slp.connect(se); se.connect(gDry); sb.start(s0); sb.stop(s0 + 1.5);
      // dark noise body
      var nl = flt('lowpass', 700, .5), ne = g(0); nl.frequency.setValueAtTime(700, s0); nl.frequency.exponentialRampToValueAtTime(110, s0 + .4);
      ne.gain.setValueAtTime(0, s0); ne.gain.linearRampToValueAtTime(.2, s0 + .005); ne.gain.exponentialRampToValueAtTime(.001, s0 + .5); ne.gain.linearRampToValueAtTime(0, s0 + .52);
      nl.connect(ne); ne.connect(gWet); noiseTo(brown, s0, s0 + .54, nl);
      bloom(s0, 2.82, .3, .014, 5600);
      // 0.80 to 1.5: the light travels outward: only high air, falling in level. Its notes come later, with the glass
      [-1, 1].forEach(function (side) {
        var hi = flt('highpass', 4200, .5), lo = flt('lowpass', 8000, .5), e = g(0), p = pan(side * .15);
        e.gain.setValueAtTime(0, t + .8); e.gain.linearRampToValueAtTime(.022, t + .88); e.gain.exponentialRampToValueAtTime(.0006, t + 1.5); e.gain.linearRampToValueAtTime(0, t + 1.56);
        if (p.pan) { p.pan.setValueAtTime(side * .15, t + .8); p.pan.linearRampToValueAtTime(side, t + 1.5); }
        hi.connect(lo); lo.connect(e); e.connect(p); p.connect(gAir); noiseTo(white, t + .8, t + 1.58, hi);
      });
      // 0.69 to 3.05: the old hyperdrive, back at the owner's request (25 Dec): the rising whine, the rings going past, then the landing and its high
      // glass jingle exactly as the mark sets. The notes are the originals from cba4d4f, only the start times moved
      hyperdrive(t + .69); jingle(t + 3.05); var m2 = t + 3.05;
      // 3.05 the glass comes to rest: one soft low swell on E1 and E2, felt more than heard
      [[28, .1], [40, .13]].forEach(function (n) {
        var o = osc('sine', hz(n[0])), e = g(0); e.gain.setValueAtTime(0, m2 - .12); e.gain.linearRampToValueAtTime(n[1], m2 + .06); e.gain.setTargetAtTime(0, m2 + .06, .42); e.gain.linearRampToValueAtTime(0, m2 + 2.6);
        o.connect(e); e.connect(gDry); o.start(m2 - .12); o.stop(m2 + 2.65);
      });
    }
    /* the way back to the gate, 0.95 s: the signature backwards (each chime swells out of nothing), the air drawn in, then the light drops
       back behind the mark with a soft low bloom */
    function gateBack(t) {
      var z = t + .95, lp = flt('lowpass', 400, .6), e = g(0);
      [[78, .12, .48], [83, .3, .72], [76, .46, .95]].forEach(function (n, j) {
        [[1, .16], [4, .02], [.5, .05]].forEach(function (q) {
          var f = hz(n[0]) * q[0], o = osc('sine', f), a = g(0), p = pan([0, .35, -.35][j]), s0 = t + n[1] - .1, s1 = t + n[2];
          
          a.gain.setValueAtTime(0, s0); a.gain.linearRampToValueAtTime(.0008, s0 + .02); a.gain.exponentialRampToValueAtTime(q[1], s1 - .02); a.gain.linearRampToValueAtTime(0, s1);
          o.connect(a); a.connect(p); p.connect(gDing); o.start(s0); o.stop(s1 + .02);
        });
      });
      lp.frequency.setValueAtTime(400, t); lp.frequency.exponentialRampToValueAtTime(5200, z);
      e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.002, t + .08); e.gain.exponentialRampToValueAtTime(.075, z - .02); e.gain.linearRampToValueAtTime(0, z + .01);
      lp.connect(e); e.connect(gAir); noiseTo(white, t, z + .02, lp);
      bloom(z, 2.4, .26, .03, 2200);
      var o2 = osc('sine', 82.4), e2 = g(0); o2.frequency.setValueAtTime(82.4, z); o2.frequency.exponentialRampToValueAtTime(41.2, z + .18);
      e2.gain.setValueAtTime(0, z); e2.gain.linearRampToValueAtTime(.24, z + .012); e2.gain.setTargetAtTime(0, z + .05, .22); e2.gain.linearRampToValueAtTime(0, z + 1.3); o2.connect(e2); e2.connect(gDry); o2.start(z); o2.stop(z + 1.32);
    }
    E.cue = function (name, t) {
      var k, o, e, p, lp;
      if (name === 'sat-on') { chirp(t, 740, 1480, .09, .07); chirp(t + .08, 1318, 1976, .12, .05); }
      else if (name === 'sat-off') { chirp(t, 1480, 740, .1, .06); chirp(t + .08, 988, 494, .14, .05); }
      else if (name === 'sat-xray') {
        o = osc('sawtooth', 130); var o2 = osc('square', 65.4), bp = flt('bandpass', 400, 6), am = g(.5), lf = osc('sine', 30), lg = g(.5); e = cueEnv(t, .08, .1, .5, .35);
        bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(3000, t + .55); bp.frequency.exponentialRampToValueAtTime(800, t + 1);
        lf.connect(lg); lg.connect(am.gain); o.connect(bp); o2.connect(bp); bp.connect(am); am.connect(e); e.connect(Cue); o.start(t); o2.start(t); lf.start(t); o.stop(t + 1.1); o2.stop(t + 1.1); lf.stop(t + 1.1);
        chirp(t + .02, 2400, 3600, .1, .03);
      }
      else if (name === 'sat-explode') {
        thunk(t, .22, 130); [0, .05, .1, .17, .27].forEach(function (d0, j) { click(t + d0, .16 - j * .015, 2600 + j * 500); });
        sweepNoise(t + .02, 1, 1400, 6500, .7, .11, .15, 0); thunk(t + .3, .1, 90);
      }
      else if (name === 'sat-assemble') {
        sweepNoise(t, .9, 6500, 900, .8, .1, .93, 0); [.52, .64, .75, .85].forEach(function (d0, j) { click(t + d0, .08 + j * .04, 2000 + j * 700); }); thunk(t + .9, .2, 110); chirp(t + .92, 1760, 2349, .2, .04);
      }
      else if (name === 'gate-launch') { gateLaunch(t); amb.bar = 0; amb.nextT = t + 3.05; }   // the entry gate: press, inhale, a beat of silence, strike at +0.78
      else if (name === 'gate-back') gateBack(t);
      else if (name === 'gate-soft') { bloom(t, 2.1, .16, .25, 1800); sig(t + .5, 0, .7, gDing); amb.bar = 0; amb.nextT = t + 2; }   // the same gate with reduced motion: just a gentle bloom
      else if (name === 'flight-start') {
        o = osc('sawtooth', 46.25); lp = flt('lowpass', 200, .8); e = g(0); o.frequency.setValueAtTime(46.25, t); o.frequency.exponentialRampToValueAtTime(185, t + 2.2); o.frequency.exponentialRampToValueAtTime(92.5, t + 3.4);
        lp.frequency.setValueAtTime(200, t); lp.frequency.exponentialRampToValueAtTime(1800, t + 2.2); lp.frequency.exponentialRampToValueAtTime(700, t + 3.4);
        e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.16, t + 1.9); e.gain.linearRampToValueAtTime(.07, t + 3.2); e.gain.linearRampToValueAtTime(0, t + 3.6);
        var o3 = osc('square', 92.5), g3 = g(.35); o3.frequency.setValueAtTime(92.5, t); o3.frequency.exponentialRampToValueAtTime(370, t + 2.2); o3.frequency.exponentialRampToValueAtTime(185, t + 3.4); o.connect(lp); o3.connect(g3); g3.connect(lp); lp.connect(e); e.connect(Cue);
        o.start(t); o3.start(t); o.stop(t + 3.7); o3.stop(t + 3.7); sweepNoise(t + .1, 3, 200, 2800, 1, .12, .62, 0);
      }
      else if (name === 'thunder') {
        // distant KL monsoon thunderclap: lowpass-swept brown noise rumble + 38 Hz sub roll
        var ts = ac.createBufferSource(); ts.buffer = brown; ts.loop = true;
        var tlp = flt('lowpass', 280, .8), te = g(.0002), tp = pan((Math.random() - .5) * .9);
        tlp.frequency.setValueAtTime(320, t); tlp.frequency.exponentialRampToValueAtTime(58, t + 3.4);
        te.gain.setValueAtTime(.0002, t); te.gain.linearRampToValueAtTime(.42, t + .18); te.gain.exponentialRampToValueAtTime(.14, t + 1.1); te.gain.exponentialRampToValueAtTime(.0002, t + 3.8);
        ts.connect(tlp); tlp.connect(te); te.connect(tp); tp.connect(Cue); ts.start(t, Math.random() * 4); ts.stop(t + 3.9);
        thunk(t + .05, .3, 46);
      }
      else if (name === 'firework') {
        // skyline firework starburst: muffled boom + crackling noise sparks
        var fp = (Math.random() - .5) * 1.1;
        thunk(t, .22, 95);
        sweepNoise(t + .02, .55, 2200, 620, .9, .14, .1, fp);
        for (k = 0; k < 4; k++) {
          var cf2 = flt('bandpass', 2800 + k * 700, 2.5);
          noiseHit(t + .08 + k * .065 + Math.random() * .03, .06, Cue, cf2, .055, .002);
        }
      }
    };
    // the landing: a breath of nothing, a boom, and the city comes in at full height (section B) on that beat; the signature is written into its first bar
    E.descend = function (t) {
      var z = t + .55; cityLP.frequency.cancelScheduledValues(t); cityLP.frequency.setValueAtTime(20000, t);
      sweepNoise(t, .56, 900, 9000, 1, .2, .97, 0);
      thunk(z, .5, 150); noiseHit(z, 2.4, Cue, flt('lowpass', 5200, .4), .16, .004); noiseHit(z, 1.4, Cue, flt('highpass', 6000, .4), .06, .003);
      [54, 61, 66, 70, 73].forEach(function (m, k) { var o = osc('sawtooth', hz(m)), f = flt('lowpass', 3800, .6), e = cueEnv(z, .008, .035, .12, 1.7), p = pan((k % 2 ? 1 : -1) * k * .14); f.frequency.setValueAtTime(3800, z); f.frequency.exponentialRampToValueAtTime(300, z + 1.7); o.detune.value = k % 2 ? 6 : -6; o.connect(f); f.connect(e); e.connect(p); p.connect(Cue); o.start(z); o.stop(z + 1.9); });
      st.bar = 24; st.ch = null; st.nextT = z;
    };
    /* While the entry gate is up the music stays silent (zMul 0) and the launch cues play over it; gate-open blooms it in. The gate multiplies the three zone levels,
       because the zone nodes are only wired while their zone is current: a gain placed upstream of them would sit on a dead path and never update. */
    var zMul = window.__gate && !window.__gate.open ? 0 : 1, zCur = null, zTimer = 0;
    function applyZ(t, tc) {
      ['g', 'c', 'y'].forEach(function (k) { if (!zNode[k]) return; var v = k === zCur ? zLevel[k] * zMul : 0, pr = zNode[k].gain; if (tc > 0) pr.setTargetAtTime(v, t, tc); else pr.setValueAtTime(v, t); });
    }
    E.musicGateValue = function () { return zMul; };
    E.musicGate = function (v, t, secs) {   // t is unused: the ramp runs from now, in steps (a cosine), re-aiming the live zone
      var from = zMul, start = performance.now(), ms = Math.max(0, (secs || 0) * 1000);
      clearInterval(zTimer);
      function step() {
        var k = ms ? Math.min(1, (performance.now() - start) / ms) : 1;
        zMul = from + (v - from) * (1 - Math.cos(Math.PI * k)) / 2; applyZ(ac.currentTime + .005, .09);
        if (k >= 1) clearInterval(zTimer);
      }
      step(); if (ms) zTimer = setInterval(step, 60);
    };
    E.setZone = function (name, t, tc) {
      var z = !hasZones ? 'y' : (name === 'glass' ? 'g' : name === 'cosmos' ? 'c' : 'y'); zlog.push({ t: t, z: z, tc: tc || 0 }); if (zlog.length > 12) zlog.shift();
      if (z === 'c' && zCur === 'g' && zMul === 1 && t - lastSig > 5) sig(t + .5, amb.cosC < 0 ? 0 : amb.cosC, 1, sigBus);   // arriving at 408 km
      zCur = z; applyZ(t, tc);
      if (z === 'y') cityLP.frequency.setTargetAtTime(20000, t, .3);
      if (opts.power) E.power(t);
    };
    function wire(k, on) { if (zconn[k] === on) return; zconn[k] = on; try { if (k === 'y') { if (on) cityLP.connect(cityZ); else cityLP.disconnect(cityZ); } else if (hasZones) { var Z = k === 'c' ? Zc : Zg; if (on) Z.src.connect(Z.zin); else Z.src.disconnect(Z.zin); } } catch (x) {} }
    // zone gating: a zone's connection and its noise loops are live only while the zone is audible (or fading); see mkLoop
    var zLoops = { y: [humL, cityL], c: hasZones ? [cAtmL, cGlL, dvRise] : [], g: hasZones ? [gAirL] : [] };
    function gateLoops(k, on) { var t0 = opts.power ? ac.currentTime : 0; zLoops[k].forEach(function (l) { if (on) l.start(t0); else l.stop(t0); }); }
    E.power = function (t) { (hasZones ? ['y', 'c', 'g'] : ['y']).forEach(function (k) { var a = act(k, t); wire(k, a); gateLoops(k, a); }); };
    if (!opts.power) { gateLoops('y', true); if (hasZones) { gateLoops('c', true); gateLoops('g', true); } }   // offline: everything runs, as before
    E.zones = function (t) { return { glass: act('g', t), cosmos: act('c', t), city: act('y', t) }; };

    /* sequencer state */
    var st = { bar: 0, nextT: 0, bpm: 80, sd: .1875, mood: null, ch: null, vl: null, root: 45, cPrev: 82, spare: 0 };
    function moodNow() {
      var T = env.T, m = T < .5 ? 0 : T < 1.5 ? 1 : 2;
      if (st.mood != null && Math.abs(T - st.mood) < .68) return st.mood;
      return m;
    }
    var trk = env.track || TRACK_ID;
    E.setTrack = function (id, t) {
      if (!TRACK_META[id] || id === trk) return;
      trk = id; env.track = id; st.ch = null; st.mood = null; st.bpm = tempoFor(env.T);
      if (t != null) ctrl(t);
    };
    E.track = function () { return trk; };
    function tempoFor(T) {
      if (trk === 'portfolio') return 78;
      if (trk === 'play') return 124;
      if (trk === 'lab') return 118;
      if (trk === 'notes') return 64;
      if (trk === 'sites') return 104;
      if (trk === 'story') return 92;
      if (trk === 'build') return 84;
      return T <= 1 ? lerp(88, 80, T) : lerp(80, 70, T - 1);
    }
    function bassMidi(pc) { var m = 36 + (((pc - 36) % 12) + 12) % 12; if (env.T > 1.6 && m >= 41) m -= 12; return m; }
    function ctrl(t) {
      var T = env.T, br = 1 - T / 2, fl = env.flight, night = smooth(.9, 2, T), tc = 1.1;
      ctxG.gain.setTargetAtTime(env.ctx, t, 1.4);
      padF.frequency.setTargetAtTime(560 + 1500 * br + 1100 * fl, t, tc);
      lg.gain.setTargetAtTime(220 + 300 * (1 - Math.abs(T - 1)), t, tc);
      revRet.gain.setTargetAtTime(.4 + .32 * (T / 2) + .14 * fl, t, tc);
      humG.gain.setTargetAtTime(.004 + .055 * night, t, 1.2); cityG.gain.setTargetAtTime(.002 + .022 * night, t, 1.2);
      subG.gain.setTargetAtTime(.03 + .07 * (T / 2), t, tc);
      swG.gain.setTargetAtTime(.01 + .075 * fl, t, 1.6); swF.frequency.setTargetAtTime(500 + 900 * fl + 500 * br, t, 1.2);
      fbL.gain.setTargetAtTime(.32 + .12 * (T / 2), t, tc); fbR.gain.setTargetAtTime(.32 + .12 * (T / 2), t, tc);
      shelf.gain.setTargetAtTime(-.5 - 2.5 * (T / 2), t, tc);
    }
    E.ctrl = ctrl;

    function buildTabBar(bar, t0) {
      st.bpm = tempoFor(env.T); var sd = st.sd = 60 / st.bpm / 4, beat = sd * 4, sw = trk === 'portfolio' ? .28 : trk === 'play' ? .04 : 0;
      var delT = beat * .75; dL.delayTime.setTargetAtTime(delT, t0, .05); dR.delayTime.setTargetAtTime(delT, t0, .05);
      var rnd = rngFor(bar * 19 + 13), chs = TAB_PROG[trk] || TAB_PROG.portfolio, ci = Math.floor(bar / (trk === 'play' ? 1 : 2)) % chs.length;
      ctrl(t0);
      if (bar % (trk === 'play' ? 1 : 2) === 0 || !st.ch) {
        st.mood = moodNow(); st.ch = chs[ci]; st.vl = voice(st.ch, st.vl); st.root = bassMidi(st.ch.r);
        padTo(t0, st.vl, trk === 'lab' ? .28 : .45); swTo(t0, st.root, .6); sub.frequency.setTargetAtTime(hz(st.root - 12), t0, .14);
        padSw.gain.setTargetAtTime(trk === 'lab' ? .075 : trk === 'notes' ? .045 : .06, t0, .2);
      }
      var vl = st.vl, rt = st.root, s, k;
      function S(x) { return t0 + x * sd; } function W(x) { return t0 + x * sd + ((x & 1) ? sw * sd : 0); }

      if (trk === 'portfolio') {
        // Executive Lounge · KLCC: rolled Rhodes chords, woody upright bass, swung jazz rim & brushed hats
        vl.forEach(function (m, j) { felt(S(0) + j * .028, m, sd * 11, .72 - j * .05, (j - 1.5) * .32, bKeys); });
        if (bar % 2 === 1) vl.forEach(function (m, j) { felt(W(10) + j * .024, m + (j === 3 ? 2 : 0), sd * 5, .48, (j - 1.5) * .3, bKeys); });
        if (rnd() < .7) { var lk = vl[3] + 12; felt(W(6), lk, sd * 2.5, .42, .35, bLead); felt(W(8), lk - 2, sd * 4, .36, -.25, bLead); }
        bassNote(S(0), rt, sd * 6, .68); bassNote(W(6), rt + 7, sd * 3, .45); bassNote(S(10), rt + 12, sd * 3, .52); bassNote(W(14), rt + 5, sd * 2, .42);
        kick(S(0), .52); if (bar % 2 === 1) kick(W(10), .38);
        rim(S(4), .55); rim(S(12), .6); if (rnd() < .4) rim(W(15), .25);
        for (s = 0; s < 16; s += 2) hat(W(s), s % 4 === 0 ? .28 : .16, s === 14 && bar % 2 === 1);
        st.lastSeg = 'Lounge';
      } else if (trk === 'play') {
        // Arcade Pulse · 124 BPM: fast chiptune square arps, octave synthwave bass, 4-on-the-floor arcade groove
        var arpSeq = [vl[0], vl[1], vl[2], vl[3], vl[2] + 12, vl[3], vl[2], vl[1]];
        for (s = 0; s < 16; s++) {
          if (s % 2 === 0 || (bar % 2 === 1 && s % 4 === 3)) {
            chip(W(s), arpSeq[(s + bar) % arpSeq.length] + (s >= 12 ? 12 : 0), sd * 1.4, s % 4 === 0 ? .72 : .46, (s % 2 ? .55 : -.55), bKeys, 'square');
          }
        }
        for (s = 0; s < 16; s += 2) bassNote(S(s), s % 4 === 0 ? rt : rt + 12, sd * 1.65, s % 4 === 0 ? .88 : .62);
        [0, 4, 8, 12].forEach(function (st2) { kick(S(st2), .82); });
        clap(S(4), .74); clap(S(12), .78);
        for (s = 0; s < 16; s += 2) hat(S(s), s % 4 === 2 ? .42 : .18, s === 14);
        if (bar % 4 === 1 || bar % 4 === 2) {
          [[0, 3, 3], [3, 2, 2], [6, 3, 2], [8, 0, 4], [12, 2, 2], [14, 3, 2]].forEach(function (n) {
            chip(S(n[0]), vl[n[1]] + 12, sd * n[2] * .9, .72, .12, bLead, 'square');
          });
        }
        st.lastSeg = 'Arcade';
      } else if (trk === 'lab') {
        // The Grid · Lab Pulse (118 BPM): TRON: Legacy × Blade Runner dark rolling Moog bass arp, half-time cyberpunk pulse & soaring sci-fi lead
        var swell = .5 - .5 * Math.cos(bar * .785); // smooth 8-bar analog filter breathe
        var cut = 520 + swell * 1350;
        var bassPat = [0, 0, 12, 0, 0, 7, 12, 0, 0, 0, 12, 0, 7, 12, 7, 0];
        for (s = 0; s < 16; s++) {
          var acc = s % 4 === 0 || s === 6 || s === 14;
          tronPulse(S(s), rt + bassPat[s], sd * (acc ? 1.15 : .8), acc ? .92 : .55, cut * (acc ? 1.25 : .85), (s % 2 ? .18 : -.18), bBass);
        }
        // Subtle wide analog upper arp on offbeats
        for (s = 0; s < 16; s += 2) {
          if (bar >= 1) tronPulse(S(s), vl[(s / 2) % vl.length] + 12, sd * 1.4, .34 + swell * .22, 950 + swell * 1200, (s % 4 === 0 ? -.55 : .55), bKeys);
        }
        // Heavy cyberpunk half-time groove
        [0, 6, 10].forEach(function (st2, idx) { kick(S(st2), idx === 0 ? .95 : .72); });
        clap(S(8), .82);
        if (bar % 2 === 1) rim(S(14), .48);
        for (s = 0; s < 16; s++) hat(S(s), s % 4 === 0 ? .34 : s % 2 === 0 ? .22 : .11, s === 14 && bar % 2 === 1);
        // Heroic dark D-minor sci-fi synth lead
        var ph = bar % 8;
        if (ph === 2 || ph === 6) {
          [[0, 62, 6], [6, 65, 2], [8, 69, 6], [14, 67, 2]].forEach(function (n) { lead(S(n[0]), n[1], sd * n[2] * .95, .78, .12); });
        } else if (ph === 3 || ph === 7) {
          [[0, 65, 4], [4, 64, 4], [8, 62, 8]].forEach(function (n) { lead(S(n[0]), n[1], sd * n[2] * .95, .74, -.12); });
        }
        if (bar % 2 === 0) bell(S(0), vl[3] + 12, .45, .45, 3.8, bAir);
        st.lastSeg = 'The Grid';
      } else if (trk === 'sites') {
        // Next Stop · 104 BPM (My sites): wheels over rail joints (da-dum, da-dum), a walking bass, bright felt chords, and every
        // eight bars a stop: the groove drops out, the site's three station chimes (E B F#) ring, then the train pulls away again
        var leg = bar % 8, stop = leg === 7;
        vl.forEach(function (m, j) { felt(S(0) + j * .018, m, sd * (stop ? 14 : 6), .56 - j * .04, (j - 1.5) * .3, bKeys); if (!stop) felt(S(leg % 2 ? 6 : 10) + j * .014, m, sd * 4, .36, (j - 1.5) * .3, bKeys); });
        if (stop) {
          [[0, 76], [3, 83], [6, 78]].forEach(function (n, j) { bell(S(n[0]), n[1], .62, (j - 1) * .3, 3.6, bAir); });
          bassNote(S(0), rt, sd * 10, .5); hat(S(12), .2, true);
        } else {
          [0, 1, 8, 9].forEach(function (x, j) { rim(S(x), j % 2 ? .3 : .48); });
          for (s = 0; s < 16; s += 2) hat(S(s), s % 4 === 2 ? .3 : .13, false);
          kick(S(0), .62); kick(S(8), .5); if (leg > 1) { clap(S(4), .26); clap(S(12), .3); }
          [[0, 0], [4, 7], [8, 12], [12, 7]].forEach(function (n) { bassNote(S(n[0]), rt + n[1], sd * 3, .56); });
          if (leg > 1) { var hop = [3, 2, 1, 2, 3, 1]; for (k = 0; k < 6; k++) if (rnd() < .78) felt(S(k * 2 + 2), vl[hop[(k + leg) % 6]] + 12, sd * 2.2, .3, k % 2 ? .45 : -.45, bLead); }
        }
        st.lastSeg = stop ? 'Station' : 'Rolling';
      } else if (trk === 'story') {
        // Version History · 92 BPM (the story page): the site growing up. 32 bars in four parts, one layer more each time:
        // 1.x a single chip voice, 2.x adds bass and a beat, 3.x adds warm chords, 4.x the lot with a lead on top
        var era = Math.floor(bar / 8) % 4, mel = [[0, 0], [3, 2], [6, 3], [8, 2], [11, 1], [14, 2]];
        mel.forEach(function (n, j) { if (era < 3 || j % 2 === 0) chip(S(n[0]), vl[(n[1] + bar) % 4] + (era ? 12 : 0), sd * 2.4, era ? .34 : .6, era ? (j % 2 ? .5 : -.5) : 0, bKeys, era ? 'triangle' : 'square'); });
        padSw.gain.setTargetAtTime([.004, .02, .055, .075][era], t0, .4);
        if (era > 0) { bassNote(S(0), rt, sd * 6, .62); bassNote(S(8), rt + (bar % 2 ? 7 : 12), sd * 4, .5); kick(S(0), .6); kick(S(era > 1 ? 10 : 8), .46); for (s = 2; s < 16; s += 4) hat(S(s), .26, false); }
        if (era > 1) { vl.forEach(function (m, j) { felt(S(0) + j * .03, m, sd * 12, .5, (j - 1.5) * .3, bKeys); }); clap(S(4), .3); clap(S(12), .36); }
        if (era > 2) { lead(S(0), vl[3] + 12, sd * 7, .5, .1); lead(S(8), vl[2] + 12, sd * 6, .42, -.1); if (bar % 2 === 0) bell(S(0), vl[1] + 24, .3, -.4, 3.4, bAir); }
        st.lastSeg = 'Version ' + (era + 1) + '.x';
      } else if (trk === 'build') {
        // Kota Lama · 84 BPM (Buildings): interlocking bronze bells on five notes, a low gong every four bars, and hand drums that join after the first eight
        var pel = [69, 72, 74, 76, 79, 81], fig = [0, 2, 3, 2, 4, 3, 1, 2], sec = Math.floor(bar / 8) % 3;
        for (k = 0; k < 8; k++) if (sec || k % 2 === 0) bell(S(k * 2), pel[(fig[k] + (bar % 4 === 3 ? 1 : 0)) % 6], k % 4 ? .2 : .3, k % 2 ? .5 : -.5, 1.8, bAir);
        if (sec === 2) for (k = 0; k < 4; k++) bell(S(k * 4 + 1), pel[(fig[k * 2] + 2) % 6] + 12, .13, k % 2 ? -.7 : .7, 1.2, bAir);
        if (bar % 4 === 0) bell(S(0), 45, .55, 0, 7, bAir);
        vl.forEach(function (m, j) { felt(S(0) + j * .05, m, sd * 13, .4 - j * .03, (j - 1.5) * .28, bKeys); }); bassNote(S(0), rt, sd * 7, .5); bassNote(S(10), rt + 7, sd * 4, .36);
        if (sec) { kick(S(0), .46); kick(S(6), .28); kick(S(10), .34); [3, 4, 7, 11, 12, 14].forEach(function (x, j) { rim(S(x), j % 2 ? .34 : .2); }); }
        if (bar % 8 === 6) lead(S(0), pel[3], sd * 10, .4, .15);
        st.lastSeg = ['Courtyard', 'Arcade', 'Dome'][sec];
      } else {
        // Quiet Study · 64 BPM (Notes): calm felt piano, zero drums, generous breathing space
        vl.forEach(function (m, j) { felt(S(0) + j * .04, m, sd * 14, .52 - j * .04, (j - 1.5) * .28, bKeys); });
        if (bar % 2 === 0) bassNote(S(0), rt, sd * 12, .38);
        if (rnd() < .65) felt(S(6), vl[3] + 12, sd * 8, .42, .3, bLead);
        if (rnd() < .45) bell(S(12), vl[2] + 12, .34, -.35, 4.5, bAir);
        st.lastSeg = 'Study';
      }
      st.bar = bar; st.lastBo = bar % 8;
      return beat * 4;
    }

    function buildBar(bar, t0) {
      if (trk !== 'home') return buildTabBar(bar, t0);
      var L = locate(bar), seg = L.seg, bo = L.bo, name = seg.n, last = bo === seg.b - 1, sd, sw = .15, i;
      st.bpm = lerp(st.bpm, tempoFor(env.T), .55); sd = st.sd = 60 / st.bpm / 4;
      var beat = sd * 4, delT = beat * .75; dL.delayTime.setTargetAtTime(delT, t0, .05); dR.delayTime.setTargetAtTime(delT * 1.0, t0, .05);
      var rnd = rngFor(bar + 7), en = .4 + .6 * env.energy;
      ctrl(t0);
      // chord
      var chs = progOf(seg.p, st.mood == null ? 0 : st.mood);
      if (bo % 2 === 0 || !st.ch) {
        st.mood = moodNow(); chs = progOf(seg.p, st.mood); st.ch = chs[Math.floor(bo / 2) % chs.length]; st.vl = voice(st.ch, st.vl, 4); st.root = bassMidi(st.ch.r);
        padTo(t0, st.vl, .32); swTo(t0, st.root, .5); sub.frequency.setTargetAtTime(hz(st.root < 40 ? st.root : st.root - 12), t0, .12);   // never under E1: lower only eats headroom
       
        padSw.gain.setTargetAtTime(.052 + .02 * (1 - Math.abs(env.T - 1)), t0, .12); padSw.gain.setTargetAtTime(.088 + .03 * (1 - Math.abs(env.T - 1)), t0 + .5, .7);
      }
      var ch = st.ch, vl = st.vl, root = st.root, nextCh = ch;
      if (bo % 2 === 1) { nextCh = last ? progOf(FORM[(L.i + 1) % FORM.length].p, st.mood)[0] : chs[(Math.floor(bo / 2) + 1) % chs.length]; }
      var nextRoot = bassMidi(nextCh.r);
      function S(s) { return t0 + s * sd; } function W(s) { return t0 + s * sd + ((s & 1) ? sw * sd : 0); }
      var pool = []; vl.concat(vl.map(function (m) { return m + 12; })).forEach(function (m) { if (m >= 62 && m <= 88) pool.push(m); }); pool.sort(function (a, b) { return a - b; });
      var lay = {};
      switch (name) {
        case 'Intro': lay = { bass: bo >= 3 ? 'pedal' : 0, arp: bo >= 6 ? 1 : 0, hat: bo === 7, }; break;
        case 'A': lay = { bass: 'walk', arp: 1, kick: bo >= 4, hat: bo >= 4, clap: bo >= 8 ? 'clap' : bo >= 4 ? 'rim' : 0, lead: (bo < 4 || (bo >= 8 && bo < 12)) ? (bo < 4 ? 'motif' : 'motif2') : 0, ls: bo < 4 ? 0 : 8, counter: bo >= 12, fill: last }; break;
        case 'B': lay = { bass: 'walk', arp: 2, kick: 1, hat: 1, clap: 'clap', lead: bo < 4 ? 'dev1' : (bo >= 8 && bo < 12) ? 'dev2' : 0, ls: bo < 4 ? 0 : 8, counter: (bo >= 4 && bo < 8) || bo >= 12, fill: last, imp: bo === 0 }; break;
        case 'Bridge': lay = { bass: 'pedal', kick: bo >= 4 ? 'heart' : 0, lead: 'aug', ls: 0, riser: bo === 7 }; break;
        case "A'": lay = { bass: 'walk', arp: 2, kick: 1, hat: 'full', clap: 'clap', lead: (bo < 4 || (bo >= 8 && bo < 12)) ? 'full' : 0, ls: bo < 4 ? 0 : 8, counter: (bo >= 4 && bo < 8) || bo >= 12, fill: last, imp: bo === 0 }; break;
        case 'Outro': lay = { bass: bo < 4 ? 'walk' : 'pedal', arp: bo < 4 ? 1 : 0, kick: bo < 2, hat: bo < 2, lead: bo < 4 ? 'head' : 0, ls: 0 }; break;
      }
      if (name === 'A' && last || name === 'B' && last || name === 'Bridge' && last) { lay.riser = true; }
      if (name === "A'" && last) lay.riser = false;
      /* bass */
      if (lay.bass === 'walk') {
        var odd = bo % 2 === 1, five = root + 7, oct = root + 12, appr = nextRoot + (root > nextRoot ? 1 : -1);
        if (!odd) { bassNote(S(0), root, sd * 6, 1); bassNote(W(7), five, sd * 2, .55); bassNote(S(8), root, sd * 3, .8); bassNote(W(11), oct > 52 ? root : oct, sd * 2, .5); bassNote(S(12), ch.q[1] === 3 ? root + 3 : root + 4, sd * 3, .7); }
        else { bassNote(S(0), root, sd * 5, .95); bassNote(S(6), root, sd * 1.5, .5); bassNote(W(9), five, sd * 3, .7); bassNote(S(12), oct > 52 ? five : oct, sd * 2, .6); bassNote(W(15), appr, sd * 1.5, .6); }
      } else if (lay.bass === 'pedal') { bassNote(S(0), root, sd * 12, .6); if (bo % 2) bassNote(S(8), root + 7, sd * 7, .3); }
      /* arpeggio */
      if (lay.arp && pool.length > 5) {
        var pat = lay.arp === 2 ? [[0, 2, 3, 6, 8, 10, 11, 14], [0, 1, 2, 4, 3, 2, 1, 5]] : [[0, 3, 6, 8, 11, 14], [0, 2, 4, 2, 3, 1]], rot = bo % 2, base = 1;
        pat[0].forEach(function (s, k) {
          if (rnd() < (lay.arp === 2 ? .12 : .2) * (1.3 - env.energy)) return;
          var m = pool[Math.min(pool.length - 1, base + (pat[1][k] + rot) % 6)], v = (s % 8 === 0 ? .7 : .42) * (.6 + .4 * en);
          epiano(W(s), m, v, rnd() * 1.1 - .55, 1.3, bKeys);
        });
      }
      /* lead motif */
      if (lay.lead) {
        var rel = bo - (lay.ls || 0), kind = lay.lead, notes = motif(kind === 'full' ? 'motif' : kind), lo = rel * 16 * (kind === 'aug' ? 1 : 1), hi = lo + 16;
        notes.forEach(function (n) {
          if (n[0] < lo || n[0] >= hi) return; var tt = S(n[0] - lo), dur = n[2] * sd * .98, m = n[1];
          if (kind === 'head') lead(tt, m, dur, .55, 0);
          else { lead(tt, m, dur, kind === 'aug' ? .75 : .95, 0); if (kind === 'full') { lead(tt, m - 4 > 0 ? m - 3 : m, dur, .45, -.25); } }
        });
      }
      /* counter-melody: stepwise on chord tones, high, in the gaps */
      if (lay.counter) {
        var cp = []; ch.q.forEach(function (iv) { cp.push((ch.r + iv) % 12); });
        [2, 10].forEach(function (s, k) {
          var tgt = st.cPrev - 1.6 + (rnd() * 2 - 1), b = 0, bd = 1e9;
          for (var m = 70; m <= 88; m++) if (cp.indexOf(m % 12) >= 0 && m !== st.cPrev) { var dd = Math.abs(m - tgt); if (dd < bd) { bd = dd; b = m; } }
          st.cPrev = b; if (b > 84) st.cPrev = 79;
          epiano(S(s), b, k ? .5 : .62, .35 * (k ? -1 : 1), 2.6, bKeys, true);
        });
      }
      /* the signature, on the beat: twice in the intro, at the head of the big sections, once in the bridge, and to close */
      var sg = name === 'Intro' ? (bo === 2 || bo === 6) : name === 'B' || name === "A'" ? bo === 0 : name === 'Bridge' ? bo === 4 : name === 'Outro' && (bo === 5 || bo === 7);
      if (sg) { var near = SIG[0].map(function (m0) { var m = m0 + HOMEKEY - 4 + 1; for (var j = 0; j < 7; j++) { if (ch.q.some(function (iv) { return (ch.r + iv - m + j + 120) % 12 === 0; })) return m - j; } return m; });
        near.forEach(function (m, j) { ding(S(j * 4), m, [.62, .7, .8][j], [-.35, .35, 0][j], j === 2 ? 3.6 : 2.2, bLead.in); glassBell(S(j * 4), hz(m + (m > 82 ? 0 : 12)), .03, [.35, -.35, 0][j], bLead.in, 2.4); }); }
      /* drums */
      var dv = en;
      if (lay.kick) {
        var kp = lay.kick === 'heart' ? [[0, .5], [8, .4]] : (bo % 2 ? [[0, 1], [7, .45], [10, .85]] : [[0, 1], [10, .85]]);
        if (name === 'B' || name === "A'") kp = bo % 2 ? [[0, 1], [7, .45], [10, .85], [bo % 4 === 3 ? 14 : 12, .35]] : [[0, 1], [6, .3], [10, .85]];
        kp.forEach(function (k) { if (lay.fill && k[0] >= 12) return; kick(W(k[0]), k[1] * (.55 + .45 * dv)); });
      }
      if (lay.hat) {
        var full = lay.hat === 'full';
        for (i = 0; i < 16; i++) {
          var odd16 = i & 1, v;
          if (lay.fill && i >= 8) { hat(W(i), .2 + (i - 8) * .07, false); continue; }
          if (!odd16) v = (i % 4 === 0 ? .55 : .36); else if (rnd() < (full ? .6 : .32)) v = .15 + rnd() * .1; else continue;
          if (lay.hat === true && name === 'Intro') v = .12 + (i / 16) * .2;
          hat(W(i), v * (.5 + .5 * dv), i === 14 && bo % 4 === 3 && !lay.fill);
        }
      }
      if (lay.clap === 'clap') { [4, 12].forEach(function (s) { if (lay.fill && s === 12) return; clap(S(s) + sd * .02, .75 * (.5 + .5 * dv)); }); if (lay.fill) [12, 13, 14, 15].forEach(function (s, k) { clap(S(s), .25 + k * .15); }); }
      else if (lay.clap === 'rim') { rim(S(4), .7 * (.5 + .5 * dv)); if (bo % 2) rim(W(11), .3); rim(S(12), .45); }
      if (lay.riser) riser(t0 + sd * 8, sd * 8);
      if (lay.imp) impact(t0, .7 * (.6 + .4 * env.flight));
      if (name === 'Bridge' && bo === 1 && env.T > .8) train(S(2), 9, 1);
      st.bar = bar; st.lastSeg = name; st.lastBo = bo;
      return beat * 4;
    }
    /* schedule every bar that starts before `until` */
    E.start = function (t, bar0) { amb.nextT = t; amb.bar = 0; st.nextT = t; st.bar = bar0 || 0; st.mood = null; st.ch = null; st.vl = null; st.bpm = tempoFor(env.T); ctrl(t); };
    // a stalled clock (throttled timer, tab in the background, context resumed late) leaves nextT in the past, and the schedulers
    // would then fire every missed bar at once: skip ahead instead
    E.resync = function (now) { if (st.nextT < now) st.nextT = now + .1; if (amb.nextT < now) amb.nextT = now + .1; };
    E.pump = function (until) {
      var n = 0; if (opts.power) { E.resync(ac.currentTime); E.power(until); }
      if (act('y', until)) { while (st.nextT < until && n++ < 4) { var len = buildBar(st.bar, st.nextT); st.nextT += len; st.bar++; } } else if (st.nextT < until) st.nextT = until;
      if (hasZones) { n = 0; while (amb.nextT < until && n++ < 3) { ambBar(amb.nextT, amb.bar); amb.nextT += AMB; amb.bar++; }
        divePump(opts.power ? until - LOOK + .16 : until); }   // a short lead: this one follows the hand
    };
    E.state = function () { var L = locate(st.bar - 1 < 0 ? 0 : st.bar - 1); return { bar: st.bar, total: TOTAL, section: trk === 'home' ? L.seg.n : (st.lastSeg || trk), track: trk, bo: L.bo, bpm: Math.round(st.bpm), chord: st.ch ? st.ch.name : '', mood: st.mood, nextT: st.nextT, live: live }; };
    E.train = function (t) { train(t, 8, Math.random() < .5 ? -1 : 1); };
    E.jam = function (pad, t) {
      var vl = st.vl || [60, 64, 67, 71], rt = st.root || 45;
      if (pad === 0) {
        var m0 = vl[(Math.random() * vl.length) | 0] + 12;
        bell(t, m0, .85, (Math.random() - .5) * .9, 3.6, bLead);
      } else if (pad === 1) {
        var m1 = vl[vl.length - 1] + (Math.random() < .4 ? 12 : 0);
        lead(t, m1, .85, .82, (Math.random() - .5) * .6);
      } else if (pad === 2) {
        vl.forEach(function (m, j) { felt(t + j * .035, m, 2.2, .72 - j * .05, (j - 1.5) * .35, bKeys); });
      } else {
        bassNote(t, rt, 1.1, .95);
        bell(t + .04, vl[2] + 12, .55, 0, 2.8, bAir);
      }
    };
    E.bell = bell; E.bBell = bKeys;
    E.nextBarTime = function () { return st.nextT; };
    return E;
  }

  /* ================= realtime wrapper ================= */
  var env = { T: root.getAttribute('data-theme') === 'light' ? 0 : (root.getAttribute('data-theme') ? 2 : 0), energy: .55, flight: 0, ctx: .78 };
  var on = false, armed = false, ac = null, eng = null, fadeG = null, uiG = null, windG = null, windF = null, windL = null, rainG = null, rainF = null, rainL = null, an = null, timer = 0, vol = .75, lastGlyph = 0, lastTick = 0, started = 0, sawScene = false;
  var LOOK = .5;
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var sv = parseFloat(lsGet('sfx-vol')); if (sv >= 0 && sv <= 1) vol = sv;
  function vgain() { return Math.pow(vol, 1.6) * .95; }
  function themeT() { return root.getAttribute('data-theme') === 'light' || !root.getAttribute('data-theme') ? 0 : 2; }
  function sceneT() { var s = window.SceneTime; if (s && typeof s.get === 'function') { var v = +s.get(); if (v >= 0 && v <= 2) return v; } return themeT(); }
  var readAt = -1e9, lastKey = '', divP = -1;
  function readPage(force) {
    var nowMs = performance.now(); if (!force && nowMs - readAt < 8) return; readAt = nowMs;   // scroll and the per-frame loop can land in the same frame: read once
    var en = d.getElementById('enter'), vh = innerHeight;
    if (en) {
      var r = en.getBoundingClientRect(), inE = r.top < vh * .55 && r.bottom > vh * .45, hero = !inE && r.top > vh * .3;
      env.flight = inE ? 1 : 0; env.ctx = inE ? 1.08 : hero ? .8 : .62; env.energy = inE ? 1 : hero ? .55 : .3;
    } else { env.flight = 0; env.ctx = .78; env.energy = .55; }
    if (root.classList.contains('flying') || root.classList.contains('free-fly')) { env.flight = 1; env.ctx = 1.18; env.energy = 1; }
    pickZone();
    var dsE = d.getElementById('descent');
    if (dsE && eng && ac && on && ac.state === 'running') { var dq = dsE.getBoundingClientRect(), dp = clamp(-dq.top / Math.max(1, dq.height - vh), 0, 1); if (dq.top > 0) dp = 0; if (dp !== divP) { divP = dp; eng.dive(dp, ac.currentTime); } }
    var key = env.flight + '|' + env.ctx + '|' + env.energy;   // ctrl() writes a dozen automation events: only when the page state moved
    if (key !== lastKey) { lastKey = key; if (eng && ac) eng.ctrl(ac.currentTime); }
  }
  // page reading is driven by scroll, resize, and root class changes (flying/free-fly) instead of a 60fps idle rAF loop
  new MutationObserver(function () { if (on && !d.hidden) readPage(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  // the zone that fills most of the viewport (sections marked data-sfx-zone); pages without any keep the plain score
  var zone = null, zoneEls = null;
  function pickZone() {
    var els = zoneEls || (zoneEls = d.querySelectorAll('[data-sfx-zone]')); if (!els.length) { zoneEls = null; return; }
    var vh = innerHeight, sum = {}, best = null, bo = 0, i;
    for (i = 0; i < els.length; i++) { var r = els[i].getBoundingClientRect(), ov = Math.min(r.bottom, vh) - Math.max(r.top, 0); if (ov > 0) { var z = els[i].getAttribute('data-sfx-zone'); sum[z] = (sum[z] || 0) + ov; } }
    for (var k in sum) { var v = sum[k] * (k === zone ? 1.12 : 1); if (v > bo) { bo = v; best = k; } }
    var sk = window.SkyDive; if (sk && sk.active) { if (best === 'cosmos' && sk.broken) best = 'city'; else if (best === 'city' && !sk.broken && zone === 'cosmos') best = 'cosmos'; }   // the city's sound starts when the clouds break, not at a scroll position
    if (best && best !== zone) setZone(best);
  }
  function setZone(z) {
    var prev = zone; zone = z; root.setAttribute('data-sfx-zone-active', z);
    if (eng && ac && on) { var t = ac.currentTime + .02; eng.setZone(z, t, z === 'city' && prev === 'cosmos' ? .16 : 2.5 / 3); if (z === 'city' && prev === 'cosmos') eng.descend(t); }
    d.dispatchEvent(new CustomEvent('sfx-zone', { detail: { zone: z, prev: prev } }));
  }

  function ensure() {
    if (ac) return true;
    if (!Ctx) return false;
    try {
      ac = new Ctx(); env.T = sceneT(); readPage(true);
      eng = Engine(ac, env, { power: true, zones: !!d.querySelector('[data-sfx-zone]') });
      fadeG = ac.createGain(); fadeG.gain.value = 0; uiG = ac.createGain(); uiG.gain.value = .9;
      // Subtle scroll-velocity wind layer (active during orbital descent & KL drone flight)
      var wLen = ac.sampleRate * 2, wBuf = ac.createBuffer(1, wLen, ac.sampleRate), wData = wBuf.getChannelData(0), b0 = 0, b1 = 0, b2 = 0;
      for (var wi = 0; wi < wLen; wi++) { var wh = Math.random() * 2 - 1; b0 = .997 * b0 + wh * .029; b1 = .985 * b1 + wh * .032; b2 = .95 * b2 + wh * .048; wData[wi] = (b0 + b1 + b2 + wh * .018) * .3; }
      windF = ac.createBiquadFilter(); windF.type = 'bandpass'; windF.frequency.value = 320; windF.Q.value = 1.5;
      windG = ac.createGain(); windG.gain.value = .0001; windL = mkLoop(ac, wBuf, windF, 1.5);   // runs only while the page is scrolling in the descent or flight
      windF.connect(windG); windG.connect(fadeG);
      // Optional KL monsoon rain bed (off until toggled in Free Fly; zero CPU when stopped)
      var rLen = ac.sampleRate * 2, rBuf = ac.createBuffer(1, rLen, ac.sampleRate), rData = rBuf.getChannelData(0);
      for (var ri = 0; ri < rLen; ri++) rData[ri] = (Math.random() * 2 - 1) * .22;
      rainF = ac.createBiquadFilter(); rainF.type = 'bandpass'; rainF.frequency.value = 1750; rainF.Q.value = .65;
      rainG = ac.createGain(); rainG.gain.value = .0001; rainL = mkLoop(ac, rBuf, rainF, 1.8);
      rainF.connect(rainG); rainG.connect(fadeG);
      var clip = ac.createWaveShaper(); clip.curve = new Float32Array([-.97, .97]);
      eng.out.connect(fadeG); uiG.connect(fadeG); fadeG.connect(clip); clip.connect(ac.destination);
      an = ac.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .78; clip.connect(an);
      var pos = null; try { pos = JSON.parse(sessionStorage.getItem('sfx-pos') || 'null'); } catch (e) {}
      var bar0 = 0; if (pos && Date.now() - pos.ts < 30000) bar0 = pos.bar % 72;
      eng.start(ac.currentTime + .12, bar0); eng.setZone(zone || 'city', ac.currentTime + .1, .6);
      ac.onstatechange = onState;
      if (DEBUG) { window.__sfxAn = an; window.__sfxEng = eng; window.__sfxEnv = env; window.__sfxAc = ac; }
      return true;
    } catch (e) { ac = null; eng = null; return false; }
  }
  var chimed = false;
  function onState() {
    if (!ac || !on) return;
    if (ac.state === 'running') {
      armed = false; disarm(); if (eng) { var t = ac.currentTime + .02; eng.resync(ac.currentTime); eng.setZone(zone || 'city', t, .6); }
      if (!chimed) { chimed = true; if (window.__gate && !window.__gate.open) { /* the gate's launch sound is the greeting */ } else setTimeout(function () { if (on && ac) { tone(523.25, .04, .4, 'sine'); tone(783.99, .03, .5, 'sine', .08); } }, 250); }
      if (pendCue && eng) { var pc = pendCue; pendCue = null; playCue(pc); }
      sync();
    }
  }
  function fadeTo(v, secs) { if (!fadeG) return; var g = fadeG.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + secs); }
  function loop() {
    clearTimeout(timer); if (!ac || !on) return;
    if (ac.state === 'running' && !d.hidden) {
      eng.pump(ac.currentTime + LOOK);
      var s = eng.state(); if (s.bar !== loop.lastBar) { loop.lastBar = s.bar; try { sessionStorage.setItem('sfx-pos', JSON.stringify({ bar: s.bar, ts: Date.now() })); } catch (e) {} }
    }
    timer = setTimeout(loop, 40);
  }
  var offTimer = 0;
  function set(v, quiet) {
    v = !!v;
    if (v) {
      if (!ensure()) { on = false; sync(); return; }
      on = true; started = performance.now(); armed = ac.state !== 'running'; clearTimeout(offTimer); var pr = ac.resume(); if (pr && pr.then) pr.then(onState, function () {}); fadeTo(vgain(), 1.5); loop(); readPage(true); if (!armed) onState();
    } else {
      on = false; armed = false; disarm(); if (ac) { fadeTo(0, 1.5); clearTimeout(offTimer); offTimer = setTimeout(function () { if (!on && ac && ac.state === 'running') ac.suspend(); }, 1700); }   // the context is kept (nothing is rebuilt); suspended it costs nothing
    }
    if (!quiet) lsSet('sfx-on', v ? '1' : '0');
    sync(); if (v && !quiet) popShow(3500);
  }
  var uiLive = 0, UIKEY = TRACK_ID === 'home' ? Math.pow(2, 4 / 12) : 1;   // button tones follow the page's key
  function tone(f, vol2, len, type, delay, slide) {
    if (!on || !ac || ac.state !== 'running' || !uiG || uiLive >= 24) return;   // cap on UI one-shots in flight
    uiLive++; var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain(); o.onended = function () { uiLive--; };
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f * slide), t + len);
    g.gain.setValueAtTime(vol2, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(uiG); o.start(t); o.stop(t + len + .02);
  }
  var SCAN = [110, 130.81, 146.83, 164.81, 196, 220, 261.63, 311.13, 349.23, 392, 440, 523.25, 622.25, 698.46, 880];
  var DECODE = [220, 261.63, 311.13, 349.23, 392, 440, 523.25, 587.33, 659.26, 784, 880];
  var PENTA = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26, 783.99, 880];
  var api = {
    get on() { return on; },
    toggle: function () { set(!(on || armed)); },
    set: function (v) { set(v); },
    volume: function (v) { if (v == null) return vol; vol = clamp(+v, 0, 1); lsSet('sfx-vol', String(vol)); if (ac && on && fadeG) { var g = fadeG.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(vgain(), t, .05); } paintPop(); },
    state: function () { return eng ? eng.state() : null; },
    ready: function () { return !!(eng && ac && ac.state === 'running'); },   // the gate waits briefly for this so picture and sound start together
    analyser: function () { return an; },
    stems: function () { return eng ? eng.stems() : { pad: true, bass: true, keys: true, lead: true, air: true, drums: true }; },
    setStem: function (k, v) { if (!on) set(true); if (eng && ac) eng.setStem(k, v, ac.currentTime); },
    setMood: function (t) { env.T = clamp(+t, 0, 2); if (!on) set(true); if (eng && ac) eng.ctrl(ac.currentTime); },
    track: function () { return env.track || TRACK_ID; },
    setTrack: function (id) { if (!TRACK_META[id]) return; env.track = id; if (eng && ac) eng.setTrack(id, ac.currentTime); paintPop(); },
    jam: function (pad) { if (!on) set(true); if (eng && ac) eng.jam(pad | 0, ac.currentTime + .015); },
    exportWav: function (bars) {
      if (!OCtx) return Promise.reject(new Error('OfflineAudioContext unavailable'));
      var trkNow = env.track || TRACK_ID, Tnow = env.T;
      var bpm = trkNow === 'portfolio' ? 78 : trkNow === 'play' ? 124 : trkNow === 'lab' ? 118 : trkNow === 'notes' ? 64 : (Tnow <= 1 ? lerp(88, 80, Tnow) : lerp(80, 70, Tnow - 1));
      var nBars = clamp(bars || 8, 4, 16), sec = Math.min(32, nBars * (60 / bpm) * 4 + 2.5), sr = 44100;
      var oc = new OCtx(2, Math.floor(sr * sec), sr);
      var e2 = { T: Tnow, energy: .82, flight: .65, ctx: .95, track: trkNow };
      var en = Engine(oc, e2, { zones: false });
      var curStems = eng ? eng.stems() : null;
      if (curStems) Object.keys(curStems).forEach(function (k) { en.setStem(k, curStems[k], 0); });
      var outG = oc.createGain(); outG.gain.setValueAtTime(.001, 0); outG.gain.linearRampToValueAtTime(.9, .35);
      outG.gain.setValueAtTime(.9, Math.max(.5, sec - 2.2)); outG.gain.linearRampToValueAtTime(.0001, sec - .05);
      en.out.connect(outG); outG.connect(oc.destination);
      en.start(.05, 0); en.ctrl(0); en.setZone('city', 0, 0);
      for (var u = .5; u < sec - 1.8; u += .5) en.pump(u);
      return oc.startRendering().then(function (ab) {
        var ch0 = ab.getChannelData(0), ch1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : ch0;
        var len = ch0.length, buf = new ArrayBuffer(44 + len * 4), dv = new DataView(buf), o = 0;
        function ws(s) { for (var j = 0; j < s.length; j++) dv.setUint8(o++, s.charCodeAt(j)); }
        ws('RIFF'); dv.setUint32(o, 36 + len * 4, true); o += 4; ws('WAVE'); ws('fmt ');
        dv.setUint32(o, 16, true); o += 4; dv.setUint16(o, 1, true); o += 2; dv.setUint16(o, 2, true); o += 2;
        dv.setUint32(o, sr, true); o += 4; dv.setUint32(o, sr * 4, true); o += 4; dv.setUint16(o, 4, true); o += 2; dv.setUint16(o, 16, true); o += 2;
        ws('data'); dv.setUint32(o, len * 4, true); o += 4;
        for (var i = 0; i < len; i++) {
          var l = clamp(ch0[i], -1, 1), r = clamp(ch1[i], -1, 1);
          dv.setInt16(o, l < 0 ? l * 0x8000 : l * 0x7fff, true); o += 2;
          dv.setInt16(o, r < 0 ? r * 0x8000 : r * 0x7fff, true); o += 2;
        }
        return { blob: new Blob([buf], { type: 'audio/wav' }), filename: '7ymera-' + trkNow + '-' + nBars + 'bars.wav' };
      });
    },
    setRain: function (v) {
      if (!ac || !rainG || !rainL) return;
      var t = ac.currentTime, p = rainG.gain; p.cancelScheduledValues(t);
      if (v && on) { rainL.start(t); p.setTargetAtTime(.18, t, .4); }
      else { p.setTargetAtTime(.0001, t, .35); rainL.stop(t + .9); }
    },
    zone: function () { return zone; },
    cue: function (n) { d.dispatchEvent(new CustomEvent('sfx-cue', { detail: { name: n } })); },
    beep: function (f, len, type, v, slide) { tone(f, v || .04, len || .1, type || 'square', 0, slide); },
    tick: function () { var n = performance.now(); if (n - lastTick < 60) return; lastTick = n; tone(1320, .018, .035, 'square'); },
    glyph: function () { var n = performance.now(); if (n - lastGlyph < 38) return; lastGlyph = n; tone(SCAN[(Math.random() * SCAN.length) | 0] * (.92 + Math.random() * .16), .02, .022, 'square'); },
    lock: function (p) { var f = UIKEY * DECODE[Math.round(clamp(p, 0, 1) * (DECODE.length - 1))]; tone(f, .1, .09, 'sine'); tone(f * 2, .03, .07, 'sine'); },
    done: function () { [523.25, 659.26, 783.99].forEach(function (f, i) { tone(f * UIKEY, .05 - i * .01, .4, 'sine', i * .018); }); },
    chime: function (i) { var f = UIKEY * PENTA[(i | 0) % PENTA.length]; tone(f, .05, .7, 'sine'); tone(f * 1.5, .02, .6, 'sine', .05); },
    ripple: function () { tone(660, .03, .25, 'sine', 0, .5); },
    _train: function () { if (on && ac && eng) eng.train(ac.currentTime + .05); }
  };
  window.__sfx = api; window.SFX = api;
  if (DEBUG) api.render = function (sec, o) {
    o = o || {}; var oc = new OCtx(2, Math.floor(44100 * sec), 44100), e2 = { T: o.T == null ? 2 : o.T, energy: o.energy == null ? .7 : o.energy, flight: o.flight || 0, ctx: o.ctx || .8 };
    var en = Engine(oc, e2); en.out.connect(oc.destination); en.start(.1, o.bar || 0); en.ctrl(0); en.setZone(o.zone || 'city', 0, 0);
    (o.script || []).forEach(function (s) { if (s[1] === 'zone') { en.setZone(s[2], s[0], s[3] == null ? .8 : s[3]); if (s[2] === 'city' && s[4]) en.descend(s[0]); } else if (s[1] === 'cue') en.cue(s[2], s[0]); });
    if (o.cue) en.cue(o.cue, o.cueAt || .2);
    for (var u = .5; u < sec + 1; u += .5) en.pump(u); return oc.startRendering();
  };

  /* ================= UI: button, meter, popover ================= */
  var pop = null, popTimer = 0, popOpen = false, rng = null, outEl = null, secEl = null, bars = btn ? btn.querySelectorAll('.sfx-bars i') : [], reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sync() {
    if (btn) { var shown = on || armed; btn.setAttribute('aria-pressed', shown ? 'true' : 'false'); btn.classList.toggle('on', shown); btn.classList.toggle('live', on && !reduce); btn.setAttribute('aria-label', armed ? 'Sound on, starts at your next tap. Turn sound off' : on ? 'Sound on. Turn sound off' : 'Sound off. Turn sound on'); }
    root.classList.toggle('sfx-on', on);
    d.dispatchEvent(new CustomEvent('sfx-change', { detail: { on: on } }));
    paintPop(); meterKick();
  }
  function buildPop() {
    if (pop || !btn) return;
    var st = d.createElement('style');
    st.textContent = '.sfxp{position:fixed;z-index:90;width:min(290px,calc(100vw - 24px));padding:14px 14px 12px;border:1px solid var(--line,rgba(128,128,128,.4));border-radius:12px;background:var(--surface,var(--bg,#fff));color:var(--ink,#111);box-shadow:0 16px 44px rgba(0,0,0,.24);font:500 .74rem/1.3 var(--f-mono,ui-monospace,monospace);opacity:0;visibility:hidden;transform:translateY(-6px);transition:opacity .18s,transform .18s,visibility 0s .18s}' +
      '.sfxp.open{opacity:1;visibility:visible;transform:none;transition:opacity .18s,transform .18s}' +
      '.sfxp b{display:block;font-size:.84rem;letter-spacing:.02em}.sfxp .s{display:block;margin-top:3px;color:var(--muted,#667);letter-spacing:.04em;text-transform:uppercase;font-size:.66rem}' +
      '.sfxp .v{display:flex;align-items:center;gap:10px;margin-top:8px}.sfxp .v span{min-width:2.4em;text-align:right;color:var(--muted,#667)}' +
      '.sfxp input[type=range]{-webkit-appearance:none;appearance:none;flex:1;height:38px;margin:0;background:transparent;cursor:pointer}' +
      '.sfxp input[type=range]::-webkit-slider-runnable-track{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--accent,#0a6c74) var(--p,75%),var(--line,rgba(128,128,128,.4)) var(--p,75%))}' +
      '.sfxp input[type=range]::-moz-range-track{height:6px;border-radius:3px;background:var(--line,rgba(128,128,128,.4))}.sfxp input[type=range]::-moz-range-progress{height:6px;border-radius:3px;background:var(--accent,#0a6c74)}' +
      '.sfxp input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-9px;border-radius:50%;background:var(--accent,#0a6c74);border:3px solid var(--surface,var(--bg,#fff));box-shadow:0 0 0 1px var(--accent,#0a6c74)}' +
      '.sfxp input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--accent,#0a6c74);border:3px solid var(--surface,var(--bg,#fff))}' +
      '.sfxp button{margin-top:6px;width:100%;min-height:44px;border-radius:9px;border:1px solid var(--accent,#0a6c74);background:transparent;color:var(--ink,#111);font:700 .74rem var(--f-mono,monospace);letter-spacing:.06em;text-transform:uppercase;cursor:pointer}' +
      '.sfxp button[aria-pressed=true]{background:var(--accent,#0a6c74);color:var(--accent-ink,#fff)}';
    d.head.appendChild(st);
    var tm = TRACK_META[TRACK_ID] || TRACK_META.home;
    pop = d.createElement('div'); pop.className = 'sfxp'; pop.setAttribute('role', 'group'); pop.setAttribute('aria-label', 'Sound settings');
    pop.innerHTML = '<b>' + tm.title + '</b><span class="s">' + tm.sub + '</span><label class="v"><input type="range" min="0" max="100" step="1" aria-label="Volume"><span></span></label><button type="button" aria-pressed="false"></button>';
    d.body.appendChild(pop);
    rng = pop.querySelector('input'); outEl = pop.querySelector('.v span'); secEl = pop.querySelector('.s');
    rng.addEventListener('input', function () { api.volume(rng.value / 100); });
    pop.querySelector('button').addEventListener('click', function () { api.toggle(); });
    pop.addEventListener('mouseenter', function () { clearTimeout(popTimer); }); pop.addEventListener('mouseleave', function () { popHide(500); });
    pop.addEventListener('focusin', function () { clearTimeout(popTimer); }); pop.addEventListener('pointerdown', function () { clearTimeout(popTimer); });
    pop.addEventListener('keydown', function (e) { if (e.key === 'Escape') { popOpen = false; pop.classList.remove('open'); btn.focus(); } });
  }
  function paintPop() {
    if (!pop) return; var p = Math.round(vol * 100); rng.value = p; rng.style.setProperty('--p', p + '%'); outEl.textContent = p + '%';
    var b = pop.querySelector('button'); b.setAttribute('aria-pressed', on || armed ? 'true' : 'false'); b.textContent = on ? 'Sound on: tap to stop' : armed ? 'Starts at your next tap' : 'Sound off: tap to play';
    var activeTrack = env.track || TRACK_ID;
    var tm = TRACK_META[activeTrack] || TRACK_META.home, s = api.state();
    var tb = pop.querySelector('b'); if (tb && tb.textContent !== tm.title) tb.textContent = tm.title;
    if (s && on) secEl.textContent = s.section + ' · bar ' + (((s.bar - 1) % 72 + 72) % 72 + 1) + (activeTrack === 'home' ? '/72' : '') + ' · ' + s.bpm + ' bpm' + (activeTrack === 'home' ? ' · ' + ['day', 'golden hour', 'night'][s.mood == null ? 0 : s.mood] : '');
    else secEl.textContent = tm.sub;
  }
  function popShow(autoHide) {
    if (!btn) return; buildPop(); if (!pop) return; var r = btn.getBoundingClientRect();
    pop.style.top = Math.round(r.bottom + 8) + 'px'; pop.style.right = Math.max(12, Math.round(innerWidth - r.right)) + 'px'; pop.style.left = 'auto';
    paintPop(); popOpen = true; pop.classList.add('open'); clearTimeout(popTimer); if (autoHide) popTimer = setTimeout(function () { pop.classList.remove('open'); popOpen = false; }, autoHide);
  }
  function popHide(ms) { clearTimeout(popTimer); popTimer = setTimeout(function () { if (pop && !pop.contains(d.activeElement)) { pop.classList.remove('open'); popOpen = false; } }, ms || 0); }
  setInterval(function () { if (popOpen && on) paintPop(); }, 1000);

  var mRaf = 0, mBuf = null, mFrame = 0;
  function meter() {
    mRaf = 0; if (!btn || !bars.length) return;
    if (!on || !an || d.hidden || reduce) { for (var i = 0; i < bars.length; i++) bars[i].style.transform = ''; return; }
    if (++mFrame % 2 === 0) {
      mBuf = mBuf || new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(mBuf);
      var edges = [1, 3, 7, 16, 40];
      for (var b = 0; b < 4; b++) { var s = 0, n = 0; for (var k = edges[b]; k < edges[b + 1]; k++) { s += mBuf[k]; n++; } var lv = clamp(.18 + (s / n / 255) * 1.9, .18, 1); bars[b].style.transform = 'scaleY(' + lv.toFixed(2) + ')'; }
    }
    mRaf = requestAnimationFrame(meter);
  }
  function meterKick() { if (!mRaf && on && !reduce) mRaf = requestAnimationFrame(meter); else if (!on) { for (var i = 0; i < bars.length; i++) bars[i].style.transform = ''; } }

  /* ================= wiring ================= */
  if (btn) {
    btn.addEventListener('click', function () { if (performance.now() - (armGate || 0) < 700) { popShow(3500); return; } api.toggle(); });
    btn.addEventListener('mouseenter', function () { popShow(0); }); btn.addEventListener('mouseleave', function () { popHide(450); });
    btn.addEventListener('focus', function () { if (btn.matches(':focus-visible')) popShow(0); }); btn.addEventListener('blur', function () { popHide(300); });
    btn.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) { popOpen = false; pop.classList.remove('open'); } });
  }
  d.addEventListener('click', function (e) { if (on && e.target.closest && e.target.closest('a, button, [role=tab], summary')) api.tick(); }, true);
  d.addEventListener('click', function (e) { if (popOpen && pop && !pop.contains(e.target) && e.target !== btn && !(btn && btn.contains(e.target))) { popOpen = false; pop.classList.remove('open'); } });
  var pendCue = null;
  function playCue(n) { if (n === 'gate-launch' || n === 'gate-soft') fadeTo(vgain(), .02); eng.cue(n, ac.currentTime + .03);   // gate cues follow the first tap: skip the 1.5 s fade-in, it would swallow the press
    if (n === 'flight-start') { env.flight = 1; eng.ctrl(ac.currentTime); } }
  d.addEventListener('sfx-cue', function (e) {
    var n = e.detail && e.detail.name; if (!n || !on || !ac || !eng || d.hidden) return;
    if (ac.state !== 'running') { if (n === 'gate-launch' || n === 'gate-soft') pendCue = n; return; }   // the gate click is the first gesture: the context may still be resuming
    playCue(n);
  });
  ['sky-break', 'sky-close'].forEach(function (n) { d.addEventListener(n, function () { readPage(true); }); });
  d.addEventListener('gate-back', function () { if (eng && ac && eng.musicGate) eng.musicGate(0, 0, .8); });   // the logo was pressed: back to silence, as before the first press
  d.addEventListener('gate-open', function () { if (eng && ac && eng.musicGate) eng.musicGate(1, ac.currentTime + .05, 3.4); });   // the music blooms in under the glass reveal, after the launch boom
  d.addEventListener('sec-change', function (e) { if (on) api.chime(e.detail && e.detail.index); });
  var tPend = 0;
  d.addEventListener('scenetime', function (e) { sawScene = true; env.T = clamp(+(e.detail && e.detail.t) || 0, 0, 2); if (!tPend) tPend = setTimeout(function () { tPend = 0; if (eng && ac) eng.ctrl(ac.currentTime); }, 250); });
  new MutationObserver(function () { if (!sawScene) { env.T = themeT(); if (eng && ac) eng.ctrl(ac.currentTime); } }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  var pend = 0, lastSy = scrollY, lastSt = performance.now(), windCalm = 0, windOff = 0;
  function onScroll() {
    if (pend) return;
    pend = requestAnimationFrame(function () {
      pend = 0; readPage();
      var now = performance.now(), dt = Math.max(16, now - lastSt), vel = Math.abs(scrollY - lastSy) / dt;
      lastSy = scrollY; lastSt = now;
      if (on && ac && windG && windF) {
        var ds = d.getElementById('descent'), inDs = false;
        if (ds) { var dr = ds.getBoundingClientRect(); inDs = dr.top < innerHeight && dr.bottom > 0; }
        var activeZone = env.flight > .5 || inDs;
        var v = activeZone ? clamp(vel * .42, 0, 1) : 0;
        var t = ac.currentTime;
        if (v > .02 && windL) { clearTimeout(windOff); windL.start(t); }
        windG.gain.setTargetAtTime(v > .02 ? .004 + v * .11 : .0001, t, .08);
        windF.frequency.setTargetAtTime(240 + v * 920 + (inDs ? 180 : 0), t, .1);
        clearTimeout(windCalm);
        windCalm = setTimeout(function () { if (ac && windG) windG.gain.setTargetAtTime(.0001, ac.currentTime, .22); clearTimeout(windOff); windOff = setTimeout(function () { if (ac && windL) windL.stop(ac.currentTime); }, 1500); }, 180);
      }
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  d.addEventListener('visibilitychange', function () { if (!ac || !on) return; if (d.hidden) ac.suspend(); else { var pr = ac.resume(); if (eng) eng.resync(ac.currentTime); if (pr && pr.then) pr.then(function () { if (eng && ac) eng.resync(ac.currentTime); onState(); }, function () {}); meterKick(); readPage(true); } });
  var armGate = 0, armEvs = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown', 'click'];
  function go(e) {
    if (e && e.type === 'keydown' && (e.key === 'Escape' || e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta')) return;   // those do not count as a user activation
    armGate = performance.now();
    if (!on) { if (lsGet('sfx-on') === '0') { disarm(); return; } set(true, true); }
    else if (ac && ac.state !== 'running') { var pr = ac.resume(); if (pr && pr.then) pr.then(onState, function () {}); }
  }
  function disarm() { armEvs.forEach(function (n) { removeEventListener(n, go, true); }); }
  // On by default on every page, and wherever sound was left on; a stored "0" always means off.
  var stored = lsGet('sfx-on'), frontPage = true; // on by default on every page (owner's call, 22 Nov)
  if (Ctx && (stored === '1' || (stored == null && frontPage))) {
    armed = true;   // allowed to play; browsers need a real tap or key first (wheel and scroll do not count as user activation)
    armEvs.forEach(function (n) { addEventListener(n, go, { capture: true, passive: true }); });
    // no engine at load and no autoplay attempt: nothing is built until the first real click, tap or key, which builds the engine and
    // starts it (silent fade-in). A stored "0" means off.
  }
  if (!Ctx && btn) btn.hidden = true;
  readPage(true); sync();
})();
