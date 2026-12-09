/* ===== Element tab ===== */
function renderEl() {
  const p = $('#p-el');
  if (selKey === '__real') {
    renderRealSel(p);
    return;
  }
  if (!selKey) {
    p.innerHTML = `<p class="ip-title">Schnellstart</p><p class="ip-desc">Diese acht Variablen färben den Großteil des Clients, weil viele andere per <code>var()</code> von ihnen erben. Danach einzelne Elemente in der Nachbildung anklicken.</p>
    <div class="quick">${QUICK.map(([n, l]) => `<label class="qk" data-n="${n}"><span class="vsw"><i style="background:${esc(resolved(n))}"></i></span><span><b style="font-weight:600">${l}</b><br><code style="font-size:11px">${n}</code></span></label>`).join('')}</div>
    ${QUICK.map(([n]) => rowHtml(n)).join('')}`;
    return;
  }
  const [t, d, vars] = EL[selKey];
  const xs = (XEL[selKey] || []).filter(n => BY[n]);
  p.innerHTML = `<p class="ip-title">${esc(t)}</p><p class="ip-desc">${esc(d)}</p>${vars
    .filter(n => BY[n])
    .map(rowHtml)
    .join(
      ''
    )}${S.expert && xs.length ? `<p class="gh">Form &amp; Größe</p>${xs.map(xRow).join('')}` : !S.expert && xs.length ? `<p class="note">Im Expertenmodus zusätzlich: ${xs.length} Form-Variablen wie Radius und Abstände.</p>` : ''}<p class="note"><button class="btn" id="clearSel">Auswahl aufheben</button></p>`;
  $('#clearSel').onclick = () => select(null);
}
$('#p-el').addEventListener('click', e => {
  const q = e.target.closest('.qk');
  if (q) {
    const r = $(`#p-el .vrow[data-n="${q.dataset.n}"]`);
    r?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    r?.querySelector('[data-act=text]')?.focus();
  }
});
function select(k) {
  if (k !== '__real' && typeof R !== 'undefined' && R.root) {
    R.root.querySelectorAll('.tsr-sel').forEach(x => x.classList.remove('tsr-sel'));
  }
  selKey = k;
  $$('#app .sel').forEach(x => x.classList.remove('sel'));
  if (k) $$(`#app [data-el="${k}"]`).forEach(x => x.classList.add('sel'));
  tab('el');
  renderEl();
}
