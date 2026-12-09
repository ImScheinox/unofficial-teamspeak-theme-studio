/* ===== Language: German (source) and English (translation of the displayed texts) ===== */
const LANG = (() => {
  try {
    const s = localStorage.getItem('ts-theme-studio-lang');
    if (s === 'de' || s === 'en') return s;
  } catch (e) {}
  return 'en';
})();
const I18N = JSON.parse(document.getElementById('i18n').textContent);
const I18N_TOK = /„[^“]+“|--[\w-]+|#[0-9a-fA-F]{3,8}\b|\d+(?:[.,]\d+)*|\b(?:Dark|Light)\b/g;
const i18nCache = new Map();
const I18N_REV = new Map();
for (const k in I18N) if (!k.includes('§') && !I18N_REV.has(I18N[k])) I18N_REV.set(I18N[k], k);
function trCore(k) {
  if (Object.prototype.hasOwnProperty.call(I18N, k)) return I18N[k];
  const toks = [];
  const n = k.replace(I18N_TOK, m => {
    toks.push(m);
    return '§';
  });
  if (n !== k && Object.prototype.hasOwnProperty.call(I18N, n)) {
    let i = 0;
    return I18N[n].replace(/§/g, () => {
      const t = toks[i++] ?? '';
      if (t[0] === '„') {
        const inner = t.slice(1, -1);
        return '“' + (trCore(inner) ?? inner) + '”';
      }
      if (/^\d+,\d+$/.test(t)) return t.replace(',', '.');
      return t;
    });
  }
  if (/^· /.test(k)) {
    const r = trCore(k.slice(2));
    return r == null ? null : '· ' + r;
  }
  /* composite texts: translate the parts one by one */
  if (/ · |: |, /.test(k)) {
    const parts = k.split(/( · |: |, )/);
    let ch = false;
    const out = parts.map(p => {
      if (/^( · |: |, )$/.test(p) || !p) return p;
      const r = trCore(p);
      if (r != null) {
        ch = true;
        return r;
      }
      return p;
    });
    if (ch) return out.join('');
  }
  return null;
}
function tr(s) {
  if (LANG !== 'en' || s == null) return s;
  s = String(s);
  const k = s.replace(/\s+/g, ' ').trim();
  if (!k || !/[A-Za-zÄÖÜäöüß]/.test(k)) return s;
  let r = i18nCache.get(k);
  if (r === undefined) {
    r = trCore(k);
    i18nCache.set(k, r);
  }
  if (r == null) return s;
  const lead = s.match(/^\s*/)[0],
    trail = s.match(/\s*$/)[0];
  return lead + r + trail;
}
const I18N_SKIP = 'script,style,.code,#outCss,#outPkg,textarea,[data-noi18n]';
function trNode(n) {
  if (n.nodeType === 3) {
    const p = n.parentElement;
    if (!p || p.closest(I18N_SKIP)) return;
    const v = n.nodeValue,
      t = tr(v);
    if (t !== v) n.nodeValue = t;
    return;
  }
  if (n.nodeType !== 1 || n.closest(I18N_SKIP)) return;
  for (const a of ['title', 'aria-label', 'placeholder']) {
    const v = n.getAttribute(a);
    if (v) {
      const t = tr(v);
      if (t !== v) n.setAttribute(a, t);
    }
  }
  if (n.tagName === 'OPTGROUP' && n.label) {
    const t = tr(n.label);
    if (t !== n.label) n.label = t;
  }
  for (const c of n.childNodes) trNode(c);
}
function i18nObserve(root) {
  new MutationObserver(ms => {
    for (const m of ms) {
      if (m.type === 'characterData') trNode(m.target);
      else if (m.type === 'attributes') trNode(m.target);
      else m.addedNodes.forEach(trNode);
    }
  }).observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['title', 'aria-label', 'placeholder']
  });
}
/* client replica: lives in a shadow DOM and needs its own observer */
function i18nRoot(root, body) {
  if (LANG !== 'en' || !root) return;
  trNode(body);
  if (!root.__i18n) {
    root.__i18n = 1;
    i18nObserve(root);
  }
}
function startI18n() {
  document.documentElement.lang = LANG;
  const b = $('#langBtn');
  if (b) {
    b.textContent = LANG === 'en' ? 'DE' : 'EN';
    b.title = LANG === 'en' ? 'Auf Deutsch umschalten' : 'Switch to English';
    b.setAttribute('aria-label', b.title);
    b.onclick = () => {
      try {
        saveNow();
        localStorage.setItem('ts-theme-studio-lang', LANG === 'en' ? 'de' : 'en');
      } catch (e) {}
      location.reload();
    };
  }
  if (LANG !== 'en') {
    document.title = 'Inoffizielles TeamSpeak Theme-Studio';
    return;
  }
  document.title = 'Unofficial TeamSpeak Theme Studio';
  trNode(document.body);
  i18nObserve(document.body);
  /* texts that never reach the DOM */
  const _c = window.confirm;
  window.confirm = m => _c(tr(m));
  const _p = window.prompt;
  window.prompt = (m, d) => _p(tr(m), d);
}
