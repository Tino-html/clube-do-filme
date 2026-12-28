
const CMP_COLORS = [['#1f47ff','#fff'],['#dc2626','#fff'],['#facc15','#18181b'],['#16a34a','#fff'],['#9333ea','#fff']];
// Tons claros: vitória de quem foi o único avaliado no critério
const CMP_LIGHT = ['#b4c2ff','#fca5a5','#fef08a','#a7f3bd','#d8b4fe'];
let cmp = { cat: 'filme', qty: 2, owner: '', ids: [] };

// Avaliações de uma categoria: { autor: { idDoItem: linhas } }, ficando a nota mais recente
function cmpData(catKey) {
  const out = {};
  [...(notesStateInit().list || [])]
    .filter(n => n.type !== 'blank' && !n.deletedAt)
    .sort((a, b) => new Date(a.updatedAt) - new Date(b.updatedAt))
    .forEach(n => Object.entries((n.payload || {}).criteriaByCat || {}).forEach(([key, rows]) => {
      const [cat, subId] = key.split('::');
      if (cat !== catKey || !rows.some(r => r.score !== '' && r.score != null)) return;
      let id = subId || n.itemId;
      if (!id && cat === 'filme') id = ((state.items || []).find(i => notesMatchCat(i, 'filme') && i.title === n.filmOrigin) || {}).id;
      if (id && state.items.some(i => i.id === id)) (out[n.owner] = out[n.owner] || {})[id] = rows;
    }));
  return out;
}

function cmpPercent(rows, name) {
  const r = rows.find(x => x.name === name);
  if (!r || r.score === '' || r.score == null || !Number(r.weight)) return null;
  return parseFloat(String(r.score).replace(',', '.')) / Number(r.weight) * 100;
}
const cmpFmt = v => v === null ? 'N/A' : v.toFixed(1).replace(/\.0$/, '') + '%';

function notesCompareOpen() {
  const ns = notesStateInit();
  if (ns.loading) return toast('Aguarde as anotações carregarem.');
  cmp.ids = [];
  cmpRender();
}
function cmpClose() { const el = document.getElementById('cmp-screen'); if (el) el.remove(); }
function cmpSet(key, value, index) {
  if (key === 'id') cmp.ids[index] = value;
  else { cmp[key] = value; if (key !== 'qty') cmp.ids = []; }
  cmpRender();
}

function cmpTable(items, evals) {
  // Um critério existe se algum item o usa; substituídos por todos somem sozinhos
  const found = new Map();
  evals.forEach(rows => rows.forEach((r, i) => {
    if (!found.has(r.name)) found.set(r.name, { name: r.name, general: r.group === 'GERAIS', pos: i });
  }));
  const list = [...found.values()].sort((a, b) => a.pos - b.pos);
  const general = list.filter(c => c.general).map(c => c.name);
  const technical = list.filter(c => !c.general && evals.some(rows => cmpPercent(rows, c.name) !== null)).map(c => c.name);
  const line = (label, values, index, strong) => {
    const valid = values.filter(v => v !== null);
    const max = valid.length ? Math.max(...valid) : null;
    const winners = max === null ? [] : values.map((v, i) => v !== null && Math.abs(v - max) < 0.01 ? i : -1).filter(i => i >= 0);
    const bg = strong ? '#fde68a' : index % 2 ? '#E2E8F0' : '#F8FAFC';
    // Pinta quem venceu (ou o único com nota); empate entre todos fica sem cor
    const paint = i => {
      if (!winners.includes(i) || winners.length >= values.length) return `background:${bg}`;
      return valid.length === 1
        ? `background:${CMP_LIGHT[i]};color:#18181b;font-weight:700`
        : `background:${CMP_COLORS[i][0]};color:${CMP_COLORS[i][1]};font-weight:700`;
    };
    return `<tr class="${strong ? 'font-bold' : ''}"><td class="p-3 text-left rounded-l-2xl" style="background:${bg}">${esc(label)}</td>
      ${values.map((v, i) => `<td class="p-3 ${v === null ? 'text-zinc-400' : ''} ${i === values.length - 1 ? 'rounded-r-2xl' : ''}" style="${paint(i)};border-left:4px solid #09090b">${cmpFmt(v)}</td>`).join('')}</tr>`;
  };
  const block = (title, names) => `<tr><td colspan="${items.length + 1}" class="pt-2 px-2 text-left text-[11px] font-bold uppercase text-zinc-500">${title}</td></tr>
    ${names.map((n, i) => line(n, evals.map(rows => cmpPercent(rows, n)), i)).join('')}`;
  const averages = evals.map(rows => {
    const v = rows.filter(r => r.group === 'GERAIS').map(r => cmpPercent(rows, r.name)).filter(x => x !== null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  });
  const each = 70 / items.length;
  return `<div class="overflow-x-auto"><table class="w-full table-fixed text-center text-xs sm:text-sm text-zinc-900" style="border-collapse:separate;border-spacing:0 6px;min-width:${260 + items.length * 110}px">
    <colgroup><col style="width:30%">${items.map(() => `<col style="width:${each}%">`).join('')}</colgroup>
    <tr class="text-zinc-100"><th class="p-3 text-left bg-zinc-800 rounded-l-2xl">Critério</th>
      ${items.map((it, i) => `<th class="p-3 break-words ${i === items.length - 1 ? 'rounded-r-2xl' : ''}" style="background:${CMP_COLORS[i][0]};color:${CMP_COLORS[i][1]};border-left:4px solid #09090b">${i + 1}. ${esc(it.title)}</th>`).join('')}</tr>
    ${block('Critérios gerais', general)}
    ${technical.length ? block('Critérios técnicos', technical) : ''}
    ${line('Média dos gerais', averages, 0, true)}
  </table></div>`;
}

function cmpRender() {
  const data = cmpData(cmp.cat);
  const owners = Object.keys(data);
  if (!owners.includes(cmp.owner)) cmp.owner = owners.includes(state.user.name) ? state.user.name : (owners[0] || '');
  const mine = data[cmp.owner] || {};
  const options = state.items.filter(i => mine[i.id]).sort((a, b) => String(a.title).localeCompare(String(b.title), 'pt-BR'));
  cmp.ids = cmp.ids.slice(0, cmp.qty);
  const chosen = Array.from({ length: cmp.qty }, (_, i) => options.find(o => o.id === cmp.ids[i]));
  const cls = 'bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-sm';
  const pill = (on, fn, label, title) => `<button title="${title || label}" onclick="${fn}" class="min-w-[40px] h-10 px-2 rounded-full flex items-center justify-center text-sm font-bold ${on ? 'bg-amber-300 text-zinc-950' : 'bg-zinc-800'}">${label}</button>`;
  let el = document.getElementById('cmp-screen');
  if (!el) {
    el = document.createElement('div');
    el.id = 'cmp-screen';
    el.className = 'fixed inset-0 z-[85] bg-zinc-950 text-zinc-100 overflow-y-auto p-4';
    document.body.appendChild(el);
  }
  el.innerHTML = `<div class="max-w-6xl mx-auto space-y-4">
    <div class="flex justify-between items-center"><h2 class="font-bold text-lg text-amber-300">Comparação</h2><button onclick="cmpClose()" aria-label="Fechar">${NOTES_ICON_X}</button></div>
    <div class="grid grid-cols-7 gap-2">${NOTE_CAT_META.map(c => pill(cmp.cat === c.key, `cmpSet('cat','${c.key}')`, c.icon, c.label)).join('')}</div>
    <div class="space-y-2 text-sm"><div>Quantos itens:</div><div class="grid grid-cols-4 gap-2">${[2,3,4,5].map(q => pill(cmp.qty === q, `cmpSet('qty',${q})`, q)).join('')}</div>
      ${owners.length > 1 ? `<select onchange="cmpSet('owner',this.value)" class="${cls}">${owners.map(o => `<option ${o === cmp.owner ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>` : ''}</div>
    ${options.length < 2 ? `<p class="text-zinc-400 text-sm">São necessários pelo menos 2 itens avaliados e salvos em ${NOTE_CAT_MAP[cmp.cat].label}. Há ${options.length}.</p>` : `
      <div class="grid gap-2 grid-cols-1 sm:grid-cols-3 lg:grid-cols-5">${chosen.map((it, i) => `<select onchange="cmpSet('id',this.value,${i})" class="${cls}" style="border-color:${CMP_COLORS[i][0]};border-width:2px">
        <option value="">Item ${i + 1}...</option>${options.filter(o => o.id === cmp.ids[i] || !cmp.ids.includes(o.id)).map(o => `<option value="${o.id}" ${o.id === cmp.ids[i] ? 'selected' : ''}>${esc(o.title)}</option>`).join('')}</select>`).join('')}</div>
      ${chosen.every(Boolean) ? cmpTable(chosen, chosen.map(it => mine[it.id])) : `<p class="text-zinc-400 text-sm">Escolha os ${cmp.qty} itens para ver a tabela.</p>`}`}
  </div>`;
}
