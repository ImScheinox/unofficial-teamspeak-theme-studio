/* ===== Variable rows ===== */
function rowHtml(n) {
  const v = BY[n];
  if (!v) return '';
  const cur = current(n),
    res = resolved(n),
    ch = n in S.ov;
  const def = S.base === 'dark' ? v.d : v.l;
  const ref = !ch && /^var\(/.test(def || '') ? `erbt von <code>${esc(def.replace(/^var\(|\)$/g, ''))}</code>` : '';
  const hx = isGrad(res) ? null : toHexA(res);
  const grad = isGrad(res) ? stopsOf(res).map(toHexA).filter(Boolean) : [];
  return `<div class="vrow${ch ? ' changed' : ''}" data-n="${esc(n)}">
    <label class="vsw" title="Farbe wählen"><i style="background:${esc(res)}"></i>${hx ? `<input type="color" value="${hx.hex}" data-act="pick" aria-label="Farbe für ${esc(n)}">` : ''}</label>
    <div><div class="vname" data-show="${esc(n)}" title="Im Client zeigen, wo das verwendet wird">${esc(n)}</div><div class="vmeta">${ch ? '<span style="color:var(--ptr)">geändert</span> · ' : ''}${ref || esc(v.g)}${v.u ? ` · ${v.u}× im CSS` : ''}</div></div>
    <button class="vreset" data-act="reset" ${ch ? '' : 'hidden'} title="Auf Basiswert zurücksetzen">zurücksetzen</button>
    <div class="vctl"><input type="text" value="${esc(cur)}" data-act="text" aria-label="Wert ${esc(n)}" spellcheck="false">
      ${hx ? `<label>Deckkraft<input type="range" min="0" max="1" step="0.01" value="${hx.a}" data-act="alpha"></label>` : '<span></span>'}</div>
    ${grad.length >= 2 ? `<div class="grad">Verlauf: <input type="color" value="${grad[0].hex}" data-act="g1" aria-label="Startfarbe"> → <input type="color" value="${grad[grad.length - 1].hex}" data-act="g2" aria-label="Endfarbe"> Winkel <input type="number" value="${(String(res).match(/(-?\d+)deg/) || [0, 180])[1]}" data-act="gang" aria-label="Winkel"> °</div>` : ''}
  </div>`;
}
function refreshRows() {
  const rows = $$('.vrow'),
    qk = $$('.qk');
  resolveMany([...[...rows].map(r => r.dataset.n), ...[...qk].map(q => q.dataset.n)]);
  rows.forEach(r => {
    const n = r.dataset.n,
      res = resolved(n),
      ch = n in S.ov;
    r.classList.toggle('changed', ch);
    const sw = r.querySelector('.vsw i');
    if (sw.dataset.bg !== res) {
      sw.dataset.bg = res;
      sw.style.background = res;
    }
    const t = r.querySelector('[data-act=text]');
    if (document.activeElement !== t) t.value = current(n);
    r.querySelector('[data-act=reset]').hidden = !ch;
    const hx = toHexA(res),
      p = r.querySelector('[data-act=pick]'),
      a = r.querySelector('[data-act=alpha]');
    if (hx && p && document.activeElement !== p) p.value = hx.hex;
    if (hx && a && document.activeElement !== a) a.value = hx.a;
    const meta = r.querySelector('.vmeta');
    const v = BY[n];
    const def = S.base === 'dark' ? v.d : v.l;
    const ref =
      !ch && /^var\(/.test(def || '') ? `erbt von <code>${esc(def.replace(/^var\(|\)$/g, ''))}</code>` : esc(v.g);
    const mh = `${ch ? '<span style="color:var(--ptr)">geändert</span> · ' : ''}${ref}${v.u ? ` · ${v.u}× im CSS` : ''}`;
    if (meta.dataset.h !== mh) {
      meta.dataset.h = mh;
      meta.innerHTML = mh;
    }
  });
  qk.forEach(q => (q.querySelector('.vsw i').style.background = resolved(q.dataset.n)));
}
let pickStart = null;
function onRowInput(e) {
  const r = e.target.closest('.vrow');
  if (!r) return;
  const n = r.dataset.n,
    act = e.target.dataset.act;
  if (act === 'pick' || act === 'alpha') {
    if (pickStart !== n) {
      snapshot();
      pickStart = n;
    }
    const hex = r.querySelector('[data-act=pick]').value,
      a = +(r.querySelector('[data-act=alpha]')?.value ?? 1);
    setVar(n, rgbaOf(hex, a), { commit: false });
  } else if (act === 'g1' || act === 'g2' || act === 'gang') {
    if (pickStart !== n) {
      snapshot();
      pickStart = n;
    }
    const g1 = r.querySelector('[data-act=g1]').value,
      g2 = r.querySelector('[data-act=g2]').value,
      an = +r.querySelector('[data-act=gang]').value || 0;
    setVar(n, `linear-gradient(${an}deg, ${g1.toUpperCase()}, ${g2.toUpperCase()})`, { commit: false });
  }
}
function onRowChange(e) {
  const r = e.target.closest('.vrow');
  if (!r) return;
  const act = e.target.dataset.act;
  if (act === 'text') {
    const val = e.target.value.trim();
    if (val && !CSS.supports('color', val) && !isGrad(val) && !/^var\(--[\w-]+\)$/.test(val)) {
      e.target.style.borderColor = 'var(--warn)';
      return;
    }
    e.target.style.borderColor = '';
    setVar(r.dataset.n, val);
  }
  pickStart = null;
}
function onRowClick(e) {
  const b = e.target.closest('[data-act=reset]');
  if (b) {
    setVar(b.closest('.vrow').dataset.n, null);
  }
}
['#p-el', '#p-all'].forEach(s => {
  const p = $(s);
  p.addEventListener('input', onRowInput);
  p.addEventListener('change', onRowChange);
  p.addEventListener('click', onRowClick);
});
