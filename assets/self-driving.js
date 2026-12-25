/* self-driving.js: the joke on My sites. Improve a self-driving car four times and see what you get. */
(function () {
  'use strict';
  var b = document.getElementById('self-driving'), btn = document.getElementById('jt-btn'), say = document.getElementById('jt-say'), n = 0; if (!b) return;
  var S = [['It drives itself. It is also stuck behind everyone else who drives themselves.', 'Give it its own road'], ['Its own road. No more jams. But that is a lot of road for four people.', 'Fit more people'], ['Join a few together and hundreds of people fit.', 'Stop it from drifting'], ['Put it on rails, so nobody has to steer at all.', 'So what is it called?'], ['If only there was a road for self-driving cars that can bring many people at once and never gets stuck in a jam. My brother, that is just trains.', 'Invent it again']];
  btn.addEventListener('click', function () { n = (n + 1) % 5; b.dataset.step = n; say.textContent = S[n][0]; btn.textContent = S[n][1]; try { if (window.SFX && SFX.on) SFX[n === 4 ? 'done' : 'lock'](); } catch (e) { /* fine */ } });
})();
