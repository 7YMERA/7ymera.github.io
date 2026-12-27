/* player.js: the site's own video player, for the trailers.
   <div class="vp"><video …></div> gets controls: play, a scrub line, time, sound, full screen. The sound always fades in when you press play.
   [data-trailer="kakilima"] on any button opens that trailer in one shared pop-up. */
(function () {
  var d = document, I = {
    play: '<path d="M7 4.5 19.5 12 7 19.5z" fill="currentColor"/>', pause: '<path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" fill="currentColor"/>',
    on: '<path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z" fill="currentColor"/><path d="M15 9a4.2 4.2 0 0 1 0 6M17.6 6.4a8 8 0 0 1 0 11.2"/>', off: '<path d="M4 9.5v5h3.6L12 18.5v-13L7.6 9.5z" fill="currentColor"/><path d="m15.5 9.5 5 5m0-5-5 5"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + '</svg>'; }
  function mmss(s) { s = Math.max(0, Math.floor((s || 0) + .4)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function hush() { var b = d.getElementById('sfx-btn'); if (b && b.getAttribute('aria-pressed') === 'true') b.click(); } // the page's own music steps aside

  function dress(box) {
    var v = box.querySelector('video'); if (!v || box._vp) return; box._vp = v; v.controls = false; v.removeAttribute('controls');
    var big = d.createElement('button'), bar = d.createElement('div');
    big.type = 'button'; big.className = 'vp-big'; big.innerHTML = svg('play'); big.setAttribute('aria-label', 'Play the trailer');
    bar.className = 'vp-bar'; bar.innerHTML = '<button type="button" class="vp-b" data-k="play"></button><input class="vp-seek" type="range" min="0" max="1000" value="0" step="1" aria-label="Position in the trailer"><span class="vp-t">0:00</span><button type="button" class="vp-b" data-k="mute"></button><button type="button" class="vp-b" data-k="full" aria-label="Full screen">' + svg('full') + '</button>';
    box.appendChild(big); box.appendChild(bar);
    var b = {}, seek = bar.querySelector('.vp-seek'), time = bar.querySelector('.vp-t'), fade = 0, idle = 0, drag = false;
    Array.prototype.forEach.call(bar.querySelectorAll('.vp-b'), function (e) { b[e.getAttribute('data-k')] = e; });
    function face() {
      box.classList.toggle('is-on', !v.paused); b.play.innerHTML = svg(v.paused ? 'play' : 'pause'); b.play.setAttribute('aria-label', v.paused ? 'Play' : 'Pause');
      b.mute.innerHTML = svg(v.muted ? 'off' : 'on'); b.mute.setAttribute('aria-label', v.muted ? 'Turn sound on' : 'Turn sound off');
    }
    function tick() { var D = v.duration || +box.getAttribute('data-len') || 0, p = D ? v.currentTime / D : 0; if (!drag) seek.value = Math.round(p * 1000); seek.style.setProperty('--p', p * 100 + '%'); seek.setAttribute('aria-valuetext', mmss(v.currentTime) + ' of ' + mmss(D)); time.textContent = mmss(v.currentTime) + ' / ' + mmss(D); }
    function swell() { // from silence to full over 1.8 s, every time it starts
      clearInterval(fade); var t0 = performance.now(); v.volume = 0;
      fade = setInterval(function () { var k = Math.min(1, (performance.now() - t0) / 1800); v.volume = k * k * .9; if (k === 1) clearInterval(fade); }, 40);
    }
    function go() { if (v.paused) { hush(); if (v.ended) v.currentTime = 0; swell(); var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }
    function awake() { box.classList.remove('is-idle'); clearTimeout(idle); idle = setTimeout(function () { if (!v.paused && !bar.contains(d.activeElement)) box.classList.add('is-idle'); }, 2400); }
    big.addEventListener('click', function () { go(); }); v.addEventListener('click', go); b.play.addEventListener('click', go);
    b.mute.addEventListener('click', function () { v.muted = !v.muted; });
    b.full.addEventListener('click', function () { if (d.fullscreenElement) d.exitFullscreen(); else if (box.requestFullscreen) box.requestFullscreen().catch(function () {}); else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); });
    seek.addEventListener('input', function () { drag = true; if (v.duration) v.currentTime = seek.value / 1000 * v.duration; tick(); }); seek.addEventListener('change', function () { drag = false; });
    ['play', 'pause', 'volumechange', 'ended'].forEach(function (e) { v.addEventListener(e, face); }); ['timeupdate', 'loadedmetadata', 'seeked'].forEach(function (e) { v.addEventListener(e, tick); });
    ['pointermove', 'pointerdown', 'keydown', 'focusin'].forEach(function (e) { box.addEventListener(e, awake); }); v.addEventListener('pause', awake);
    v._go = go; v._stop = function () { clearInterval(fade); v.pause(); };
    face(); tick();
  }
  Array.prototype.forEach.call(d.querySelectorAll('.vp'), dress);

  var LIST = {
    halcyon: ['halcyon', 62, 'https://halcyon-xy.vercel.app', 'Visit site', 'The halcyon trailer: a kingfisher made of a satellite\'s light drops through a storm into Kuala Lumpur, flies beside a glass train and round a nuclear plant, dives past its reactor, catches a fish and carries it home at dawn. Music only, no speech.', 'halcyon-2'],
    kakilima: ['KakiLima', 38, 'https://kakilima-my.vercel.app', 'Visit site', 'The KakiLima trailer: a bus sits in a 2026 traffic jam, a yellow line sweeps past, shophouses spelling KakiLima light up, and the ideas for 2036 follow. Music only, no speech.', 'kakilima-2'],
    'mind-the-train': ['Mind the Train', 40, 'https://mindthetrain-my.vercel.app', 'Visit site', 'The Mind the Train trailer: a yellow train flies through the clouds, then along six imagined railways across Malaysia. Music only, no speech.']
  }, dlg;
  function open(k) {
    var m = LIST[k]; if (!m) return;
    if (!dlg) { dlg = d.createElement('dialog'); dlg.className = 'vp-dlg'; d.body.appendChild(dlg); dlg.addEventListener('close', function () { var v = dlg.querySelector('video'); if (v) { v._stop(); v.removeAttribute('src'); v.load(); } dlg.innerHTML = ''; }); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); }
    dlg.setAttribute('aria-label', m[0] + ' trailer');
    dlg.innerHTML = '<div class="vp-top"><b>' + m[0] + '</b><a href="' + m[2] + '" target="_blank" rel="noopener">' + m[3] + ' <span aria-hidden="true">&nearr;</span></a><button type="button" class="vp-x">Close</button></div><div class="vp" data-len="' + m[1] + '"><video playsinline preload="metadata" width="1280" height="720" poster="/assets/trailer/' + (m[5] || k) + '.webp" src="/assets/trailer/' + (m[5] || k) + '.mp4" aria-label="' + m[4] + '"></video></div>';
    dlg.querySelector('.vp-x').addEventListener('click', function () { dlg.close(); });
    dress(dlg.querySelector('.vp')); dlg.showModal(); dlg.querySelector('video')._go();
  }
  d.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-trailer]'); if (b) { e.preventDefault(); open(b.getAttribute('data-trailer')); } });
})();
