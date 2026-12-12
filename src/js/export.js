/* ===== Export ===== */
const VAL = {
  fName: v => v.length >= 5 && v.length <= 64,
  fDesc: v => v.length >= 20 && v.length <= 256,
  fId: v => /^[a-z]{2,}\.([a-z]{3,}\.){1,}[a-z]{3,}$/.test(v) && v.length >= 11 && v.length <= 64,
  fAuthor: v => v.length >= 3 && v.length <= 64,
  fRepo: v => /^https:\/\/.*\..*/.test(v) && v.length >= 15 && v.length <= 512,
  fVer: v => /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(v),
  fLic: v => v.length >= 3 && v.length <= 20
};
const MSG = {
  fName: 'Name: 5–64 Zeichen',
  fDesc: 'Beschreibung: 20–256 Zeichen',
  fId: 'Identifier: mindestens drei Teile aus Kleinbuchstaben, z. B. de.name.theme (erster Teil ab 2, weitere ab 3 Buchstaben)',
  fAuthor: 'Autor: mindestens 3 Zeichen',
  fRepo: 'Repository: https-Adresse, mindestens 15 Zeichen',
  fVer: 'Version: SemVer wie 1.0.0',
  fLic: 'Lizenz: 3–20 Zeichen'
};
function randWord(n = 7) {
  const a = 'abcdefghijklmnopqrstuvwxyz',
    r = crypto.getRandomValues(new Uint8Array(n));
  return [...r].map(x => a[x % 26]).join('');
}
const META_PH = [
  'Mein Theme',
  'Ein eigenes Farbschema für den TeamSpeak-Client.',
  'de.deinname.meintheme',
  'Dein Name',
  'https://github.com/deinname/meintheme',
  'https://github.com/ImScheinox',
  'https://github.com/ImScheinox/teamspeak-theme-studio'
];
function autoMeta() {
  if (!S.autoRand) {
    S.autoRand = randWord();
    save();
  }
  const r = S.autoRand;
  if (tplIntact()) {
    const n = S.tpl.name;
    return {
      fName: `Theme-Studio ${n}`,
      fDesc: tr('Eigenes Farbschema, erstellt mit dem Inoffiziellen TeamSpeak Theme-Studio.'),
      fId: `de.imscheinox.themestudio.${S.tpl.id || n}`,
      fAuthor: S.tpl.author || 'ImScheinox',
      fRepo: 'https://github.com/ImScheinox/unofficial-teamspeak-theme-studio',
      fVer: '1.0.0',
      fLic: 'MIT'
    };
  }
  return {
    fName: `Theme-Studio ${r}`,
    fDesc: tr('Eigenes Farbschema, erstellt mit dem Inoffiziellen TeamSpeak Theme-Studio.'),
    fId: `de.imscheinox.themestudio.${r}`,
    fAuthor: 'ImScheinox',
    fRepo: 'https://github.com/ImScheinox/unofficial-teamspeak-theme-studio',
    fVer: '1.0.0',
    fLic: 'MIT'
  };
}
function fillMeta() {
  const a = autoMeta();
  Object.keys(VAL).forEach(k => {
    const el = $('#' + k),
      cur = (S.meta || {})[k];
    el.value = typeof cur === 'string' && cur && !META_PH.includes(cur) ? cur : a[k];
  });
  $('#fLic').value = 'MIT';
  const n = $('#autoId');
  if (n) n.textContent = `${a.fName} · ${a.fId}`;
}
let META_LOCK = null;
function metaVals() {
  if (META_LOCK) return META_LOCK;
  if (!S.expert) return autoMeta();
  const m = {};
  Object.keys(VAL).forEach(k => (m[k] = $('#' + k).value.trim()));
  return m;
}
function themeName(n) {
  return n.length > 30 ? n.slice(0, 30) : n;
}
/* Effect variants: the client has no switch for single effects, so the package gets one theme per
   combination. Variant files only import the main file and add the effect, the main file has none. */
const FX_VARIANTS = [
  ['snow', 'Snow'],
  ['bounce', 'Logo'],
  ['calmBg', 'Calm']
];
const fxOn = () => FX_VARIANTS.filter(([id]) => isOn(OPTS.find(o => o.id === id)));
const fxSplit = () => !!$('#fxVariants')?.checked && fxOn().length > 0;
function fxCss(ids) {
  return OPTS.filter(o => ids.includes(o.id) && isOn(o))
    .map(o => `/* ${tr(o.l)} */\n${o.css(S.opts[o.id])}`)
    .join('\n');
}
/* drafts that are exported together as one package, see exportPack() */
let PACK = null;
/* every theme of the package: name, file and how its CSS is made */
function pkgThemes() {
  if (PACK)
    return PACK.map(p => ({
      name: p.label,
      source: `theme-${p.key}.css`,
      image: `preview-${p.key}.png`,
      state: () => p.state,
      css: () => withState(p.state, () => buildCss())
    }));
  const m = metaVals();
  const nm = m.fName.length >= 4 ? m.fName : 'Theme';
  const lab = b => (b === 'dark' ? 'Dark' : 'Light');
  const bases = hasOther() ? [S.base, otherBase()].sort() : [null];
  const on = fxSplit() ? fxOn() : [];
  /* base first, then each effect alone, then all together */
  const sets = [[]].concat(on.map(f => [f]));
  if (on.length > 1) sets.push(on);
  const out = [];
  for (const b of bases)
    for (const set of sets) {
      const tag = b ? ` (${lab(b)})` : '';
      let sfx = set.length ? ' · ' + set.map(f => f[1]).join(' + ') : '';
      const file = ['theme', b, ...set.map(f => f[1].toLowerCase())].filter(Boolean).join('-') + '.css';
      const main = ['theme', b].filter(Boolean).join('-') + '.css';
      /* the client shows at most 30 characters: when a variant name gets longer, the automatic
         "Theme-Studio " prefix goes first, then the effect list gets tighter, the name is cut last */
      let base = nm;
      if ((set.length || tag) && (base + tag + sfx).length > 30) {
        base = base.replace(/^Theme-Studio\s+/, '');
        if ((base + tag + sfx).length > 30) sfx = ' · ' + set.map(f => f[1]).join('+');
      }
      const ob = b && b !== S.base ? S.byBase[b] : null;
      out.push({
        name: themeName(base.slice(0, 30 - tag.length - sfx.length).trimEnd() + tag + sfx),
        source: file,
        ...(ob && { image: `preview-${b}.png` }),
        ...(ob && !set.length && { pv: { base: b, ov: ob.ov || {}, extra: ob.extra || {}, imp: ob.imp || {} } }),
        css: set.length
          ? () =>
              `/* ${nm}${tag}${sfx} */\n@import "${main}";\n\n/* ${tr('Stil-Optionen')} */\n${fxCss(set.map(f => f[0]))}\n`
          : () => (b ? buildCssFor(b, on.length > 0) : buildCss(on.length > 0))
      });
    }
  const tv = tplIntact() && S.tpl.variants;
  if (tv && bases.length === 1) {
    const label = v => themeName(`${nm.slice(0, 27 - v.length).trimEnd()} · ${v}`);
    const mst = tplMain();
    out[0].name = label(tv.main);
    if (mst) {
      const c0 = out[0].css;
      out[0].css = () => withState(mst, c0);
    }
    tv.list.forEach(v =>
      out.push({
        name: label(v.name),
        source: `theme-${v.id}.css`,
        image: `preview-${v.id}.png`,
        ov: { ...(mst ? mst.ov : S.ov), ...v.ov },
        css: () => variantCss(v, nm)
      })
    );
  }
  const grp = tplGroup();
  if (grp && bases.length === 1 && out.length === 1) {
    const label = v => themeName(`${nm.slice(0, 27 - v.length).trimEnd()} · ${v}`);
    return grp[1].map(([tid, lab]) => {
      const key = lab.toLowerCase();
      return {
        name: label(lab),
        source: `theme-${key}.css`,
        image: `preview-${key}.png`,
        state: () => siblingState(tid, key),
        css: () => withState(siblingState(tid, key), () => buildCss())
      };
    });
  }
  return out;
}
const STATE_KEYS = ['base', 'byBase', 'font', 'ov', 'extra', 'imp', 'opts', 'rules', 'areas', 'imgs'];
function siblingState(tid, key) {
  const st = tplState(tid);
  const imgs = {};
  for (const [k, v] of Object.entries(st.imgs)) imgs[k] = { ...v, file: `${key}-${v.file}` };
  return { ...st, imgs };
}
function tplState(tid) {
  const o = JSON.parse(TPL_CACHE[tid]);
  return {
    base: o.base || S.base,
    byBase: o.byBase || {},
    font: o.font || null,
    ov: o.ov || {},
    extra: o.extra || {},
    imp: o.imp || {},
    opts: o.opts || {},
    rules: o.rules || '',
    areas: o.areas || {},
    imgs: o.imgs || {}
  };
}
/* with a variant loaded, the main file comes from the template itself; after a page reload it has to be fetched again */
const tplMainId = () => tplIntact() && S.tpl.variant && S.tpl.src;
const tplMain = () => {
  const id = tplMainId();
  return id && TPL_CACHE[id] ? tplState(id) : null;
};
function withState(st, fn) {
  const keep = {};
  for (const k of [...STATE_KEYS, ...Object.keys(st)]) keep[k] = S[k];
  const lock = META_LOCK;
  META_LOCK = metaVals();
  Object.assign(S, st);
  try {
    return fn();
  } finally {
    Object.assign(S, keep);
    META_LOCK = lock;
  }
}
function variantCss(v, nm) {
  const impAll = $('#impAll').checked;
  const vars = Object.entries(v.ov)
    .map(([n, val]) => `  ${n}: ${val}${impAll || S.imp[n] ? ' !important' : ''};`)
    .join('\n');
  return `/* ${nm} · ${v.name} */\n@import "theme.css";\n\nhtml:root,\nhtml ::before,\nhtml ::after {\n${vars}\n}\n\n${v.rules}\n`;
}
function buildCss(noFx = false) {
  const m = metaVals(),
    all = document.querySelector('input[name=scope]:checked').value === 'all',
    impAll = $('#impAll').checked;
  const imp = n => (impAll || S.imp[n] ? ' !important' : '');
  const groups = {};
  const src = all
    ? [...COLOR.map(v => [v.n, current(v.n)]), ...Object.entries(S.ov).filter(([n]) => BY[n]?.k !== 'c')]
    : Object.entries(S.ov);
  src.forEach(([n, val]) => {
    const g = BY[n]?.g || 'Sonstiges';
    (groups[g] = groups[g] || []).push([n, val]);
  });
  const extra = Object.entries(S.extra);
  const lock = $('#lockBase').checked
    ? V.filter(v => (v.d ?? '') !== (v.l ?? '') && !(v.n in S.ov) && !(v.n in S.extra) && !(all && v.k === 'c')).map(
        v => [v.n, (S.base === 'dark' ? v.d : v.l) || 'initial']
      )
    : [];
  const bl = S.base === 'dark' ? 'Dark' : 'Light';
  const hint = lock.length
    ? LANG === 'en'
      ? 'looks the same with Dark and Light as default theme'
      : 'sieht mit Dark und Light als Standard-Theme gleich aus'
    : LANG === 'en'
      ? 'choose it as the default theme under Appearance in the client'
      : 'im Client unter Erscheinungsbild als Standard-Theme wählen';
  let css = `/* ${m.fName} ${m.fVer}\n   ${LANG === 'en' ? `Base: ${bl} (${hint})\n   Made with the Unofficial TeamSpeak Theme Studio` : `Basis: ${bl} (${hint})\n   Erstellt mit dem Inoffiziellen TeamSpeak Theme-Studio`} */\n\nhtml:root,\nhtml ::before,\nhtml ::after {\n`;
  if (extra.length)
    css +=
      `\n  /* ${tr('Eigene Hilfsvariablen')} */\n` + extra.map(([n, v]) => `  ${n}: ${v}${imp(n)};`).join('\n') + '\n';
  [...new Set([...RAW.g, 'Sonstiges'])]
    .filter(g => groups[g])
    .forEach(g => {
      css += `\n  /* ${tr(g)} */\n` + groups[g].map(([n, v]) => `  ${n}: ${v}${imp(n)};`).join('\n') + '\n';
    });
  if (lock.length)
    css +=
      `\n  /* ${tr('Festgeschriebene Werte des Standard-Themes')} (${bl}) */\n` +
      lock.map(([n, v]) => `  ${n}: ${v}${imp(n)};`).join('\n') +
      '\n';
  if (!Object.keys(groups).length && !extra.length && !lock.length)
    css += `  /* ${tr('keine Variablen geändert')} */\n`;
  css += '}\n';
  if (lock.length && BASE_RULES && BASE_RULES[S.base])
    css += `\n/* ${tr('Festgeschriebene Regeln des Standard-Themes')} (${bl}) */\n${BASE_RULES[S.base]}\n`;
  const ac = areaCss(false, $('#embedImg').checked);
  if (ac) css += `\n/* ${tr('Flächen & Bilder')} */\n` + ac + '\n';
  const on = OPTS.filter(o => isOn(o) && !(noFx && FX_VARIANTS.some(([id]) => id === o.id)));
  if (on.length)
    css +=
      `\n/* ${tr('Stil-Optionen')} */\n` + on.map(o => `/* ${tr(o.l)} */\n${o.css(S.opts[o.id])}`).join('\n') + '\n';
  if (S.rules.trim()) css += `\n/* ${tr('Übernommene Regeln aus dem importierten Theme')} */\n` + S.rules.trim() + '\n';
  return css;
}
let BASE_RULES = null;
let BASE_RULES_P = null;
function cssBlocks(t) {
  const out = new Map();
  for (const m of t.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = m[1].trim();
    if (/^(@|\d|from$|to$)/.test(sel) || /^:host\s*,/.test(sel)) continue;
    const decl = new Map();
    for (const d of m[2].split(';')) {
      const i = d.indexOf(':');
      if (i > 0) decl.set(d.slice(0, i).trim(), d.slice(i + 1).trim());
    }
    out.set(sel, new Map([...(out.get(sel) || []), ...decl]));
  }
  return out;
}
function pinRules(c) {
  const main = cssBlocks(c.main),
    bl = { dark: cssBlocks(c.dark), light: cssBlocks(c.light) };
  const res = {};
  for (const b of ['dark', 'light']) {
    const own = bl[b],
      oth = bl[b === 'dark' ? 'light' : 'dark'];
    const sels = [...new Set([...own.keys(), ...oth.keys()])];
    res[b] = sels
      .map(sel => {
        const a = own.get(sel) || new Map(),
          o = oth.get(sel) || new Map();
        const ms = main.get(sel);
        const fix = new Map(),
          soft = new Map();
        for (const [k, v] of o) {
          if (a.get(k) === v) continue;
          if (a.has(k)) fix.set(k, a.get(k));
          else {
            const mv = ms?.get(k) ?? (k.startsWith('background') ? ms?.get('background') : undefined);
            if (mv != null || k.startsWith('--') || k === 'color') fix.set(k, mv ?? 'inherit');
          }
        }
        for (const [k, v] of a)
          if (!o.has(k)) (ms?.has(k) || (k.startsWith('background') && ms?.has('background')) ? fix : soft).set(k, v);
        const rule = (s, d) => (d.size ? `${s}{${[...d].map(([k, v]) => `${k}:${v}`).join(';')}}` : '');
        return [rule(sel, fix), rule(sel.includes('::') ? sel : `:where(${sel})`, soft)].filter(Boolean).join('\n');
      })
      .filter(Boolean)
      .join('\n');
  }
  return res;
}
function loadBaseRules() {
  if (!BASE_RULES_P)
    BASE_RULES_P = fetch('client/css.json')
      .then(r => r.json())
      .then(c => (BASE_RULES = pinRules(c)))
      .catch(() => {
        BASE_RULES_P = null;
      });
  return BASE_RULES_P;
}
function otherBase() {
  return S.base === 'dark' ? 'light' : 'dark';
}
function hasOther() {
  const o = (S.byBase || {})[otherBase()];
  return !!(o && (Object.keys(o.ov || {}).length || Object.keys(o.extra || {}).length));
}
function buildCssFor(b, noFx = false) {
  if (b === S.base) return buildCss(noFx);
  const keep = { base: S.base, ov: S.ov, extra: S.extra, imp: S.imp };
  const o = S.byBase[b];
  S.base = b;
  S.ov = o.ov || {};
  S.extra = o.extra || {};
  S.imp = o.imp || {};
  try {
    return buildCss(noFx);
  } finally {
    Object.assign(S, keep);
  }
}
function buildPkg() {
  const m = metaVals();
  const themes = pkgThemes().map(t => ({
    name: t.name,
    source: t.source,
    image: t.image || 'preview.png',
    apiVersion: 1
  }));
  return (
    JSON.stringify(
      {
        name: m.fName,
        description: m.fDesc,
        version: m.fVer,
        identifier: m.fId,
        engines: { teamspeak: 1 },
        repository: m.fRepo,
        author: m.fAuthor,
        license: m.fLic,
        image: 'preview.png',
        content: { themes }
      },
      null,
      2
    ) + '\n'
  );
}
function validate() {
  const m = metaVals(),
    bad = Object.keys(VAL).filter(k => !VAL[k](m[k]));
  Object.keys(VAL).forEach(k => ($('#' + k).style.borderColor = bad.includes(k) ? 'var(--warn)' : ''));
  const n = Object.keys(S.ov).length;
  $('#valid').innerHTML = bad.length
    ? `<span class="warn">${bad.map(k => esc(MSG[k])).join('<br>')}</span>`
    : `<span class="okc">package.json entspricht dem Schema des Clients.</span>${n || OPTS.some(isOn) || S.rules ? '' : ' <span class="warn">Es ist noch nichts geändert.</span>'}`;
  return !bad.length;
}
function renderExp() {
  if (!BASE_RULES) loadBaseRules().then(() => BASE_RULES && renderExp());
  const mid = tplMainId();
  if (mid && !TPL_CACHE[mid])
    tplText(mid)
      .then(() => renderExp())
      .catch(() => {});
  validate();
  const p = parseTheme(buildCss());
  $('#lintBox').innerHTML = lintHtml(lintTheme(p), 'Prüfung des Exports');
  $('#outCss').textContent = buildCss();
  $('#outPkg').textContent = buildPkg();
  $('#fxVarBox').hidden = !fxOn().length;
  $('#fxVarBox').style.display = fxOn().length ? '' : 'none';
  drawPreview();
}
['fName', 'fDesc', 'fId', 'fAuthor', 'fRepo', 'fVer', 'fLic'].forEach(k =>
  $('#' + k).addEventListener('input', () => {
    S.meta = metaVals();
    save();
    renderExp();
  })
);
$('#fIdNew').onclick = () => {
  S.autoRand = randWord();
  const a = autoMeta();
  $('#fId').value = a.fId;
  if (!(S.meta || {}).fName || /^Theme-Studio [a-z]{7}$/.test($('#fName').value)) $('#fName').value = a.fName;
  S.meta = metaVals();
  save();
  renderExp();
};
$$('input[name=scope]').forEach(r => r.addEventListener('input', renderExp));
$('#impAll').addEventListener('input', renderExp);
$('#lockBase').addEventListener('input', renderExp);
$('#embedImg').addEventListener('input', renderExp);
$('#fxVariants').addEventListener('input', renderExp);
fillMeta();

/* Preview image */
function paint(ctx, n, x, y, w, h, r = 0, dir = 'v') {
  const c = resolved(n);
  let f = c;
  if (isGrad(c)) {
    const st = stopsOf(c);
    if (st.length >= 2) {
      const g = dir === 'h' ? ctx.createLinearGradient(x, y, x + w, y) : ctx.createLinearGradient(x, y, x, y + h);
      st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s));
      f = g;
    } else f = st[0] || '#888';
  }
  ctx.fillStyle = f;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  ctx.fill();
}
function txt(ctx, n, s, x, y, size = 15, wt = 500) {
  s = tr(s);
  ctx.fillStyle = resolved(n);
  ctx.font = `${wt} ${size}px "Noto Sans",system-ui,sans-serif`;
  ctx.fillText(s, x, y);
}
const PIMG = {};
function areaFill(ctx, id, x, y, w, h, fallback) {
  const st = S.areas[id];
  if (st?.mode === 'solid' && AREAS.find(a => a.id === id)?.rule) {
    ctx.fillStyle = st.color;
    ctx.fillRect(x, y, w, h);
    return;
  }
  if (st?.mode === 'img' && S.imgs[st.img]) {
    const im = S.imgs[st.img];
    let I = PIMG[st.img];
    if (!I || I.src !== im.data) {
      I = PIMG[st.img] = new Image();
      I.onload = () => drawPreview();
      I.src = im.data;
    }
    if (I.complete && I.naturalWidth) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      const sc = (st.size === 'contain' ? Math.min : Math.max)(w / I.naturalWidth, h / I.naturalHeight);
      const iw = I.naturalWidth * sc,
        ih = I.naturalHeight * sc;
      if (st.size === 'auto') {
        for (let yy = y; yy < y + h; yy += I.naturalHeight)
          for (let xx = x; xx < x + w; xx += I.naturalWidth) ctx.drawImage(I, xx, yy);
      } else {
        fallback();
        ctx.drawImage(
          I,
          x + (w - iw) / 2,
          y + (st.pos === 'top' ? 0 : st.pos === 'bottom' ? h - ih : (h - ih) / 2),
          iw,
          ih
        );
      }
      ctx.fillStyle = rgbStr(hexRgb(st.ovc || '#000000'), (st.ova ?? 40) / 100);
      ctx.fillRect(x, y, w, h);
      ctx.restore();
      return;
    }
  }
  fallback();
}
function drawPreview() {
  const cv = $('#prevCanvas'),
    ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 1024, 768);
  paint(ctx, '--tsv-bg', 0, 0, 1024, 768);
  areaFill(ctx, 'main', 500, 48, 524, 720, () => paint(ctx, '--tsv-bg', 500, 48, 524, 720));
  areaFill(ctx, 'bar', 0, 0, 1024, 48, () => paint(ctx, '--ts-new-header-bg', 0, 0, 1024, 48));
  txt(ctx, '--tsv-font-color', 'Team', 18, 31, 20, 700);
  ctx.fillStyle = resolved('--tsv-tint');
  ctx.font = '700 20px "Noto Sans",sans-serif';
  ctx.fillText('Speak', 66, 31);
  areaFill(ctx, 'sidebar', 0, 48, 200, 720, () => {
    const sg = ctx.createLinearGradient(0, 48, 0, 768);
    sg.addColorStop(0, resolved('--ts-new-header-bg'));
    sg.addColorStop(1, resolved('--tsv-side-bar-bg-gradient-bottom'));
    ctx.fillStyle = sg;
    ctx.fillRect(0, 48, 200, 720);
  });
  paint(ctx, '--tsv-contrast-bg', 12, 62, 176, 26, 5);
  txt(ctx, '--tsv-font-subtitle-color', 'Suchen / Verbinden', 22, 80, 12);
  paint(ctx, '--tsv-item-selection', 10, 102, 180, 30, 5);
  txt(ctx, '--tsv-font-color', 'Beispiel-Community', 20, 122, 13);
  ['--presence-online', '--presence-away', '--presence-dnd', '--presence-online'].forEach((p, i) => {
    ctx.fillStyle = resolved(p);
    ctx.beginPath();
    ctx.arc(26, 162 + i * 32, 6, 0, 7);
    ctx.fill();
    txt(
      ctx,
      '--tsv-font-color',
      ['Theme-Werkstatt', 'Feierabendrunde', 'Turnier-Orga', 'Mara'][i],
      42,
      167 + i * 32,
      13
    );
  });
  areaFill(ctx, 'tree', 200, 48, 300, 720, () => paint(ctx, '--tsv-servertree-bg-gradient', 200, 48, 300, 720, 0, 'h'));
  paint(ctx, '--tsv-view-header-bg', 212, 60, 276, 52, 12);
  txt(ctx, '--tsv-font-color', 'Beispiel-Community', 230, 92, 15, 600);
  const rows = ['ch', 'ch', 'sp', 'cl', 'cl', 'ch', 'ch', 'sp', 'ch', 'ch'];
  let y = 124;
  rows.forEach((r, i) => {
    if (r === 'ch') {
      paint(ctx, i === 1 ? '--tsv-item-selection' : '--ts-tree-channel-bg-start', 212, y, 276, 30, 5, 'h');
      paint(ctx, '--tsv-icon-channel-shade1', 222, y + 8, 14, 14, 3);
      txt(
        ctx,
        '--tsv-font-color',
        ['Talk 1', 'Talk 2', '', '', '', 'Games', 'AFK', '', 'Gäste', 'Musik'][i],
        246,
        y + 20,
        13
      );
    } else if (r === 'sp') {
      paint(ctx, '--spacer-bg-gradient-from', 212, y, 276, 30, 5, 'h');
      txt(ctx, '--tsv-font-subtitle-color', '•·· Lobby ··•', 310, y + 20, 12);
    } else {
      ctx.strokeStyle = resolved(i === 3 ? '--tsv-client-talking--outline' : '--tsv-client-silent--outline');
      ctx.lineWidth = 2.5;
      ctx.fillStyle = resolved(
        i === 3 ? '--tsv-client-talking--gradient-start' : '--tsv-client-silent--gradient-start'
      );
      ctx.beginPath();
      ctx.arc(246, y + 15, 8, 0, 7);
      ctx.fill();
      ctx.stroke();
      txt(ctx, '--tsv-font-color', i === 3 ? 'Mara' : 'Jonas', 262, y + 20, 13);
    }
    y += 36;
  });
  paint(ctx, '--tsv-button-bg', 212, 720, 150, 30, 15, 'h');
  txt(ctx, '--tsv-font-color', '＋ Channel erstellen', 226, 740, 12, 600);
  paint(ctx, '--tsv-header-bg', 500, 48, 524, 52);
  txt(ctx, '--tsv-header-font-color', 'Lobby', 520, 82, 18, 600);
  ctx.fillStyle = resolved('--tsv-separation-border-color');
  ctx.fillRect(500, 99, 524, 1);
  paint(ctx, '--ts-chat-system-message-bg', 640, 118, 240, 24, 12);
  txt(ctx, '--ts-chat-system-message-text-color', 'Du bist dem Channel beigetreten', 662, 135, 11);
  txt(ctx, '--tsv-tint', 'Mara', 530, 172, 13, 600);
  paint(ctx, '--tsv-chat-remote-bg', 530, 182, 300, 30, 5);
  txt(ctx, '--tsv-chat-remote-font-color', 'Hat jemand Lust auf eine Runde?', 540, 202, 13);
  paint(ctx, '--tsv-chat-remote-bg', 530, 218, 250, 30, 5);
  txt(ctx, '--md-link', 'beispiel.de/treffpunkt', 540, 238, 13);
  txt(ctx, '--tsv-tint', 'Du', 530, 278, 13, 600);
  paint(ctx, '--tsv-chat-self-bg', 530, 288, 230, 30, 5);
  txt(ctx, '--tsv-chat-self-font-color', 'Bin in zehn Minuten da.', 540, 308, 13);
  paint(ctx, '--ts-context-menu-background', 760, 330, 220, 190, 5);
  ['Betreten', 'Einzelheiten anzeigen', 'Bearbeiten', 'Löschen', 'Lokale Aufzeichnung'].forEach((s, i) => {
    if (i === 1) paint(ctx, '--tsv-context-menu-item-selection', 766, 374, 208, 28, 4);
    txt(ctx, i === 3 ? '--tsv-context-menu-error-color' : '--ts-context-menu-font-color', s, 782, 360 + i * 36, 13);
  });
  paint(ctx, '--tsv-shaded-bg', 512, 690, 500, 64, 5);
  paint(ctx, '--tsv-shaded-bg', 512, 690, 500, 26, 5);
  ctx.fillStyle = resolved('--tsv-separation-border-color');
  ctx.fillRect(512, 716, 500, 1);
  txt(ctx, '--tsv-font-color', 'B  I  S  </>  Sonstiges ›', 524, 708, 12, 700);
  txt(ctx, '--tsv-font-subtitle-color', 'Nachricht senden', 524, 742, 13);
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(0, 0, 1, 1);
}

/* ZIP (stored, no compression) */
const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = b => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function zip(files) {
  const enc = new TextEncoder(),
    parts = [],
    cen = [];
  let off = 0;
  const d = new Date(),
    dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xffff,
    dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff;
  for (const f of files) {
    const name = enc.encode(f.name),
      data = f.data instanceof Uint8Array ? f.data : enc.encode(f.data),
      crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true);
    h.setUint16(4, 20, true);
    h.setUint16(6, 0x0800, true);
    h.setUint16(8, 0, true);
    h.setUint16(10, dt, true);
    h.setUint16(12, dd, true);
    h.setUint32(14, crc, true);
    h.setUint32(18, data.length, true);
    h.setUint32(22, data.length, true);
    h.setUint16(26, name.length, true);
    h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true);
    c.setUint16(4, 20, true);
    c.setUint16(6, 20, true);
    c.setUint16(8, 0x0800, true);
    c.setUint16(10, 0, true);
    c.setUint16(12, dt, true);
    c.setUint16(14, dd, true);
    c.setUint32(16, crc, true);
    c.setUint32(20, data.length, true);
    c.setUint32(24, data.length, true);
    c.setUint16(28, name.length, true);
    c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + data.length;
  }
  const cs = cen.reduce((a, b) => a + b.length, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cs, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
let DL = null;
$('#dlZip').hidden = false;
(async () => {
  try {
    DL = await window.claude?.use?.('downloads');
  } catch (e) {
    DL = null;
  }
})();
const msg = t => {
  $('#expMsg').textContent = t;
  clearTimeout(msg.t);
  msg.t = setTimeout(() => ($('#expMsg').textContent = ''), 4000);
};
async function preloadImgs() {
  for (const st of Object.values(S.areas)) {
    const im = st?.mode === 'img' && S.imgs[st.img];
    if (!im) continue;
    let I = PIMG[st.img];
    if (!I || I.src !== im.data) {
      I = PIMG[st.img] = new Image();
      I.src = im.data;
    }
    try {
      await I.decode();
    } catch (e) {}
  }
}
async function previewPng(st) {
  const keep = {};
  if (st) {
    for (const k of STATE_KEYS) keep[k] = S[k];
    Object.assign(S, st);
    await preloadImgs();
    applyAll();
  }
  try {
    drawPreview();
    const png = await new Promise(r => $('#prevCanvas').toBlob(b => r(b), 'image/png'));
    return new Uint8Array(await png.arrayBuffer());
  } finally {
    if (st) {
      Object.assign(S, keep);
      applyAll();
      drawPreview();
    }
  }
}
function areaFiles(id, files) {
  if ($('#embedImg').checked) return;
  for (const a of AREAS) {
    const st = S.areas[a.id];
    const im = st?.mode === 'img' && S.imgs[st.img];
    if (im && !files.some(f => f.name === `${id}/${im.file}`)) {
      const bin = atob(im.data.split(',')[1]);
      const u = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      files.push({ name: `${id}/${im.file}`, data: u });
    }
  }
}
$('#dlZip').onclick = () => exportZip();
/* true when the ZIP was handed over */
async function exportZip() {
  if (!validate()) {
    msg('Bitte zuerst die markierten Felder korrigieren.');
    return false;
  }
  await loadBaseRules();
  const id = metaVals().fId;
  const grp = !PACK && tplGroup();
  const need = PACK ? [] : grp ? grp[1].map(([tid]) => tid) : [tplMainId()].filter(Boolean);
  try {
    await Promise.all(need.map(tplText));
  } catch (e) {
    msg('Vorlage konnte nicht geladen werden.');
    return false;
  }
  const files = [{ name: `${id}/package.json`, data: buildPkg() }];
  const themes = pkgThemes();
  files.push({
    name: `${id}/preview.png`,
    data: await previewPng(themes[0].state ? themes[0].state() : tplMain())
  });
  for (const t of themes) {
    files.push({ name: `${id}/${t.source}`, data: t.css() });
    if (t.state) {
      const st = t.state();
      files.push({ name: `${id}/${t.image}`, data: await previewPng(st) });
      withState(st, () => areaFiles(id, files));
    } else if (t.pv) files.push({ name: `${id}/${t.image}`, data: await previewPng(t.pv) });
    else if (t.image && t.ov) files.push({ name: `${id}/${t.image}`, data: await previewPng({ ov: t.ov }) });
  }
  if (!themes[0].state) areaFiles(id, files);
  const blob = zip(files);
  if (!DL) {
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `${id}.zip`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
    msg('ZIP wird heruntergeladen.');
    showInstall();
    return true;
  }
  try {
    await DL.save({ filename: `${id}.zip`, data: blob });
    msg('Gespeichert.');
    showInstall();
    return true;
  } catch (e) {
    msg(e && e.code === 'declined' ? 'Abgebrochen.' : 'Speichern nicht möglich. Kopieren funktioniert weiterhin.');
    return false;
  }
}
const copy = (t, label) => {
  navigator.clipboard
    ?.writeText(t)
    .then(() => msg(label + ' kopiert.'))
    .catch(() => msg('Kopieren nicht möglich, Text unten markieren.'));
};
$('#cpCss').onclick = () => copy(buildCss(), 'theme.css');
$('#cpPkg').onclick = () => copy(buildPkg(), 'package.json');
