/* story.js: the version dial on /story/. It follows the chapter you are reading, and dragging it travels to another version. */
(function () {
  'use strict';
  var d = document, dial = d.getElementById('sy-range'), num = d.getElementById('sy-v'), when = d.getElementById('sy-d'), ch = [].slice.call(d.querySelectorAll('[data-v]')); if (!dial || !ch.length) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, cur = -1, hold = 0, q = false; dial.max = ch.length - 1;
  function show(i) { if (i === cur) return; cur = i; num.textContent = ch[i].dataset.v; when.textContent = ch[i].dataset.d; dial.value = i; dial.setAttribute('aria-valuetext', 'Version ' + ch[i].dataset.v + ', ' + ch[i].dataset.d); }
  function read() { q = false; if (Date.now() < hold) return; var i = 0; ch.forEach(function (c, k) { if (c.getBoundingClientRect().top < innerHeight * .45) i = k; }); show(i); }
  addEventListener('scroll', function () { if (!q) { q = true; requestAnimationFrame(read); } }, { passive: true });
  dial.addEventListener('input', function () { var i = +dial.value; hold = Date.now() + 900; show(i); try { if (window.SFX && SFX.on) SFX.tick(); } catch (e) { /* fine */ } ch[i].scrollIntoView({ behavior: calm ? 'auto' : 'instant', block: 'start' }); });
  read();
})();
