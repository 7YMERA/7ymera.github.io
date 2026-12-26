/* night-bell.js: the hidden train. Tap the 7YMERA logo five times on any main page and it rolls past; catch it and you are driving it (/play/#egg, assets/play/night-train.js).
 * It is gold once you have driven the night train. The logo still goes home: a single tap waits a third of a second to see if more are coming. */
(function () {
  'use strict';
  var d = document, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, n = 0, timer = 0;
  function train() {
    if (d.querySelector('.hidden-train')) return; var gold = 0; try { gold = +localStorage.getItem('night-train') || 0; } catch (e) { /* private mode */ }
    if (!d.getElementById('nb-css')) { var st = d.createElement('style'); st.id = 'nb-css'; st.textContent = '.hidden-train{position:fixed;left:0;bottom:16px;z-index:280;padding:14px 0;border:0;background:none;cursor:pointer;color:#2c62d6;filter:drop-shadow(0 6px 10px rgba(0,0,0,.3));transform:translate3d(-380px,0,0);animation:nb-run 7s linear forwards}.hidden-train svg{display:block}.hidden-train.gold{color:#f0b43c;filter:drop-shadow(0 4px 14px rgba(240,180,60,.7))}@keyframes nb-run{to{transform:translate3d(calc(100vw + 20px),0,0)}}.nb-say{position:fixed;left:50%;bottom:92px;z-index:280;margin:0;transform:translateX(-50%);padding:12px 20px;border-radius:14px;background:#0d182c;color:#fff;font:700 1.05rem/1.3 inherit;font-family:inherit;white-space:nowrap;pointer-events:none}@media (prefers-reduced-motion:reduce){.hidden-train{animation:none;transform:translate3d(16px,0,0)}}'; d.head.appendChild(st); }
    var el = d.createElement('button'), say = d.createElement('p'); el.type = 'button'; el.className = 'hidden-train' + (gold ? ' gold' : ''); el.setAttribute('aria-label', 'Catch the night train'); say.className = 'nb-say'; say.setAttribute('role', 'status');
    el.innerHTML = '<svg viewBox="0 0 360 44" width="360" height="44"><g fill="currentColor"><rect x="2" y="6" width="112" height="28" rx="9"/><rect x="120" y="6" width="112" height="28" rx="9"/><rect x="238" y="6" width="112" height="28" rx="9"/></g><g fill="#fff"><rect x="14" y="12" width="20" height="10" rx="3"/><rect x="42" y="12" width="20" height="10" rx="3"/><rect x="70" y="12" width="20" height="10" rx="3"/><rect x="132" y="12" width="20" height="10" rx="3"/><rect x="160" y="12" width="20" height="10" rx="3"/><rect x="188" y="12" width="20" height="10" rx="3"/><rect x="250" y="12" width="20" height="10" rx="3"/><rect x="278" y="12" width="20" height="10" rx="3"/><rect x="306" y="12" width="20" height="10" rx="3"/></g><rect x="0" y="38" width="360" height="3" fill="currentColor" opacity=".35"/></svg>';
    d.body.appendChild(say); d.body.appendChild(el); say.textContent = gold ? 'Your golden train. Tap it to drive.' : 'A night train? Quick, tap it.'; var a = window.SFX; if (a && a._train) try { a._train(); } catch (e) { /* sound is optional */ }
    el.addEventListener('click', function () { el.remove(); say.remove(); if (window.__play && window.__play.hall !== undefined && location.pathname === '/play/') { if (!window.__play.cur()) window.__play.open('egg'); } else location.href = '/play/#egg'; }); setTimeout(function () { el.remove(); say.remove(); }, 7200);
  }
  d.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('.mark'); if (!m || !m.closest('header, .top, nav') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!e.detail && e.isTrusted) return;   // the keyboard goes straight home
    e.preventDefault(); clearTimeout(timer); n++; if (n >= 5) { n = 0; train(); return; }
    timer = setTimeout(function () { var one = n < 3; n = 0; if (one && m.href) location.href = m.href; }, 340);
  });
  window.NightTrain = train;
})();
