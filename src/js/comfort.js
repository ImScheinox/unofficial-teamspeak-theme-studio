/* ===== Comfort II: template preview on hover, "template changed" bar, theme link, install help, variant packages ===== */
/* Full state of a template, optionally with one of its variants, in the shape of stateJ() */
async function tplFull(id, vid) {
  const o = JSON.parse(await tplText(id));
  const v = vid && o.variants && o.variants.list.find(x => x.id === vid);
  const st = { ...tplState(id), seeds: o.seeds || null };
  if (v) {
    st.ov = { ...st.ov, ...v.ov };
    st.rules = `${st.rules}\n\n${v.rules}`;
  }
  return st;
}

/* --- Preview a template while the mouse rests on its card ---
   Only the replica is drawn with the other state; S itself is back before anything can save it. */
const PV = { t: 0, on: false, key: '' };
$('.real-bar').insertAdjacentHTML(
  'afterend',
  '<div class="tplbar" id="tplBar" hidden></div><div style="position:relative;height:0"><div class="pvbar" id="pvBar" hidden></div></div>'
);
function pvEnd() {
  clearTimeout(PV.t);
  PV.key = '';
  if (!PV.on) return;
  PV.on = false;
  $('#pvBar').hidden = true;
  rApply();
}
function pvStart(btn) {
  const { tpl: id, tv: vid } = btn.dataset,
    key = id + '|' + (vid || '');
  if (PV.key === key) return;
  clearTimeout(PV.t);
  PV.key = key;
  PV.t = setTimeout(
    async () => {
      let st;
      try {
        st = await tplFull(id, vid);
      } catch (e) {
        return;
      }
      if (PV.key !== key || !R.root) return;
      clearTimeout(R.at);
      PV.on = true;
      withState(st, rApplyNow);
      const bar = $('#pvBar');
      bar.innerHTML = `<span>Vorschau:</span> <b data-noi18n>${esc(btn.textContent.trim())}</b> · <span>Klick übernimmt die Vorlage</span>`;
      bar.hidden = false;
    },
    PV.on ? 60 : 180
  );
}
$('#p-simple').addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse' || e.buttons) return;
  const b = e.target.closest('[data-tpl]');
  if (b) pvStart(b);
  else pvEnd();
});
$('#p-simple').addEventListener('pointerleave', pvEnd);
$('#p-simple').addEventListener('focusin', e => {
  const b = e.target.closest('[data-tpl]');
  if (b && b.matches(':focus-visible')) pvStart(b);
});
$('#p-simple').addEventListener('focusout', pvEnd);
$('#p-simple').addEventListener('click', e => {
  if (e.target.closest('[data-tpl]')) pvEnd();
});

/* --- Is the loaded template still the original? --- */
const tplSrc = () => S.tpl && (S.tpl.member || S.tpl.src);
function queueTplBar() {
  clearTimeout(queueTplBar.t);
  queueTplBar.t = setTimeout(renderTplBar, 200);
}
function renderTplBar() {
  const box = $('#tplBar');
  if (!box) return;
  if (!tplSrc() || S.tplOff || tplIntact()) {
    box.hidden = true;
    return;
  }
  const tp = S.tpl;
  if (box.dataset.k !== tp.name) {
    box.dataset.k = tp.name;
    box.innerHTML = `<div class="grow"><b>Vorlage „${esc(tp.name)}“ verändert</b><small>Der Export bekommt deshalb einen eigenen Namen und ersetzt die Vorlage im Client nicht.</small>${tp.group || tp.variants ? '<small>Er enthält nur noch dieses eine Theme, nicht mehr alle Varianten der Vorlage.</small>' : ''}</div><button class="btn sm" data-tb="back">Zurück zur Vorlage</button><button class="btn sm" data-tb="hide">Ausblenden</button>`;
  }
  box.hidden = false;
}
$('#tplBar').addEventListener('click', e => {
  const a = e.target.closest('[data-tb]')?.dataset.tb;
  if (a === 'hide') {
    S.tplOff = true;
    save();
    renderTplBar();
  }
  if (a === 'back')
    loadTemplate(tplSrc(), S.tpl.variant).then(() => {
      renderEl();
      renderFont();
      toast('Vorlage wiederhergestellt. Rückgängig holt deine Änderungen zurück.');
    });
});

/* --- Theme as a link ---
   The link holds only what differs from the template (or from the default theme). Links come from strangers:
   own CSS rules and pictures are never part of them, and everything read from a link is checked. */
const LINK_MAX = 60000;
const b64u = u => {
  let s = '';
  for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function deflate(t) {
  const s = new Blob([t]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function inflate(u, max = 1e6) {
  const rd = new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const dec = new TextDecoder();
  let out = '',
    n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) return out + dec.decode();
    if ((n += value.length) > max) {
      rd.cancel();
      throw new Error('too long');
    }
    out += dec.decode(value, { stream: true });
  }
}
const sameJ = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
function diffObj(cur = {}, ref = {}) {
  const d = {};
  for (const k of new Set([...Object.keys(cur), ...Object.keys(ref)]))
    if (!sameJ(cur[k], ref[k])) d[k] = cur[k] ?? null;
  return d;
}
function patchObj(ref = {}, d = {}) {
  const o = { ...ref };
  for (const [k, v] of Object.entries(d))
    if (v == null) delete o[k];
    else o[k] = v;
  return o;
}
const baseSets = st => ({ ...(st.byBase || {}), [st.base]: { ov: st.ov, extra: st.extra, imp: st.imp } });
const noEmpty = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v && Object.keys(v).length));
async function themeLink() {
  const id = !S.tplOff && tplSrc(),
    vid = (id && S.tpl.variant) || null;
  const ref = id ? await tplFull(id, vid) : null;
  const cur = JSON.parse(stateJ());
  const o = { v: 1 },
    left = new Set();
  if (id) o.t = id;
  if (vid) o.w = vid;
  if (!ref || !tplIntact()) {
    o.b = cur.base;
    const cs = baseSets(cur),
      rs = ref ? baseSets(ref) : {},
      s = {};
    for (const b of ['dark', 'light'])
      s[b] = noEmpty({
        o: diffObj(cs[b]?.ov, rs[b]?.ov),
        e: diffObj(cs[b]?.extra, rs[b]?.extra),
        i: diffObj(cs[b]?.imp, rs[b]?.imp)
      });
    const areas = diffObj(cur.areas, ref?.areas);
    for (const [k, a] of Object.entries(areas))
      if (a && a.mode === 'img' && !ref?.imgs?.[a.img]) {
        delete areas[k];
        left.add('img');
      }
    Object.assign(o, noEmpty({ s: noEmpty(s), p: diffObj(cur.opts, ref?.opts), a: areas }));
    if (!sameJ(cur.font, ref?.font)) o.f = cur.font;
    if (!sameJ(cur.seeds, ref?.seeds)) o.d = cur.seeds;
    if ((cur.rules || '').trim() !== (ref?.rules || '').trim()) left.add('css');
  }
  return { url: `${location.href.split(/[?#]/)[0]}#theme=${b64u(await deflate(JSON.stringify(o)))}`, left };
}
/* values from a link end up in CSS and HTML: nothing that could break out of either, nothing that loads a file */
const linkStr = s =>
  s.length <= 1500 && !/[<>{};\\@]|url\s*\(|image-set|src\s*\(|\/\*/i.test(s) ? s.replace(/"/g, "'") : null;
function linkVal(v, depth) {
  if (v === null || typeof v === 'boolean') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string') return linkStr(v);
  if (typeof v !== 'object' || depth > 3) return null;
  if (Array.isArray(v)) return v.slice(0, 50).map(x => linkVal(x, depth + 1));
  return linkObj(v, /^[A-Za-z][\w-]*$/, depth + 1);
}
/* a value that is refused is left out; an explicit null means "not set here, although the template sets it" */
function linkObj(o, key, depth = 0) {
  const out = {};
  if (o && typeof o === 'object' && !Array.isArray(o))
    for (const [k, v] of Object.entries(o).slice(0, 1500)) {
      if (!key.test(k) || k === 'constructor' || k.length > 80) continue;
      const c = linkVal(v, depth);
      if (c !== null || v === null) out[k] = c;
    }
  return out;
}
const linkVars = (o, ok) =>
  Object.fromEntries(
    Object.entries(linkObj(o, /^--[\w-]+$/)).filter(([n, v]) => ok(n) && (v === null || typeof v === 'string'))
  );
/* options: only known ones, numbers within their range, short texts */
function linkOpts(p) {
  const out = {};
  for (const [id, v] of Object.entries(linkObj(p, /^[A-Za-z]\w*$/))) {
    const o = OPTS.find(x => x.id === id);
    if (!o) continue;
    if (v === null) out[id] = null;
    else if (o.range) {
      if (typeof v === 'number') out[id] = Math.min(o.range[1], Math.max(o.range[0], v));
    } else if (o.params) {
      if (typeof v === 'object')
        out[id] = Object.fromEntries(
          o.params
            .filter(q => v[q[0]] != null)
            .map(q => [q[0], q[2] === 'text' ? String(v[q[0]]).slice(0, 24) : fxVal(id, v, q[0])])
        );
    } else if (v === true) out[id] = true;
  }
  return out;
}
const linkAreas = a =>
  Object.fromEntries(
    Object.entries(linkObj(a, /^[a-z]+$/)).filter(
      ([id, v]) => AREAS.some(x => x.id === id) && (v === null || typeof v === 'object')
    )
  );
async function readThemeLink(code) {
  if (code.length > LINK_MAX || !/^[\w-]+$/.test(code)) throw new Error('bad link');
  const o = JSON.parse(await inflate(unb64u(code)));
  if (!o || o.v !== 1) throw new Error('unknown version');
  const id = TEMPLATES.some(t => t[0] === o.t) ? o.t : null;
  if (o.t && !id) throw new Error('unknown template');
  const vid = id && typeof o.w === 'string' ? o.w : null;
  if (!o.b) return { id, vid, state: null };
  const ref = id
    ? await tplFull(id, vid)
    : { base: 'dark', byBase: {}, ov: {}, extra: {}, imp: {}, opts: {}, rules: '', areas: {}, imgs: {} };
  const rs = baseSets(ref),
    sets = {};
  for (const b of ['dark', 'light']) {
    const d = (o.s && o.s[b]) || {};
    const imp = linkObj(d.i, /^--[\w-]+$/);
    for (const n of Object.keys(imp)) imp[n] = imp[n] === null ? null : 1;
    sets[b] = {
      ov: patchObj(
        rs[b]?.ov,
        linkVars(d.o, n => BY[n])
      ),
      extra: patchObj(
        rs[b]?.extra,
        linkVars(d.e, () => true)
      ),
      imp: patchObj(rs[b]?.imp, imp)
    };
  }
  const base = o.b === 'light' ? 'light' : 'dark',
    other = base === 'dark' ? 'light' : 'dark';
  const hasOth = Object.keys(sets[other].ov).length || Object.keys(sets[other].extra).length;
  const okSeeds = Array.isArray(o.d) && o.d.length === 3 && o.d.every(x => /^#[0-9a-f]{6}$/i.test(x));
  const scale = +(o.f && o.f.scale);
  const areas = patchObj(ref.areas, linkAreas(o.a));
  /* a picture can only be one the template brings along */
  for (const [k, a] of Object.entries(areas)) if (a.mode === 'img' && !Object.hasOwn(ref.imgs, a.img)) delete areas[k];
  return {
    id,
    vid,
    state: {
      ...ref,
      ...sets[base],
      base,
      byBase: hasOth ? { [other]: sets[other] } : {},
      opts: patchObj(ref.opts, linkOpts(o.p)),
      areas,
      font: !('f' in o) ? ref.font : scale >= 50 && scale <= 200 ? { scale } : null,
      seeds: okSeeds ? o.d : 'd' in o ? null : ref.seeds || null
    }
  };
}
const isEmptyState = () =>
  ![S.ov, S.extra, S.byBase, S.areas].some(o => o && Object.keys(o).length) && !OPTS.some(isOn) && !S.rules.trim();
async function applyThemeLink(r) {
  if (r.id) await loadTemplate(r.id, r.vid);
  else snapshot();
  if (r.state) restore(JSON.stringify(r.state));
  S.tplOff = !r.id;
  applyAll();
  renderEl();
  renderFont();
  toast('Theme aus dem Link geladen.', 6000);
}
async function openThemeLink() {
  const m = location.hash.match(/^#theme=(.+)$/);
  if (!m) return;
  history.replaceState(null, '', location.pathname + location.search);
  let r;
  try {
    r = await readThemeLink(m[1]);
  } catch (e) {
    toast('Dieser Theme-Link ist unvollständig oder ungültig.', 8000);
    return;
  }
  if (isEmptyState() || tplIntact()) return applyThemeLink(r);
  dlg(
    `<div class="dh"><h2>Theme aus dem Link laden?</h2><button class="ib" data-l="no" aria-label="Schließen">×</button></div><p>Dein aktueller Stand wird vorher als Entwurf gesichert, damit nichts verloren geht.</p><p class="note" id="linkMsg" aria-live="polite"></p><div class="dbtns"><button class="btn" data-l="no">Abbrechen</button><button class="btn primary" data-l="yes">Sichern und laden</button></div>`,
    'linkdlg'
  ).onclick = e => {
    const a = e.target.closest('[data-l]')?.dataset.l;
    if (a === 'no') closeDlg();
    if (a !== 'yes') return;
    const when = new Date().toLocaleString(LANG === 'en' ? 'en-GB' : 'de-DE', {
      dateStyle: 'short',
      timeStyle: 'medium'
    });
    if (storeDraft(`${tr('Vor dem Link')} ${when}`) !== 'ok') {
      $('#linkMsg').textContent =
        'Sichern nicht vollständig möglich: Der Speicher des Browsers ist voll. Es wurde nichts geladen.';
      return;
    }
    closeDlg();
    applyThemeLink(r);
  };
}
addEventListener('hashchange', openThemeLink);
$('#mkLink').onclick = async () => {
  let r;
  try {
    r = await themeLink();
  } catch (e) {
    msg('Link konnte nicht erstellt werden.');
    return;
  }
  $('#linkUrl').value = r.url;
  $('#linkRow').hidden = false;
  $('#linkNote').innerHTML = [
    r.left.has('img') && 'Deine eigenen Bilder sind nicht im Link enthalten. Mit Bildern geht nur die ZIP.',
    r.left.has('css') && 'Eigene CSS-Regeln aus einem Import sind aus Sicherheitsgründen nicht im Link enthalten.',
    r.url.length > 2000 && 'Der Link ist lang. Manche Foren und Chats kürzen lange Links.'
  ]
    .filter(Boolean)
    .map(t => `<span>${t}</span>`)
    .join('<br>');
  $('#linkUrl').select();
  copy(r.url, 'Link');
};

/* --- How to install, shown after the download. Not modal: the studio stays usable --- */
const HKEY = 'ts-theme-studio-nohelp';
const EXT_DIR = /Mac/i.test(navigator.platform)
  ? '~/Library/Application Support/TeamSpeak/Default/extensions'
  : /Linux/i.test(navigator.platform)
    ? '~/.config/TeamSpeak/Default/extensions'
    : '%APPDATA%\\TeamSpeak\\Default\\extensions';
/* The client reads the row heights of the server tree only when the display size changes, not when the theme changes
   (reported for 6.0.0-beta5.2: community.teamspeak.com/t/66027). Can go once the client measures again by itself. */
const ROW_VARS = /--(channel-spacing|ts-tree-(channel|spacer)-height-default)\s*:/;
function ownRowHeights() {
  try {
    return pkgThemes().some(t => ROW_VARS.test(t.css()));
  } catch (e) {
    return false;
  }
}
function showInstall(force) {
  let off = false;
  try {
    off = localStorage.getItem(HKEY) === '1';
  } catch (e) {}
  if (off && !force) return;
  let d = $('#inst');
  if (!d) {
    d = document.createElement('section');
    d.id = 'inst';
    d.className = 'inst';
    d.setAttribute('aria-label', 'Theme installieren');
    document.body.appendChild(d);
    d.addEventListener('click', e => {
      const b = e.target.closest('[data-n]');
      if (b?.dataset.n === 'x') d.hidden = true;
      if (b?.dataset.n === 'cp')
        navigator.clipboard
          ?.writeText(EXT_DIR)
          .then(() => (b.textContent = 'Kopiert'))
          .catch(() => {});
    });
    d.addEventListener('change', e => {
      try {
        localStorage.setItem(HKEY, e.target.checked ? '1' : '');
      } catch (_) {}
    });
  }
  d.innerHTML = `<div class="dh"><h3>So kommt das Theme in den Client</h3><button class="x" data-n="x" aria-label="Schließen">×</button></div><ol><li><span>ZIP in diesen Ordner entpacken:</span><br><code data-noi18n>${esc(EXT_DIR)}</code> <button class="btn sm" data-n="cp">Pfad kopieren</button></li><li>Im Client unter „Erscheinungsbild“ das Benutzer-Theme einschalten.</li><li><span>Theme auswählen:</span> <b data-noi18n>${pkgThemes()
    .map(t => esc(t.name))
    .join(
      ', '
    )}</b></li></ol>${ownRowHeights() ? '<p class="ihint"><b>Channels überlappen nach dem Theme-Wechsel?</b> <span>Das ist ein Fehler im Client. Stell unter „Erscheinungsbild“ die „Anzeigengröße“ einmal um und wieder zurück oder starte den Client neu.</span></p>' : ''}<label><input type="checkbox"${off ? ' checked' : ''}> Nach dem Export nicht mehr zeigen</label>`;
  d.hidden = false;
}
$('#showInst').onclick = () => showInstall(true);

/* --- Several drafts as one package: each one becomes a theme of its own in the client --- */
/* identifiers allow letters only, so digits turn into letters to keep "Pack 1" and "Pack 2" apart */
const idLetters = s =>
  s
    .toLowerCase()
    .replace(/[äöüß]/g, c => ({ ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' })[c])
    .normalize('NFD')
    .replace(/\d/g, c => String.fromCharCode(97 + +c))
    .replace(/[^a-z]/g, '');
async function exportPack(name, entries) {
  const keys = new Set(),
    labels = new Set();
  const items = entries.map((x, i) => {
    let key = idLetters(x.name).slice(0, 20) || 'theme';
    while (keys.has(key)) key += idLetters(String(i));
    keys.add(key);
    const full = `${name} · ${x.name}`;
    let label = full.length <= 30 ? full : x.name.slice(0, 30).trimEnd();
    for (let n = 2; labels.has(label); n++) label = `${x.name.slice(0, 26).trimEnd()} (${n})`;
    labels.add(label);
    const o = JSON.parse(x.state),
      state = {};
    for (const k of STATE_KEYS) state[k] = o[k] ?? { font: null, rules: '' }[k] ?? (k === 'font' ? null : {});
    if (!o.rules) state.rules = '';
    state.imgs = Object.fromEntries(
      Object.entries(state.imgs).map(([k, v]) => [k, { ...v, file: `${key}-${v.file}` }])
    );
    return { label, key, state };
  });
  const id = idLetters(name).slice(0, 30);
  const keep = META_LOCK;
  META_LOCK = {
    ...metaVals(),
    fName: `Theme-Studio ${name}`,
    fId: `de.imscheinox.themestudio.paket.${id.length >= 3 ? id : id + 'pkt'}`
  };
  PACK = items;
  try {
    tab('exp');
    if (!(await exportZip())) throw new Error('export failed');
  } finally {
    PACK = null;
    META_LOCK = keep;
    renderExp();
  }
}

/* after all scripts have started */
setTimeout(() => {
  renderTplBar();
  openThemeLink();
});
