const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)];
const esc = s =>
  String(s ?? '').replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
  );
const RAW = JSON.parse(document.getElementById('vars').textContent);
const V = RAW.v.map(([n, g, k, d, l, u]) => ({ n, g, k, d, l, u })),
  BY = Object.fromEntries(V.map(v => [v.n, v]));
const COLOR = V.filter(v => v.k === 'c');
const app = $('#app');

/* Base values as CSS so var() references cascade like in the client */
const baseCss = ['dark', 'light']
  .map(
    m =>
      `:is(#app,#appRef)[data-base=${m}]{${V.map(v => {
        const x = m === 'dark' ? v.d : v.l;
        return x == null || x === '' ? '' : `${v.n}:${x};`;
      }).join('')}}`
  )
  .join('\n');
const st = document.createElement('style');
st.textContent = baseCss;
document.head.appendChild(st);
