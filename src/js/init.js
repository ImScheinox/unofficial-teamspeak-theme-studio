applyAll();
renderEl();
renderSimple();
/* Width of the right sidebar */
(() => {
  const g = $('#inspGrip');
  if (!g) return;
  const KEYW = 'ts-theme-studio-inspw';
  const work = $('.work');
  const clamp = w => Math.round(Math.max(320, Math.min(w, Math.min(900, innerWidth - 480))));
  const set = (w, store) => {
    w = clamp(w);
    work.style.setProperty('--inspW', w + 'px');
    if (store)
      try {
        localStorage.setItem(KEYW, w);
      } catch (e) {}
  };
  try {
    const w = +localStorage.getItem(KEYW);
    if (w) set(w);
  } catch (e) {}
  g.addEventListener('pointerdown', e => {
    e.preventDefault();
    g.setPointerCapture(e.pointerId);
    document.body.classList.add('resizing');
    const mv = ev => set(innerWidth - ev.clientX);
    const up = ev => {
      g.releasePointerCapture(e.pointerId);
      document.body.classList.remove('resizing');
      set(innerWidth - ev.clientX, true);
      g.removeEventListener('pointermove', mv);
      g.removeEventListener('pointerup', up);
    };
    g.addEventListener('pointermove', mv);
    g.addEventListener('pointerup', up);
  });
  g.addEventListener('dblclick', () => {
    work.style.removeProperty('--inspW');
    try {
      localStorage.removeItem(KEYW);
    } catch (e) {}
  });
  g.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const cur = $('.insp').getBoundingClientRect().width;
    set(cur + (e.key === 'ArrowLeft' ? 20 : -20), true);
  });
  addEventListener('resize', () => {
    const v = parseFloat(work.style.getPropertyValue('--inspW'));
    if (v) set(v);
  });
})();
setLvl(lvl() || (Object.keys(S.ov).length ? 'simple' : 'starter'));
startI18n();
document.fonts?.ready?.then(() => {
  if ($('#p-exp').classList.contains('on')) drawPreview();
});
