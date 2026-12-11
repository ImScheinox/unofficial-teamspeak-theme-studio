/* ===== Expert mode: shape variables ===== */
function spec(n) {
  if (/font-family/.test(n)) return { t: 'font' };
  if (/font-weight/.test(n)) return { t: 'num', min: 100, max: 900, step: 50, u: '', p: 'fontWeight' };
  if (/icon-scale/.test(n)) return { t: 'num', min: 0.5, max: 2, step: 0.05, u: '', p: 'flexGrow' };
  if (/(-border|-border-strong)$/.test(n)) return { t: 'text' };
  const r = (min, max, step = 1) => ({ t: 'num', min, max, step, u: 'px', p: 'width' });
  if (/radius-pill/.test(n)) return r(0, 200);
  if (/radius/.test(n)) return r(0, 40);
  if (/border-width|separator-width|video-border-width|strong-width/.test(n)) return r(0, 8, 0.5);
  if (/padding/.test(n)) return r(0, 60);
  if (/font-size/.test(n)) return r(8, 40);
  if (/line-height/.test(n)) return r(8, 48);
  if (/presence/.test(n)) return r(0, 24, 0.5);
  if (/scrollbar/.test(n)) return r(0, 20);
  if (/readability/.test(n)) return r(300, 1600, 10);
  if (/icon|emoji/.test(n)) return r(8, 220);
  if (/timestamp-width/.test(n)) return r(0, 120);
  return r(8, 90);
}
function measure(n, p) {
  probe.style[p] = '';
  probe.style[p] = `var(${n})`;
  const v = getComputedStyle(probe)[p];
  probe.style[p] = '';
  return v;
}
function numOf(n, sp) {
  const cur = current(n);
  const m = String(cur)
    .trim()
    .match(/^(-?\d*\.?\d+)(px)?$/);
  if (m) return +m[1];
  const v = parseFloat(measure(n, sp.p));
  return isFinite(v) ? v : sp.min;
}
function xRow(n) {
  const v = BY[n];
  if (!v) return '';
  const sp = spec(n),
    cur = current(n),
    ch = n in S.ov,
    def = S.base === 'dark' ? v.d : v.l;
  const ref = !ch && /^(var|calc)\(/.test(def || '') ? `Standard: <code>${esc(def)}</code>` : '';
  const warn = JSREAD.test(n) ? '<span class="warn">wird per JavaScript gemessen, nur px-Werte verwenden</span>' : '';
  let ctl;
  if (sp.t === 'font')
    ctl = `<div class="xctl txt"><select data-xa="font" aria-label="Schrift">${FONTS.map(([f, l]) => `<option value="${esc(f)}"${cur.replace(/\s/g, '') === f.replace(/\s/g, '') ? ' selected' : ''}>${esc(l)}</option>`).join('')}<option value=""${FONTS.some(([f]) => cur.replace(/\s/g, '') === f.replace(/\s/g, '')) ? '' : ' selected'}>eigener Wert …</option></select><input type="text" data-xa="text" value="${esc(cur)}" aria-label="Wert ${esc(n)}" spellcheck="false"></div>`;
  else if (sp.t === 'text')
    ctl = `<div class="xctl txt"><input type="text" data-xa="text" value="${esc(cur)}" placeholder="z. B. 1px solid #1D1F20" aria-label="Wert ${esc(n)}" spellcheck="false"></div>`;
  else {
    const x = numOf(n, sp);
    ctl = `<div class="xctl"><input type="range" data-xa="range" min="${sp.min}" max="${sp.max}" step="${sp.step}" value="${x}" aria-label="${esc(n)}"><input type="number" data-xa="num" min="0" step="${sp.step}" value="${+x.toFixed(2)}" aria-label="Zahl ${esc(n)}"><span class="u">${sp.u || '—'}</span></div>`;
  }
  return `<div class="xrow${ch ? ' changed' : ''}" data-n="${esc(n)}"><div><div class="vname" data-show="${esc(n)}" title="Im Client zeigen, wo das verwendet wird">${esc(n)}</div><div class="vmeta">${ch ? '<span style="color:var(--ptr)">geändert</span> · ' : ''}${[ref, warn, v.u ? `${v.u}× im CSS` : ''].filter(Boolean).join(' · ')}</div></div><button class="vreset" data-xa="reset" ${ch ? '' : 'hidden'}>zurücksetzen</button>${ctl}</div>`;
}
function refreshX() {
  $$('.xrow').forEach(r => {
    const n = r.dataset.n,
      ch = n in S.ov;
    r.classList.toggle('changed', ch);
    r.querySelector('[data-xa=reset]').hidden = !ch;
  });
}
function onX(e) {
  const r = e.target.closest('.xrow');
  if (!r) return;
  const n = r.dataset.n,
    a = e.target.dataset.xa,
    sp = spec(n);
  if (a === 'range' || a === 'num') {
    if (pickStart !== n) {
      snapshot();
      pickStart = n;
    }
    const val = +e.target.value;
    if (!isFinite(val)) return;
    r.querySelector(a === 'range' ? '[data-xa=num]' : '[data-xa=range]').value = val;
    setVar(n, `${val}${sp.u}`, { commit: false });
  } else if (a === 'font' && e.target.value) {
    setVar(n, e.target.value);
    r.querySelector('[data-xa=text]').value = e.target.value;
  }
}
function onXChange(e) {
  const r = e.target.closest('.xrow');
  if (!r) return;
  const a = e.target.dataset.xa;
  if (a === 'text') {
    setVar(r.dataset.n, e.target.value.trim());
  }
  pickStart = null;
}
function onXClick(e) {
  const b = e.target.closest('[data-xa=reset]');
  if (b) {
    const r = b.closest('.xrow');
    setVar(r.dataset.n, null);
    const fresh = document.createElement('div');
    fresh.innerHTML = xRow(r.dataset.n);
    r.replaceWith(fresh.firstElementChild);
  }
}
['#p-el', '#p-x'].forEach(s => {
  const p = $(s);
  p.addEventListener('input', onX);
  p.addEventListener('change', onXChange);
  p.addEventListener('click', onXClick);
});
function fxDefaults(o, cur) {
  const d = {};
  o.params.forEach(([k, , mn, mx, , df]) => (d[k] = mn === 'text' ? mx : df));
  return { ...d, ...(cur && typeof cur === 'object' ? cur : {}) };
}
/* first filled text of an option: shown in the empty text fields that fall back to it */
function prmFallback(o, val) {
  const d = fxDefaults(o, val);
  return (
    o.params
      .filter(p => p[2] === 'text')
      .map(p => String(d[p[0]] ?? '').trim())
      .find(Boolean) || ''
  );
}
function renderOpts() {
  const OG = [
    'Chat',
    'Server-Baum',
    'Seitenleiste',
    'Eingaben & Schalter',
    'Menüs & Symbole',
    'Form & Ecken',
    'Bewegung',
    'Effekte',
    'Sonstiges'
  ];
  $('#optList').innerHTML = OG.map(g => {
    const list = OPTS.filter(o => (o.g || 'Sonstiges') === g);
    if (!list.length) return '';
    const n = list.filter(isOn).length;
    return (
      `<details class="ogrp"${n ? ' open' : ''}><summary>${esc(g)} <span class="ocount">${n ? n + ' an · ' : ''}${list.length}</span></summary>` +
      list
        .map(o => {
          const on = isOn(o);
          const val = S.opts[o.id];
          const cnt = o.params?.some(p => p[0] === 'count') ? fxDefaults(o, val).count : 0;
          const prm = o.params
            ? o.params
                .map(([k, l, mn, mx, st, df, u]) => {
                  const pv = val && typeof val === 'object' && val[k] != null ? val[k] : mn === 'text' ? mx : df;
                  /* text fields: st is the count from which the field is shown */
                  return mn === 'text'
                    ? `<div class="rng prm"${st ? ` data-need="${st}"${cnt < st ? ' style="display:none"' : ''}` : ''}><span class="pl">${esc(l)}</span><input type="text" data-oa="prm" data-k="${k}" value="${esc(pv)}" maxlength="24" spellcheck="false" aria-label="${esc(l)}"${st ? ` placeholder="${esc(prmFallback(o, val))}"` : ''}></div>`
                    : `<div class="rng prm"><span class="pl">${esc(l)}</span><input type="range" data-oa="prm" data-k="${k}" min="${mn}" max="${mx}" step="${st}" value="${pv}" aria-label="${esc(l)}"><span class="pv">${pv}${u ? ' ' + u : ''}</span></div>`;
                })
                .join('')
            : '';
          return `<div class="opt${on ? ' on' : ''}" data-o="${o.id}"><label><input type="checkbox" data-oa="tog" ${o.range ? (on ? 'checked' : '') : val ? 'checked' : ''}>${esc(o.l)}</label><p>${esc(o.d)}</p>${o.range ? `<div class="rng"><input type="range" data-oa="rng" min="${o.range[0]}" max="${o.range[1]}" step="${o.range[2]}" value="${val ?? o.range[3]}" aria-label="${esc(o.l)}"><span>${val ?? o.range[3]} ${o.range[4]}</span></div>` : ''}${prm}</div>`;
        })
        .join('') +
      '</details>'
    );
  }).join('');
}
$('#optList').addEventListener('input', e => {
  const box = e.target.closest('.opt');
  if (!box) return;
  const o = OPTS.find(x => x.id === box.dataset.o);
  if (e.target.dataset.oa === 'tog') {
    snapshot();
    if (o.range)
      S.opts[o.id] = e.target.checked
        ? S.opts[o.id] && +S.opts[o.id] !== o.range[3]
          ? S.opts[o.id]
          : o.range[3] === 0
            ? o.range[1] / 2
            : Math.min(
                o.range[1],
                Math.max(
                  o.range[0],
                  o.id === 'flatScroll'
                    ? 5
                    : o.id === 'treeGap'
                      ? 6
                      : o.id === 'chanHeight' || o.id === 'spacerHeight'
                        ? 24
                        : o.range[3] * 2
                )
              )
        : null;
    else if (o.params) S.opts[o.id] = e.target.checked ? fxDefaults(o, S.opts[o.id]) : null;
    else S.opts[o.id] = e.target.checked || null;
    applyAll();
    const g = box.closest('details');
    const st = g && g.querySelector('summary').textContent;
    renderOpts();
    if (st)
      [...$$('#optList details')]
        .find(d => d.querySelector('summary').textContent.split(' ')[0] === st.split(' ')[0])
        ?.setAttribute('open', '');
  } else if (e.target.dataset.oa === 'prm') {
    if (pickStart !== o.id) {
      snapshot();
      pickStart = o.id;
    }
    const k = e.target.dataset.k,
      p = o.params.find(x => x[0] === k);
    /* adjusting a setting switches the effect on */
    S.opts[o.id] = { ...fxDefaults(o, S.opts[o.id]), [k]: p[2] === 'text' ? e.target.value : +e.target.value };
    if (p[2] !== 'text')
      box.querySelector(`[data-k="${k}"] + .pv`).textContent = e.target.value + (p[6] ? ' ' + p[6] : '');
    /* show one text field per copy, empty ones hint at the text they fall back to */
    if (k === 'count')
      box
        .querySelectorAll('[data-need]')
        .forEach(r => (r.style.display = +e.target.value < +r.dataset.need ? 'none' : ''));
    const fb = prmFallback(o, S.opts[o.id]);
    box.querySelectorAll('[data-need] input').forEach(i => (i.placeholder = fb));
    box.classList.add('on');
    box.querySelector('[data-oa=tog]').checked = true;
    applyAll();
  } else if (e.target.dataset.oa === 'rng') {
    if (pickStart !== o.id) {
      snapshot();
      pickStart = o.id;
    }
    S.opts[o.id] = +e.target.value;
    box.querySelector('.rng span').textContent = `${e.target.value} ${o.range[4]}`;
    box.classList.toggle('on', isOn(o));
    box.querySelector('[data-oa=tog]').checked = isOn(o);
    applyAll();
  }
});
$('#optList').addEventListener('change', () => {
  pickStart = null;
});
function renderX() {
  renderOpts();
  renderAreas($('#areasX'));
  const q = $('#xq').value.trim().toLowerCase(),
    oc = $('#xchanged').checked;
  $('#xlist').innerHTML =
    SHAPES.map(([g, ns]) => {
      const f = ns.filter(n => BY[n] && (!q || n.includes(q)) && (!oc || n in S.ov));
      return f.length ? `<p class="gh">${esc(g)} (${f.length})</p>${f.map(xRow).join('')}` : '';
    }).join('') || '<p class="note">Keine Treffer.</p>';
}
['#xq', '#xchanged'].forEach(s => $(s).addEventListener('input', renderX));
$('#expert').addEventListener('input', e => {
  S.expert = e.target.checked;
  fillMeta();
  applyAll();
  renderEl();
  tab(S.expert ? (selKey ? 'el' : 'all') : 'simple');
});
