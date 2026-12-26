/* clips.js: silent looping clips. <video data-clip="/assets/clips/name"> loads and plays only while on screen.
   With reduced motion or data saver on, it waits for the play button. [data-clips] adds buttons that switch the clip. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  var PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l14 8-14 8z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  function load(v) {
    var c = v.getAttribute('data-clip'); if (v._clip === c) return;
    v._clip = c; v.poster = c + '.webp'; v.style.background = 'url(' + c + '.webp) center / cover'; // the first frame shows while the clip loads
    v.src = c + (v.canPlayType('video/mp4; codecs="avc1.42E01E"') ? '.mp4' : '.webm');
  }
  function play(v) { load(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  Array.prototype.forEach.call(document.querySelectorAll('video[data-clip]'), function (v) {
    var link = v.closest('a'), host = link ? link.parentNode : v.parentNode, b = document.createElement('button');
    var name = v.getAttribute('data-name') || 'video', stopped = calm, seen = false;
    v.muted = true; host.classList.add('clip-host');
    b.type = 'button'; b.className = 'clip-btn'; host.appendChild(b);
    function face() { b.innerHTML = v.paused ? PLAY : PAUSE; b.setAttribute('aria-label', (v.paused ? 'Play' : 'Pause') + ' the ' + name + ' video'); }
    v.addEventListener('play', face); v.addEventListener('pause', face); face();
    b.addEventListener('click', function () { if (v.paused) { stopped = false; play(v); } else { stopped = true; v.pause(); } });
    v._go = function () { stopped = false; play(v); };
    new IntersectionObserver(function (es) {
      seen = es[es.length - 1].isIntersecting;
      if (seen && !stopped) play(v); else if (!seen && !v.paused) v.pause();
    }, { threshold: .25 }).observe(v);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-clips]'), function (box) {
    var v = box.querySelector('video'), note = box.querySelector('.clip-note'), bs = box.querySelectorAll('.clip-tabs button');
    Array.prototype.forEach.call(bs, function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(bs, function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        v.setAttribute('data-clip', b.getAttribute('data-to')); v.setAttribute('aria-label', b.getAttribute('data-alt'));
        note.textContent = b.getAttribute('data-note'); v._go();
      });
    });
  });
})();
