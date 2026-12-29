// Enhance real links and lists. Leave the full archive available without JS.
(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const proof = one('#proof');
  if (proof) {
    const notes = all('.ni-list .note-card');
    const bar = one('.advance');
    let index = notes.findIndex(note => note.href === proof.href);
    function select(i) {
      index = (i + notes.length) % notes.length;
      const note = notes[index];
      proof.href = note.href;
      proof.querySelector('img').src = note.querySelector('img').src;
      proof.querySelector('b').textContent = note.querySelector('b').textContent;
      proof.querySelector('.code').textContent = note.querySelector('span').textContent;
      bar.querySelector('output').textContent = String(index + 1).padStart(2, '0') + ' / ' + notes.length;
      one('.viaduct i').style.left = (index / (notes.length - 1) * 100) + '%';
    }
    if (notes.length) {
      bar.hidden = false;
      bar.firstElementChild.onclick = () => select(index - 1);
      bar.lastElementChild.onclick = () => select(index + 1);
      select(Math.max(0, index));
    }
  }

  const frames = all('.sy-frames a');
  if (frames.length) {
    const cue = one('.cue');
    const buttons = frames.map(link => {
      const button = document.createElement('button');
      button.append(...link.childNodes);
      link.replaceWith(button);
      button.onclick = () => {
        const chapter = one(link.hash);
        one('.projection').src = button.querySelector('img').src;
        cue.href = link.hash;
        cue.querySelector('.code').textContent = 'Version ' + chapter.dataset.v + ' / ' + chapter.dataset.d;
        cue.querySelector('b').textContent = chapter.querySelector('h2').textContent;
        buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      };
      return button;
    });
    buttons.at(-1).click();
  }

  const switches = one('.switches');
  if (switches) {
    const sites = all('#websites .mw-grid > li');
    const buttons = sites.map((site, i) => {
      const button = document.createElement('button');
      button.textContent = site.querySelector('.mw-t b').textContent;
      button.onclick = () => {
        sites.forEach((item, j) => {
          item.hidden = j !== i;
          buttons[j].setAttribute('aria-pressed', String(j === i));
        });
      };
      switches.append(button);
      return button;
    });
    switches.hidden = false;
    buttons[0].click();
  }
})();
