/* compare.js: before/after sliders with tabs ([data-cmp]). Used by the portfolio's project cards and the "Then and now" section of notes/portfolio-site.html.
 * data-now on the [data-cmp] element names the right-hand side in the alt text (default "v2"). */
(function () {
  // Before/after comparers
  var calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-cmp]').forEach(function (cmp) {
    var ba = cmp.querySelector('.ba'), range = ba.querySelector('input'), note = cmp.querySelector('.cmp-note');
    var after = ba.querySelector('img.after'), before = ba.querySelector('img.before');
    var v1Label = ba.querySelector('.tag.l').textContent.split(' · ')[1], v2Label = cmp.dataset.now || 'v2';
    function set(v) { range.value = v; ba.style.setProperty('--pos', v + '%'); }
    var touched = false;
    range.addEventListener('input', function () { touched = true; set(range.value); });
    var tabs = cmp.querySelectorAll('[role="tab"]');
    var panel = ba;
    var preloaded = false;
    function preloadTabs() {
      if (preloaded) return; preloaded = true;
      tabs.forEach(function (t) { if (t.dataset.v1) new Image().src = t.dataset.v1; if (t.dataset.v2) new Image().src = t.dataset.v2; });
    }
    tabs.forEach(function (tab, idx) {
      tab.addEventListener('pointerenter', preloadTabs, { once: true });
      tab.addEventListener('click', function () {
        preloadTabs();
        tabs.forEach(function (x) { x.setAttribute('aria-selected', String(x === tab)); x.tabIndex = x === tab ? 0 : -1; });
        panel.setAttribute('aria-labelledby', tab.id);
        var what = tab.dataset.what;
        before.src = tab.dataset.v1; before.alt = v1Label + ' ' + what;
        after.src = tab.dataset.v2; after.alt = v2Label + ' ' + what;
        range.setAttribute('aria-label', 'Drag to compare the ' + v1Label + ' ' + what + ' with ' + v2Label);
        note.textContent = tab.dataset.note;
        touched = true; set(50);
      });
      tab.addEventListener('keydown', function (e) {
        var to = -1, n = tabs.length;
        if (e.key === 'ArrowRight') to = (idx + 1) % n;
        else if (e.key === 'ArrowLeft') to = (idx - 1 + n) % n;
        else if (e.key === 'Home') to = 0;
        else if (e.key === 'End') to = n - 1;
        if (to < 0) return;
        e.preventDefault();
        tabs[to].focus(); tabs[to].click();
      });
    });
    // One sweep when it first scrolls into view, so both versions get seen (and preload comparator tabs lazily)
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        io.disconnect();
        preloadTabs();
        if (calmMotion) return;
        var t0 = null, from = 50;
        function step(ts) {
          if (touched) return;
          if (t0 === null) t0 = ts;
          var k = Math.min((ts - t0) / 1800, 1);
          var v = from + Math.sin(k * Math.PI * 2) * 35 * (1 - k);
          set(Math.round(v * 10) / 10);
          if (k < 1) requestAnimationFrame(step); else set(50);
        }
        requestAnimationFrame(step);
      }, { threshold: .6 });
      io.observe(ba);
    }
  });
})();
