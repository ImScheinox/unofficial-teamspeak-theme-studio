/* ===== Import & checks ===== */
let LINT = null;
fetch('lint.json')
  .then(r => r.json())
  .then(j => {
    LINT = { used: new Set(j.used), cls: new Set(j.cls), dv: new Set(j.dv) };
    if ($('#p-exp').classList.contains('on')) renderExp();
  })
  .catch(() => {});
const HINT = {
  '--ts-chat-system-message-color': '--ts-chat-system-message-text-color',
  '--tsv-button-filled-hover-bg': '--tsv-button-hover-bg',
  '--tsv-contrast': '--tsv-contrast-bg',
  '--default-tsv-tint': '--tsv-tint',
  '--tsv-chat-link-color': null
};
const SHORTHAND = {
  '--tsv-separation-border': 1,
  '--tsv-separation-border-strong': 1,
  '--tsv-separation-border-thick': 1,
  '--tsv-context-menu-border': 1
};
function lev(a, b) {
  const m = a.length,
    n = b.length;
  if (Math.abs(m - n) > 4) return 99;
  const d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function nearest(n) {
  let best = null,
    bd = 4;
  for (const k of Object.keys(BY)) {
    const x = lev(n, k);
    if (x < bd) {
      bd = x;
      best = k;
    }
  }
  return best;
}
const lineAt = (t, i) => t.slice(0, i).split('\n').length;
function parseTheme(raw) {
  const issues = [],
    vars = [],
    rules = [];
  const t = raw.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
  let i = 0,
    depth = 0,
    start = 0,
    selStart = 0,
    sel = '';
  while (i < t.length) {
    const c = t[i];
    if (c === '{') {
      if (depth === 0) {
        sel = t.slice(selStart, i).trim();
        start = i + 1;
      }
      depth++;
    } else if (c === '}') {
      if (depth === 0) {
        issues.push({
          e: 1,
          m: `Überzählige schließende Klammer in Zeile ${lineAt(t, i)}. Der Client verwirft deshalb die Regel direkt danach. Beim Export entfernt.`
        });
        selStart = i + 1;
      } else {
        depth--;
        if (depth === 0) {
          const body = t.slice(start, i);
          const isRoot = /(^|,)\s*(html)?\s*:root\b/.test(sel) || /^\s*html\s*$/.test(sel);
          if (isRoot) {
            for (const m of body.matchAll(/(--[\w-]+)\s*:\s*([^;]*?)\s*(!important)?\s*(;|$)/g)) {
              if (m[2] !== '') vars.push({ n: m[1], v: m[2].trim(), imp: !!m[3], line: lineAt(t, start + m.index) });
            }
            const rest = body.replace(/--[\w-]+\s*:[^;]*;?/g, '').trim();
            if (rest) rules.push(`${sel}{${rest}}`);
          } else rules.push(`${sel}{${body.trim()}}`);
          selStart = i + 1;
        }
      }
    }
    i++;
  }
  if (depth > 0) issues.push({ e: 1, m: 'Es fehlt mindestens eine schließende Klammer am Ende der Datei.' });
  return { vars, rules, issues };
}
function lintTheme(p) {
  const out = [...p.issues];
  const defined = new Set(p.vars.map(v => v.n));
  const all = p.vars.map(v => v.v).join(' ') + ' ' + p.rules.join(' ');
  const referenced = new Set([...all.matchAll(/var\(\s*(--[\w-]+)/g)].map(m => m[1]));
  const seen = {};
  p.vars.forEach(v => {
    seen[v.n] = (seen[v.n] || 0) + 1;
  });
  Object.entries(seen)
    .filter(([, c]) => c > 1)
    .forEach(([n, c]) => out.push({ m: `<code>${esc(n)}</code> ist ${c}× gesetzt. Es gilt nur der letzte Wert.` }));
  for (const v of p.vars) {
    if (BY[v.n] || (LINT && LINT.used.has(v.n))) continue;
    if (referenced.has(v.n)) continue;
    const h = HINT[v.n] || nearest(v.n);
    out.push({
      e: 1,
      m: `<code>${esc(v.n)}</code> (Zeile ${v.line}) liest der Client nicht, die Zeile hat keine Wirkung.${h ? ` Gemeint ist vermutlich <code>${esc(h)}</code>.` : ''}`
    });
  }
  for (const r of referenced) {
    if (!defined.has(r) && !BY[r] && !(LINT && LINT.used.has(r)))
      out.push({
        e: 1,
        m: `<code>var(${esc(r)})</code> wird verwendet, ist aber nirgends definiert. Jede Variable, die darauf verweist, wird ungültig.`
      });
  }
  for (const v of p.vars) {
    if (SHORTHAND[v.n] && !/\b(solid|dashed|dotted|double|none|unset|inherit)\b/.test(v.v))
      out.push({
        e: 1,
        m: `<code>${esc(v.n)}</code> erwartet einen vollständigen Rahmen wie <code>1px solid #1D1F20</code>. Mit <code>${esc(v.v)}</code> wird kein Rahmen gezeichnet.`
      });
  }
  if (
    p.vars.some(v => v.n === '--tsv-chat-link-color') &&
    !defined.has('--md-link') &&
    (() => {
      const g = n => {
        const v = p.vars.filter(x => x.n === n).pop();
        return v && v.v.trim().toLowerCase();
      };
      const l = g('--tsv-chat-link-color');
      return l !== (g('--tsv-tint2') || g('--tsv-tint'));
    })()
  )
    out.push({
      m: 'Links: <code>--tsv-chat-link-color</code> färbt Links in Nachrichten. Markdown-Links im Editor nutzen <code>--md-link</code>. Setz beide, damit alle Links gleich aussehen.'
    });
  const js = p.rules.join('\n');
  if (LINT) {
    for (const h of new Set([...js.matchAll(/data-v-([0-9a-f]{8})/g)].map(m => m[1])))
      if (!LINT.dv.has(h))
        out.push({
          e: 1,
          m: `Selektor mit <code>[data-v-${esc(h)}]</code> greift nicht mehr: Diese Vue-Kennung ändert sich mit jedem Build. Nur Klassen verwenden.`
        });
    const sels = p.rules.map(r => r.slice(0, r.indexOf('{'))).join(' ');
    const miss = [...new Set([...sels.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1]))].filter(
      c => /^(ts|tsv|is|has|md|cm)-|^(mention|spoiler|multiselect)/.test(c) && !LINT.cls.has(c)
    );
    if (miss.length)
      out.push({
        m: `${miss.length} Klasse${miss.length > 1 ? 'n gibt' : ' gibt'} es im aktuellen Client nicht (mehr): ${miss
          .slice(0, 12)
          .map(c => `<code>.${esc(c)}</code>`)
          .join(', ')}${miss.length > 12 ? ' …' : ''}.`
      });
  } else out.push({ m: 'Klassen- und Selektorprüfung lädt noch …' });
  return out;
}
function lintHtml(list, title) {
  const e = list.filter(x => x.e).length;
  if (!list.length) return `<div class="lint ok"><h4>${esc(title)}: keine Probleme gefunden</h4></div>`;
  return `<div class="lint"><h4>${esc(title)}: ${e} Fehler, ${list.length - e} Hinweis${list.length - e === 1 ? '' : 'e'}</h4><ul>${list.map(x => `<li class="${x.e ? 'e' : ''}">${x.m}</li>`).join('')}</ul></div>`;
}
$('#importBtn').onclick = () => {
  $('#impMsg').textContent = '';
  $('#impLint').innerHTML = '';
  $('#impDlg').showModal();
};
$('#impCancel').onclick = () => $('#impDlg').close();
$('#impFile').addEventListener('change', async e => {
  const f = e.target.files[0];
  if (!f) return;
  $('#impText').value = await f.text();
  $('#impCheck').click();
});
$('#impCheck').onclick = () => {
  const p = parseTheme($('#impText').value);
  $('#impLint').innerHTML = lintHtml(lintTheme(p), `${p.vars.length} Variablen, ${p.rules.length} Regeln`);
};
$('#impGo').onclick = () => {
  const p = parseTheme($('#impText').value);
  if (!p.vars.length && !p.rules.length) {
    $('#impMsg').textContent = 'Nichts gefunden.';
    return;
  }
  snapshot();
  let a = 0,
    b = 0;
  p.vars.forEach(({ n, v, imp }) => {
    if (BY[n]) {
      S.ov[n] = v;
      a++;
    } else {
      S.extra[n] = v;
      b++;
    }
    if (imp) S.imp[n] = 1;
  });
  S.rules = p.rules.join('\n');
  S.tplOff = true;
  applyAll();
  renderAll();
  renderEl();
  $('#impDlg').close();
  tab('exp');
  msg(`${a} Client-Variablen, ${b} eigene Variablen und ${p.rules.length} Regeln übernommen.`);
};
