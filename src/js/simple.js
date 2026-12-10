/* ===== Simple mode: base colors ===== */
const ROLES = [
  {
    id: 'bg',
    g: 'Flächen',
    l: 'Hintergrund',
    d: 'Hauptfläche, Fenster, Server-Baum',
    v: '--tsv-bg --tsv-main-bg-gradient-start --tsv-main-bg-gradient-end --ts-chat-background-color --tsv-header-toolbar-bg'
  },
  {
    id: 'shaded',
    g: 'Flächen',
    l: 'Flächen',
    d: 'Karten, Eingabefelder, Markierungen, Leisten',
    v: '--tsv-shaded-bg --tsv-deviant-bg --tsv-dashboard-add-contact-bg --card-background --settings-highlight-bg --tsv-chat-widget-bg'
  },
  {
    id: 'chrome',
    g: 'Flächen',
    l: 'Kopf- und Seitenleiste',
    d: 'Fensterleiste, Seitenleiste, Server-Kopf, Channel-Zeilen, Spacer',
    v: '--ts-new-header-bg --tsv-side-bar-bg-gradient-bottom --tsv-header-bg --tsv-shaded-header-bg --tsv-preview-bg --tsv-view-header-gradient-start --tsv-view-header-gradient-end --tsv-server-header-gradient-start --tsv-server-header-gradient-end --spacer-bg-gradient-to --ts-tree-channel-bg-start --ts-tree-channel-bg-end --ts-tree-badges-bg'
  },
  {
    id: 'contrast',
    g: 'Flächen',
    l: 'Tiefe Flächen',
    d: 'Suchfeld, Schalter, Regler, Scrollbalken, System-Nachrichten',
    v: '--tsv-contrast-bg --strong-bg --tsv-slider-track-bg --tsv-toggle-bg --tsv-scrollbar-bg --ts-chat-system-message-bg'
  },
  {
    id: 'accent',
    g: 'Akzent & Text',
    l: 'Akzent',
    d: 'Buttons, Links, Schalter, Markierungen, sprechende Clients',
    v: '--tsv-tint --tsv-tint2 --tsv-tint-light --tsv-client-talking--gradient-start --tsv-client-talking--gradient-stop --tsv-client-silent--gradient-start --tsv-client-silent--gradient-stop =--tsv-chat-link-color --tsv-button-filled-bg --tsv-button-bg --tsv-button-hover-bg --tsv-control-handle-active-bg --ts-chat-system-highlight-text-color --tsv-diagram-series-1 --tsv-highlight-header-bg --ts-toggle-checked-bg-color --card-outline --ts-drag-border --ts-primary-accent-color'
  },
  {
    id: 'font',
    g: 'Akzent & Text',
    l: 'Schrift',
    d: 'Text, Titel, Nachrichten, Symbole',
    v: '--tsv-font-color --tsv-item-title-color =--tsv-chat-remote-font-color =--tsv-chat-self-font-color --tsv-icon-base --tsv-preview-font-color'
  },
  {
    id: 'sub',
    g: 'Akzent & Text',
    l: 'Nebentext',
    d: 'Zeitstempel, Abschnittsnamen, Hinweise, deaktivierte Einträge',
    v: '--tsv-font-subtitle-color --ts-contact-typing-color --tsv-tab-item-single-font-color --tsv-connection-client-font-color --tsv-item-accessory-color --tsv-disabled-color'
  },
  {
    id: 'self',
    g: 'Chat',
    l: 'Eigene Nachricht',
    d: 'Hintergrund deiner Sprechblasen',
    v: '--tsv-chat-self-bg --tsv-chat-self-bg-pending'
  },
  {
    id: 'remote',
    g: 'Chat',
    l: 'Fremde Nachricht',
    d: 'Hintergrund der Sprechblasen anderer',
    v: '--tsv-chat-remote-bg'
  },
  {
    id: 'sep',
    g: 'Details',
    l: 'Trennlinien',
    d: 'Rahmen und Linien zwischen Bereichen',
    v: '--tsv-separation-border-color --presence-separator-presence'
  },
  {
    id: 'ctx',
    g: 'Details',
    l: 'Kontextmenü',
    d: 'Hintergrund und Hover im Rechtsklick-Menü (bleibt leicht durchscheinend)',
    v: '--ts-context-menu-background --tsv-context-menu-item-selection'
  },
  {
    id: 'online',
    g: 'Status',
    l: 'Online & Erfolg',
    d: 'Präsenz online, „Stream starten“, Bestätigungen',
    v: '--tsv-online-color --tsv-accept-color --presence-online --tsv-slider-vad-color --tsv-accept-dark-color --tsv-accept-light-color'
  },
  { id: 'away', g: 'Status', l: 'Abwesend', d: 'Präsenz abwesend, Warnungen', v: '--tsv-away-color' },
  {
    id: 'error',
    g: 'Status',
    l: 'Fehler & Löschen',
    d: 'Bitte nicht stören, Fehler, Löschen-Einträge, destruktive Buttons',
    v: '--tsv-error-color --tsv-error-light-color --tsv-context-menu-error-color --tsv-button-filled-destructive-bg --tsv-button-filled-destructive-hover-bg'
  }
].map(r => {
  const vs = r.v.split(' ');
  return {
    ...r,
    vars: vs.map(x => x.replace(/^=/, '')),
    exact: new Set(vs.filter(x => x[0] === '=').map(x => x.slice(1)))
  };
});
const PRESETS = [
  { l: 'Original', base: 'dark', c: null, sw: ['#2b3346', '#1588FA', '#0C1326'] },
  {
    l: 'Mitternacht',
    base: 'dark',
    c: {
      bg: '#10151f',
      shaded: '#171d2b',
      chrome: '#0b0f18',
      contrast: '#06080d',
      accent: '#7c5cff',
      font: '#eceef5',
      sub: '#7d88a3',
      self: '#2b2452',
      remote: '#1e2535',
      sep: '#232a3a',
      ctx: '#0c1019',
      online: '#3ddc97',
      away: '#ffb020',
      error: '#ff5d5d'
    }
  },
  {
    l: 'Graphit',
    base: 'dark',
    c: {
      bg: '#2a2a2d',
      shaded: '#232326',
      chrome: '#1b1b1e',
      contrast: '#121214',
      accent: '#ff7a1a',
      font: '#f2f2f2',
      sub: '#9a9aa0',
      self: '#3b3b3f',
      remote: '#333337',
      sep: '#3a3a3e',
      ctx: '#1e1e21',
      online: '#4cd964',
      away: '#ffcc00',
      error: '#ff453a'
    }
  },
  {
    l: 'Wald',
    base: 'dark',
    c: {
      bg: '#1f2a24',
      shaded: '#18221d',
      chrome: '#111a15',
      contrast: '#0a100d',
      accent: '#3ecf8e',
      font: '#e9f2ec',
      sub: '#7f9a8a',
      self: '#24463a',
      remote: '#29372f',
      sep: '#2a3a31',
      ctx: '#0f1612',
      online: '#3ecf8e',
      away: '#f2b84b',
      error: '#f06a6a'
    }
  },
  {
    l: 'Flach',
    base: 'dark',
    c: {
      bg: '#2b3346',
      shaded: '#1c2539',
      chrome: '#121a2c',
      contrast: '#121a2c',
      accent: '#5865f2',
      font: '#f1fff9',
      sub: '#697a97',
      self: '#2b3346',
      remote: '#2b3346',
      sep: '#202225',
      ctx: '#121a2c',
      online: '#13f78d',
      away: '#ff8b04',
      error: '#cc3838'
    }
  },
  {
    l: 'Hell & klar',
    base: 'light',
    c: {
      bg: '#f5f6f8',
      shaded: '#ffffff',
      chrome: '#e7eaf0',
      contrast: '#dde2ea',
      accent: '#2563eb',
      font: '#1d2330',
      sub: '#667085',
      self: '#dbe7ff',
      remote: '#eceff3',
      sep: '#d5dae1',
      ctx: '#ffffff',
      online: '#12b76a',
      away: '#f79009',
      error: '#d92d20'
    }
  }
].map(p => ({ ...p, sw: p.sw || [p.c.bg, p.c.accent, p.c.chrome] }));
/* OKLab */
const s2l = c => {
    c /= 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  },
  l2s = c => {
    c = Math.max(0, Math.min(1, c));
    return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
  };
function toLab([r, g, b]) {
  r = s2l(r);
  g = s2l(g);
  b = s2l(b);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b),
    m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b),
    s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
}
function fromLab([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3,
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3,
    s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    l2s(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    l2s(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    l2s(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)
  ];
}
const parseRgb = c => {
  const m = String(c).match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,\s/]+([\d.]+))?/);
  return m ? { c: [+m[1], +m[2], +m[3]], a: m[4] == null ? 1 : +m[4] } : null;
};
const hexRgb = h => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const rgbStr = (c, a) =>
  a >= 1
    ? '#' +
      c
        .map(x => x.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    : `rgba(${c.join(', ')}, ${+a.toFixed(3)})`;
const lch = ([L, a, b]) => [L, Math.hypot(a, b), Math.atan2(b, a)],
  unlch = ([L, C, h]) => [L, C * Math.cos(h), C * Math.sin(h)];
function shift(userHex, roleDef, varDef) {
  const v = parseRgb(varDef);
  if (!v) return null;
  const u = lch(toLab(hexRgb(userHex))),
    r = lch(toLab(roleDef.c)),
    x = lch(toLab(v.c));
  const L = Math.max(0, Math.min(1, u[0] + x[0] - r[0]));
  const C = r[1] > 0.03 ? u[1] * Math.min(2, x[1] / r[1]) : Math.max(0, u[1] + x[1] - r[1]);
  const h = r[1] > 0.03 && x[1] > 0.03 ? u[2] + (x[2] - r[2]) : u[1] > 0.02 ? u[2] : x[2];
  let c = C;
  for (let i = 0; i < 24 && !inGamut(unlch([L, c, h])); i++) c *= 0.92;
  return rgbStr(fromLab(unlch([L, c, h])), v.a);
}
function inGamut([L, A, B]) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3,
    m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3,
    s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return [r, g, b].every(x => x >= -0.001 && x <= 1.001);
}
const ref = document.createElement('div');
ref.id = 'appRef';
ref.hidden = true;
document.body.appendChild(ref);
const rprobe = document.createElement('div');
ref.appendChild(rprobe);
/* Base values only depend on Dark/Light, so each one is measured once */
const baseCache = new Map();
function baseResolved(n) {
  const ck = S.base + '|' + n;
  let v = baseCache.get(ck);
  if (v === undefined) {
    v = baseMeasure(n);
    baseCache.set(ck, v);
  }
  return v;
}
function baseMeasure(n) {
  ref.dataset.base = S.base;
  ref.hidden = false;
  ref.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:1px;overflow:hidden';
  rprobe.style.background = '';
  rprobe.style.background = `var(${n})`;
  const cs = getComputedStyle(rprobe);
  const v = cs.backgroundImage && cs.backgroundImage !== 'none' ? cs.backgroundImage : cs.backgroundColor;
  ref.hidden = true;
  return v;
}
function baseRaw(n) {
  return S.base === 'dark' ? BY[n]?.d : BY[n]?.l;
}
function applyRole(role, hex, { commit = true } = {}) {
  if (commit) snapshot();
  const prim = role.vars[0],
    rdef = parseRgb(baseResolved(prim));
  if (!rdef) return;
  role.vars.forEach((n, i) => {
    if (!BY[n]) return;
    const raw = baseRaw(n) || '';
    if (i > 0 && /^var\(/.test(raw.trim())) return;
    const def = baseResolved(n);
    let val;
    if (i === 0) val = rgbStr(hexRgb(hex), rdef.a);
    else if (role.exact.has(n)) val = hex.toUpperCase();
    else if (isGrad(def)) val = def.replace(/rgba?\([^)]*\)/g, m => shift(hex, rdef, m) || m);
    else val = shift(hex, rdef, def);
    if (!val) return;
    if (val === raw) delete S.ov[n];
    else S.ov[n] = val;
  });
}
function roleHex(role) {
  const h = toHexA(resolved(role.vars[0]));
  return h ? h.hex : '#000000';
}
function roleChanged(role) {
  return role.vars.some(n => n in S.ov);
}
function renderSimple() {
  renderAreas($('#areasS'));
  if (typeof renderFont === 'function') renderFont();
  if ($('#presets'))
    $('#presets').innerHTML = PRESETS.map(
      (p, i) =>
        `<button data-p="${i}" title="Vorlage ${esc(p.l)} anwenden"><i>${p.sw.map(c => `<b style="background:${c}"></b>`).join('')}</i>${esc(p.l)}</button>`
    ).join('');
  const groups = [...new Set(ROLES.map(r => r.g))];
  const rad = numOf('--tsv-border-radius', { p: 'width', min: 0 });
  $('#roles').innerHTML =
    groups
      .map(
        g =>
          `<p class="gh">${esc(g)}</p>` +
          ROLES.filter(r => r.g === g)
            .map(r => {
              const hx = roleHex(r);
              return `<div class="role${roleChanged(r) ? ' changed' : ''}" data-r="${r.id}"><label class="vsw" title="Farbe wählen"><i style="background:${hx}"></i><input type="color" value="${hx}" data-ra="pick" aria-label="${esc(r.l)}"></label><div><b>${esc(r.l)}</b><small>${esc(r.d)}</small></div><button class="vreset" data-ra="reset" ${roleChanged(r) ? '' : 'hidden'}>zurücksetzen</button><span></span><input type="text" data-ra="hex" value="${hx.toUpperCase()}" aria-label="Hex-Wert ${esc(r.l)}" spellcheck="false"></div>`;
            })
            .join('')
      )
      .join('') +
    `<p class="gh">Form</p><div class="corner"><b>Ecken</b><small style="display:block;color:var(--sub);font-size:12.5px">Von eckig bis rund. Passt alle Radien gemeinsam an, Standard ist 4.</small><div class="rng"><input type="range" id="cornerR" min="0" max="16" step="1" value="${Math.round(rad)}" aria-label="Ecken"><span class="mono" id="cornerV">${Math.round(rad)}</span></div></div>`;
}
function refreshSimple() {
  $$('.role:not(.seed)').forEach(el => {
    const r = ROLES.find(x => x.id === el.dataset.r),
      hx = roleHex(r),
      ch = roleChanged(r);
    el.classList.toggle('changed', ch);
    el.querySelector('.vsw i').style.background = hx;
    const p = el.querySelector('[data-ra=pick]');
    if (document.activeElement !== p) p.value = hx;
    const t = el.querySelector('[data-ra=hex]');
    if (document.activeElement !== t) t.value = hx.toUpperCase();
    el.querySelector('[data-ra=reset]').hidden = !ch;
  });
}
const RADII = [
  ['--tsv-border-radius-small', 0.5],
  ['--tsv-border-radius', 1],
  ['--tsv-border-radius-large', 2],
  ['--tsv-border-radius-xlarge', 2.5],
  ['--tsv-border-radius-xxlarge', 3.75],
  ['--tsv-border-radius-xxxlarge', 5]
];
$('#p-simple').addEventListener('input', e => {
  if (e.target.id === 'cornerR') {
    if (pickStart !== 'corner') {
      snapshot();
      pickStart = 'corner';
    }
    const r = +e.target.value;
    $('#cornerV').textContent = r;
    RADII.forEach(([n, f]) => {
      const v = `${+(r * f).toFixed(1)}px`;
      if (v === baseRaw(n)) delete S.ov[n];
      else S.ov[n] = v;
    });
    applyAll();
    refreshRows();
    return;
  }
  const el = e.target.closest('.role:not(.seed)');
  if (!el) return;
  const r = ROLES.find(x => x.id === el.dataset.r);
  if (e.target.dataset.ra === 'pick') {
    if (pickStart !== r.id) {
      snapshot();
      pickStart = r.id;
    }
    applyRole(r, e.target.value, { commit: false });
    applyAll();
    refreshSimple();
    refreshRows();
  }
});
$('#p-simple').addEventListener('change', e => {
  const el = e.target.closest('.role:not(.seed)');
  if (el && e.target.dataset.ra === 'hex') {
    let v = e.target.value.trim();
    if (/^[0-9a-f]{6}$/i.test(v)) v = '#' + v;
    if (!/^#[0-9a-f]{6}$/i.test(v)) {
      e.target.style.borderColor = 'var(--warn)';
      return;
    }
    e.target.style.borderColor = '';
    applyRole(
      ROLES.find(x => x.id === el.dataset.r),
      v
    );
    applyAll();
    refreshSimple();
    refreshRows();
  }
  pickStart = null;
});
$('#p-simple').addEventListener('click', e => {
  const p = e.target.closest('[data-p]');
  if (p) {
    const pr = PRESETS[+p.dataset.p];
    snapshot();
    switchBase(pr.base, { silent: true });
    ROLES.forEach(r => r.vars.forEach(n => delete S.ov[n]));
    RADII.forEach(([n]) => delete S.ov[n]);
    if (pr.c) ROLES.forEach(r => pr.c[r.id] && applyRole(r, pr.c[r.id], { commit: false }));
    applyAll();
    renderSimple();
    refreshRows();
    msg2(`Vorlage „${pr.l}“ angewendet. Rückgängig mit Strg+Z.`);
    return;
  }
  const b = e.target.closest('[data-ra=reset]');
  if (b) {
    const r = ROLES.find(x => x.id === b.closest('.role').dataset.r);
    snapshot();
    r.vars.forEach(n => delete S.ov[n]);
    applyAll();
    refreshSimple();
    refreshRows();
  }
});
function msg2(t) {
  let n = $('#simpleMsg');
  if (!n) {
    n = document.createElement('p');
    n.id = 'simpleMsg';
    n.className = 'note';
    $('#roles').before(n);
  }
  n.textContent = t;
  clearTimeout(msg2.t);
  msg2.t = setTimeout(() => (n.textContent = ''), 4000);
}
