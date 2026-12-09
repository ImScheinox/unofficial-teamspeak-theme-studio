/* ===== All colors ===== */
$('#ag').innerHTML =
  '<option value="">Alle Gruppen</option>' +
  RAW.g
    .filter(g => COLOR.some(v => v.g === g))
    .map(g => `<option>${esc(g)}</option>`)
    .join('');
function renderAll() {
  if (!$('#p-all').classList.contains('on')) {
    refreshRows();
    return;
  }
  const q = $('#aq').value.trim().toLowerCase(),
    g = $('#ag').value,
    oc = $('#achanged').checked;
  const list = COLOR.filter(
    v => (!q || v.n.includes(q) || String(v.g).toLowerCase().includes(q)) && (!g || v.g === g) && (!oc || v.n in S.ov)
  );
  $('#acount').textContent = `${list.length} von ${COLOR.length} Farbvariablen`;
  const by = {};
  list.forEach(v => (by[v.g] = by[v.g] || []).push(v));
  $('#alist').innerHTML =
    RAW.g
      .filter(x => by[x])
      .map(x => `<p class="gh">${esc(x)} (${by[x].length})</p>` + by[x].map(v => rowHtml(v.n)).join(''))
      .join('') || '<p class="note">Keine Treffer.</p>';
}
['#aq', '#ag', '#achanged'].forEach(s => $(s).addEventListener('input', renderAll));
