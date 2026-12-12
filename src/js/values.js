/* ===== Values ===== */
const optStyle = document.createElement('style');
document.head.appendChild(optStyle);
const isOn = o => S.opts[o.id] != null && S.opts[o.id] !== false && !(o.range && +S.opts[o.id] === o.range[3]);
const probe = document.createElement('div');
probe.style.cssText = 'position:absolute;width:1px;height:1px;left:-9px;top:-9px;pointer-events:none';
app.appendChild(probe);
const resCache = new Map();
/* Resolve many variables in one style pass: write all probes first, then read.
   Alternating writes and reads would force a full style recalculation per variable. */
const probePool = [];
function resolveMany(names) {
  const want = [...new Set(names)].filter(n => !resCache.has(n));
  if (!want.length) return;
  while (probePool.length < want.length) {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    probe.appendChild(d);
    probePool.push(d);
  }
  want.forEach((n, i) => (probePool[i].style.background = `var(${n})`));
  want.forEach((n, i) => {
    const cs = getComputedStyle(probePool[i]);
    const bi = cs.backgroundImage;
    resCache.set(n, bi && bi !== 'none' ? bi : cs.backgroundColor);
  });
}
function resolved(n) {
  let v = resCache.get(n);
  if (v !== undefined) return v;
  /* The role colours are almost always needed next, so fetch them in the same pass */
  resolveMany([n, ...(typeof ROLES !== 'undefined' ? ROLES.map(r => r.vars[0]) : [])]);
  return resCache.get(n);
}
function current(n) {
  return S.ov[n] ?? (S.base === 'dark' ? BY[n]?.d : BY[n]?.l) ?? '';
}
const isGrad = v => /gradient\(/i.test(v || '');
function toHexA(c) {
  const m = String(c).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+%?))?\s*\)/);
  if (!m) return null;
  const h = x => Math.round(+x).toString(16).padStart(2, '0');
  let a = m[4] == null ? 1 : String(m[4]).endsWith('%') ? parseFloat(m[4]) / 100 : +m[4];
  return { hex: '#' + h(m[1]) + h(m[2]) + h(m[3]), a: Math.round(a * 100) / 100 };
}
function rgbaOf(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255,
    g = (n >> 8) & 255,
    b = n & 255;
  return a >= 1 ? hex.toUpperCase() : `rgba(${r}, ${g}, ${b}, ${a})`;
}
function stopsOf(g) {
  return [...String(g).matchAll(/rgba?\([^)]*\)/g)].map(m => m[0]);
}

function applyAll() {
  resCache.clear();
  app.dataset.base = S.base;
  app.removeAttribute('style');
  for (const [k, v] of Object.entries(S.extra)) app.style.setProperty(k, v, S.imp[k] ? 'important' : '');
  for (const [k, v] of Object.entries(S.ov)) app.style.setProperty(k, v, S.imp[k] ? 'important' : '');
  optStyle.textContent =
    OPTS.filter(o => S.opts[o.id] != null && S.opts[o.id] !== false)
      .map(o => o.m(S.opts[o.id]))
      .join('\n') +
    '\n' +
    (typeof areaCss === 'function' ? areaCss(true) : '');
  $('#expert').checked = !!S.expert;
  document.body.classList.toggle('expert', !!S.expert);
  $('#stageHint').textContent =
    typeof rHint === 'function'
      ? rHint()
      : S.expert
        ? 'Klick auf ein Element zeigt alle seine Variablen rechts. Werte gelten sofort.'
        : 'Klick auf ein Element zeigt, welche Grundfarbe dort wirkt.';
  $('#baseDark').setAttribute('aria-pressed', S.base === 'dark');
  $('#baseLight').setAttribute('aria-pressed', S.base === 'light');
  const no = OPTS.filter(o => isOn(o)).length;
  const n = Object.keys(S.ov).length;
  /* every phrase is its own text node, so the translation finds it whole */
  const ot = tr(no === 1 ? 'Stil-Option' : 'Stil-Optionen');
  const optTxt = `<b>${no}</b> <span>${LANG === 'en' ? ot.toLowerCase() : ot}</span>`;
  const parts = [
    n ? `<b>${n}</b> <span>${tr(n === 1 ? 'Variable geändert' : 'Variablen geändert')}</span>` : '',
    no ? optTxt : ''
  ].filter(Boolean);
  $('#count').innerHTML = parts.length ? parts.join(' <span>·</span> ') : `<span>${tr('keine Änderungen')}</span>`;
  $('#count').disabled = !parts.length && !Object.keys(S.extra || {}).length;
  $('#undo').disabled = !hist.length;
  $('#redo').disabled = !fut.length;
  save();
  queueTplBar();
  if (typeof rApply === 'function') rApply();
}
function setVar(n, val, { commit = true } = {}) {
  if (commit) snapshot();
  const def = S.base === 'dark' ? BY[n]?.d : BY[n]?.l;
  if (val == null || val === '' || val === def) {
    delete S.ov[n];
    delete S.imp[n];
  } else S.ov[n] = val;
  applyAll();
  refreshRows();
  refreshX();
  refreshSimple();
}
