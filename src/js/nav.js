/* ===== Navigation, selection, keyboard ===== */
function tab(t) {
  $$('.itabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === t));
  $$('.ipane').forEach(p => p.classList.toggle('on', p.id === 'p-' + t));
  if (t === 'simple') renderSimple();
  if (t === 'all') renderAll();
  if (t === 'x') renderX();
  if (t === 'exp') renderExp();
}
$$('.itabs button').forEach(b => (b.onclick = () => tab(b.dataset.t)));
$('#toExport').onclick = () => {
  fillMeta();
  tab('exp');
  if (!S.expert) setTimeout(() => $('#dlZip').click(), 60);
};
app.addEventListener('click', e => {
  const tv = e.target.closest('[data-view]');
  if (tv) {
    $$('#app [data-view]').forEach(x => x.classList.toggle('on', x === tv));
    const s = tv.dataset.view === 'settings';
    $('#mChat').hidden = s;
    $('#mInput').hidden = s;
    $('#mSet').hidden = !s;
  }
  const el = e.target.closest('[data-el]');
  if (el) {
    if (S.expert) select(el.dataset.el);
    else {
      tab('simple');
      $$('#app .sel').forEach(x => x.classList.remove('sel'));
      $$(`#app [data-el="${el.dataset.el}"]`).forEach(x => x.classList.add('sel'));
      flashRoles(el.dataset.el);
    }
  }
});
app.addEventListener('mouseover', e => {
  const el = e.target.closest('[data-el]');
  $$('#app .hov').forEach(x => x !== el && x.classList.remove('hov'));
  if (el) {
    el.classList.add('hov');
    $('#hoverName').textContent = '→ ' + EL[el.dataset.el][0];
  }
});
app.addEventListener('mouseleave', () => {
  $$('#app .hov').forEach(x => x.classList.remove('hov'));
  $('#hoverName').textContent = '';
});
$('#showOutlines').addEventListener('input', e => app.classList.toggle('outlines', e.target.checked));
function switchBase(b, { silent = false } = {}) {
  if (b === S.base) return;
  S.byBase = S.byBase || {};
  S.byBase[S.base] = { ov: S.ov, extra: S.extra, imp: S.imp };
  const nb = S.byBase[b];
  S.base = b;
  if (nb) {
    S.ov = nb.ov || {};
    S.extra = nb.extra || {};
    S.imp = nb.imp || {};
  } else {
    S.ov = {};
    S.extra = {};
    S.imp = {};
  }
  delete S.byBase[b];
  if (!silent && typeof baseNote === 'function') baseNote(b, !nb);
}
function onBase(b) {
  if (b === S.base) return;
  snapshot();
  switchBase(b);
  applyAll();
  renderAll();
  renderEl();
  renderSimple();
  if ($('#p-x').classList.contains('on')) renderX();
  if ($('#p-exp').classList.contains('on')) renderExp();
}
$('#baseDark').onclick = () => onBase('dark');
$('#baseLight').onclick = () => onBase('light');
function undo() {
  if (!hist.length) return;
  fut.push(histStep());
  restoreStep(hist.pop());
  renderEl();
}
function redo() {
  if (!fut.length) return;
  hist.push(histStep());
  restoreStep(fut.pop());
  renderEl();
}
$('#undo').onclick = undo;
$('#redo').onclick = redo;
document.addEventListener('keydown', e => {
  if (e.target.matches('input[type=text],input[type=search],textarea,input:not([type])')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
    e.preventDefault();
    undo();
  } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
    e.preventDefault();
    redo();
  }
});
function renderAllViews() {
  renderEl();
  renderAll();
}
