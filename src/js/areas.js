/* ===== Surfaces & images ===== */
const AREAS = [
  {
    id: 'main',
    l: 'Hauptfläche & Chat',
    d: 'Alle Inhaltsflächen (.tsv-body-background) außer der Seitenleiste.',
    sel: '.tsv-body-background:not(.tsv-sidebar .tsv-body-background)',
    mock: '#app .m-main',
    img: 1,
    solidVar: '--tsv-bg',
    noGrad: 1
  },
  {
    id: 'chat',
    l: 'Chat',
    d: 'Nur der Chat-Bereich rechts (Channel-, Gruppen- und Direktchats).',
    sel: '.tsv-activity-detail > .tsv-body-background:has(.ts-chat-view)',
    img: 1,
    imgOnly: 1,
    noGrad: 1
  },
  {
    id: 'dash',
    l: 'Dashboard',
    d: 'Startseite mit Communitys und Neuigkeiten.',
    sel: '.tsv-body-background:has(.tsv-dashboard-grid)',
    img: 1,
    imgOnly: 1,
    noGrad: 1
  },
  {
    id: 'tree',
    l: 'Server-Baum',
    d: '.ts-server-tree-item-root, im Original ein Verlauf.',
    sel: '.ts-server-tree-item-root',
    mock: '#app .m-tree',
    img: 1,
    solidVar: '--tsv-servertree-bg-gradient'
  },
  {
    id: 'sidebar',
    l: 'Seitenleiste',
    d: '.tsv-sidebar .tsv-body-background, im Original ein Verlauf von der Kopffarbe nach unten.',
    sel: '.tsv-sidebar .tsv-body-background',
    mock: '#app .m-side',
    img: 1,
    rule: 1
  },
  {
    id: 'bar',
    l: 'Fensterleiste',
    d: '.tsv-window-bar ganz oben.',
    sel: '.tsv-window-bar',
    mock: '#app .m-bar',
    img: 1,
    solidVar: '--ts-new-header-bg',
    noGrad: 1
  },
  { id: 'srv', l: 'Server-Kopf', d: 'Karte oben im Baum (--tsv-view-header-bg).', solidVar: '--tsv-view-header-bg' },
  {
    id: 'chan',
    l: 'Channel-Zeilen',
    d: 'Verlauf von --ts-tree-channel-bg-start nach -end.',
    pair: ['--ts-tree-channel-bg-start', '--ts-tree-channel-bg-end']
  },
  {
    id: 'spacer',
    l: 'Spacer',
    d: 'Verlauf von --spacer-bg-gradient-from nach -to.',
    pair: ['--spacer-bg-gradient-from', '--spacer-bg-gradient-to']
  },
  {
    id: 'btn',
    l: 'Buttons & Regler',
    d: 'Gefüllte, destruktive Buttons und Reglergriff.',
    multi: [
      '--tsv-button-filled-bg',
      '--tsv-button-bg',
      '--tsv-button-hover-bg',
      '--tsv-control-handle-active-bg',
      '--tsv-button-filled-destructive-bg'
    ]
  }
];
S.areas = S.areas || {};
S.imgs = S.imgs || {};
function midColor(v) {
  const st = stopsOf(v).map(parseRgb).filter(Boolean);
  if (!st.length) {
    const h = toHexA(v);
    return h ? h.hex : '#808080';
  }
  const L = st.map(s => toLab(s.c));
  const m = [0, 1, 2].map(i => L.reduce((a, x) => a + x[i], 0) / L.length);
  return rgbStr(fromLab(m), 1);
}
function areaBase(a) {
  if (a.pair) return resolved(a.pair[0]);
  if (a.multi) return resolved(a.multi[0]);
  if (a.rule)
    return `linear-gradient(${resolved('--ts-new-header-bg')}, ${resolved('--tsv-side-bar-bg-gradient-bottom')})`;
  return resolved(a.solidVar);
}
function areaVars(a) {
  return a.pair || a.multi || (a.solidVar && !a.noGrad ? [a.solidVar] : []);
}
function setArea(a, mode, { commit = true } = {}) {
  if (commit) snapshot();
  const st = S.areas[a.id] || (S.areas[a.id] = {});
  const prevMode = st.mode || 'orig';
  st.mode = mode;
  if (mode === 'solid') {
    if (!st.color) st.color = midColor(areaBase(a));
    const c = st.color.toUpperCase();
    if (a.multi)
      a.multi.forEach(n => {
        if (isGrad(resolved(n)) || S.ov[n]) {
          S.ov[n] = n === '--tsv-button-hover-bg' ? c : c;
        }
      });
    else areaVars(a).forEach(n => (S.ov[n] = c));
  } else if (prevMode === 'solid' && mode !== 'solid') {
    areaVars(a).forEach(n => delete S.ov[n]);
  }
  if (mode === 'orig') {
    delete S.areas[a.id];
  }
  applyAll();
  refreshRows();
  refreshSimple();
}
function areaCss(forMock, embed) {
  return AREAS.map(a => {
    const st = S.areas[a.id];
    if (!st) return '';
    const sel = forMock ? a.mock : a.sel;
    if (st.mode === 'solid' && a.rule) return `${sel}{background:${st.color}${forMock ? '' : '!important'}}`;
    if (st.mode === 'img' && st.img && S.imgs[st.img]) {
      const url = forMock || embed ? S.imgs[st.img].data : S.imgs[st.img].file;
      const ov = st.ovc || '#000000',
        al = (st.ova ?? 40) / 100,
        size = st.size || 'cover',
        rep = size === 'auto' ? 'repeat' : 'no-repeat',
        pos = st.pos || 'center';
      const o = rgbStr(hexRgb(ov), +al.toFixed(2));
      const op = (st.op ?? 100) / 100,
        bl = +(st.blur || 0);
      if (forMock) return `${sel}{background:linear-gradient(${o}, ${o}), url("${url}") ${pos} / ${size} ${rep}}`;
      const ext = bl ? bl * 2 : 0;
      return `${sel}{position:relative;isolation:isolate}\n${sel}::before{content:"";position:absolute;inset:${-ext}px;z-index:-1;pointer-events:none;background:linear-gradient(${o}, ${o}), url("${url}") ${pos} / ${size} ${rep};opacity:${+op.toFixed(2)};${bl ? `filter:blur(${bl}px);clip-path:inset(${ext}px);` : ''}}`;
    }
    return '';
  })
    .filter(Boolean)
    .join('\n');
}
async function loadImg(file) {
  const bmp = await createImageBitmap(file);
  const max = 2200,
    sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const cv = document.createElement('canvas');
  cv.width = Math.round(bmp.width * sc);
  cv.height = Math.round(bmp.height * sc);
  cv.getContext('2d').drawImage(bmp, 0, 0, cv.width, cv.height);
  const png = /png|gif|webp/.test(file.type) && file.size < 1.5e6;
  const data = cv.toDataURL(png ? 'image/png' : 'image/jpeg', 0.86);
  return { data, ext: png ? 'png' : 'jpg', w: cv.width, h: cv.height };
}
function renderAreas(box) {
  if (!box) return;
  const anyGrad = COLOR.some(v => isGrad(resolved(v.n))) || !S.areas.sidebar;
  box.innerHTML =
    `<button class="btn gradall" data-ga="1">Alle Verläufe durch einfarbige Flächen ersetzen</button>` +
    AREAS.map(a => {
      const st = S.areas[a.id] || {},
        mode = st.mode || 'orig';
      const im = st.img && S.imgs[st.img];
      return `<div class="area${mode !== 'orig' ? ' mod' : ''}" data-a="${a.id}"><div class="area-h"><b>${esc(a.l)}</b><span class="seg2" role="group" aria-label="${esc(a.l)}"><button data-am="orig" aria-pressed="${mode === 'orig'}">Original</button>${a.noGrad ? '' : `<button data-am="solid" aria-pressed="${mode === 'solid'}">Einfarbig</button>`}${a.img ? `<button data-am="img" aria-pressed="${mode === 'img'}">Bild</button>` : ''}</span></div>
    <div class="area-b"><span>${esc(a.d)}</span>
    ${mode === 'solid' ? `<div class="ln">Farbe <input type="color" data-af="color" value="${st.color || '#2b3346'}" aria-label="Farbe ${esc(a.l)}"><span class="mono">${esc((st.color || '').toUpperCase())}</span></div>` : ''}
    ${
      mode === 'img'
        ? `<div class="ln">${im ? `<span class="thumb" style="background-image:url('${im.data}')"></span><span>${esc(im.name)} · ${im.w}×${im.h}</span>` : ''}<input type="file" accept="image/png,image/jpeg,image/webp,image/gif" data-af="file" aria-label="Bild für ${esc(a.l)}"></div>
      <div class="ln">Größe <select data-af="size"><option value="cover"${(st.size || 'cover') === 'cover' ? ' selected' : ''}>füllen</option><option value="contain"${st.size === 'contain' ? ' selected' : ''}>einpassen</option><option value="auto"${st.size === 'auto' ? ' selected' : ''}>kacheln</option></select> Position <select data-af="pos">${[
        ['center', 'Mitte'],
        ['top', 'oben'],
        ['bottom', 'unten'],
        ['left', 'links'],
        ['right', 'rechts']
      ]
        .map(([v, l]) => `<option value="${v}"${(st.pos || 'center') === v ? ' selected' : ''}>${l}</option>`)
        .join('')}</select></div>
      <div class="ln">Abdunkeln <input type="color" data-af="ovc" value="${st.ovc || '#000000'}" aria-label="Farbe der Abdunklung"><input type="range" data-af="ova" min="0" max="95" value="${st.ova ?? 40}" aria-label="Stärke der Abdunklung"><span>${st.ova ?? 40} %</span></div>
      <div class="ln">Deckkraft <input type="range" data-af="op" min="5" max="100" value="${st.op ?? 100}" aria-label="Deckkraft des Bildes"><span>${st.op ?? 100} %</span></div>
      <div class="ln">Unschärfe <input type="range" data-af="blur" min="0" max="30" value="${st.blur || 0}" aria-label="Unschärfe des Bildes"><span>${st.blur || 0} px</span></div>`
        : ''
    }
    </div></div>`;
    }).join('') +
    `<p class="note">Bilder werden verkleinert (max. 2200 px). Im Export liegen sie als Dateien neben theme.css. Externe Bilder aus dem Netz sind in Extensions nicht erlaubt.</p>`;
}
function onAreaClick(e) {
  if (e.target.closest('[data-ga]')) {
    snapshot();
    COLOR.forEach(v => {
      const r = resolved(v.n);
      if (isGrad(r)) S.ov[v.n] = midColor(r);
    });
    [['chan'], ['spacer'], ['sidebar']].forEach(([id]) => {
      const a = AREAS.find(x => x.id === id);
      const st = S.areas[id] || (S.areas[id] = {});
      if (st.mode !== 'img') {
        st.mode = 'solid';
        st.color = midColor(areaBase(a));
        areaVars(a).forEach(n => (S.ov[n] = st.color.toUpperCase()));
      }
    });
    [
      '--tsv-client-talking--gradient-stop:--tsv-client-talking--gradient-start',
      '--tsv-client-silent--gradient-stop:--tsv-client-silent--gradient-start',
      '--tsv-main-bg-gradient-end:--tsv-main-bg-gradient-start'
    ].forEach(p => {
      const [a, b] = p.split(':');
      if (BY[a] && BY[b]) {
        const h = toHexA(resolved(b));
        if (h) S.ov[a] = h.hex.toUpperCase();
      }
    });
    applyAll();
    refreshRows();
    refreshSimple();
    rerenderAreas();
    msg2 && msg2('Alle Verläufe ersetzt. Rückgängig mit Strg+Z.');
    return;
  }
  const b = e.target.closest('[data-am]');
  if (!b) return;
  const a = AREAS.find(x => x.id === b.closest('.area').dataset.a);
  setArea(a, b.dataset.am);
  if (b.dataset.am === 'img') {
    const st = S.areas[a.id];
  }
  rerenderAreas();
}
async function onAreaInput(e) {
  const box = e.target.closest('.area');
  if (!box) return;
  const a = AREAS.find(x => x.id === box.dataset.a),
    st = S.areas[a.id] || (S.areas[a.id] = { mode: 'img' }),
    f = e.target.dataset.af;
  if (f === 'color') {
    if (pickStart !== a.id) {
      snapshot();
      pickStart = a.id;
    }
    st.color = e.target.value;
    setArea(a, 'solid', { commit: false });
    box.querySelector('.mono').textContent = e.target.value.toUpperCase();
    return;
  }
  if (f === 'file') {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const im = await loadImg(file);
      snapshot();
      const key = 'bg-' + a.id;
      S.imgs[key] = { ...im, name: file.name, file: `${key}.${im.ext}` };
      st.img = key;
      st.mode = 'img';
      applyAll();
      rerenderAreas();
    } catch (err) {
      alertMsg('Bild konnte nicht gelesen werden.');
    }
    return;
  }
  if (f === 'ova') {
    if (pickStart !== a.id + 'o') {
      snapshot();
      pickStart = a.id + 'o';
    }
    st.ova = +e.target.value;
    e.target.nextElementSibling.textContent = e.target.value + ' %';
    applyAll();
    return;
  }
  if (f === 'ovc') {
    st.ovc = e.target.value;
    applyAll();
    return;
  }
  if (f === 'op' || f === 'blur') {
    if (pickStart !== a.id + f) {
      snapshot();
      pickStart = a.id + f;
    }
    st[f] = +e.target.value;
    e.target.nextElementSibling.textContent = e.target.value + (f === 'op' ? ' %' : ' px');
    applyAll();
    return;
  }
  if (f === 'size' || f === 'pos') {
    snapshot();
    st[f] = e.target.value;
    applyAll();
  }
}
function alertMsg(t) {
  msg2 ? msg2(t) : null;
}
function rerenderAreas() {
  renderAreas($('#areasS'));
  renderAreas($('#areasX'));
}
['#p-simple', '#p-x'].forEach(s => {
  const p = $(s);
  p.addEventListener('click', onAreaClick);
  p.addEventListener('input', e => {
    if (e.target.closest('.area') && e.target.dataset.af !== 'file') onAreaInput(e);
  });
  p.addEventListener('change', e => {
    if (e.target.closest('.area')) {
      pickStart = null;
      if (e.target.dataset.af === 'file') onAreaInput(e);
    }
  });
});
