(() => {
  const section = document.querySelector('.lf-films');
  if (!section) return;
  const controls = section.querySelector('.lf-controls');
  if (controls) {
    const list = section.querySelector('.lf-list');
    const [previous, next] = controls.querySelectorAll('button');
    const update = () => {
      previous.disabled = list.scrollLeft <= 1;
      next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
    };
    [previous, next].forEach((button, index) => button.addEventListener('click', () => {
      const step = list.children[1].offsetLeft - list.children[0].offsetLeft;
      list.scrollBy({left: index ? step : -step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    }));
    controls.hidden = false;
    list.addEventListener('scroll', update, {passive:true});
    window.addEventListener('resize', update);
    update();
  }
  const dialog = document.createElement('dialog');
  if (!dialog.showModal) return;
  dialog.className = 'lf-player';
  document.body.append(dialog);
  dialog.addEventListener('close', () => dialog.replaceChildren());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  section.querySelectorAll('[data-short]').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const id = link.dataset.short;
    if (!/^[\w-]{11}$/.test(id)) return;
    event.preventDefault();
    const frame = document.createElement('iframe');
    frame.title = link.getAttribute('aria-label');
    dialog.setAttribute('aria-label', frame.title);
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&hl=en&cc_lang_pref=en&cc_load_policy=1&rel=0';
    const bar = document.createElement('div');
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Close ×';
    close.onclick = () => dialog.close();
    bar.append(link.parentElement.querySelector('.lf-source').cloneNode(true), close);
    dialog.replaceChildren(bar, frame);
    dialog.showModal();
    close.focus();
  }));
})();
