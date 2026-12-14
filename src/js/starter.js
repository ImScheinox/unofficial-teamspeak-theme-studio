/* ===== Starter mode: three colors, everything else is derived ===== */
const okOf = hex => lch(toLab(hexRgb(hex)));
function okHex([L, C, h]) {
  L = Math.max(0, Math.min(1, L));
  let c = Math.max(0, C);
  for (let i = 0; i < 60 && !inGamut(unlch([L, c, h])); i++) c *= 0.9;
  if (!inGamut(unlch([L, c, h]))) c = 0;
  return rgbStr(fromLab(unlch([L, c, h])), 1);
}
const lumHex = h => relLum(hexRgb(h));
const crHex = (a, b) => {
  const x = lumHex(a),
    y = lumHex(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const mixHex = (a, b, t) => {
  const A = toLab(hexRgb(a)),
    B = toLab(hexRgb(b));
  return rgbStr(fromLab(A.map((v, i) => v + (B[i] - v) * t)), 1);
};
const hueDist = (a, b) => {
  let d = Math.abs(a - b) % (2 * Math.PI);
  return ((d > Math.PI ? 2 * Math.PI - d : d) * 180) / Math.PI;
};
/* finds the smallest lightness change that satisfies all contrast conditions; hue and chroma stay */
function fitL(hex, refs) {
  if (refs.every(([r, m]) => crHex(hex, r) >= m)) return { hex, moved: false };
  const o = okOf(hex);
  let best = null,
    bd = 9;
  for (let L = 0; L <= 1.0001; L += 0.0025) {
    const c = okHex([L, o[1], o[2]]);
    if (refs.every(([r, m]) => crHex(c, r) >= m)) {
      const d = Math.abs(L - o[0]);
      if (d < bd) {
        bd = d;
        best = c;
      }
    }
  }
  return best ? { hex: best, moved: true } : null;
}
function origRoles(b) {
  const keep = S.base;
  S.base = b;
  const o = {};
  ROLES.forEach(r => {
    const p = parseRgb(baseResolved(r.vars[0]));
    o[r.id] = p ? rgbStr(p.c, 1) : '#808080';
    o[r.id + '_a'] = p ? p.a : 1;
  });
  S.base = keep;
  return o;
}
const ORIGR = {};
const origR = b => ORIGR[b] || (ORIGR[b] = origRoles(b));
const SEED_ORIG = { dark: ['#2B3346', '#1588FA', '#FFFFFF'] };
function pickBase(bg, font) {
  const L = okOf(bg)[0];
  if (L < 0.45) return 'dark';
  if (L > 0.6) return 'light';
  return okOf(font)[0] > L ? 'dark' : 'light';
}
function deriveFromSeeds(bg, accent, font, forceBase) {
  bg = bg.toUpperCase();
  accent = accent.toUpperCase();
  font = font.toUpperCase();
  const notes = [],
    hints = [],
    base = forceBase || pickBase(bg, font),
    O = origR(base);
  if (base === 'dark' && SEED_ORIG.dark.join() === [bg, accent, font].join())
    return {
      base,
      c: null,
      notes: [],
      hints: ['Das sind die Originalfarben: das Studio nutzt das unveränderte Original-Theme.']
    };
  const ob = okOf(O.bg),
    bg0 = bg;
  let sb = okOf(bg),
    tinted = sb[1] > 0.012;
  const SURF = ['shaded', 'chrome', 'contrast', 'sep', 'ctx', 'remote', 'self'];
  const d = {};
  SURF.forEach(id => (d[id] = okOf(O[id])[0] - ob[0]));
  /* surface ladder: same steps as the original; compressed or mirrored upwards for very dark backgrounds */
  const ladder = ['shaded', 'chrome', 'contrast', 'sep', 'ctx'];
  const minD = Math.min(...ladder.map(k => d[k]));
  let k = 1,
    flip = false;
  if (sb[0] + minD < 0.05) {
    k = (sb[0] - 0.05) / -minD;
    if (k < 0.5) {
      flip = true;
      notes.push(
        'Der Hintergrund ist sehr dunkel. Leisten und Flächen werden deshalb etwas heller statt dunkler abgestuft.'
      );
    }
  }
  if (sb[0] + Math.max(...ladder.map(x => d[x])) > 0.995 && !flip) k = Math.min(k, 1);
  const surf = id => {
    const o = okOf(O[id]);
    let dl = d[id] * (flip ? -0.8 : k);
    let L = sb[0] + dl;
    const C = Math.min(0.06, ob[1] > 0.012 ? (sb[1] * o[1]) / ob[1] : sb[1]);
    const h = tinted ? sb[2] + (ob[1] > 0.012 && o[1] > 0.012 ? o[2] - ob[2] : 0) : o[2];
    return okHex([L, tinted ? C : Math.min(C, sb[1]), h]);
  };
  let c, ctxFlat, fr;
  /* if the background is so mid-toned that no text color is readable on all surfaces, it is shifted step by step towards the base */
  for (let step = 0; step < 40; step++) {
    c = { bg };
    ladder.forEach(id => (c[id] = surf(id)));
    ctxFlat = (() => {
      const f = hexRgb(c.ctx),
        g = hexRgb(bg),
        a = O.ctx_a;
      return rgbStr(
        f.map((v, i) => Math.round(v * a + g[i] * (1 - a))),
        1
      );
    })();
    fr = fitL(font, [
      [bg, 4.5],
      [c.shaded, 4.5],
      [c.chrome, 4.5],
      [ctxFlat, 4.5]
    ]);
    if (fr) break;
    bg = okHex([sb[0] + (base === 'dark' ? -0.02 : 0.02), sb[1], sb[2]]);
    sb = okOf(bg);
  }
  if (bg !== bg0)
    notes.push(
      `Hintergrund ${base === 'dark' ? 'abgedunkelt' : 'aufgehellt'} (${bg0} → ${bg}), weil sonst keine Schriftfarbe auf allen Flächen lesbar wäre.`
    );
  /* if the fitted text color does not match the base (light text on Light), derive again with the other base */
  if (!forceBase && fr && (base === 'light') === okOf(fr.hex)[0] > okOf(bg)[0])
    return deriveFromSeeds(bg0, accent, font, base === 'light' ? 'dark' : 'light');
  if (!fr) {
    c.font = okOf(bg)[0] < 0.5 ? '#FFFFFF' : '#111111';
    notes.push('Die Schrift wurde für die Lesbarkeit durch ' + c.font + ' ersetzt.');
  } else {
    c.font = fr.hex;
    if (fr.moved)
      notes.push(
        `Schrift ${okOf(font)[0] > okOf(c.font)[0] ? 'abgedunkelt' : 'aufgehellt'} (${font} → ${c.font}), damit sie auf allen Flächen lesbar bleibt.`
      );
  }
  /* secondary text: same mix between text and background as in the original */
  const of = okOf(O.font)[0],
    os = okOf(O.sub)[0];
  const t = Math.max(0.2, Math.min(0.75, (of - os) / (of - ob[0] || 1)));
  let sub = mixHex(c.font, bg, t);
  const sr = fitL(sub, [
    [bg, 3],
    [c.shaded, 3]
  ]);
  c.sub = sr ? sr.hex : mixHex(c.font, bg, 0.3);
  /* accent */
  const ar = fitL(accent, [[bg, 3]]);
  c.accent = ar ? ar.hex : accent;
  if (ar && ar.moved)
    notes.push(
      `Akzent ${okOf(c.accent)[0] > okOf(accent)[0] ? 'aufgehellt' : 'abgedunkelt'} (${accent} → ${c.accent}), damit Links und Markierungen auf dem Hintergrund sichtbar sind.`
    );
  {
    /* buttons: the gradient is derived from the accent, the label uses the text color */
    const keep = S.base;
    S.base = base;
    const tdef = parseRgb(baseResolved('--tsv-tint')),
      bdef = baseResolved('--tsv-button-filled-bg');
    S.base = keep;
    const stops = (String(bdef).match(/rgba?\([^)]*\)/g) || [])
      .map(m => {
        const v = shift(c.accent, tdef, m);
        const q = v && (v[0] === '#' ? { c: hexRgb(v) } : parseRgb(v));
        return q ? rgbStr(q.c, 1) : null;
      })
      .filter(Boolean);
    if (stops.length && Math.min(...stops.map(s => crHex(c.font, s))) < 3)
      hints.push(
        'Auf Buttons ist die Schrift wenig kontrastreich zum Akzent. Ein dunklerer oder kräftigerer Akzent macht Button-Texte besser lesbar.'
      );
  }
  /* message bubbles: own ones tinted with the accent, others one step apart */
  const selfBase = surf('self');
  c.self = (fitL(mixHex(selfBase, c.accent, 0.22), [[c.font, 4.5]]) || { hex: selfBase }).hex;
  const rm = fitL(surf('remote'), [
    [c.font, 4.5],
    [c.accent, 3]
  ]);
  c.remote = (rm || fitL(surf('remote'), [[c.font, 4.5]]) || { hex: surf('remote') }).hex;
  if (!rm) hints.push('Links in fremden Nachrichten heben sich kaum ab. Ein hellerer oder dunklerer Akzent hilft.');
  /* status: hue stays, only lightness is adjusted */
  const ah = okOf(c.accent),
    near = [];
  [
    ['online', 'Online'],
    ['away', 'Abwesend'],
    ['error', 'Fehler']
  ].forEach(([id, l]) => {
    const r = fitL(O[id], [[bg, 3]]);
    c[id] = r ? r.hex : O[id];
    const so = okOf(O[id]);
    if (ah[1] > 0.05 && hueDist(ah[2], so[2]) < 20 && so[1] > 0.05) near.push(l);
  });
  if (near.length)
    hints.push(
      `Der Akzent ähnelt der Statusfarbe „${near.join('“, „')}“. Präsenz-Punkte und Buttons sind dann schwerer zu unterscheiden.`
    );
  return { base, c, notes, hints };
}
/* Complete templates (colors, shapes, rules and textures) in templates/ */
/* id, display name, identifier part (letters and dots only), three swatch colors */
const TEMPLATES = [
  ['minecraft-grass', 'minecraft.grass', 'minecraft.grass', '#2B2A27', '#5EA33A', '#79553A'],
  ['minecraft-wood', 'minecraft.wood', 'minecraft.wood', '#2B2A27', '#5EA33A', '#A2804E'],
  ['cyberpunk-neon', 'cyberpunk.neon', 'cyberpunk.neon', '#0D0B18', '#FF2E88', '#00F0FF'],
  ['cyberpunk-2077', 'cyberpunk.2077', 'cyberpunk.nightcity', '#0A0A0C', '#FCEE0A', '#02D7F2'],
  ['league-gold', 'league.gold', 'league.gold', '#091428', '#C8AA6E', '#0AC8B9'],
  ['league-graffiti', 'league.graffiti', 'league.graffiti', '#120A1E', '#FF3DA8', '#3FD0FF'],
  ['phoenix', 'phoenix', 'phoenix', '#313338', '#5865F2', '#DBDEE1'],
  ['mocha', 'mocha', 'mocha', '#231B16', '#D9A066', '#EED9C4'],
  ['catppuccin', 'catppuccin', 'catppuccin', '#1E1E2E', '#CBA6F7', '#F5C2E7'],
  ['steam', 'steam', 'steam', '#1B2838', '#66C0F4', '#527A12'],
  ['factorio', 'factorio', 'factorio', '#313031', '#FF9F1B', '#8E8E8E'],
  ['hades', 'hades', 'hades', '#160B0C', '#E3B25C', '#B8261C'],
  ['christmas', 'xmas', 'xmas', '#0F2A1D', '#E6B85C', '#C8102E'],
  ['splatoon', 'splatoon', 'splatoon', '#1B1824', '#FF8A1F', '#3D5BFF'],
  ['counter-strike-2', 'counter-strike.2', 'counterstrike', '#14181E', '#DE9B35', '#5D79AE'],
  ['windows-xp', 'windows.xp', 'windowsxp', '#ECE9D8', '#0054E3', '#3C9B3C'],
  ['teamspeak-3', 'teamspeak.3', 'teamspeak.classic', '#F0F0F0', '#1E70B0', '#1C3F6E'],
  ['liquid-glass', 'liquid.glass', 'liquid.glass', '#101432', '#0A84FF', '#BF5AF2']
];
const TPL_GROUPS = [
  [
    'cyberpunk',
    [
      ['cyberpunk-2077', '2077'],
      ['cyberpunk-neon', 'Neon']
    ]
  ],
  [
    'league',
    [
      ['league-gold', 'Gold'],
      ['league-graffiti', 'Graffiti']
    ]
  ],
  [
    'minecraft',
    [
      ['minecraft-grass', 'Grass'],
      ['minecraft-wood', 'Wood']
    ]
  ]
];
const TPL_CACHE = {};
async function tplText(id) {
  if (!TPL_CACHE[id]) {
    const r = await fetch(`templates/${id}.json`);
    if (!r.ok) throw new Error(r.status);
    TPL_CACHE[id] = await r.text();
  }
  return TPL_CACHE[id];
}
const tplGroup = () => tplIntact() && S.tpl.group && TPL_GROUPS.find(g => g[0] === S.tpl.group);
function tplCards() {
  const seen = new Set();
  return TEMPLATES.flatMap(t => {
    const g = TPL_GROUPS.find(x => x[1].some(m => m[0] === t[0]));
    if (!g) return [[t[0], t[1], t.slice(3)]];
    if (seen.has(g[0])) return [];
    seen.add(g[0]);
    const f = TEMPLATES.find(x => x[0] === g[1][0][0]);
    return [[f[0], g[0], f.slice(3), [g[0], ...g[1].map(m => m[0])].join(' ')]];
  });
}
function renderTplSub() {
  const box = $('#tplSub');
  if (!box) return;
  const tp = S.tpl;
  const grp = tp && tp.group && TPL_GROUPS.find(g => g[0] === tp.group);
  const tv = tp && !grp && tp.variants;
  const items = grp
    ? grp[1].map(([tid, lab]) => [tid, '', lab, tid === tp.member])
    : tv
      ? [[tp.src, '', tv.main, !tp.variant], ...tv.list.map(v => [tp.src, v.id, v.name, tp.variant === v.id])]
      : [];
  const card = grp ? grp[1][0][0] : tv ? tp.src : null;
  $$('#starterBox .presets:not(.tplSub) [data-tpl]').forEach(b => b.classList.toggle('on', b.dataset.tpl === card));
  box.hidden = !items.length;
  box.innerHTML =
    (items.length ? `<span>${esc(tp.name)}</span>` : '') +
    items
      .map(
        ([tid, vid, lab, on]) =>
          `<button data-tpl="${tid}"${vid ? ` data-tv="${vid}"` : ''} class="${on ? 'on' : ''}" title="Variante laden">${esc(lab)}</button>`
      )
      .join('');
}
async function loadTemplate(id, vid) {
  try {
    const t = await tplText(id);
    const tj = JSON.parse(t);
    const v = vid && tj.variants && tj.variants.list.find(x => x.id === vid);
    snapshot();
    restore(v ? JSON.stringify({ ...tj, ov: { ...tj.ov, ...v.ov }, rules: `${tj.rules || ''}\n\n${v.rules}` }) : t);
    const tp = TEMPLATES.find(x => x[0] === id);
    const grp = TPL_GROUPS.find(g => g[1].some(x => x[0] === id));
    /* remember the loaded template so the automatic export keeps its name until something is changed */
    S.tpl = grp
      ? { name: grp[0], id: grp[0], sig: stateJ(), group: grp[0], member: id, author: tj.author || null }
      : {
          name: tp[1],
          id: tp[2],
          sig: stateJ(),
          src: id,
          variants: tj.variants || null,
          variant: v ? v.id : null,
          author: tj.author || null
        };
    S.tplOff = false;
    queueTplBar();
    renderTplSub();
    save();
  } catch (e) {
    msg2('Vorlage konnte nicht geladen werden.');
  }
}
const SEED_SUGG = [
  ['Original', '#2B3346', '#1588FA', '#FFFFFF'],
  ['Mitternacht', '#10151F', '#7C5CFF', '#ECEEF5'],
  ['Graphit', '#2A2A2D', '#FF7A1A', '#F2F2F2'],
  ['Wald', '#1F2A24', '#3ECF8E', '#E9F2EC'],
  ['Bordeaux', '#2A1C22', '#E0457B', '#F6ECEF'],
  ['Ozean', '#0F2230', '#22B8CF', '#E6F4F7'],
  ['Schwarz', '#0A0A0A', '#4F8CFF', '#F0F0F0'],
  ['Hell', '#F5F6F8', '#4C8DF6', '#1D2330']
];
/* rolls new colours; locked ones keep their exact value, so a roll that would have to correct them does not count */
function diceSeeds(lock = [], cur = []) {
  let s;
  const any = lock.some(Boolean);
  for (let i = 0; i < (any ? 60 : 12); i++) {
    s = dice1(lock, cur);
    if (any) {
      const c = deriveFromSeeds(...s).c;
      if (c && ['bg', 'accent', 'font'].some((k, j) => lock[j] && c[k].toUpperCase() !== s[j].toUpperCase())) continue;
    }
    if (!deriveFromSeeds(...s).hints.length) break;
  }
  return s;
}
function dice1(lock = [], cur = []) {
  const R = (a, b) => a + Math.random() * (b - a),
    lb = lock[0] && okOf(cur[0]),
    h = lb && lb[1] > 0.005 ? lb[2] : R(0, 2 * Math.PI),
    dark = lock[0] ? pickBase(cur[0], cur[2]) === 'dark' : lock[2] ? okOf(cur[2])[0] > 0.5 : Math.random() < 0.75;
  const bg = lock[0] ? cur[0] : okHex(dark ? [R(0.16, 0.33), R(0.01, 0.05), h] : [R(0.94, 0.985), R(0.005, 0.02), h]);
  const ah = h + (Math.random() < 0.5 ? R(2.1, 4.2) : R(-0.6, 0.6));
  const accent = lock[1] ? cur[1] : okHex([dark ? R(0.6, 0.72) : R(0.62, 0.7), R(0.13, 0.2), ah]);
  const font = lock[2] ? cur[2] : okHex(dark ? [R(0.93, 0.99), R(0, 0.015), h] : [R(0.18, 0.28), R(0, 0.02), h]);
  const r = deriveFromSeeds(bg, accent, font);
  return r.c ? ['bg', 'accent', 'font'].map((k, i) => (lock[i] ? cur[i] : r.c[k])) : [bg, accent, font];
}
function starterSeeds() {
  if (S.seeds) return S.seeds;
  const g = id => roleHex(ROLES.find(r => r.id === id)).toUpperCase();
  return [g('bg'), g('accent'), g('font')];
}
function applyStarter(seeds, { commit = true } = {}) {
  if (commit) snapshot();
  S.seeds = seeds.map(x => x.toUpperCase());
  const res = deriveFromSeeds(...S.seeds);
  const roleVars = new Set(ROLES.flatMap(r => r.vars));
  if (res.base !== S.base) {
    const keep = {};
    Object.keys(S.ov).forEach(n => {
      if (!roleVars.has(n)) keep[n] = S.ov[n];
    });
    const old = S.base;
    switchBase(res.base, { silent: true });
    const ob = S.byBase[old];
    if (ob) {
      roleVars.forEach(n => delete ob.ov[n]);
      Object.keys(keep).forEach(n => delete ob.ov[n]);
      if (!Object.keys(ob.ov).length && !Object.keys(ob.extra || {}).length) delete S.byBase[old];
    }
    Object.assign(S.ov, keep);
  }
  roleVars.forEach(n => delete S.ov[n]);
  if (res.c) ROLES.forEach(r => res.c[r.id] && applyRole(r, res.c[r.id], { commit: false }));
  S.starterNotes = res.notes;
  S.starterHints = res.hints;
  applyAll();
  refreshRows();
  renderStarter(true);
}
function lvl() {
  try {
    return localStorage.getItem('ts-theme-studio-level');
  } catch (e) {
    return null;
  }
}
function setLvl(v) {
  try {
    localStorage.setItem('ts-theme-studio-level', v);
  } catch (e) {}
  S.level = v;
  const p = $('#p-simple');
  p.classList.toggle('lv-starter', v === 'starter');
  $$('#lvlSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lv === v));
  $('#simpleDesc').textContent =
    v === 'starter'
      ? 'Wähl drei Farben. Alles andere leitet das Studio daraus ab, inklusive Abstufungen, Statusfarben und Lesbarkeit.'
      : 'Wähl ein paar Grundfarben. Alle übrigen Farben des Clients leitet das Studio daraus ab und behält dabei die Abstufungen des Original-Themes. Ein Klick in die Nachbildung zeigt, welche Farbe dort wirkt. Für jede einzelne Variable: Expertenmodus.';
  if (v === 'starter') renderStarter();
  else renderSimple();
}
const SEED_L = [
  ['Hintergrund', 'Fenster, Server-Baum, Chat'],
  ['Akzent', 'Buttons, Links, Schalter, Markierungen'],
  ['Schrift', 'Text und Symbole']
];
function renderStarter(onlyResult) {
  const box = $('#starterBox');
  if (!box) return;
  const sd = starterSeeds();
  if (!onlyResult || !box.firstChild) {
    box.innerHTML = `<div class="seeds">${sd.map((h, i) => `<div class="role seed" data-s="${i}"><label class="vsw" title="Farbe wählen"><i style="background:${h}"></i><input type="color" value="${h.toLowerCase()}" data-sa="pick" aria-label="${SEED_L[i][0]}"></label><div><b>${SEED_L[i][0]}</b><small>${SEED_L[i][1]}</small></div><button class="slock" data-sl="${i}" aria-pressed="${!!S.seedLock?.[i]}" title="Beim Würfeln behalten" aria-label="Beim Würfeln behalten">${S.seedLock?.[i] ? '🔒' : '🔓'}</button><span></span><input type="text" data-sa="hex" value="${h}" aria-label="Hex-Wert ${SEED_L[i][0]}" spellcheck="false"></div>`).join('')}</div>
  <p class="gh">Ideen</p><div class="presets">${SEED_SUGG.map(
    (s, i) =>
      `<button data-sg="${i}" title="${esc(s[0])} übernehmen"><i>${s
        .slice(1)
        .map(c => `<b style="background:${c}"></b>`)
        .join('')}</i>${esc(s[0])}</button>`
  ).join('')}<button data-sg="dice" title="Zufällige, gut lesbare Kombination">🎲 Würfeln</button></div>
  <p class="gh">Vorlagen</p><div class="presets">${tplCards()
    .map(
      ([id, lab, sw, al]) =>
        `<button data-tpl="${id}"${al ? ` data-alias="${al}"` : ''} title="Komplettes Theme mit Texturen laden"><i>${sw
          .map(c => `<b style="background:${c}"></b>`)
          .join('')}</i>${esc(lab)}</button>`
    )
    .join('')}</div><div class="presets tplSub" id="tplSub" hidden></div>
  <div id="stNotes"></div><p class="gh">Daraus abgeleitet</p><div class="stRes" id="stRes"></div>
  <p class="note">Passt fast? Unter „Alle Grundfarben“ kannst du jede der 14 Farben einzeln nachjustieren. Die drei Farben hier bleiben dabei Ausgangspunkt.</p><button class="btn" id="stMore">Mehr einstellen</button>`;
  } else
    box.querySelectorAll('.seed').forEach((el, i) => {
      el.querySelector('.vsw i').style.background = sd[i];
      const p = el.querySelector('[data-sa=pick]');
      if (document.activeElement !== p) p.value = sd[i].toLowerCase();
      const t = el.querySelector('[data-sa=hex]');
      if (document.activeElement !== t) t.value = sd[i];
    });
  const n = S.starterNotes || [],
    hn = S.starterHints || [];
  $('#stNotes').innerHTML =
    (n.length
      ? n.map(x => `<p class="note stn">${esc(x)}</p>`).join('')
      : S.seeds
        ? '<p class="note okc">Alle Kontraste passen, nichts musste korrigiert werden.</p>'
        : '') + hn.map(x => `<p class="note sth">${esc(x)}</p>`).join('');
  $('#stRes').innerHTML = ROLES.map(r => {
    const hx = roleHex(r);
    return `<span title="${esc(r.l)}: ${hx.toUpperCase()}"><b style="background:${hx}"></b>${esc(r.l)}</span>`;
  }).join('');
  renderTplSub();
}
let seedDrag = false;
$('#p-simple').addEventListener('input', e => {
  const el = e.target.closest('.seed');
  if (!el || e.target.dataset.sa !== 'pick') return;
  if (!seedDrag) {
    snapshot();
    seedDrag = true;
  }
  /* Colour pickers can fire several times per frame while dragging; only the latest value matters */
  seedPend = [+el.dataset.s, e.target.value];
  if (!seedRaf)
    seedRaf = requestAnimationFrame(() => {
      seedRaf = 0;
      const sd = starterSeeds().slice();
      sd[seedPend[0]] = seedPend[1];
      applyStarter(sd, { commit: false });
    });
});
let seedPend = null,
  seedRaf = 0;
$('#p-simple').addEventListener('change', e => {
  seedDrag = false;
  const el = e.target.closest('.seed');
  if (!el || e.target.dataset.sa !== 'hex') return;
  let v = e.target.value.trim();
  if (/^[0-9a-f]{6}$/i.test(v)) v = '#' + v;
  if (!/^#[0-9a-f]{6}$/i.test(v)) {
    e.target.style.borderColor = 'var(--warn)';
    return;
  }
  e.target.style.borderColor = '';
  const sd = starterSeeds().slice();
  sd[+el.dataset.s] = v;
  applyStarter(sd);
});
$('#p-simple').addEventListener('click', e => {
  const lv = e.target.closest('[data-lv]');
  if (lv) {
    setLvl(lv.dataset.lv);
    return;
  }
  const tp = e.target.closest('[data-tpl]');
  if (tp) {
    loadTemplate(tp.dataset.tpl, tp.dataset.tv);
    return;
  }
  const sl = e.target.closest('[data-sl]');
  if (sl) {
    const i = +sl.dataset.sl;
    S.seedLock = [0, 1, 2].map(k => !!S.seedLock?.[k] !== (k === i));
    sl.setAttribute('aria-pressed', S.seedLock[i]);
    sl.textContent = S.seedLock[i] ? '🔒' : '🔓';
    save();
    return;
  }
  const sg = e.target.closest('[data-sg]');
  if (sg) {
    const lock = S.seedLock || [],
      dice = sg.dataset.sg === 'dice';
    if (dice && lock.filter(Boolean).length === 3) {
      toast('Alle drei Farben sind gesperrt. Entsperre mindestens eine zum Würfeln.', 5000);
      return;
    }
    applyStarter(dice ? diceSeeds(lock, starterSeeds()) : SEED_SUGG[+sg.dataset.sg].slice(1));
    return;
  }
  if (e.target.id === 'stMore') setLvl('simple');
});
function flashRoles(k) {
  const vars = new Set([...(EL[k]?.[2] || [])]);
  const hits = ROLES.filter(
    r =>
      r.vars.some(n => vars.has(n)) ||
      [...vars].some(v => {
        const raw = baseRaw(v) || '';
        return r.vars.slice(0, 1).some(p => raw.includes(p));
      })
  );
  $$('.role.flash').forEach(x => x.classList.remove('flash'));
  hits.forEach(r => $(`.role[data-r="${r.id}"]`)?.classList.add('flash'));
  const first = hits[0] && $(`.role[data-r="${hits[0].id}"]`);
  first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  msg2(
    hits.length ? `${EL[k][0]}: ${hits.map(r => r.l).join(', ')}` : `${EL[k][0]}: im Expertenmodus einzeln einstellbar`
  );
  setTimeout(() => $$('.role.flash').forEach(x => x.classList.remove('flash')), 2200);
}
const QUICK = [
  ['--tsv-bg', 'Hintergrund'],
  ['--tsv-shaded-bg', 'Flächen'],
  ['--tsv-contrast-bg', 'Kontrast'],
  ['--ts-new-header-bg', 'Kopfleiste'],
  ['--tsv-tint', 'Akzent'],
  ['--tsv-font-color', 'Schrift'],
  ['--tsv-font-subtitle-color', 'Nebentext'],
  ['--tsv-separation-border-color', 'Trennlinien']
];
