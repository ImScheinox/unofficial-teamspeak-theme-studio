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
function snapshot() {
  hist.push(stateJ());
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
