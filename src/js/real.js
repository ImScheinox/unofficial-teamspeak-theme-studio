/* ===== Real client: original markup + original CSS in a shadow DOM ===== */
const R = {
  idx: null,
  css: null,
  icons: null,
  host: null,
  root: null,
  cur: null,
  base: null,
  rules: null,
  zoom: 'fit',
  sel: null,
  hov: null,
  cache: {}
};
function rScope(css) {
  const sel = s =>
    s
      .replace(/:root/g, ':host')
      .replace(/(?<![\w.#\-\[:"'=])html(?![\w\-])/g, '.tsr-html')
      .replace(/(?<![\w.#\-\[:"'=])body(?![\w\-])/g, '.tsr-body')
      .replace(/\.tsr-html:host/g, ':host')
      .replace(/\.tsr-html\s+::/g, '::');
  const dec = s =>
    s
      .replace(/(\d*\.?\d+)vh\b/g, 'calc(var(--tsr-vh,1vh)*$1)')
      .replace(/(\d*\.?\d+)vw\b/g, 'calc(var(--tsr-vw,1vw)*$1)');
  /* keep url(...) contents (e.g. base64 images) untouched by the unit and selector rewrites */
  const urls = [];
  css = String(css || '').replace(/url\(\s*("[^"]*"|'[^']*'|[^)]*)\s*\)/g, m => {
    urls.push(m);
    return `\u0000U${urls.length - 1}\u0000`;
  });
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '';
  const re = /([^{}]*)([{}])/g;
  let m,
    last = 0;
  while ((m = re.exec(css))) {
    const pre = m[1];
    if (m[2] === '{') {
      const p = pre.trim();
      out += (p.startsWith('@') ? p : sel(p)) + '{';
    } else out += dec(pre) + '}';
    last = re.lastIndex;
  }
  return (out + css.slice(last)).replace(/\u0000U(\d+)\u0000/g, (_, i) => urls[+i]);
}
const R_INSP = `.tsr-chg{outline:2px dashed #ff4f00!important;outline-offset:-1px!important}.tsr-flash{animation:tsrFlash .45s ease-in-out 4!important;outline:2px solid #ff4f00!important;outline-offset:-1px!important}@keyframes tsrFlash{0%,100%{outline-color:#ff4f00;box-shadow:0 0 0 3px rgba(255,79,0,.45)}50%{outline-color:transparent;box-shadow:0 0 0 0 transparent}}
.tsr-hov{outline:2px solid rgba(255,79,0,.9)!important;outline-offset:-2px!important}
.tsr-sel{outline:2px solid #ff4f00!important;outline-offset:-2px!important;box-shadow:0 0 0 4px rgba(255,79,0,.25) inset!important}
img[data-src-kind]{background:linear-gradient(135deg,rgba(127,140,154,.55),rgba(127,140,154,.25));object-fit:cover}
[data-had-bgimg]{background-image:linear-gradient(135deg,rgba(127,140,154,.30),rgba(127,140,154,.10));background-size:cover}
.tsr-html{position:relative;overflow:hidden;transform-origin:0 0}
.tsr-body{position:relative;width:100%;height:100%;overflow:hidden;margin:0}
.tsr-body #app{width:100%;height:100%}`;
const BLANK = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221%22 height=%221%22/%3E';
async function rInit() {
  const box = $('#realBox');
  try {
    const [idx, css, icons] = await Promise.all(
      ['client/index.json', 'client/css.json', 'client/icons.json'].map(u =>
        fetch(u).then(r => {
          if (!r.ok) throw new Error(u);
          return r.json();
        })
      )
    );
    R.idx = idx;
    R.css = css;
    R.icons = icons;
  } catch (e) {
    box.innerHTML =
      '<p class="note" style="padding:20px">Die Client-Daten konnten nicht geladen werden. Bitte die Seite neu laden.</p>';
    return;
  }
  const groups = [...new Set(R.idx.map(v => v.g))];
  $('#realView').innerHTML = groups
    .map(
      g =>
        `<optgroup label="${esc(g)}">${R.idx.map((v, i) => (v.g === g ? `<option value="${i}">${esc(v.l)}</option>` : '')).join('')}</optgroup>`
    )
    .join('');
  R.host = document.createElement('div');
  R.host.className = 'real-host';
  box.replaceChildren(R.host);
  R.root = R.host.attachShadow({ mode: 'open' });
  R.root.innerHTML = `<style id="rm">${R.css.main}</style><style id="rb"></style><style id="rr">${R.css.rt}</style><style id="rv">:host,::before,::after{}</style><style id="rt"></style><style>${R_INSP}</style><div class="tsr-html"><div class="tsr-body"></div></div>`;
  R.html = R.root.querySelector('.tsr-html');
  R.body = R.root.querySelector('.tsr-body');
  ensureRv();
  R.root.addEventListener('click', rClick, true);
  R.root.addEventListener('mouseover', rOver);
  R.root.addEventListener(
    'mouseleave',
    () => {
      R.hov?.classList.remove('tsr-hov');
      R.hov = null;
      $('#hoverName').textContent = '';
    },
    true
  );
  ['submit', 'keydown', 'dragstart'].forEach(t =>
    R.root.addEventListener(
      t,
      e => {
        if (t !== 'keydown' || e.key === 'Enter') e.preventDefault();
      },
      true
    )
  );
  R.root.addEventListener(
    'contextmenu',
    e => {
      e.preventDefault();
      e.stopPropagation();
      rNav(e, true);
    },
    true
  );
  new ResizeObserver(() => rFit()).observe(box);
  $('#realView').value = '0';
  await rShow(0);
  rApply();
}
async function rShow(i) {
  const v = R.idx[i];
  if (!v) return;
  R.cur = i;
  if (typeof closePop === 'function' && $('#rpop') && !$('#rpop').hidden) closePop();
  R.sel = null;
  R.selEl = null;
  R.pick = null;
  let h = R.cache[v.f];
  if (!h) {
    h = await fetch('client/' + v.f).then(r => r.text());
    R.cache[v.f] = h;
  }
  R.html.className = 'tsr-html ' + (v.hc || '');
  R.body.className = 'tsr-body ' + (v.bc || '');
  R.html.style.cssText = `width:${v.w}px;height:${v.h}px;--tsr-vh:${v.h / 100}px;--tsr-vw:${v.w / 100}px`;
  R.body.innerHTML = h;
  R.body.querySelectorAll('svg[data-ic]').forEach(s => {
    const k = R.icons[+s.dataset.ic];
    if (k != null) s.innerHTML = k;
  });
  R.body.querySelectorAll('img').forEach(im => {
    if (!im.getAttribute('src')) im.src = im.dataset.srcKind ? 'client/ic/contact_placeholder.svg' : BLANK;
  });
  if (typeof i18nRoot === 'function') i18nRoot(R.root, R.body);
  rFit();
  R.tk = null;
  requestAnimationFrame(() => {
    try {
      rDecor();
      rTreeLayout();
    } catch (e) {
      console.warn(e);
    }
  });
  requestAnimationFrame(() => {
    const st = R.body.querySelectorAll('[data-st],[data-sl]');
    if (st.length)
      st.forEach(el => {
        if (el.dataset.st) el.scrollTop = +el.dataset.st;
        if (el.dataset.sl) el.scrollLeft = +el.dataset.sl;
      });
    else
      R.body.querySelectorAll('[data-vl-root]').forEach(el => {
        if (el.querySelector('.ts-chat-room-event,[class*=ts-chat-room-event]')) el.scrollTop = el.scrollHeight;
      });
    if (R.markOn) markChanges();
  });
}
/* The captured server tree is a virtual list with fixed row heights and positions.
   When channel and spacer heights change (spacing option, --channel-height),
   rows are re-stacked so the replica shows the new gaps like the client does. */
const TREE_H = /^--(channel-height|channel-spacing|ts-tree-(channel|spacer)-height-default)$/;
const TREE_OPTS = ['treeGap', 'chanHeight', 'spacerHeight'];
function rTreeLayout() {
  if (!R.body) return;
  const vars = [...Object.entries(S.extra || {}), ...Object.entries(S.ov || {})].filter(([n]) => TREE_H.test(n));
  const opts = TREE_OPTS.map(id => (isOn(OPTS.find(o => o.id === id)) ? S.opts[id] : null));
  const key = JSON.stringify([R.cur, opts, vars]);
  if (key === R.tk) return;
  R.tk = key;
  const touched = vars.length > 0 || opts.some(v => v != null);
  R.body.querySelectorAll('[data-vl-canvas]').forEach(cv => {
    if (!cv.querySelector(':scope > .vl-row > .vl-content > .ts-server-tree-item-leaf')) return;
    const rows = [...cv.querySelectorAll(':scope > .vl-row')];
    rows.forEach(r => {
      if (r.dataset.oy == null) {
        r.dataset.oy = parseFloat((r.style.transform.match(/translateY\(([-\d.]+)px\)/) || [])[1]) || 0;
        r.dataset.oh = parseFloat(r.style.height) || 0;
      }
    });
    if (cv.dataset.oh == null) cv.dataset.oh = parseFloat(cv.style.height) || 0;
    /* unused rows of the virtual list are parked far above (translateY(-9999px)) and stay there */
    const shown = rows.filter(r => +r.dataset.oy >= 0).sort((a, b) => a.dataset.oy - b.dataset.oy);
    let acc = 0;
    shown.forEach(r => {
      const oy = +r.dataset.oy,
        oh = +r.dataset.oh;
      const leaf = touched && r.querySelector(':scope > .vl-content > .ts-server-tree-item-leaf:is(.channel,.spacer)');
      const h = leaf ? leaf.offsetHeight || oh : oh;
      r.style.transform = `translateY(${oy + acc}px)`;
      r.style.height = h + 'px';
      acc += h - oh;
    });
    cv.style.height = +cv.dataset.oh + acc + 'px';
  });
}
function rFit() {
  const v = R.idx?.[R.cur];
  if (!v || !R.html) return;
  const box = $('#realBox'),
    w = box.clientWidth || 1000;
  const k = R.zoom === 'fit' ? Math.min(1, w / v.w) : +R.zoom;
  R.html.style.transform = `scale(${k})`;
  R.host.style.width = Math.ceil(v.w * k) + 'px';
  R.host.style.height = Math.ceil(v.h * k) + 'px';
  $('#realZoomVal').textContent = Math.round(k * 100) + ' %';
}
function rApply() {
  if (!R.root) return;
  const now = performance.now(),
    gap = now - (R.la || 0),
    min = Math.max(45, (R.ad || 0) * 3);
  clearTimeout(R.at);
  if (gap >= min) {
    R.la = now;
    rApplyNow();
  } else
    R.at = setTimeout(() => {
      R.la = performance.now();
      rApplyNow();
    }, min - gap);
}
function rApplyNow() {
  if (!R.root) return;
  const t0 = performance.now();
  requestAnimationFrame(() =>
    setTimeout(() => {
      R.ad = performance.now() - t0 - 16;
    })
  );
  if (R.base !== S.base) {
    R.root.getElementById('rb').textContent = S.base === 'dark' ? R.css.dark : R.css.light;
    R.base = S.base;
    R.rules = null;
  }
  const imp = n => (S.imp[n] ? ' !important' : '');
  const decl = [...Object.entries(S.extra || {}), ...Object.entries(S.ov || {})]
    .map(([n, v]) => `${n}:${v}${imp(n)};`)
    .join('');
  const vs = rScope(`:host{${decl}}`),
    vin = vs.slice(vs.indexOf('{') + 1, vs.lastIndexOf('}'));
  if (vin !== R.vin) {
    R.vin = vin;
    const rv = R.root.getElementById('rv');
    const rule = rv.sheet && rv.sheet.cssRules[0];
    if (rule) rule.style.cssText = vin;
    else rv.textContent = `:host,::before,::after{${vin}}`;
  }
  let css = '';
  try {
    css += OPTS.filter(isOn)
      .map(o => o.css(S.opts[o.id]))
      .join('\n');
  } catch (e) {}
  try {
    css += '\n' + (areaCss(false, true) || '');
  } catch (e) {}
  css += '\n' + (S.rules || '');
  const rt = rScope(css);
  if (rt !== R.rt) {
    R.rt = rt;
    R.root.getElementById('rt').textContent = rt;
    const ft = ((S.rules || '').match(/@font-face\s*\{[^}]*\}/g) || []).join('\n');
    let fs = document.getElementById('rt-fonts');
    if (!fs && ft) {
      fs = document.createElement('style');
      fs.id = 'rt-fonts';
      document.head.appendChild(fs);
    }
    if (fs && fs.textContent !== ft) fs.textContent = ft;
  }
  cancelAnimationFrame(R.cf);
  R.cf = requestAnimationFrame(() => {
    try {
      renderContrast();
    } catch (e) {}
  });
  rTreeLayout();
  if (R.hoverLock) applyHoverLock();
  if (R.markOn) {
    clearTimeout(R.mt);
    R.mt = setTimeout(markChanges, 400);
  }
  if ($('#rpop') && !$('#rpop').hidden) refreshPopRows();
}
/* --- Inspector: which variables affect the clicked element? --- */
function rRules() {
  if (R.rules) return R.rules;
  const out = [];
  const walk = list => {
    for (const r of list) {
      if (r.cssRules && !r.selectorText) {
        if (!r.media || matchMedia(r.media.mediaText).matches) walk(r.cssRules);
        continue;
      }
      if (r.selectorText && r.style && r.cssText.includes('var(--')) {
        const s = r.selectorText
          .replace(/::?(before|after|placeholder|selection|-webkit-[\w-]+)/g, '')
          .replace(/:(hover|focus|focus-visible|focus-within|active|visited)/g, '');
        const ss = s
          .split(',')
          .map(x => x.trim())
          .filter(Boolean)
          .join(',');
        if (ss) out.push({ r, s: ss, st: /:(hover|focus|active)/.test(r.selectorText) });
      }
    }
  };
  [R.root.getElementById('rm'), R.root.getElementById('rb'), R.root.getElementById('rr')].forEach(el => {
    try {
      walk(el.sheet.cssRules);
    } catch (e) {}
  });
  return (R.rules = out);
}
function decls(x) {
  if (x.d) return x.d;
  const t = x.r.style.cssText;
  const o = [];
  for (const m of t.matchAll(/([\w-]+)\s*:\s*((?:[^;(]|\([^)]*(?:\([^)]*\)[^)]*)*\))+)/g)) {
    if (m[2].includes('var(--') && !m[1].startsWith('--')) o.push([m[1], m[2]]);
  }
  return (x.d = o);
}
const COLORP = /color|background|border|fill|stroke|shadow|outline|mask|filter/;
function rElDecls(n) {
  const m = new Map();
  for (const r of rRules()) {
    if (r.st) continue;
    let ok = false;
    try {
      ok = n.matches(r.s);
    } catch (e) {}
    if (!ok) continue;
    for (const [p, v] of decls(r)) {
      const base = p.replace(/-(color|image|top|right|bottom|left)$/, '');
      m.set(p, { v, sel: r.r.selectorText });
      if (p === 'background') (m.delete('background-color'), m.delete('background-image'));
    }
  }
  return m;
}
function rVarsFor(el, x, y) {
  const found = new Map();
  const add = (val, prop, d, sel) => {
    for (const mm of String(val).matchAll(/var\((--[\w-]+)/g)) {
      const n = mm[1];
      const o = found.get(n);
      const sc = d * 10 + (COLORP.test(prop) ? 0 : 3);
      if (!o || sc < o.sc) found.set(n, { n, prop, d, sel, sc });
    }
  };
  const scan = (node, d, colorOnly) => {
    for (const [p, { v, sel }] of rElDecls(node)) {
      if (colorOnly && !COLORP.test(p)) continue;
      add(v, p, d, sel);
    }
    const inl = node.getAttribute('style');
    if (inl && inl.includes('var(--')) add(inl, 'style', d, 'inline');
  };
  let node = el,
    depth = 0;
  while (node && node.nodeType === 1 && depth < 5 && node !== R.body) {
    scan(node, depth, false);
    node = node.parentElement;
    depth++;
  }
  {
    let hasC = [...found.values()].some(f => f.prop === 'color');
    if (!hasC)
      for (const nd of [R.body, R.html]) {
        for (const [p, { v, sel }] of rElDecls(nd))
          if (p === 'color' && v.includes('var(--')) {
            add(v, p, 2, sel);
            hasC = true;
          }
      }
    while (!hasC && node && node.nodeType === 1 && node !== R.body && depth < 25) {
      for (const [p, { v, sel }] of rElDecls(node))
        if (p === 'color' && v.includes('var(--')) {
          add(v, p, 1, sel);
          hasC = true;
        }
      node = node.parentElement;
      depth++;
    }
  }
  if (x != null) {
    const stack = R.root
      .elementsFromPoint(x, y)
      .filter(n => n !== el && R.body.contains(n) && n !== R.body && !el.contains(n) && !n.contains(el))
      .slice(0, 6);
    let a = el;
    for (let k = 0; k < 7 && a && a !== R.body; k++, a = a.parentElement) {
      for (const c of a.querySelectorAll(':scope > *, :scope > * > *')) {
        if (c.contains(el) || stack.includes(c)) continue;
        const bb = c.getBoundingClientRect();
        if (bb.width && x >= bb.left && x <= bb.right && y >= bb.top && y <= bb.bottom) stack.push(c);
      }
    }
    for (const n of stack) scan(n, 0, true);
  }
  return [...found.values()].sort((a, b) => a.sc - b.sc);
}
function rLabel(el) {
  const c = [...el.classList].filter(x => !x.startsWith('tsr-')).slice(0, 3);
  let n = el;
  let named = '';
  for (let i = 0; i < 4 && n && n !== R.body; i++) {
    const k = [...n.classList].find(x => /^(ts|tsv)-/.test(x));
    if (k) {
      named = k;
      break;
    }
    n = n.parentElement;
  }
  return (named || el.tagName.toLowerCase()) + (c.length && !c.includes(named) ? ' · .' + c.join('.') : '');
}
function rOver(e) {
  const t = e.composedPath()[0];
  if (!(t instanceof Element) || t === R.hov) return;
  try {
    rNavHover(t);
  } catch (_) {}
  R.hov?.classList.remove('tsr-hov');
  R.hov = t;
  t.classList.add('tsr-hov');
  $('#hoverName').textContent = '→ ' + rLabel(t);
}
function rClick(e) {
  const t = e.composedPath()[0];
  if (!(t instanceof Element)) return;
  e.preventDefault();
  e.stopPropagation();
  if (R.pick) {
    finishPick(e);
    return;
  }
  if (R.mode === 'nav' && !e.altKey) {
    rNav(e, false);
    return;
  }
  R.root.querySelectorAll('.tsr-sel').forEach(x => x.classList.remove('tsr-sel'));
  t.classList.add('tsr-sel');
  rInspect(t, e.clientX, e.clientY);
}
function renderRealSel(p) {
  const s = R.sel;
  if (!s) {
    p.innerHTML = '';
    return;
  }
  p.innerHTML = `<p class="ip-title">${esc(s.t)}</p><p class="ip-desc">Geprüft im echten Client: Jede Variable unter „Wirkt hier“ wurde testweise umgefärbt und hat das Element sichtbar verändert.</p>
  ${s.scanning ? '<p class="note" id="elScan">Keine direkte Variable gefunden, suche gründlich …</p>' : ''}
  ${s.list.length ? `<p class="gh">${s.deep ? 'Gefunden durch Ausprobieren' : 'Wirkt hier'} (${s.list.length})</p>${s.list.map(x => rowHtml(x.n)).join('')}` : s.scanning ? '' : '<p class="note">Hier wirkt keine Farbvariable. Die Farbe ist im Client fest eingebaut oder kommt von einem Bild.</p>'}
  ${s.rest && s.rest.length ? `<details class="more"><summary>${s.rest.length} weitere Treffer, wirken hier gerade nicht sichtbar</summary><p class="note">Diese Variablen stehen in passenden Regeln, verändern das Element im aktuellen Zustand aber nicht, zum Beispiel weil sie nur bei Hover oder Auswahl greifen oder überdeckt werden. Mit „Hover-Zustand festhalten“ im kleinen Fenster lassen sich Hover-Farben prüfen.</p>${s.rest.map(x => rowHtml(x.n)).join('')}</details>` : ''}
  ${s.other && s.other.length ? `<p class="gh">Form &amp; Größe</p>${s.other.map(x => xRow(x.n)).join('')}` : ''}
  ${s.unknown.length ? `<p class="note">Interne Hilfsvariablen ohne Theme-Bezug: <code>${s.unknown.slice(0, 8).map(esc).join('</code> <code>')}</code></p>` : ''}
  <p class="note"><button class="btn" id="clearSel">Auswahl aufheben</button></p>`;
  $('#clearSel').onclick = () => {
    closePop();
    select(null);
  };
}
function flashVars(title, vars) {
  const hits = ROLES.filter(
    r =>
      r.vars.some(n => vars.has(n)) ||
      [...vars].some(v => {
        const raw = baseRaw(v) || '';
        return r.vars.slice(0, 1).some(p => raw.includes(p));
      })
  );
  $$('.role.flash').forEach(x => x.classList.remove('flash'));
  if (S.level === 'starter') {
    const M = { accent: 1, self: 1, font: 2, sub: 2 },
      si = [...new Set(hits.map(r => M[r.id] ?? 0))];
    si.forEach(i => $(`.seed[data-s="${i}"]`)?.classList.add('flash'));
    $(`.seed[data-s="${si[0]}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const n = $('#stNotes');
    if (n) {
      let m = $('#stFlash');
      if (!m) {
        m = document.createElement('p');
        m.id = 'stFlash';
        m.className = 'note';
      }
      n.before(m);
      m.textContent = hits.length
        ? `${title}: abgeleitet aus ${si.map(i => SEED_L[i][0]).join(', ')}`
        : `${title}: im Expertenmodus einzeln einstellbar`;
      clearTimeout(m.t);
      m.t = setTimeout(() => (m.textContent = ''), 4000);
    }
    setTimeout(() => $$('.role.flash').forEach(x => x.classList.remove('flash')), 2200);
    return;
  }
  hits.forEach(r => $(`.role[data-r="${r.id}"]`)?.classList.add('flash'));
  $(`.role[data-r="${hits[0]?.id}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  msg2(hits.length ? `${title}: ${hits.map(r => r.l).join(', ')}` : `${title}: im Expertenmodus einzeln einstellbar`);
  setTimeout(() => $$('.role.flash').forEach(x => x.classList.remove('flash')), 2200);
}
function rMode(m) {
  const real = m === 'real';
  $('#realBox').hidden = !real;
  $('#schemaBox').hidden = real;
  $('#realTools').hidden = !real;
  $('#modeReal').setAttribute('aria-pressed', real);
  $('#modeSchema').setAttribute('aria-pressed', !real);
  if (real && !R.root) rInit();
  else rFit();
}
function rHint() {
  if (typeof R !== 'undefined' && R.mode === 'nav')
    return 'Navigieren: Klick öffnet Ansichten, Rechtsklick Kontextmenüs, Esc geht zurück. Alt+Klick untersucht ein Element.';
  return S.expert
    ? 'Untersuchen: Klick auf ein Element zeigt rechts alle Variablen, die dort wirken.'
    : 'Untersuchen: Klick auf ein Element zeigt, welche Grundfarben dort wirken.';
}
$('#resetAll').onclick = () => {
  const empty =
    !S.font &&
    !Object.keys(S.byBase || {}).length &&
    !Object.keys(S.ov).length &&
    !Object.keys(S.extra || {}).length &&
    !Object.keys(S.opts || {}).length &&
    !(S.rules || '').trim() &&
    !Object.keys(S.areas || {}).length;
  if (empty) {
    const m = $('#navMsg');
    m.textContent = 'Es gibt nichts zurückzusetzen.';
    clearTimeout(m.t);
    m.t = setTimeout(() => (m.textContent = ''), 2500);
    return;
  }
  snapshot();
  S.autoRand = null;
  S.meta = null;
  S.tplOff = true;
  restore(
    JSON.stringify({ ov: {}, extra: {}, imp: {}, opts: {}, rules: '', areas: {}, imgs: {}, byBase: {}, font: null })
  );
  if (typeof fillMeta === 'function') fillMeta();
  renderFont();
  selKey = null;
  R.sel = null;
  R.root?.querySelectorAll('.tsr-sel').forEach(x => x.classList.remove('tsr-sel'));
  renderEl();
  applyAll();
  const m = $('#navMsg');
  m.textContent = 'Alles zurückgesetzt. „Rückgängig“ holt die Änderungen zurück.';
  clearTimeout(m.t);
  m.t = setTimeout(() => (m.textContent = ''), 4000);
};
$('#modeReal').onclick = () => rMode('real');
$('#modeSchema').onclick = () => rMode('schema');
$('#realView').onchange = e => {
  R.hist.push(R.cur);
  rShow(+e.target.value);
};
$('#realPrev').onclick = () => {
  if (!R.idx) return;
  const i = (R.cur - 1 + R.idx.length) % R.idx.length;
  $('#realView').value = i;
  rShow(i);
};
$('#realNext').onclick = () => {
  if (!R.idx) return;
  const i = (R.cur + 1) % R.idx.length;
  $('#realView').value = i;
  rShow(i);
};
$('#realZoom').onchange = e => {
  R.zoom = e.target.value;
  rFit();
};
rMode('real');
/* ===== Placeholders: images, avatars, group icons, inputs ===== */
const hsh = s => {
  let h = 2166136261;
  s = String(s);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
const uri = s => 'url("data:image/svg+xml,' + encodeURIComponent(s) + '")';
const PAL = [
  [210, 70, 55],
  [150, 55, 42],
  [28, 85, 55],
  [280, 50, 55],
  [350, 65, 55],
  [190, 60, 45],
  [45, 85, 50],
  [120, 40, 40],
  [0, 0, 45],
  [230, 45, 60],
  [320, 55, 50],
  [95, 50, 45]
];
function avSvg(letter, seed) {
  const p = PAL[seed % PAL.length],
    q = PAL[(seed >>> 4) % PAL.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${p[0]} ${p[1]}% ${p[2]}%)"/><stop offset="1" stop-color="hsl(${q[0]} ${q[1]}% ${Math.max(25, q[2] - 12)}%)"/></linearGradient></defs><rect width="64" height="64" fill="url(#g)"/><text x="32" y="43" font-family="Segoe UI,Arial,sans-serif" font-size="30" font-weight="700" text-anchor="middle" fill="rgba(255,255,255,.92)">${letter}</text></svg>`;
}
const GLY = [
  'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z',
  'M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z',
  'M3 18h18l-2-10-4 4-3-7-3 7-4-4z',
  'M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z',
  'M13 2L4 14h7l-1 8 9-12h-7z',
  'M12 2l9 10-9 10-9-10z',
  'M4 3h2v18H4zM7 4h12l-3 4 3 4H7z',
  'M12 3a9 9 0 100 18 9 9 0 000-18zm-1.5 13L6 11.5l1.4-1.4 3.1 3.1 6.1-6.1L18 8.5z',
  'M9 18V6l11-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zm11-2a3 3 0 11-6 0 3 3 0 016 0z',
  'M6 9h12a4 4 0 014 4v2a3 3 0 01-5.5 1.6L15 15H9l-1.5 1.6A3 3 0 012 15v-2a4 4 0 014-4z',
  'M12 2a10 10 0 100 20 10 10 0 000-20zm0 4l2 4h4l-3 3 1 5-4-2.5L8 18l1-5-3-3h4z',
  'M14.7 6.3a4 4 0 00-5.4 5.1L3 17.7 6.3 21l6.3-6.3a4 4 0 005.1-5.4l-2.4 2.4-2.6-.6-.6-2.6z'
];
function glyphSvg(i) {
  const p = PAL[(i * 5 + 1) % PAL.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="1" y="1" width="22" height="22" rx="5" fill="hsl(${p[0]} ${p[1]}% ${Math.max(28, p[2] - 8)}%)"/><g transform="translate(4 4) scale(.667)"><path d="${GLY[i % GLY.length]}" fill="#fff" stroke="none"/></g></svg>`;
}
const FLAGS = [
  ['#000', '#d00', '#ffce00'],
  ['#000', '#d00', '#ffce00'],
  ['#000', '#d00', '#ffce00'],
  ['#0055a4', '#fff', '#ef4135'],
  ['#ed2939', '#fff', '#ed2939'],
  ['#21468b', '#fff', '#ae1c28'],
  ['#009246', '#fff', '#ce2b37'],
  ['#c8102e', '#fff', '#012169']
];
function flagSvg(i) {
  const f = FLAGS[i % FLAGS.length];
  const v = f[0] === '#0055a4' || f[0] === '#009246';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16">${v ? f.map((c, k) => `<rect x="${k * 8}" width="8" height="16" fill="${c}"/>`).join('') : f.map((c, k) => `<rect y="${k * 5.34}" width="24" height="5.34" fill="${c}"/>`).join('')}</svg>`;
}
function sceneSvg(seed, w = 320, h = 180) {
  const a = PAL[seed % PAL.length],
    b = PAL[(seed >>> 3) % PAL.length],
    c = PAL[(seed >>> 6) % PAL.length];
  const y1 = h * (0.55 + ((seed >>> 9) % 20) / 100),
    y2 = h * (0.7 + ((seed >>> 12) % 15) / 100);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${a[0]} ${a[1]}% ${a[2] + 10}%)"/><stop offset="1" stop-color="hsl(${b[0]} ${b[1]}% ${b[2]}%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/><circle cx="${w * (0.2 + ((seed >>> 2) % 60) / 100)}" cy="${h * 0.3}" r="${h * 0.12}" fill="rgba(255,255,255,.45)"/><path d="M0 ${y1} Q ${w * 0.3} ${y1 - h * 0.25} ${w * 0.55} ${y1} T ${w} ${y1 - h * 0.1} V ${h} H 0z" fill="hsl(${c[0]} ${c[1]}% ${Math.max(18, c[2] - 18)}%)" opacity=".85"/><path d="M0 ${y2} Q ${w * 0.4} ${y2 - h * 0.18} ${w * 0.7} ${y2} T ${w} ${y2} V ${h} H 0z" fill="hsl(${b[0]} ${b[1]}% ${Math.max(12, b[2] - 28)}%)"/></svg>`;
}
function bannerSvg(seed) {
  const a = PAL[seed % PAL.length],
    b = PAL[(seed >>> 4) % PAL.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 60" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="hsl(${a[0]} ${Math.min(55, a[1])}% 34%)"/><stop offset="1" stop-color="hsl(${b[0]} ${Math.min(55, b[1])}% 24%)"/></linearGradient></defs><rect width="400" height="60" fill="url(#g)"/><path d="M0 44 Q100 30 200 42 T400 36 V60 H0z" fill="rgba(0,0,0,.18)"/></svg>`;
}
function nameNear(el) {
  const row =
    el.closest(
      '.ts-server-tree-item-leaf,.tsv-item,.ts-chat-room-event,.ts-chat-room-event-detailed,li,[class*=card],[class*=member]'
    ) || el.parentElement;
  const t = (row?.innerText || el.closest('[class*=header]')?.innerText || '').replace(/[^A-Za-zÄÖÜäöüß0-9]/g, '');
  return t || 'S';
}
function rDecor() {
  const B = R.body;
  let n = 0;
  B.querySelectorAll('img').forEach(im => {
    if (im.dataset.dec) return;
    im.dataset.dec = 1;
    const cls = im.className || '';
    const nm = nameNear(im);
    const s = hsh(nm + n++);
    if (/tsv-avatar/.test(cls) && im.closest('.tsv-icon-channel,[class*=tsv-icon-channel-status]')) {
      im.src = BLANK;
    } else if (/tsv-avatar|ts-chat-message-avatar|option__image/.test(cls)) {
      im.src = 'data:image/svg+xml,' + encodeURIComponent(avSvg(nm[0].toUpperCase(), hsh(nm)));
    } else if (/badges-icon/.test(cls)) {
      im.src = 'data:image/svg+xml,' + encodeURIComponent(glyphSvg(s % 12));
    } else if (/ts-server-tree-item-background-image__img|tsv-view-background__img/.test(cls)) {
      im.src = 'data:image/svg+xml,' + encodeURIComponent(bannerSvg(s));
    } else if (
      !/thumbnail-img|background-image/.test(cls) &&
      cls &&
      (() => {
        const p = im.parentElement?.getBoundingClientRect(),
          k = R.html.getBoundingClientRect().width / (R.idx[R.cur]?.w || 1);
        return p && p.width > 0 && p.width / k <= 40 && p.height / k <= 40;
      })()
    ) {
      im.src = 'data:image/svg+xml,' + encodeURIComponent(glyphSvg(hsh(nm) % 12));
    } else {
      const r = im.parentElement?.getBoundingClientRect() || {};
      im.src =
        'data:image/svg+xml,' +
        encodeURIComponent(
          sceneSvg(s, 320, Math.round(320 * Math.max(0.2, Math.min(1.2, (r.height || 90) / (r.width || 160)))))
        );
    }
  });
  B.querySelectorAll('[data-had-bgimg]').forEach(el => {
    if (el.dataset.dec) return;
    el.dataset.dec = 1;
    const cls = el.className || '';
    if (/server-group-icon/.test(cls)) {
      const i = [...el.parentElement.children].indexOf(el);
      el.style.backgroundImage = uri(glyphSvg(i + (hsh(nameNear(el)) % 3)));
      el.style.backgroundSize = 'contain';
    } else if (/client-icon/.test(cls)) {
      el.style.backgroundImage = uri(flagSvg(hsh(nameNear(el)) % 9 === 0 ? 3 + (hsh(nameNear(el)) % 5) : 0));
      el.style.backgroundSize = 'contain';
      el.style.backgroundRepeat = 'no-repeat';
      el.style.backgroundPosition = 'center';
    } else if (/tsv-avatar/.test(cls)) {
      const nm = nameNear(el);
      el.style.backgroundImage = uri(avSvg(nm[0].toUpperCase(), hsh(nm)));
      el.style.backgroundSize = 'cover';
    } else {
      el.style.backgroundImage = uri(sceneSvg(hsh(nameNear(el) + n++), 400, 160));
      el.style.backgroundSize = 'cover';
      el.style.backgroundPosition = 'center';
    }
  });
  B.querySelectorAll('input').forEach(i => {
    if (i.type === 'checkbox' || i.type === 'radio' || i.value) return;
    const now = i.getAttribute('aria-valuenow');
    if (now != null) {
      i.value = now;
      return;
    }
    if (i.readOnly && !i.placeholder) {
      i.value = tr('Beispielwert');
    } else if (!i.placeholder && i.type !== 'hidden' && i.type !== 'number') {
      i.placeholder = tr('Text eingeben …');
    }
  });
  B.querySelectorAll('textarea').forEach(t => {
    if (!t.value && !t.placeholder) t.placeholder = 'Text eingeben …';
  });
}
/* ===== Navigation inside the client ===== */
R.mode = 'nav';
R.hist = [];
const VI = (g, l) => R.idx.findIndex(v => v.g === g && v.l === l);
function go(g, l) {
  const i = VI(g, l);
  if (i < 0 || i === R.cur) return false;
  R.hist.push(R.cur);
  $('#realView').value = i;
  rShow(i);
  return true;
}
function back() {
  if (!R.hist.length) {
    const i = VI('Server', 'Channel-Chat');
    if (i !== R.cur) {
      $('#realView').value = i;
      rShow(i);
    }
    return;
  }
  const i = R.hist.pop();
  $('#realView').value = i;
  rShow(i);
}
const SET = {
  'Konto': 'Konto',
  'Identitäten': 'Identitäten',
  'Privatsphäre': 'Privatsphäre',
  'Erscheinungsbild': 'Erscheinungsbild',
  'Audio': 'Audio',
  'Video': 'Video',
  'Tastenbelegungen': 'Tastenbelegungen',
  'Chats': 'Chats',
  'Whisper': 'Whisper',
  'Benachrichtigungen': 'Benachrichtigungen',
  'Dateiübertragung': 'Dateiübertragung',
  'Betriebssystem-spezifisch': 'Betriebssystem-spezifisch',
  'Remote Apps': 'Remote Apps',
  'Über': 'Über'
};
function navTarget(t, right) {
  const cur = R.idx[R.cur] || {};
  const svg = n =>
    t
      .closest(`.tsv-action,.tsv-button,.tsv-bar-item,.tsv-segmented-button,.tsv-tab-item,li,div`)
      ?.querySelector?.(`svg[name="${n}"]`) || t.closest(`svg[name="${n}"]`);
  const nameOf = () => {
    let e = t;
    for (let k = 0; k < 4 && e && e !== R.body; k++, e = e.parentElement) {
      const s = e.querySelector?.(':scope > svg[name], :scope > * > svg[name], :scope > * > * > svg[name]');
      if (s) return s.getAttribute('name');
      if (e.matches('svg[name]')) return e.getAttribute('name');
    }
    return '';
  };
  const txt0 = (
    t.closest('.tsv-item,.tsv-button,.tsv-tab-item,li,.multiselect__option,.tsv-bar-item')?.innerText ||
    t.innerText ||
    ''
  )
    .trim()
    .split('\n')[0];
  const txt = typeof LANG !== 'undefined' && LANG === 'en' ? I18N_REV.get(txt0) || txt0 : txt0;
  const inSide = !!t.closest('.tsv-sidebar');
  const leaf = t.closest('.ts-server-tree-item-leaf');
  if (right) {
    if (leaf?.classList.contains('channel')) return ['Kontextmenüs', 'Channel'];
    if (leaf?.classList.contains('client'))
      return ['Kontextmenüs', leaf.classList.contains('self') ? 'Eigener Client' : 'Fremder Client'];
    if (
      t.closest(
        '.ts-server-tree-header,.tsv-view-header,[class*=server-tree-header],.ts-server-header,[class*=tsv-detail-info]'
      ) &&
      !t.closest('.ts-chat')
    )
      return ['Kontextmenüs', 'Server'];
    if (t.closest('.ts-chat-room-event,[class*=chat-room-event]')) return ['Kontextmenüs', 'Nachricht'];
    if (inSide) {
      const it = t.closest('.tsv-item');
      if (it?.querySelector('svg[name="chat-room"],svg[name="chat-room-status-favorite"]'))
        return ['Kontextmenüs', 'Gruppenchat'];
      if (it) return ['Kontextmenüs', 'Kontakt'];
    }
    return null;
  }
  const nm = nameOf();
  if (
    t.closest('.ts-context-menu,.tsv-modal-overlay-inner,.popup,[class*=dialog]') &&
    /^(Abbrechen|Schließen|Zurück)$/.test(txt)
  )
    return 'back';
  if (cur.g === 'Einstellungen' && SET[txt]) return ['Einstellungen', SET[txt]];
  const TX = {
    'Bannliste anzeigen': ['Server-Verwaltung', 'Bannliste'],
    'Berechtigungsschüssel anzeigen': ['Server-Verwaltung', 'Berechtigungsschlüssel'],
    'Berechtigungsschlüssel anzeigen': ['Server-Verwaltung', 'Berechtigungsschlüssel'],
    'Icons verwalten': ['Server-Verwaltung', 'Server-Icons'],
    'Client-Liste': ['Server-Verwaltung', 'Clientliste'],
    'Server-Snapshots': ['Server-Verwaltung', 'Server-Snapshots'],
    'Rechte': ['Server-Verwaltung', 'Berechtigungen'],
    'Gebannte Benutzer': ['Server-Verwaltung', 'Bannliste'],
    'Berechtigungsschlüssel': ['Server-Verwaltung', 'Berechtigungsschlüssel'],
    'Server-Icons': ['Server-Verwaltung', 'Server-Icons'],
    'Client-Liste': ['Server-Verwaltung', 'Clientliste'],
    'Berechtigungen anzeigen': ['Server-Verwaltung', 'Berechtigungen'],
    'Einzelheiten anzeigen': ['Server', 'Channel-Info'],
    'Dateien durchsuchen': ['Server', 'Channel-Dateien'],
    'Neuer Sub-Channel': ['Dialoge', 'Neuer Channel'],
    'Channel unten einfügen': ['Dialoge', 'Neuer Channel'],
    'Angeheftete Nachrichten': ['Gruppenchat', 'Angeheftete Nachrichten'],
    'Alle angehefteten Nachrichten': ['Gruppenchat', 'Angeheftete Nachrichten']
  };
  if (TX[txt]) return TX[txt];
  {
    const same = R.idx.find(v => v.g === cur.g && v.l === txt);
    if (same) return [same.g, same.l];
  }
  if (t.closest('.ts-context-menu')) return 'back';
  if (nm === 'settings' && inSide && !t.closest('.tsv-item')) return ['Einstellungen', 'Erscheinungsbild'];
  if (t.closest('.ts-title-logo') || nm === 'teamspeak-label' || nm === 'teamspeak-logo')
    return ['Dashboard', 'Dashboard'];
  if (txt === 'UI-Showroom') return ['Showroom', 'UI-Showroom'];
  if (
    t.closest('.ts-server-header,[class*=tsv-detail-info]') &&
    !t.closest('.ts-context-menu') &&
    !t.closest('.tsv-action,.tsv-button')
  )
    return ['Server', 'Server-Info'];
  if (txt === 'Dashboard' || nm === 'dashboard') return ['Dashboard', 'Communitys erkunden'];
  if (t.closest('.tsv-search-bar,.tsv-search-input')) return ['Seitenleiste', 'Suche & Verlauf'];
  if (nm === 'bookmarks') return ['Seitenleiste', 'Lesezeichen'];
  if (nm === 'groups' || nm === 'contacts') return ['Seitenleiste', 'Kontakte-Ansicht'];
  if (nm === 'chats') return ['Server', 'Channel-Chat'];
  if (nm === 'mode-info') return cur.g === 'Gruppenchat' ? ['Gruppenchat', 'Gruppen-Info'] : ['Server', 'Channel-Info'];
  if (nm === 'mode-files') return ['Server', 'Channel-Dateien'];
  if (nm === 'mode-chat') return ['Server', 'Channel-Chat'];
  if (nm === 'item-pin') return ['Gruppenchat', 'Angeheftete Nachrichten'];
  if (nm === 'item-settings' && cur.g === 'Gruppenchat') return ['Gruppenchat', 'Gruppen-Einstellungen'];
  if (nm === 'chat-emoji' || nm === 'emoji') return ['Chat-Eingabe', 'Emoji-Auswahl'];
  if (txt === 'GIF') return ['Chat-Eingabe', 'GIF-Auswahl'];
  if (/^Sonstiges/.test(txt) && t.closest('[class*=toolbar],[class*=format],.tsv-bar'))
    return ['Chat-Eingabe', 'Formatierung „Sonstiges“'];
  if (nm === 'channel-create' || txt === 'Channel erstellen') return ['Dialoge', 'Neuer Channel'];
  if (nm === 'video-screen' || txt === 'Stream starten') return ['Dialoge', 'Stream starten'];
  if (
    R.idx[R.cur]?.l === 'Stream starten' &&
    t.closest('.ts-expander,.setup-stream__settings-section__title,.video-stream,.thumbnail-grid [data-video-key]')
  )
    return ['Dialoge', 'Stream starten · Einstellungen'];
  if (inSide && t.closest('.tsv-sidebar-footer,[class*=footer],[class*=self]') && !nm.startsWith('settings'))
    return ['Menüs', 'Eigener Status'];
  if (leaf?.classList.contains('channel')) return ['Server', 'Channel-Chat'];
  if (inSide) {
    const it = t.closest('.tsv-item');
    if (it) {
      if (it.querySelector('svg[name="chat-room"],svg[name="chat-room-status-favorite"]'))
        return ['Gruppenchat', 'Gruppen-Info'];
      if (it.querySelector('svg[name^="contact-status"],svg[name="chat-contact"]'))
        return ['Direktchat', 'Direktnachrichten'];
      if (it.querySelector('svg[name="server-mask"],svg[name="server"],svg[name="channel"],svg[name="server-global"]'))
        return ['Server', 'Channel-Chat'];
    }
  }
  return null;
}
function rNav(e, right) {
  const t = e.composedPath()[0];
  if (!(t instanceof Element)) return;
  const tg = navTarget(t, right);
  if (tg === 'back') {
    back();
    return true;
  }
  if (tg && go(tg[0], tg[1])) {
    if (!right && t.closest('.tsv-sidebar .tsv-item') && /Gruppenchat|Direktchat/.test(tg[0]))
      toast(
        'Beispielansicht: Alle ' +
          (tg[0] === 'Direktchat' ? 'Kontakte' : 'Gruppenchats') +
          ' zeigen dieselbe erfasste Ansicht.'
      );
    return true;
  }
  if (
    !right &&
    R.idx[R.cur] &&
    /^(Kontextmenüs|Menüs|Chat-Eingabe|Dialoge)$/.test(R.idx[R.cur].g) &&
    !t.closest(
      '.ts-context-menu,[class*=picker],[class*=emoji],[class*=popover],[class*=popup],.tsv-modal-overlay-inner,[class*=dropdown]'
    )
  ) {
    back();
    return true;
  }
  if (!tg) {
    const m = $('#navMsg');
    m.textContent = 'Für dieses Element gibt es keine erfasste Ansicht.';
    clearTimeout(m.t);
    m.t = setTimeout(() => (m.textContent = ''), 1800);
  }
  return false;
}
function rNavHover(t) {
  if (R.mode !== 'nav') return;
  const ok = !!navTarget(t, false);
  R.host.style.cursor = ok ? 'pointer' : 'default';
}
$('#clickNav').onclick = () => {
  R.mode = 'nav';
  $('#clickNav').setAttribute('aria-pressed', true);
  $('#clickInsp').setAttribute('aria-pressed', false);
  $('#stageHint').textContent = rHint();
};
$('#clickInsp').onclick = () => {
  R.mode = 'insp';
  $('#clickNav').setAttribute('aria-pressed', false);
  $('#clickInsp').setAttribute('aria-pressed', true);
  R.host && (R.host.style.cursor = 'crosshair');
  applyAll();
};
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('#realBox').hidden && R.root && !e.target.matches('input,textarea,select')) back();
});

/* ===== Comfort: checks, popover, eyedropper, before/after, highlighting, drafts, contrast, fonts, help, gallery ===== */
function toast(t, ms = 3200) {
  const m = $('#navMsg');
  if (!m) return;
  m.textContent = t;
  clearTimeout(m.t);
  m.t = setTimeout(() => (m.textContent = ''), ms);
}
const SENT = '#13ff77';
const CPROPS = [
  'backgroundColor',
  'backgroundImage',
  'color',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'fill',
  'stroke',
  'boxShadow',
  'outlineColor',
  'textDecorationColor'
];
function rCover(el, x, y) {
  const B = R.body;
  const set = new Set([el]);
  let a = el;
  for (let i = 0; i < 3 && a && a !== B; i++, a = a.parentElement) set.add(a);
  if (x != null) {
    for (const s of R.root.elementsFromPoint(x, y)) if (B.contains(s) && s !== B) set.add(s);
    let p = el;
    for (let k = 0; k < 7 && p && p !== B; k++, p = p.parentElement) {
      for (const c of p.querySelectorAll(':scope > *, :scope > * > *')) {
        const q = c.getBoundingClientRect();
        if (q.width && x >= q.left && x <= q.right && y >= q.top && y <= q.bottom) set.add(c);
      }
    }
  }
  [...el.querySelectorAll('*')].slice(0, 40).forEach(c => set.add(c));
  return [...set];
}
function rSnap(list) {
  let s = '';
  for (const e of list) {
    const c = getComputedStyle(e);
    for (const p of CPROPS) s += c[p] + '|';
    const b = getComputedStyle(e, '::before'),
      a = getComputedStyle(e, '::after');
    s +=
      b.backgroundColor +
      b.backgroundImage +
      b.borderTopColor +
      a.backgroundColor +
      a.backgroundImage +
      a.borderTopColor +
      '#';
  }
  return s;
}
function rProbe() {
  let s = R.root.getElementById('rp');
  if (!s) {
    s = document.createElement('style');
    s.id = 'rp';
    R.root.getElementById('rt').after(s);
  }
  return s;
}
function rTest(names, list) {
  const st = rProbe();
  const base = rSnap(list);
  const eff = new Set();
  for (const n of names) {
    st.textContent = `:host,::before,::after{${n}:${SENT}!important}`;
    if (rSnap(list) !== base) eff.add(n);
  }
  st.textContent = '';
  return eff;
}
async function rDeepScan(list, skip, onProgress) {
  const st = rProbe();
  const base = rSnap(list);
  const eff = [];
  const all = COLOR.map(v => v.n).filter(n => !skip.has(n));
  for (let i = 0; i < all.length; i++) {
    st.textContent = `:host,::before,::after{${all[i]}:${SENT}!important}`;
    if (rSnap(list) !== base) eff.push(all[i]);
    if (i % 25 === 24) {
      st.textContent = '';
      onProgress && onProgress(i + 1, all.length);
      await new Promise(r => setTimeout(r, 0));
    }
  }
  st.textContent = '';
  return eff;
}
function ensureRv() {
  if (R.root && !R.root.getElementById('rv')) {
    const s = document.createElement('style');
    s.id = 'rv';
    R.root.appendChild(s);
  }
}
/* Hold hover state */
R.hoverLock = false;
function ensureHoverSheet() {
  if (!R.root || R.root.getElementById('rh')) return;
  const out = [];
  const walk = list => {
    for (const r of list) {
      if (r.cssRules && !r.selectorText) {
        walk(r.cssRules);
        continue;
      }
      if (r.selectorText && r.selectorText.includes(':hover')) out.push(r.cssText.replace(/:hover/g, '.tsr-hv'));
    }
  };
  ['rm', 'rb', 'rr', 'rt'].forEach(id => {
    try {
      walk(R.root.getElementById(id).sheet.cssRules);
    } catch (e) {}
  });
  const s = document.createElement('style');
  s.id = 'rh';
  s.textContent = out.join('\n');
  R.root.insertBefore(s, R.root.getElementById('rt'));
}
function applyHoverLock() {
  if (!R.root) return;
  R.root.querySelectorAll('.tsr-hv').forEach(x => x.classList.remove('tsr-hv'));
  const old = R.root.getElementById('rh');
  if (old) old.remove();
  if (!R.hoverLock || !R.selEl) return;
  ensureHoverSheet();
  let a = R.selEl;
  while (a && a !== R.body) {
    a.classList.add('tsr-hv');
    a = a.parentElement;
  }
}
/* Inspect: verified variables */
async function rInspect(t, x, y) {
  ensureRv();
  R.selEl = t;
  applyHoverLock();
  const raw = rVarsFor(t, x, y);
  const colorC = raw.filter(v => BY[v.n]?.k === 'c');
  const other = raw.filter(v => BY[v.n] && BY[v.n].k !== 'c');
  const list = rCover(t, x, y);
  const eff = rTest(
    colorC.map(v => v.n),
    list
  );
  const effL = colorC.filter(v => eff.has(v.n)).map(v => ({ ...v, eff: true })),
    rest = colorC.filter(v => !eff.has(v.n));
  R.sel = {
    t: rLabel(t),
    list: effL,
    rest,
    other,
    unknown: raw.filter(v => !BY[v.n]).map(v => v.n),
    deep: false,
    x,
    y
  };
  showSel();
  if (!effL.length) {
    R.sel.scanning = true;
    showSel();
    const found = await rDeepScan(list, new Set(colorC.map(v => v.n)), (i, n) => {
      const p = $('#popScan');
      if (p) p.textContent = `Suche gründlich … ${i} von ${n}`;
    });
    if (R.sel && R.selEl === t) {
      R.sel.scanning = false;
      R.sel.deep = true;
      R.sel.list = found.map(n => ({ n, prop: '', d: 1, eff: true, deep: true }));
      showSel();
    }
  }
}
function showSel() {
  if (S.expert && $('#p-el')) {
    selKey = '__real';
    if (!$('#p-el').classList.contains('on')) tab('el');
    renderEl();
  } else {
    const v = new Set(R.sel.list.map(x => x.n));
    flashVars(R.sel.t, v);
  }
  showPop();
}
function rolesFor(vars) {
  return ROLES.filter(r => r.vars.some(n => vars.has(n)));
}
function popRow(n) {
  const h = toHexA(resolved(n));
  const hx = h ? h.hex : '#000000';
  const ch = n in S.ov;
  return `<div class="pr${ch ? ' ch' : ''}" data-n="${esc(n)}"><label class="vsw"><i style="background:${resolved(n)}"></i><input type="color" value="${hx}" data-pa="pick" aria-label="${esc(n)}"></label><span class="pn mono" title="${esc(n)}">${esc(n.replace(/^--/, ''))}</span><input class="mono ph" value="${esc(String(current(n)).slice(0, 40))}" data-pa="text" aria-label="Wert ${esc(n)}"><button class="ib" data-pa="drop" title="Farbe aus dem Client aufnehmen (Pipette)" aria-label="Pipette">⌖</button><button class="ib" data-pa="reset" title="Zurücksetzen" aria-label="Zurücksetzen"${ch ? '' : ' disabled'}>↺</button></div>`;
}
function showPop() {
  let p = $('#rpop');
  if (!p) {
    p = document.createElement('div');
    p.id = 'rpop';
    p.setAttribute('role', 'dialog');
    p.setAttribute('aria-label', 'Farben am Element');
    document.body.appendChild(p);
    p.addEventListener('input', popInput);
    p.addEventListener('change', () => {
      pickStart = null;
    });
    p.addEventListener('click', popClick);
    p.addEventListener('toggle', placePop, true);
    addEventListener('resize', placePop);
  }
  const s = R.sel;
  if (!s) {
    p.hidden = true;
    return;
  }
  const vars = new Set(s.list.map(x => x.n));
  const roles = rolesFor(vars);
  p.innerHTML = `<div class="ph-h"><b>${esc(s.t)}</b><button class="ib" data-pa="close" aria-label="Schließen">×</button></div>
  ${s.scanning ? '<p class="note" id="popScan">Keine direkte Variable gefunden, suche gründlich …</p>' : ''}
  ${
    roles.length
      ? `<p class="gh">Grundfarbe</p>${roles
          .slice(0, 3)
          .map(r => {
            const hx = roleHex(r);
            return `<div class="pr role-r" data-r="${r.id}"><label class="vsw"><i style="background:${hx}"></i><input type="color" value="${hx}" data-pa="role" aria-label="${esc(r.l)}"></label><span class="pn">${esc(r.l)}</span><small>${esc(r.d)}</small></div>`;
          })
          .join('')}`
      : ''
  }
  ${
    s.list.length
      ? `<p class="gh">${s.deep ? 'Gefunden durch Ausprobieren' : 'Wirkt genau hier'}</p>${s.list
          .slice(0, 6)
          .map(x => popRow(x.n))
          .join('')}`
      : !s.scanning
        ? '<p class="note">Hier wirkt keine Farbvariable. Die Farbe ist im Client fest eingebaut oder kommt von einem Bild.</p>'
        : ''
  }
  ${
    s.rest && s.rest.length
      ? `<details><summary>${s.rest.length} weitere, wirken hier gerade nicht sichtbar</summary><p class="note">Zum Beispiel nur bei Hover, Auswahl oder in anderen Zuständen.</p>${s.rest
          .slice(0, 8)
          .map(x => popRow(x.n))
          .join('')}</details>`
      : ''
  }
  <div class="ph-f"><label><input type="checkbox" data-pa="hover"${R.hoverLock ? ' checked' : ''}> Hover-Zustand festhalten</label>${S.expert ? '' : '<button class="btn sm" data-pa="expert">Alle Details</button>'}</div>`;
  p.hidden = false;
  placePop();
}
function placePop() {
  const p = $('#rpop');
  if (!p || p.hidden || !R.sel) return;
  const hb = R.host.getBoundingClientRect();
  const w = 380;
  let x = R.sel.x + 16,
    y = R.sel.y + 12;
  if (x + w > innerWidth - 8) x = Math.max(8, R.sel.x - w - 16);
  const h = p.offsetHeight || 300;
  if (y + h > innerHeight - 8) y = Math.max(8, innerHeight - h - 8);
  p.style.left = x + 'px';
  p.style.top = y + 'px';
}
function closePop() {
  const p = $('#rpop');
  if (p) p.hidden = true;
  R.sel = null;
  R.selEl = null;
  R.hoverLock = false;
  applyHoverLock();
  R.root?.querySelectorAll('.tsr-sel').forEach(x => x.classList.remove('tsr-sel'));
  if (selKey === '__real') {
    selKey = null;
    renderEl();
  }
}
function popInput(e) {
  const a = e.target.dataset.pa;
  if (a === 'hover') {
    R.hoverLock = e.target.checked;
    applyHoverLock();
    if (R.selEl && R.sel) rInspect(R.selEl, R.sel.x, R.sel.y);
    return;
  }
  const row = e.target.closest('.pr');
  if (!row) return;
  if (a === 'pick') {
    const n = row.dataset.n;
    if (pickStart !== n) {
      snapshot();
      pickStart = n;
    }
    setVar(n, e.target.value.toUpperCase(), { commit: false });
    row.querySelector('.vsw i').style.background = e.target.value;
    row.querySelector('.ph').value = e.target.value.toUpperCase();
    row.classList.add('ch');
    row.querySelector('[data-pa=reset]').disabled = false;
  }
  if (a === 'role') {
    const r = ROLES.find(x => x.id === row.dataset.r);
    if (pickStart !== 'role' + r.id) {
      snapshot();
      pickStart = 'role' + r.id;
    }
    applyRole(r, e.target.value, { commit: false });
    row.querySelector('.vsw i').style.background = e.target.value;
    refreshPopRows();
  }
}
function refreshPopRows() {
  $$('#rpop .pr[data-n]').forEach(row => {
    const n = row.dataset.n;
    const h = toHexA(resolved(n));
    row.querySelector('.vsw i').style.background = resolved(n);
    if (h) row.querySelector('[data-pa=pick]').value = h.hex;
    row.querySelector('.ph').value = String(current(n)).slice(0, 40);
    row.classList.toggle('ch', n in S.ov);
    row.querySelector('[data-pa=reset]').disabled = !(n in S.ov);
  });
}
function popClick(e) {
  const b = e.target.closest('[data-pa]');
  if (!b) return;
  const a = b.dataset.pa;
  const row = b.closest('.pr');
  if (a === 'close') closePop();
  if (a === 'reset' && row) {
    setVar(row.dataset.n, null);
    refreshPopRows();
  }
  if (a === 'drop' && row) {
    startPick(row.dataset.n);
  }
  if (a === 'expert') {
    $('#expert').checked = true;
    $('#expert').dispatchEvent(new Event('input', { bubbles: true }));
    selKey = '__real';
    tab('el');
    renderEl();
  }
}
document.addEventListener('change', e => {
  if (e.target.closest('#rpop') && e.target.dataset.pa === 'text') {
    const row = e.target.closest('.pr');
    setVar(row.dataset.n, e.target.value.trim() || null);
    refreshPopRows();
  }
});
document.addEventListener(
  'pointerdown',
  e => {
    const p = $('#rpop');
    if (
      p &&
      !p.hidden &&
      !p.contains(e.target) &&
      !R.host?.contains(e.target) &&
      !e.target.closest('#rpanel,.insp,.ipane,header,.real-bar')
    )
      closePop();
  },
  true
);
/* Eyedropper */
function startPick(n) {
  R.pick = n;
  R.host.style.cursor = 'copy';
  toast(
    `Pipette: Klick in den Client übernimmt die Farbe für ${n}. Alt+Klick nimmt die Textfarbe, Esc bricht ab.`,
    6000
  );
}
function colorAt(x, y, text) {
  for (const e of R.root.elementsFromPoint(x, y)) {
    if (!R.body.contains(e)) continue;
    const c = getComputedStyle(e);
    if (text) {
      if (c.color) return c.color;
    } else {
      const bg = c.backgroundColor;
      const h = toHexA(bg);
      if (h && h.a > 0.05) return bg;
      const st = stopsOf(c.backgroundImage);
      if (st.length) return st[0];
    }
  }
  return null;
}
function finishPick(e) {
  const n = R.pick;
  R.pick = null;
  R.host.style.cursor = '';
  const c = colorAt(e.clientX, e.clientY, e.altKey);
  if (!c) {
    toast('An dieser Stelle wurde keine Farbe gefunden.');
    return;
  }
  const h = toHexA(c);
  if (!h) {
    toast('Farbe nicht lesbar.');
    return;
  }
  const v = h.a < 1 ? rgbaOf(h.hex, h.a) : h.hex.toUpperCase();
  setVar(n, v);
  refreshPopRows();
  toast(`${n} = ${v}`);
}
/* Before/after */
function setOriginal(on) {
  if (!R.root) return;
  ['rv', 'rt'].forEach(id => {
    const st = R.root.getElementById(id);
    if (st && st.sheet) st.sheet.disabled = on;
  });
  $('#beforeBtn')?.setAttribute('aria-pressed', on);
  R.host?.classList.toggle('show-orig', on);
}
/* Highlight changes */
R.markOn = false;
function markChanges() {
  if (!R.root) return;
  R.root.querySelectorAll('.tsr-chg').forEach(x => x.classList.remove('tsr-chg'));
  if (!R.markOn) return;
  const ch = new Set([...Object.keys(S.ov), ...Object.keys(S.extra || {})]);
  let hit = 0;
  if (!ch.size) {
    toast('Noch keine Farben geändert.');
    return;
  }
  for (const x of rRules()) {
    const ds = decls(x);
    if (!ds.some(([p, v]) => [...v.matchAll(/var\((--[\w-]+)/g)].some(m => ch.has(m[1])))) continue;
    try {
      R.body.querySelectorAll(x.s).forEach(el => {
        el.classList.add('tsr-chg');
        hit++;
      });
    } catch (e) {}
  }
  toast(hit ? `${hit} Elemente nutzen deine geänderten Farben.` : 'Deine Änderungen wirken in dieser Ansicht nicht.');
}
/* Flash a variable in the client */
function flashVar(n) {
  if (!R.root || !R.body) return 0;
  R.root.querySelectorAll('.tsr-flash').forEach(x => x.classList.remove('tsr-flash'));
  const raw = k => String((S.base === 'dark' ? BY[k]?.d : BY[k]?.l) || '');
  const set = new Set([n]);
  for (let i = 0; i < 6; i++) {
    let grew = false;
    for (const k in BY) {
      if (set.has(k)) continue;
      if ([...raw(k).matchAll(/var\((--[\w-]+)/g)].some(m => set.has(m[1]))) {
        set.add(k);
        grew = true;
      }
    }
    if (!grew) break;
  }
  const els = new Set();
  for (const x of rRules()) {
    const ds = decls(x);
    if (!ds.some(([p, v]) => [...String(v).matchAll(/var\((--[\w-]+)/g)].some(m => set.has(m[1])))) continue;
    const sel = x.s
      .split(',')
      .map(s =>
        s
          .replace(/::?(before|after|placeholder|selection|-webkit-[\w-]+)(\([^)]*\))?/g, '')
          .replace(/:(hover|focus|focus-visible|focus-within|active)/g, '')
          .trim()
      )
      .filter(Boolean)
      .join(',');
    try {
      R.body.querySelectorAll(sel).forEach(el => {
        const b = el.getBoundingClientRect();
        if (b.width > 0 && b.height > 0) els.add(el);
      });
    } catch (e) {}
  }
  [...els].forEach(el => {
    el.classList.remove('tsr-flash');
    void el.offsetWidth;
    el.classList.add('tsr-flash');
  });
  clearTimeout(flashVar.t);
  flashVar.t = setTimeout(
    () => R.root.querySelectorAll('.tsr-flash').forEach(x => x.classList.remove('tsr-flash')),
    2000
  );
  toast(
    els.size ? `${n}: ${els.size} Elemente in dieser Ansicht` : `${n} wird in dieser Ansicht nicht sichtbar verwendet.`
  );
  return els.size;
}
document.addEventListener('click', e => {
  const v = e.target.closest('[data-show]');
  if (v && v.closest('.insp')) flashVar(v.dataset.show);
});
/* Dark/Light */
function baseNote(b, fresh) {
  const other = b === 'dark' ? 'Light' : 'Dark';
  const box = $('#baseMsg');
  if (!box) return;
  box.innerHTML = fresh
    ? `${b === 'dark' ? 'Dark' : 'Light'} hat eigene Werte, die ${other}-Werte bleiben gespeichert. <button class="btn sm" id="copyBase">Werte von ${other} übernehmen</button>`
    : `${b === 'dark' ? 'Dark' : 'Light'}-Werte geladen, ${other} bleibt gespeichert.`;
  box.hidden = false;
  clearTimeout(box.t);
  box.t = setTimeout(() => (box.hidden = true), 9000);
  $('#copyBase')?.addEventListener('click', () => {
    const o = (S.byBase || {})[b === 'dark' ? 'light' : 'dark'];
    if (!o) return;
    snapshot();
    S.ov = { ...o.ov };
    S.extra = { ...(o.extra || {}) };
    S.imp = { ...(o.imp || {}) };
    applyAll();
    renderAll();
    renderSimple();
    renderEl();
    box.hidden = true;
    toast('Werte übernommen.');
  });
}
/* Contrast */
function relLum(c) {
  const [r, g, b] = c.map(v => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function rgbaArr(s) {
  const h = toHexA(s);
  if (h) {
    const n = parseInt(h.hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, h.a];
  }
  const st = stopsOf(s);
  if (st.length) return rgbaArr(st[0]);
  return null;
}
function flat(fg, bg) {
  const a = fg[3] ?? 1;
  return [0, 1, 2].map(i => fg[i] * a + bg[i] * (1 - a));
}
function ratio(fgN, bgN) {
  const base = rgbaArr(resolved('--tsv-bg')) || [30, 30, 30, 1];
  let bg = rgbaArr(resolved(bgN));
  if (!bg) return null;
  bg = flat(bg, base);
  let fg = rgbaArr(resolved(fgN));
  if (!fg) return null;
  fg = flat(fg, bg);
  const L1 = relLum(fg),
    L2 = relLum(bg);
  return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
}
const CPAIRS = [
  ['--tsv-font-color', '--tsv-bg', 'Schrift auf Hintergrund', 4.5],
  ['--tsv-font-color', '--tsv-shaded-bg', 'Schrift auf Flächen', 4.5],
  ['--tsv-font-subtitle-color', '--tsv-bg', 'Nebentext auf Hintergrund', 3],
  ['--tsv-font-color', '--ts-new-header-bg', 'Schrift in Kopf- und Seitenleiste', 4.5],
  ['--tsv-chat-self-font-color', '--tsv-chat-self-bg', 'Eigene Nachricht', 4.5],
  ['--tsv-chat-remote-font-color', '--tsv-chat-remote-bg', 'Fremde Nachricht', 4.5],
  ['--tsv-chat-link-color', '--tsv-chat-remote-bg', 'Links in Nachrichten', 3],
  ['--tsv-font-color', '--ts-context-menu-background', 'Kontextmenü', 4.5],
  ['--tsv-tint', '--tsv-bg', 'Akzent auf Hintergrund', 3],
  ['--tsv-button-filled-font-color', '--tsv-button-filled-bg', 'Text auf Buttons', 4.5]
].filter(p => BY[p[0]] && BY[p[1]]);
function renderContrast() {
  const box = $('#contrastBox');
  if (!box) return;
  const res = CPAIRS.map(([f, b, l, min]) => ({ f, b, l, min, r: ratio(f, b) })).filter(x => x.r);
  const bad = res.filter(x => x.r < x.min);
  box.innerHTML =
    `<p class="note">${res.length - bad.length} von ${res.length} Farbpaaren gut lesbar (WCAG: Text mindestens 4,5 : 1, Nebentext und Akzente 3 : 1).</p>` +
    bad
      .map(x => {
        const c = suggestFg(x.f, x.b, x.min),
          bg = resolved(x.b);
        return `<div class="cbad"><span class="cs2"><span class="cs" style="background:${bg};color:${resolved(x.f)}" title="Jetzt">Aa</span>${c ? `→<span class="cs" style="background:${bg};color:${c}" title="Vorschlag">Aa</span>` : ''}</span><div><b>${esc(x.l)}</b><small>${x.r.toFixed(1).replace('.', ',')} : 1, nötig ${String(x.min).replace('.', ',')} : 1</small></div><button class="btn sm" data-fix="${x.f}|${x.b}|${x.min}">Verbessern</button></div>`;
      })
      .join('') +
    (bad.length > 1 ? '<button class="btn sm" data-fixall>Alle verbessern</button>' : '');
}
/* smallest lightness change that makes a text colour readable on all its backgrounds, or at least on this one */
function suggestFg(f, b, min) {
  const cur = rgbaArr(resolved(f));
  if (!cur) return null;
  const base = rgbaArr(resolved('--tsv-bg')) || [30, 30, 30, 1];
  const lumOf = n => {
    const c = rgbaArr(resolved(n));
    return c && relLum(flat(c, base));
  };
  const all = CPAIRS.filter(p => p[0] === f)
    .map(p => [lumOf(p[1]), p[3]])
    .filter(x => x[0] != null);
  const lab = toLab(flat(cur, base));
  for (const refs of [all, [[lumOf(b), min]]])
    for (let d = 0; d <= 1; d += 0.01)
      for (const L of [lab[0] + d, lab[0] - d]) {
        if (L < 0 || L > 1) continue;
        const k = 1 - d * 0.8;
        const c = fromLab([L, lab[1] * k, lab[2] * k]).map(v => Math.max(0, Math.min(255, Math.round(v))));
        const l = relLum(c);
        if (refs.every(([r, m]) => (Math.max(l, r) + 0.05) / (Math.min(l, r) + 0.05) >= m + 0.02)) return rgbStr(c, 1);
      }
  return null;
}
const badPairs = () => CPAIRS.filter(([f, b, , m]) => (ratio(f, b) ?? 99) < m);
function fixContrast(f, b, min) {
  const c = suggestFg(f, b, min);
  if (!c) return;
  snapshot();
  S.ov[f] = c;
  applyAll();
  renderAll();
  renderSimple();
  toast(`${f} angepasst.`);
}
function fixAllContrast() {
  snapshot();
  /* a colour can be text in one pair and background in another, so look again after each round */
  for (let i = 0; i < 4 && badPairs().length; i++)
    for (const [f, b, , m] of badPairs()) {
      if (ratio(f, b) >= m) continue;
      const c = suggestFg(f, b, m);
      if (c) S.ov[f] = c;
      applyAll();
    }
  renderAll();
  renderSimple();
  toast(
    badPairs().length
      ? 'Nicht alle Farbpaare ließen sich zugleich verbessern.'
      : 'Alle Farbpaare sind jetzt gut lesbar.',
    5000
  );
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-fixall]')) return fixAllContrast();
  const b = e.target.closest('[data-fix]');
  if (b) {
    const [f, bg, m] = b.dataset.fix.split('|');
    fixContrast(f, bg, +m);
  }
});
/* Fonts */
function fontScaleVars() {
  return V.filter(v => /^--tsv-font-size/.test(v.n)).map(v => v.n);
}
function basePx(n) {
  const raw = String(baseRaw(n) || '').trim();
  const m = raw.match(/^(\d*\.?\d+)px$/);
  return m ? +m[1] : null;
}
function renderFont() {
  const box = $('#fontBox');
  if (!box) return;
  const f = S.font || {};
  const cur = S.ov['--tsv-font-family'] || '';
  const known = FONTS.find(x => x[0] === cur);
  box.innerHTML = `<div class="fnt"><label>Schriftart <select id="fontSel">${FONTS.map(([v, l]) => `<option value="${esc(v)}"${(cur ? v === cur : l.includes('Standard')) ? ' selected' : ''}>${esc(l)}</option>`).join('')}<option value="__custom"${cur && !known ? ' selected' : ''}>Eigene Schrift …</option></select></label>
  <input id="fontCustom" placeholder="Name einer installierten Schrift, z. B. Bahnschrift" value="${cur && !known ? esc(cur) : ''}"${cur && !known ? '' : ' hidden'} aria-label="Eigene Schrift">
  <label>Schriftgröße <span class="rng"><input type="range" id="fontScale" min="85" max="130" step="5" value="${f.scale || 100}" aria-label="Schriftgröße"><span class="mono" id="fontScaleV">${f.scale || 100} %</span></span></label>
  <p class="note">Die Schrift muss auf dem Rechner installiert sein, sonst nutzt der Client seine Standardschrift. Zeilen- und Elementhöhen bleiben gleich.</p></div>`;
  $('#fontSel').onchange = e => {
    const v = e.target.value;
    if (v === '__custom') {
      $('#fontCustom').hidden = false;
      $('#fontCustom').focus();
      return;
    }
    $('#fontCustom').hidden = true;
    snapshot();
    if (v === FONTS[0][0]) delete S.ov['--tsv-font-family'];
    else S.ov['--tsv-font-family'] = v;
    applyAll();
    renderAll();
  };
  $('#fontCustom').onchange = e => {
    const v = e.target.value.trim();
    snapshot();
    if (!v) delete S.ov['--tsv-font-family'];
    else S.ov['--tsv-font-family'] = `"${v.replace(/"/g, '')}", ${FONTS[0][0]}`;
    applyAll();
    renderAll();
  };
  $('#fontScale').oninput = e => {
    const sc = +e.target.value;
    if (pickStart !== 'fontScale') {
      snapshot();
      pickStart = 'fontScale';
    }
    S.font = { ...(S.font || {}), scale: sc };
    fontScaleVars().forEach(n => {
      const b = basePx(n);
      if (b == null) return;
      if (sc === 100) delete S.ov[n];
      else S.ov[n] = Math.round(b * sc) / 100 + 'px';
    });
    $('#fontScaleV').textContent = sc + ' %';
    applyAll();
  };
  $('#fontScale').onchange = () => {
    pickStart = null;
    renderAll();
  };
}
/* Drafts */
const DKEY = 'ts-theme-studio-drafts';
function drafts() {
  try {
    return JSON.parse(localStorage.getItem(DKEY) || '[]');
  } catch (e) {
    return [];
  }
}
function saveDrafts(d) {
  try {
    localStorage.setItem(DKEY, JSON.stringify(d));
    return true;
  } catch (e) {
    return false;
  }
}
/* saves the current state as a draft: 'ok', 'noimg' when it only fit without pictures, or false */
function storeDraft(name) {
  const L = drafts();
  const entry = {
    name,
    ts: Date.now(),
    base: S.base,
    n: Object.keys(S.ov).length,
    state: stateJ(),
    meta: metaVals(),
    tpl: !S.tplOff && S.tpl ? S.tpl : null
  };
  const ex = L.findIndex(x => x.name === name);
  if (ex >= 0) L[ex] = entry;
  else L.unshift(entry);
  if (saveDrafts(L)) return 'ok';
  entry.state = JSON.stringify({ ...JSON.parse(entry.state), imgs: {} });
  return saveDrafts(L) && 'noimg';
}
function dlg(html, cls = '') {
  let d = $('#sdlg');
  if (!d) {
    d = document.createElement('div');
    d.id = 'sdlg';
    d.innerHTML = '<div class="sdlg-c" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(d);
    d.addEventListener('click', e => {
      if (e.target === d) closeDlg();
    });
  }
  d.className = cls;
  d.querySelector('.sdlg-c').innerHTML = html;
  d.hidden = false;
  setTimeout(() => d.querySelector('input,button')?.focus(), 30);
  return d.querySelector('.sdlg-c');
}
function closeDlg() {
  const d = $('#sdlg');
  if (d) d.hidden = true;
}
function renderDrafts() {
  const list = drafts();
  const c = dlg(
    `<div class="dh"><h2>Entwürfe</h2><button class="ib" data-d="close" aria-label="Schließen">×</button></div>
  <p class="note">Entwürfe liegen nur in diesem Browser. Dein aktueller Stand wird zusätzlich automatisch gespeichert.</p>
  <div class="dsave"><input id="dname" placeholder="Name für den aktuellen Stand" value="${esc(metaVals().fName || 'Mein Theme')}"><button class="btn primary" data-d="save">Speichern</button></div>
  <div class="dlist">${list.length ? list.map((x, i) => `<div class="drow" data-i="${i}"><input type="checkbox" class="dpick" aria-label="Für ein Paket auswählen" title="Für ein Paket auswählen"><div><b>${esc(x.name)}</b><small>${new Date(x.ts).toLocaleString('de-DE', { dateStyle: 'medium', timeStyle: 'short' })} · ${x.base === 'light' ? 'Light' : 'Dark'} · ${x.n} Farben</small></div><button class="btn sm" data-d="load">Laden</button><button class="btn sm" data-d="dup">Duplizieren</button><button class="btn sm" data-d="ren">Umbenennen</button><button class="btn sm" data-d="del">Löschen</button></div>`).join('') : '<p class="note">Noch keine Entwürfe gespeichert.</p>'}</div>${list.length > 1 ? '<div class="dpack"><b>Mehrere Entwürfe als ein Paket</b><p class="note">Hak mindestens zwei Entwürfe an. Im Client erscheint dann jeder als eigenes Theme, zwischen denen du umschalten kannst.</p><div class="dsave"><input id="pname" maxlength="24" placeholder="Name des Pakets" aria-label="Name des Pakets"><button class="btn primary" data-d="pack" disabled>Paket exportieren</button></div></div>' : ''}<p class="note" id="dmsg" aria-live="polite"></p>`,
    'drafts'
  );
  c.onchange = () => {
    const b = c.querySelector('[data-d=pack]');
    if (b) b.disabled = c.querySelectorAll('.dpick:checked').length < 2;
  };
  c.onclick = e => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    const a = b.dataset.d;
    const row = b.closest('.drow');
    const i = row ? +row.dataset.i : -1;
    const L = drafts();
    const m = t => {
      $('#dmsg').textContent = t;
    };
    if (a === 'close') closeDlg();
    if (a === 'pack') {
      const sel = [...c.querySelectorAll('.dpick')].flatMap((x, k) => (x.checked ? [L[k]] : []));
      const name = $('#pname').value.trim();
      if (!name) {
        m('Gib dem Paket einen Namen.');
        $('#pname').focus();
        return;
      }
      b.disabled = true;
      m('Paket wird erstellt …');
      exportPack(name, sel).then(closeDlg, () => {
        b.disabled = false;
        m('Paket konnte nicht erstellt werden.');
      });
    }
    if (a === 'save') {
      const name = $('#dname').value.trim() || 'Entwurf';
      const r = storeDraft(name);
      if (!r) {
        m('Speichern nicht möglich: Der Speicher des Browsers ist voll.');
        return;
      }
      renderDrafts();
      $('#dmsg').textContent =
        r === 'ok' ? `„${name}“ gespeichert.` : 'Gespeichert, aber ohne Bilder: Der Speicher des Browsers ist voll.';
    }
    if (a === 'load') {
      snapshot();
      /* older drafts do not know their template */
      if (L[i].tpl) S.tpl = L[i].tpl;
      S.tplOff = !L[i].tpl;
      restore(L[i].state);
      if (L[i].meta)
        Object.entries(L[i].meta).forEach(([k, v]) => {
          const el = $('#' + k);
          if (el) el.value = v;
        });
      renderAll();
      renderSimple();
      renderEl();
      renderFont();
      closeDlg();
      toast(`„${L[i].name}“ geladen. Rückgängig holt den vorherigen Stand zurück.`);
    }
    if (a === 'dup') {
      L.splice(i + 1, 0, { ...L[i], name: L[i].name + ' (Kopie)', ts: Date.now() });
      saveDrafts(L);
      renderDrafts();
    }
    if (a === 'ren') {
      row.querySelector('div').innerHTML = `<input class="dren" value="${esc(L[i].name)}" aria-label="Neuer Name">`;
      const inp = row.querySelector('.dren');
      inp.focus();
      inp.select();
      const done = () => {
        const v = inp.value.trim();
        if (v) {
          L[i].name = v;
          saveDrafts(L);
        }
        renderDrafts();
      };
      inp.onkeydown = ev => {
        if (ev.key === 'Enter') done();
        if (ev.key === 'Escape') renderDrafts();
      };
      inp.onblur = done;
    }
    if (a === 'del') {
      if (b.dataset.sure) {
        L.splice(i, 1);
        saveDrafts(L);
        renderDrafts();
      } else {
        b.dataset.sure = 1;
        b.textContent = 'Wirklich löschen?';
        b.classList.add('danger');
      }
    }
  };
}
/* Help & introduction */
const IKEY = 'ts-theme-studio-intro';
const INTRO = [
  [
    'Das ist der echte Client',
    'Die Vorschau zeigt die Oberfläche von TeamSpeak mit dem Original-CSS. Im Modus <b>Navigieren</b> öffnet ein Klick Ansichten, ein Rechtsklick Kontextmenüs und Esc geht zurück. Oben gibt es außerdem eine Galerie aller Ansichten.'
  ],
  [
    'Farben finden und ändern',
    'Im Modus <b>Untersuchen</b> (oder mit Alt+Klick) zeigt ein Klick auf ein Element genau die Farben, die dort wirken. Du kannst sie direkt im kleinen Fenster ändern oder mit der Pipette übernehmen. Rechts stehen die Grundfarben, Vorlagen, Schrift und Bilder.'
  ],
  [
    'Speichern und exportieren',
    'Unter <b>Entwürfe</b> sicherst du Zwischenstände. <b>Exportieren</b> erstellt ein fertiges Theme-Paket für den Client. Halte <b>B</b> gedrückt, um kurz das Original zu sehen.'
  ]
];
function showIntro(i = 0) {
  const [h, b] = INTRO[i];
  dlg(
    `<div class="dh"><h2>${h}</h2><button class="ib" data-i="close" aria-label="Schließen">×</button></div><p>${b}</p><div class="dots">${INTRO.map((_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join('')}</div><div class="dbtns"><button class="btn" data-i="skip">${i < INTRO.length - 1 ? 'Überspringen' : 'Tastenkürzel'}</button><button class="btn primary" data-i="next">${i < INTRO.length - 1 ? 'Weiter' : 'Los geht’s'}</button></div>`,
    'intro'
  ).onclick = e => {
    const a = e.target.closest('[data-i]')?.dataset.i;
    if (!a) return;
    try {
      localStorage.setItem(IKEY, '1');
    } catch (_) {}
    if (a === 'next') {
      if (i < INTRO.length - 1) showIntro(i + 1);
      else closeDlg();
    }
    if (a === 'skip') {
      if (i < INTRO.length - 1) closeDlg();
      else showHelp();
    }
    if (a === 'close') closeDlg();
  };
}
const KEYS = [
  ['← / →', 'Vorherige / nächste Ansicht'],
  ['N', 'Navigieren'],
  ['U', 'Untersuchen'],
  ['Alt + Klick', 'Element untersuchen (in beiden Modi)'],
  ['B gedrückt halten', 'Original ohne deine Änderungen zeigen'],
  ['G', 'Galerie aller Ansichten'],
  ['M', 'Änderungen im Client markieren'],
  ['Esc', 'Zurück, Fenster schließen, Pipette abbrechen'],
  ['Strg + Z / Strg + Y', 'Rückgängig / Wiederholen'],
  ['Strg + K', 'Variable suchen (Expertenmodus)'],
  ['Strg + S', 'Theme als ZIP exportieren'],
  ['?', 'Diese Hilfe']
];
function showHelp() {
  dlg(
    `<div class="dh"><h2>Tastenkürzel</h2><button class="ib" data-h="close" aria-label="Schließen">×</button></div><table class="keys">${KEYS.map(([k, d]) => `<tr><td><kbd>${k}</kbd></td><td>${d}</td></tr>`).join('')}</table><div class="dbtns"><button class="btn" data-h="intro">Einführung ansehen</button><button class="btn primary" data-h="close">Schließen</button></div>`,
    'help'
  ).onclick = e => {
    const a = e.target.closest('[data-h]')?.dataset.h;
    if (a === 'close') closeDlg();
    if (a === 'intro') showIntro(0);
  };
}
/* Gallery */
function showGallery() {
  if (!R.idx) return;
  const groups = [...new Set(R.idx.map(v => v.g))];
  dlg(
    `<div class="dh"><h2>Alle Ansichten</h2><button class="ib" data-g="close" aria-label="Schließen">×</button></div><p class="note">Vorschaubilder zeigen das Original-Theme.</p>${groups.map(g => `<p class="gh">${esc(g)}</p><div class="gal">${R.idx.map((v, i) => (v.g === g ? `<button data-g="${i}"${i === R.cur ? ' class="cur"' : ''}><img loading="lazy" src="client/${LANG === 'en' ? 'th-en' : 'th'}/${v.f.replace('.html', '.jpg')}" alt=""><span>${esc(v.l)}</span></button>` : '')).join('')}</div>`).join('')}`,
    'gallery'
  ).onclick = e => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    if (b.dataset.g === 'close') {
      closeDlg();
      return;
    }
    const i = +b.dataset.g;
    closeDlg();
    if (i !== R.cur) {
      R.hist.push(R.cur);
      $('#realView').value = i;
      rShow(i);
    }
  };
}
/* Change list: click on the counter in the top bar */
function optValText(o) {
  const v = S.opts[o.id];
  if (o.range)
    return `${v} ${o.range[4]}`.trim() + ` <small>(${tr('Original-Wert')} ${o.range[3]} ${o.range[4]})</small>`;
  if (o.params && v && typeof v === 'object')
    return o.params
      .filter(([k, , mn, , st]) => v[k] != null && v[k] !== '' && !(mn === 'text' && st && (v.count || 1) < st))
      .map(([k, l, , , , , u]) => `${esc(l)}: ${esc(v[k])}${u ? ' ' + u : ''}`)
      .join(' · ');
  return tr('eingeschaltet');
}
function changesHtml(q) {
  const hit = (...s) =>
    !q ||
    s.some(x =>
      String(x ?? '')
        .toLowerCase()
        .includes(q)
    );
  const def = n => (S.base === 'dark' ? BY[n]?.d : BY[n]?.l) ?? '';
  const chip = v => (/var\(/.test(v) ? '' : `<i class="chip" style="background:${esc(v)}"></i>`);
  const rst = (k, l) =>
    `<button class="ib" data-c="${esc(k)}" title="${esc(tr('Zurücksetzen'))}" aria-label="${esc(tr('Zurücksetzen') + ': ' + l)}">↺</button>`;
  const opts = OPTS.filter(o => isOn(o) && hit(o.l, tr(o.l), o.g, o.id));
  const vars = Object.keys(S.ov)
    .filter(n => hit(n, S.ov[n], BY[n]?.g, tr(BY[n]?.g)))
    .sort();
  const extra = Object.keys(S.extra || {})
    .filter(n => hit(n, S.extra[n]))
    .sort();
  const groups = {};
  vars.forEach(n => (groups[BY[n]?.g || 'Sonstiges'] = groups[BY[n]?.g || 'Sonstiges'] || []).push(n));
  const varRow = n => {
    const c = BY[n]?.k === 'c';
    return `<div class="crow"><div><code>${esc(n)}</code><div class="cv"><span class="old" title="${esc(tr('Original'))}">${c ? chip(def(n)) : ''}${esc(def(n) || '–')}</span><span class="arr">→</span><span>${c ? chip(resolved(n)) : ''}${esc(S.ov[n])}</span></div></div>${rst('v:' + n, n)}</div>`;
  };
  const other = [];
  const nAreas = Object.values(S.areas || {}).filter(a => a && a.mode && a.mode !== 'orig').length;
  if (nAreas)
    other.push(
      `${nAreas} ${tr(nAreas === 1 ? 'Bereich mit eigenem Hintergrund' : 'Bereiche mit eigenem Hintergrund')}`
    );
  if (S.font?.scale && S.font.scale !== 100) other.push(`${tr('Schriftgröße')}: ${S.font.scale} %`);
  const nRules = (S.rules || '').split('\n').filter(l => l.trim() && !/^\s*\/\*.*\*\/\s*$/.test(l)).length;
  if (nRules) other.push(`${tr('Eigene CSS-Regeln')}: ${nRules} ${tr(nRules === 1 ? 'Zeile' : 'Zeilen')}`);
  const sec = (t, n, body) => (n ? `<p class="gh">${esc(tr(t))} (${n})</p>${body}` : '');
  const body =
    sec(
      'Stil-Optionen',
      opts.length,
      opts
        .map(
          o =>
            `<div class="crow"><div><b>${esc(tr(o.l))}</b><div class="cv"><span class="old">${esc(tr(o.g || ''))}</span><span>${optValText(o)}</span></div></div>${rst('o:' + o.id, tr(o.l))}</div>`
        )
        .join('')
    ) +
    Object.keys(groups)
      .sort()
      .map(g => sec(g, groups[g].length, groups[g].map(varRow).join('')))
      .join('') +
    sec(
      'Eigene Hilfsvariablen',
      extra.length,
      extra
        .map(
          n =>
            `<div class="crow"><div><code>${esc(n)}</code><div class="cv"><span>${esc(S.extra[n])}</span></div></div>${rst('x:' + n, n)}</div>`
        )
        .join('')
    ) +
    (!q && other.length
      ? `<p class="gh">${esc(tr('Außerdem'))}</p><ul class="cother">${other.map(t => `<li>${t}</li>`).join('')}</ul>`
      : '');
  return body || `<p class="note">${esc(tr(q ? 'Keine Treffer.' : 'Keine Änderungen.'))}</p>`;
}
function showChanges() {
  const c = dlg(
    `<div class="chg-top"><div class="dh"><h2>${esc(tr('Alle Änderungen'))}</h2><button class="ib" data-c="close" aria-label="${esc(tr('Schließen'))}">×</button></div>
<p class="note">${esc(tr('Gegenüber dem Original-Theme. Mit ↺ setzt du einzelne Einträge zurück.'))}</p>
<input id="chgQ" class="chg-q" type="search" placeholder="${esc(tr('Änderungen durchsuchen'))}" aria-label="${esc(tr('Änderungen durchsuchen'))}" spellcheck="false"></div>
<div class="chg-list">${changesHtml('')}</div>`,
    'changes'
  );
  const list = c.querySelector('.chg-list'),
    inp = c.querySelector('#chgQ');
  const refresh = () => (list.innerHTML = changesHtml(inp.value.trim().toLowerCase()));
  inp.oninput = refresh;
  setTimeout(() => inp.focus(), 40);
  c.onclick = e => {
    const k = e.target.closest('[data-c]')?.dataset.c;
    if (!k) return;
    if (k === 'close') return closeDlg();
    const t = k[0],
      id = k.slice(2);
    if (t === 'v') setVar(id, null);
    else {
      snapshot();
      if (t === 'o') delete S.opts[id];
      else delete S.extra[id];
      restore(stateJ());
      renderEl();
    }
    refresh();
  };
}
$('#count').addEventListener('click', showChanges);
/* Keyboard */
document.addEventListener(
  'keydown',
  e => {
    const typing = e.target.matches('input,textarea,select,[contenteditable]');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      tab('exp');
      setTimeout(() => $('#dlZip')?.click(), 50);
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (!S.expert) {
        toast('Die Suche über alle Variablen gibt es im Expertenmodus.');
        return;
      }
      tab('all');
      $('#aq')?.focus();
      return;
    }
    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') {
      if (!$('#sdlg')?.hidden && $('#sdlg')) {
        closeDlg();
        e.stopImmediatePropagation();
        return;
      }
      if (R.pick) {
        R.pick = null;
        R.host.style.cursor = '';
        toast('Pipette abgebrochen.');
        e.stopImmediatePropagation();
        return;
      }
      if ($('#rpop') && !$('#rpop').hidden) {
        closePop();
        e.stopImmediatePropagation();
        return;
      }
    }
    if ($('#sdlg') && !$('#sdlg').hidden) return;
    const k = e.key;
    if (k === 'ArrowRight') {
      $('#realNext').click();
      e.preventDefault();
    } else if (k === 'ArrowLeft') {
      $('#realPrev').click();
      e.preventDefault();
    } else if (k === 'n' || k === 'N') $('#clickNav').click();
    else if (k === 'u' || k === 'U') $('#clickInsp').click();
    else if (k === 'g' || k === 'G') showGallery();
    else if (k === 'm' || k === 'M') $('#markBtn').click();
    else if (k === '?') showHelp();
    else if ((k === 'b' || k === 'B') && !e.repeat) setOriginal(true);
  },
  true
);
document.addEventListener('keyup', e => {
  if (e.key === 'b' || e.key === 'B') setOriginal(false);
});
window.addEventListener('blur', () => setOriginal(false));
/* Toolbar */
(function () {
  const tools = $('#realTools');
  if (!tools) return;
  tools.insertAdjacentHTML(
    'beforeend',
    `<button class="btn" id="galBtn" title="Alle Ansichten als Vorschaubilder (G)">Galerie</button><button class="btn" id="beforeBtn" aria-pressed="false" title="Gedrückt halten zeigt das Original ohne deine Änderungen (B)">Original</button><button class="btn" id="markBtn" aria-pressed="false" title="Elemente markieren, die deine geänderten Farben nutzen (M)">Änderungen markieren</button>`
  );
  $('.real-bar').insertAdjacentHTML('afterend', '<p id="baseMsg" class="basemsg" hidden></p>');
  $('#galBtn').onclick = showGallery;
  const bb = $('#beforeBtn');
  bb.addEventListener('pointerdown', () => setOriginal(true));
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(t => bb.addEventListener(t, () => setOriginal(false)));
  bb.addEventListener('keydown', e => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      setOriginal(true);
    }
  });
  bb.addEventListener('keyup', () => setOriginal(false));
  $('#markBtn').onclick = () => {
    R.markOn = !R.markOn;
    $('#markBtn').setAttribute('aria-pressed', R.markOn);
    markChanges();
  };
  $('#draftsBtn').onclick = renderDrafts;
  $('#helpBtn').onclick = showHelp;
  let first = false;
  try {
    first = !localStorage.getItem(IKEY);
  } catch (e) {}
  if (first) setTimeout(() => showIntro(0), 900);
})();
const QOL_CSS = `
#rpop{position:fixed;z-index:60;width:380px;max-height:min(70vh,560px);overflow:auto;background:var(--panel);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.28);padding:10px 12px 12px;font-size:13px}
#rpop[hidden]{display:none}
#rpop .ph-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}#rpop .ph-h b{font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#rpop .gh{margin:10px 0 4px}
#rpop .pr{display:grid;grid-template-columns:30px minmax(0,1fr) 96px 26px 26px;align-items:center;gap:6px;padding:4px 0}
#rpop .pr.role-r{grid-template-columns:30px auto;row-gap:0}#rpop .pr.role-r small{grid-column:2;color:var(--sub);font-size:11.5px;line-height:1.3}
#rpop .pr.ch .pn{color:var(--ptr)}
#rpop .vsw{width:28px;height:28px;border-radius:7px;border:1px solid var(--line);position:relative;overflow:hidden;display:block;cursor:pointer;background:repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0/10px 10px}
#rpop .vsw i{position:absolute;inset:0}#rpop .vsw input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
#rpop .pn{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px}
#rpop .ph{width:100%;font-size:11.5px;padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}
#rpop .ib,.sdlg-c .ib{min-width:26px;height:26px;border:1px solid var(--line);border-radius:6px;background:var(--panel);color:var(--ink);cursor:pointer;font-size:14px;line-height:1}
#rpop .ib:disabled{opacity:.35;cursor:default}
#rpop details{margin-top:6px}#rpop summary{cursor:pointer;color:var(--sub);font-size:12.5px}
#rpop .ph-f{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12.5px}
.btn.sm{min-height:28px;padding:0 10px;font-size:12.5px}.btn.danger{color:#c62828;border-color:#c62828}
.basemsg{margin:-4px 0 10px;font-size:13px;color:var(--sub);display:flex;gap:10px;align-items:center;flex-wrap:wrap}.basemsg[hidden]{display:none}
#beforeBtn[aria-pressed=true],#markBtn[aria-pressed=true]{background:var(--ptr);color:#fff;border-color:var(--ptr)}
.cbad{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 10px;border:1px solid var(--line);border-radius:10px;margin:6px 0}
.cbad .cs{width:40px;height:32px;border-radius:7px;display:grid;place-items:center;font-weight:700;border:1px solid var(--line)}.cbad small{display:block;color:var(--sub);font-size:12px}
.fnt{display:grid;gap:10px}.fnt label{display:grid;gap:4px;font-size:13px}.fnt select,.fnt input:not([type=range]){min-height:34px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--ink);padding:0 8px;font:inherit;font-size:13.5px}
#sdlg{position:fixed;inset:0;z-index:80;background:rgba(10,14,24,.45);display:grid;place-items:center;padding:20px}#sdlg[hidden]{display:none}
.sdlg-c{width:min(560px,100%);max-height:86vh;overflow:auto;background:var(--panel);color:var(--ink);border-radius:14px;padding:18px 20px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
#sdlg.gallery .sdlg-c{width:min(1100px,100%)}
#sdlg.changes .sdlg-c{width:min(720px,100%)}
.chg-top{position:sticky;top:-18px;z-index:2;background:var(--panel);margin:-18px -20px 0;padding:18px 20px 8px;border-bottom:1px solid var(--line)}.chg-top .note{margin:8px 0}
.chg-q{width:100%;min-height:36px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font:inherit;font-size:13.5px;background:var(--bg);color:var(--ink);margin:2px 0 6px}
.crow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;align-items:center;padding:7px 0;border-top:1px solid var(--line)}
.crow code{font:600 12.5px ui-monospace,Consolas,monospace;word-break:break-all}.crow b{font-size:13.5px}
.cv{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;margin-top:3px;font:12px ui-monospace,Consolas,monospace;word-break:break-all}
.cv .old{color:var(--sub)}.cv .arr{color:var(--sub)}.cv small{color:var(--sub)}
.chip{display:inline-block;width:14px;height:14px;border-radius:4px;border:1px solid var(--line);vertical-align:-3px;margin-right:5px;background-clip:padding-box}
.cother{margin:6px 0;padding-left:18px;font-size:13.5px;line-height:1.7}
.sdlg-c .dh{display:flex;justify-content:space-between;align-items:center;gap:10px}.sdlg-c h2{margin:0;font-size:18px}
.sdlg-c p{line-height:1.5}
.dsave{display:flex;gap:8px;margin:10px 0}.dsave input,.dren{flex:1;min-height:36px;border:1px solid var(--line);border-radius:8px;padding:0 10px;font:inherit;background:var(--bg);color:var(--ink)}
.drow{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto auto auto;gap:6px;align-items:center;padding:8px 0;border-top:1px solid var(--line)}.drow small{display:block;color:var(--sub);font-size:12px}
.dots{display:flex;gap:6px;justify-content:center;margin:14px 0}.dots i{width:8px;height:8px;border-radius:50%;background:var(--line)}.dots i.on{background:var(--ptr)}
.dbtns{display:flex;justify-content:flex-end;gap:8px;margin-top:8px}
table.keys{width:100%;border-collapse:collapse;margin:10px 0}table.keys td{padding:6px 4px;border-top:1px solid var(--line);font-size:13.5px}kbd{font:600 12px ui-monospace,Consolas,monospace;background:var(--bg);border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;padding:2px 6px;white-space:nowrap}
.gal{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.gal button{border:1px solid var(--line);border-radius:10px;background:var(--bg);padding:6px;cursor:pointer;text-align:left;color:var(--ink);font:inherit;font-size:12.5px}.gal button.cur{outline:2px solid var(--ptr)}.gal img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:6px;display:block;margin-bottom:5px;background:#1b2130}
`;
(function () {
  const s = document.createElement('style');
  s.textContent = QOL_CSS;
  document.head.appendChild(s);
})();

window.__studio = {
  flashVar,
  deriveFromSeeds,
  applyStarter,
  setLvl,
  renderStarter,
  crHex,
  diceSeeds,
  rScope,
  BY,
  setVar,
  rInspect,
  rTest,
  ratio,
  CPAIRS,
  renderContrast,
  fixContrast,
  markChanges,
  setOriginal,
  showGallery,
  showHelp,
  showIntro,
  renderDrafts,
  drafts,
  switchBase,
  onBase,
  buildCssFor,
  hasOther,
  closePop,
  startPick,
  finishPick,
  renderFont,
  applyAll,
  get S() {
    return S;
  },
  R,
  rRules,
  rVarsFor,
  buildCss,
  buildPkg,
  parseTheme,
  lintTheme,
  OPTS,
  AREAS,
  ROLES,
  PRESETS,
  undo,
  redo,
  stateJ,
  restore,
  applyRole,
  setArea,
  go,
  back,
  navTarget,
  rShow,
  select,
  resolved,
  current,
  KEY
};
