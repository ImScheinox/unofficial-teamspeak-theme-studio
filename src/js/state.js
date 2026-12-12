/* ===== State ===== */
const KEY = 'ts-theme-studio-v1';
let S = { base: 'dark', ov: {}, extra: {}, imp: {}, opts: {}, rules: '', expert: false, meta: null };
try {
  const s = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (s && s.ov) S = Object.assign(S, s);
} catch (e) {}
S.imp = S.imp || {};
S.opts = S.opts || {};
S.rules = S.rules || '';
let hist = [],
  fut = [],
  selKey = null;
const saveNow = () => {
  clearTimeout(saveNow.t);
  saveNow.t = 0;
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...S, imgs: {} }));
    } catch (e2) {}
  }
};
const save = () => {
  clearTimeout(saveNow.t);
  saveNow.t = setTimeout(saveNow, 300);
};
addEventListener('pagehide', () => {
  if (saveNow.t) saveNow();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && saveNow.t) saveNow();
});
const stateJ = () =>
  JSON.stringify({
    base: S.base,
    byBase: S.byBase || {},
    ov: S.ov,
    extra: S.extra,
    imp: S.imp,
    opts: S.opts,
    rules: S.rules,
    areas: S.areas,
    imgs: S.imgs,
    font: S.font || null,
    seeds: S.seeds || null,
    stn: S.starterNotes || null,
    sth: S.starterHints || null
  });
/* Is the loaded template still unchanged? Switching between Dark and Light only swaps which set is active,
   so with values for both bases the order does not count. With one base it does: the other one is empty. */
function tplCanon(j) {
  const o = JSON.parse(j);
  const pick = x => ({ ov: x.ov || {}, extra: x.extra || {}, imp: x.imp || {} });
  const filled = x => Object.keys(x.ov).length || Object.keys(x.extra).length;
  const sets = { [o.base]: pick(o) };
  for (const [b, x] of Object.entries(o.byBase || {})) if (b !== o.base) sets[b] = pick(x);
  const both = ['dark', 'light'].every(b => sets[b] && filled(sets[b]));
  for (const b of Object.keys(sets)) if (b !== o.base && !filled(sets[b])) delete sets[b];
  return JSON.stringify({ ...o, ...pick({}), base: both ? null : o.base, byBase: null, sets: [sets.dark, sets.light] });
}
function tplIntact() {
  if (!S.tpl || !S.tpl.sig) return false;
  const j = stateJ();
  return S.tpl.sig === j || tplCanon(S.tpl.sig) === tplCanon(j);
}
/* an undo step also remembers which template was loaded, so undoing the loading brings back the old one */
const histStep = () => ({ j: stateJ(), tpl: S.tpl, off: S.tplOff });
function restoreStep(h) {
  S.tpl = h.tpl;
  S.tplOff = h.off;
  restore(h.j);
}
function snapshot() {
  hist.push(histStep());
  if (hist.length > 200) hist.shift();
  fut = [];
}
function restore(j) {
  const o = JSON.parse(j);
  if (o.base) S.base = o.base;
  S.byBase = o.byBase || {};
  S.font = o.font || null;
  S.seeds = o.seeds || null;
  S.starterNotes = o.stn || null;
  S.starterHints = o.sth || null;
  S.ov = o.ov;
  S.extra = o.extra;
  S.imp = o.imp || {};
  S.opts = o.opts || {};
  S.rules = o.rules || '';
  S.areas = o.areas || {};
  S.imgs = o.imgs || {};
  rerenderAreas();
  applyAll();
  renderAll();
  if ($('#p-x').classList.contains('on')) renderX();
  if ($('#p-simple').classList.contains('on')) {
    renderSimple();
    if (S.level === 'starter') renderStarter();
  }
}
