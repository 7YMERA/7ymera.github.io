/* finale.js: "Where to next?", the last screen of the front page. Five names; the film behind them belongs to the one you point at.
 * Left alone it moves on by itself. One film plays at a time and only on screen; with reduced motion or data saver on it shows stills. */
(function () {
  'use strict';
  var d = document, box = d.getElementById('next'); if (!box) return;
  var film = box.querySelector('.fn-film'), links = [].slice.call(box.querySelectorAll('[data-fin]')), pause = box.querySelector('.fn-pause');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  var layers = [], cur = -1, seen = false, stopped = calm, held = false, timer = 0;
  function layer(i) {
    if (layers[i]) return layers[i];
    var base = '/assets/clips/' + links[i].getAttribute('data-fin'), el = d.createElement(calm ? 'i' : 'video');
    el.style.backgroundImage = 'url(' + base + '.webp)';
    if (!calm) { el.muted = el.loop = el.playsInline = true; el.setAttribute('muted', ''); el.setAttribute('playsinline', ''); el.poster = base + '.webp'; el.preload = 'none'; el._src = base + (el.canPlayType('video/mp4; codecs="avc1.42E01E"') ? '.mp4' : '.webm'); }
    film.appendChild(el); return (layers[i] = el);
  }
  function run() {
    layers.forEach(function (v, i) {
      if (!v || !v.play) return;
      if (i === cur && seen && !stopped) { if (!v.src) v.src = v._src; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else if (!v.paused) v.pause();
    });
  }
  function show(i) {
    if (i === cur) return;
    var el = layer(i); void el.offsetWidth; cur = i;
    layers.forEach(function (v, k) { if (v) v.classList.toggle('on', k === i); });
    links.forEach(function (a, k) { a.classList.toggle('on', k === i); }); run();
  }
  function next() { clearTimeout(timer); if (seen && !stopped && !held) timer = setTimeout(function () { show((cur + 1) % links.length); next(); }, 6500); }
  links.forEach(function (a, i) {
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'touch') return; held = true; clearTimeout(timer); show(i); });
    a.addEventListener('pointerleave', function () { held = false; next(); });
    a.addEventListener('focus', function () { held = true; clearTimeout(timer); show(i); });
    a.addEventListener('blur', function () { held = false; next(); });
  });
  if (calm) pause.hidden = true;
  else pause.addEventListener('click', function () { stopped = !stopped; pause.setAttribute('aria-pressed', String(stopped)); pause.textContent = stopped ? 'Play the film' : 'Pause the film'; run(); next(); });
  links[0].classList.add('on');
  new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen && cur < 0) show(0); run(); next(); }, { threshold: .15 }).observe(box);
})();
