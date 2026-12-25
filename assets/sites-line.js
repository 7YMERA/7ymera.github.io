/* sites-line.js: /sites/ only. Moves the train down the track with the scroll, marks the station it is at, and keeps the platform board and the Malaysian clock current. */
(function () {
  'use strict';
  var d = document, line = d.querySelector('.ms-line'), train = d.querySelector('.ms-train'), out = d.getElementById('ms-next'), clock = d.getElementById('ms-clock');
  if (!line || !train) return;
  var stops = [].slice.call(line.querySelectorAll('.ms-grid > li')), cur = null, q = false;
  function paint() {
    q = false; var r = line.getBoundingClientRect(), y = Math.max(0, Math.min(r.height - 118, innerHeight * .46 - r.top - 59)), best = stops[0], bd = 1e9;
    train.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    stops.forEach(function (s) { var b = s.querySelector('.ms-stop').getBoundingClientRect(), k = Math.abs(b.top + b.height / 2 - r.top - y - 59); if (k < bd) { bd = k; best = s; } });
    if (best !== cur) { if (cur) cur.classList.remove('at'); cur = best; cur.classList.add('at'); out.textContent = cur.dataset.stop; }
  }
  function ask() { if (!q) { q = true; requestAnimationFrame(paint); } }
  function tick() { clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit' }); }
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); tick(); setInterval(tick, 15000); paint();
})();
