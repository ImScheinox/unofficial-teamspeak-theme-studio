// Unofficial TeamSpeak Theme Studio – capture of the client interface (Erfassung der Client-Oberfläche)
// In die DevTools-Konsole des TeamSpeak-Clients einfügen (Fenster tsui://default).
// Strg+Alt+H  Ansicht erfassen (mit Scroll-Positionen, Schaltern und Feldwerten)
// Strg+Alt+J  nächsten Datenblock kopieren (nur Ansichten, die noch nicht übertragen wurden, Blöcke bis 2 MB)
// Strg+Alt+A  beim nächsten Kopieren wieder alle Ansichten senden
// Strg+Alt+K  Blockzähler zurücksetzen
// Strg+Alt+D  alle erfassten Ansichten als Datei ts-capture.json speichern
// Strg+Alt+L  erfasste Ansichten löschen (Icons bleiben erhalten)
// Danach: python3 tools/merge_capture.py (siehe README)
(() => {
  const C = (window.__tsHtml = window.__tsHtml || { views: [], svgs: [], styles: null });
  C.sent = C.sent || 0;
  const svgIndex = new Map(C.svgs.map((s, i) => [s, i]));
  let chunk = 0, pack = null;
  const SIZE = 2000000;
  function note(t) {
    let d = document.getElementById('__tscap');
    if (!d) { d = document.createElement('div'); d.id = '__tscap'; d.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;background:#0C1326;color:#ffb020;font:600 13px Consolas,monospace;padding:6px 10px;border-radius:6px;border:1px solid #ffb020;pointer-events:none'; document.body.appendChild(d); }
    d.textContent = '[ts-cap] ' + t; d.style.display = 'block'; clearTimeout(note.t); note.t = setTimeout(() => (d.style.display = 'none'), 2200);
  }
  function capture() {
    const live = [...document.body.querySelectorAll('*')];
    const clone = document.body.cloneNode(true);
    const copy = [...clone.querySelectorAll('*')];
    if (copy.length === live.length) {
      for (let i = 0; i < live.length; i++) {
        const a = live[i], b = copy[i];
        if (a.scrollTop > 0) b.setAttribute('data-st', Math.round(a.scrollTop));
        if (a.scrollLeft > 0) b.setAttribute('data-sl', Math.round(a.scrollLeft));
        if (a instanceof HTMLInputElement) {
          if (a.type === 'checkbox' || a.type === 'radio') { if (a.checked) b.setAttribute('checked', ''); else b.removeAttribute('checked'); }
          else if (a.type !== 'password' && a.type !== 'file' && a.value) b.setAttribute('value', a.value);
        } else if (a instanceof HTMLTextAreaElement) { b.textContent = a.value; }
        else if (a instanceof HTMLOptionElement) { if (a.selected) b.setAttribute('selected', ''); }
      }
    }
    clone.querySelectorAll('script,#__tscap,#__tssnap,noscript,video,audio,iframe').forEach(n => n.remove());
    clone.querySelectorAll('input[type=password]').forEach(n => n.removeAttribute('value'));
    clone.querySelectorAll('canvas').forEach(n => { const s = document.createElement('div'); s.className = n.className; s.setAttribute('data-was', 'canvas'); s.style.cssText = n.style.cssText; n.replaceWith(s); });
    clone.querySelectorAll('img').forEach(n => { n.setAttribute('data-src-kind', /^data:/.test(n.src) ? 'data' : 'remote'); n.removeAttribute('src'); n.removeAttribute('srcset'); });
    clone.querySelectorAll('[style*="url("]').forEach(n => { n.style.backgroundImage = ''; n.setAttribute('data-had-bgimg', '1'); });
    clone.querySelectorAll('svg').forEach(s => {
      if (s.parentElement && s.parentElement.closest('svg')) return;
      const k = s.innerHTML;
      let i = svgIndex.get(k);
      if (i == null) { i = C.svgs.length; C.svgs.push(k); svgIndex.set(k, i); }
      s.innerHTML = ''; s.setAttribute('data-ic', i);
    });
    if (!C.styles) C.styles = [...document.querySelectorAll('style')].filter(s => s.textContent.length < 100000 || !/--tsv-font-color/.test(s.textContent)).map(s => s.textContent);
    C.views.push({
      n: C.views.length + 1, hash: location.hash, w: innerWidth, h: innerHeight, v: 3,
      html: clone.innerHTML, bodyClass: document.body.className, htmlClass: document.documentElement.className,
      rootStyle: document.documentElement.getAttribute('style') || '', bodyStyle: document.body.getAttribute('style') || ''
    });
    pack = null;
    note(`Ansicht ${C.views.length} erfasst · ${C.views.length - C.sent} neu`);
  }
  function build() {
    const json = JSON.stringify({ start: C.sent, views: C.views.slice(C.sent), svgs: C.svgs, styles: C.styles });
    return { json, total: Math.max(1, Math.ceil(json.length / SIZE)), upto: C.views.length };
  }
  function copyChunk() {
    if (!pack) { pack = build(); chunk = 0; }
    if (pack.upto === C.sent) { note('Keine neuen Ansichten. Strg+Alt+A sendet alle.'); return; }
    const part = `TSCAP3 ${chunk + 1}/${pack.total}\n` + pack.json.slice(chunk * SIZE, (chunk + 1) * SIZE);
    navigator.clipboard.writeText(part).then(() => {
      chunk++;
      if (chunk >= pack.total) { C.sent = pack.upto; note(`Letzter Teil ${chunk}/${pack.total} kopiert · alles übertragen`); pack = null; chunk = 0; }
      else note(`Teil ${chunk}/${pack.total} kopiert`);
    }).catch(() => note('Zwischenablage fehlgeschlagen'));
  }
  function download() {
    if (!C.views.length) { note('Noch keine Ansicht erfasst'); return; }
    const blob = new Blob([JSON.stringify({ start: 0, views: C.views, svgs: C.svgs, styles: C.styles })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ts-capture.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    note(`${C.views.length} Ansichten als Datei gespeichert`);
  }
  if (window.__tsCapKey) window.removeEventListener('keydown', window.__tsCapKey, true);
  window.__tsCapKey = e => {
    if (!(e.ctrlKey && e.altKey)) return;
    const k = e.key.toLowerCase();
    const stop = () => { e.preventDefault(); e.stopPropagation(); };
    if (k === 'h') { stop(); setTimeout(capture, 60); }
    else if (k === 'j') { stop(); copyChunk(); }
    else if (k === 'a') { stop(); C.sent = 0; pack = null; note('Nächstes Kopieren sendet alle Ansichten'); }
    else if (k === 'k') { stop(); chunk = 0; pack = null; note('Zähler zurückgesetzt'); }
    else if (k === 'd') { stop(); download(); }
    else if (k === 'l') { stop(); C.views = []; C.sent = 0; pack = null; note('Ansichten gelöscht'); }
  };
  window.addEventListener('keydown', window.__tsCapKey, true);
  console.log('%c[ts-cap v3] bereit: H erfassen · D als Datei speichern · J in Zwischenablage · A alle senden · K Zähler · L löschen (jeweils Strg+Alt)', 'color:#ffb020;font-weight:bold');
})();
