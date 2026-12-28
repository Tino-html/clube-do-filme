
const mCan = k => state.user.role === 'admin' || !!(state.capabilities || {})[k];
const mItems = cat => state.items.filter(i => i.category === cat);
const mVote = (it, id) => (it.votes && it.votes[id] != null && it.votes[id] !== '') ? Number(it.votes[id]) : null;
const mBox = (title, body) => notesPopup(`${notesPopupHead(title)}<div class="overflow-y-auto space-y-3 text-sm">${body}</div>`);

function mMenu() {
  mBox('Clube+', [['O que falta avaliar', 'mPending()'], ['Modo cerimônia', 'mCeremony()'], ['Retrospectiva do clube', 'mRetro()']]
    .map(([l, f]) => `<button onclick="${f}" class="w-full text-left px-3 py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700">${l}</button>`).join(''));
}

/* ===== Pendências ===== */
function mPending() {
  const admin = state.user.role === 'admin';
  const people = VOTERS.filter(v => admin || v.id === state.user.id);
  mBox('O que falta avaliar', people.map(v => {
    const lines = SUB_TABS.map(t => {
      const list = mItems(t.id);
      if (!list.length) return '';
      const miss = list.filter(i => mVote(i, v.id) === null).map(i => i.title);
      const top = (((state.rankings[t.id] || {})[v.id]) || []).filter(Boolean).length;
      const need = Math.min(5, list.length) - top;
      if (!miss.length && need <= 0) return '';
      return `<div><b>${esc(t.label)}</b>${miss.length ? `<div class="text-zinc-400">Sem nota: ${miss.map(esc).join(', ')}</div>` : ''}${need > 0 ? `<div class="text-amber-300">Top 5: faltam ${need}</div>` : ''}</div>`;
    }).join('');
    return `<h4 class="font-bold" style="color:${v.color}">${esc(v.name)}</h4>${lines || '<p class="text-emerald-300">Tudo em dia.</p>'}`;
  }).join('') || 'Nada a mostrar.');
}

/* ===== Nota da ficha como nota oficial ===== */
function mOfficialMenu() {
  const n = notesStateInit().active;
  const list = Object.entries(n.payload.criteriaByCat || {}).map(([key, rows]) => {
    const it = state.items.find(i => i.id === xItemId(n, key));
    const done = rows.filter(r => r.score !== '' && r.score != null).length;
    const total = Math.round(rows.reduce((s, r) => s + (parseFloat(String(r.score).replace(',', '.')) || 0), 0));
    return it && done ? { it, total, miss: rows.length - done } : null;
  }).filter(x => x && x.total >= 0 && x.total <= 100);
  mOfficialMenu.list = list;
  mBox('Usar como nota oficial', list.map((x, i) => `<div class="flex items-center justify-between gap-2"><span>${esc(x.it.title)}: <b>${x.total}</b>${x.miss ? ` <span class="text-rose-300">(${x.miss} critérios sem nota)</span>` : ''}</span>
    <button onclick="mSendVote(${i}, this)" class="px-3 py-1.5 rounded-lg bg-amber-300 text-zinc-950 font-bold">Enviar</button></div>`).join('') || 'Preencha os critérios de pelo menos um item.');
}
function mSendVote(i, btn) {
  const x = mOfficialMenu.list[i];
  btn.disabled = true;
  btn.textContent = 'Enviando...';
  google.script.run
    .withSuccessHandler(() => { x.it.votes = Object.assign({}, x.it.votes, { [state.user.id]: x.total }); btn.textContent = 'Enviado'; render(); })
    .withFailureHandler(err => { btn.disabled = false; btn.textContent = 'Enviar'; toast('Erro: ' + err.message); })
    .saveVote(state.auth.token, '', x.it.id, x.total);
}
const mEditorBase = renderNotesEditorHtml;
renderNotesEditorHtml = () => {
  const html = mEditorBase(), n = notesStateInit().active;
  if (!n || n.type === 'blank' || state.user.role === 'admin' || n.owner !== state.user.name) return html;
  return html.replace('<button onclick="notesExportMenu()"', '<button onclick="mOfficialMenu()" class="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold">Usar nota</button><button onclick="notesExportMenu()"');
};

/* ===== Radar na comparação ===== */
const mTableBase = cmpTable;
cmpTable = (items, evals) => {
  const names = notesBuildCriteriaRows(cmp.cat, 'comentarista').map(r => r.name)
    .filter(nm => evals.every(rows => cmpPercent(rows, nm) !== null));
  if (names.length < 3) return mTableBase(items, evals);
  const pt = (i, v) => { const a = i / names.length * 2 * Math.PI - Math.PI / 2; return [300 + Math.cos(a) * v * 1.5, 190 + Math.sin(a) * v * 1.5]; };
  const poly = f => names.map((_, i) => pt(i, f(i)).map(c => c.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="0 0 600 380" class="w-full max-w-2xl mx-auto">
    ${[25, 50, 75, 100].map(v => `<polygon points="${poly(() => v)}" fill="none" stroke="#3f3f46"/>`).join('')}
    ${names.map((nm, i) => { const [x, y] = pt(i, 112); return `<text x="${x}" y="${y}" fill="#a1a1aa" font-size="10" text-anchor="${x > 310 ? 'start' : x < 290 ? 'end' : 'middle'}">${esc(nm)}</text>`; }).join('')}
    ${evals.map((rows, k) => `<polygon points="${poly(i => cmpPercent(rows, names[i]))}" fill="${CMP_COLORS[k][0]}" fill-opacity="0.15" stroke="${CMP_COLORS[k][0]}" stroke-width="2"/>`).join('')}
  </svg>` + mTableBase(items, evals);
};

/* ===== Modo cerimônia ===== */
let mShow = null;
function mAwardList(award, cat) {
  const list = mItems(cat);
  if (award === 'lobo') return list.map(it => ({ it, v: calcMetrics(it).finalRounded, k: calcMetrics(it).finalRaw ?? -1 })).filter(x => x.v !== null).sort((a, b) => b.k - a.k).slice(0, 5);
  if (award === 'critica') return list.map(it => ({ it, v: calcAggregated(it), k: calcMetrics(it).finalRaw ?? -1 })).sort((a, b) => b.v - a.v || b.k - a.k).slice(0, 5);
  const pts = {};
  VOTERS.forEach(v => (((state.rankings[cat] || {})[v.id]) || []).slice(0, 5).forEach((id, i) => { if (id) pts[id] = (pts[id] || 0) + TOP5_POINTS[i]; }));
  return list.filter(it => pts[it.id]).map(it => ({ it, v: pts[it.id] })).sort((a, b) => b.v - a.v || getReactionScore(b.it.id) - getReactionScore(a.it.id)).slice(0, 5);
}
const M_AWARDS = { critica: 'O Grande Prêmio da Crítica', freak: 'Meus Prêmios Freak', lobo: 'Lobo-Guará de Ouro' };
function mCeremony() {
  if (!mCan('canSeeAwards')) return toast('As premiações ainda estão bloqueadas.');
  mBox('Modo cerimônia', Object.entries(M_AWARDS).map(([a, l]) => `<div class="font-bold text-amber-300">${l}</div><div class="flex flex-wrap gap-1.5">${SUB_TABS.map(t => `<button onclick="mStart('${a}','${t.id}')" class="px-3 py-1.5 rounded-lg bg-zinc-800">${esc(t.short)}</button>`).join('')}</div>`).join(''));
}
function mStart(award, cat) {
  const list = mAwardList(award, cat);
  if (!list.length) return toast('Sem concorrentes nesta categoria.');
  notesClosePopup();
  mShow = { award, cat, list, shown: 0 };
  mStage();
}
function mStage() {
  let el = document.getElementById('m-stage');
  if (!el) { el = document.createElement('div'); el.id = 'm-stage'; el.className = 'fixed inset-0 z-[90] bg-zinc-950 text-white overflow-y-auto p-6 text-center'; document.body.appendChild(el); }
  const { list, shown } = mShow;
  el.innerHTML = `<button onclick="document.getElementById('m-stage').remove()" class="absolute top-4 right-4 px-3 py-2 rounded-xl bg-zinc-800 text-sm">Sair</button>
    <h2 class="text-2xl font-extrabold text-amber-300 mt-8">${M_AWARDS[mShow.award]}</h2><p class="text-zinc-400">${esc(SUB_TABS.find(t => t.id === mShow.cat).label)}</p>
    <div class="max-w-xl mx-auto my-6 space-y-3">${list.map((x, i) => {
      if (i < list.length - shown) return `<div class="rounded-2xl border border-dashed border-zinc-700 p-4 text-zinc-600">${i + 1}º</div>`;
      return `<div class="rounded-2xl p-4 ${i === 0 ? 'bg-amber-400 text-zinc-950 text-2xl' : 'bg-zinc-800'} font-bold">${i + 1}º ${esc(x.it.title)}<div class="text-sm opacity-70">${x.v}</div>${i === 0 && x.it.imageUrl ? `<img src="${esc(x.it.imageUrl)}" class="mx-auto mt-3 rounded-xl max-h-64">` : ''}</div>`;
    }).join('')}</div>
    ${shown < list.length ? `<button onclick="mShow.shown++;mStage()" class="px-6 py-3 rounded-2xl bg-amber-300 text-zinc-950 font-bold">Revelar ${list.length - shown}º lugar</button>` : ''}`;
}

/* ===== Retrospectiva ===== */
function mRetro() {
  if (!mCan('canSeeOthers')) return toast('As notas dos colegas ainda estão ocultas.');
  const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
  const voters = VOTERS.map(v => ({ v, g: state.items.map(i => mVote(i, v.id)).filter(x => x !== null) })).filter(x => x.g.length)
    .sort((a, b) => avg(b.g) - avg(a.g));
  const pairs = [];
  VOTERS.forEach((a, i) => VOTERS.slice(i + 1).forEach(b => {
    const d = state.items.filter(it => mVote(it, a.id) !== null && mVote(it, b.id) !== null).map(it => Math.abs(mVote(it, a.id) - mVote(it, b.id)));
    if (d.length) pairs.push({ label: `${a.name} e ${b.name}`, d: avg(d) });
  }));
  pairs.sort((a, b) => a.d - b.d);
  const spread = state.items.map(it => { const g = VOTERS.map(v => mVote(it, v.id)).filter(x => x !== null); return g.length > 1 ? { it, s: Math.max(...g) - Math.min(...g) } : null; })
    .filter(Boolean).sort((a, b) => b.s - a.s);
  mBox('Retrospectiva do clube', !voters.length ? 'Ainda não há notas.' : `
    <div><b>Média das notas de cada um</b>${voters.map(x => `<div>${esc(x.v.name)}: ${avg(x.g).toFixed(1)} (${x.g.length} notas)</div>`).join('')}</div>
    ${pairs.length ? `<div><b>Mais concordam</b><div>${esc(pairs[0].label)} (diferença média ${pairs[0].d.toFixed(1)})</div></div>
    <div><b>Menos concordam</b><div>${esc(pairs[pairs.length - 1].label)} (diferença média ${pairs[pairs.length - 1].d.toFixed(1)})</div></div>` : ''}
    ${spread.length ? `<div><b>Maior polêmica</b><div>${esc(spread[0].it.title)}: ${spread[0].s} pontos de diferença</div></div>` : ''}`);
}

/* ===== Rascunho local das anotações ===== */
const mDraftKey = () => 'rascunhoNota:' + state.user.name;
let mDraftTimer = 0;
const mScheduleBase = notesScheduleAutoSave;
notesScheduleAutoSave = () => {
  const n = notesStateInit().active;
  mScheduleBase();
  if (!n || notesIsReadOnly()) return;
  clearTimeout(mDraftTimer);
  const at = Date.now();
  mDraftTimer = setTimeout(() => {
    try {
      const ed = document.getElementById('note-blank-editor');
      if (ed && n.type === 'blank') n.payload.html = ed.innerHTML;
      localStorage.setItem(mDraftKey(), JSON.stringify({ at, note: n }));
    } catch (e) {}
  }, 700);
};
let mDraftChecked = false;
const mOverlayBase = renderNotesOverlay;
renderNotesOverlay = () => {
  mOverlayBase();
  const ns = notesStateInit();
  if (mDraftChecked || ns.loading || ns.active || !ns.list) return;
  let d;
  try { d = JSON.parse(localStorage.getItem(mDraftKey())); } catch (e) {}
  if (!d || !document.querySelector('[data-notes-scroll]')) return;
  mDraftChecked = true;
  const saved = ns.list.find(x => d.note.id ? x.id === d.note.id : x.type === d.note.type && x.title === d.note.title);
  if (saved && new Date(saved.updatedAt).getTime() >= d.at - 5000) return localStorage.removeItem(mDraftKey());
  const box = mBox('Rascunho não salvo', `<p>Há alterações de "${esc(d.note.title || 'Sem título')}" que talvez não tenham sido salvas.</p>
    <div class="flex gap-2"><button data-yes class="px-4 py-2 rounded-xl bg-amber-300 text-zinc-950 font-bold">Recuperar</button><button data-no class="px-4 py-2 rounded-xl bg-zinc-800">Descartar</button></div>`);
  box.querySelector('[data-no]').onclick = () => { localStorage.removeItem(mDraftKey()); notesClosePopup(); };
  box.querySelector('[data-yes]').onclick = () => {
    notesClosePopup();
    ns.active = d.note;
    ns.activeCatTab = d.note.categoryId || 'filme';
    ns.activeSubItemId = '';
    renderNotesOverlay();
    notesScheduleAutoSave();
  };
};

/* ===== Botão no topo ===== */
const mRenderBase = render;
render = () => {
  mRenderBase();
  const t = document.querySelector('#app button[onclick="openTutorial()"]');
  if (t) t.insertAdjacentHTML('beforebegin', '<button onclick="mMenu()" title="Clube+" aria-label="Clube+" style="background:#059669" class="p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-white font-semibold">✦<span class="hidden sm:inline"> Clube+</span></button>');
};

/* ===== Ordem dos botões do topo ===== */
const mRenderBase2 = render;
render = () => {
  mRenderBase2();
  const find = s => document.querySelector('#app header ' + s);
  const logout = find('button[onclick="doLogout()"]');
  if (!logout) return;
  const clube = find('button[onclick="mMenu()"]');
  if (clube) clube.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0"><path d="M17 21v-1a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v1"/><path d="M19 10h1a2 2 0 0 1 2 2v1"/><path d="M5 10H4a2 2 0 0 0-2 2v1"/><circle cx="12" cy="11" r="3"/><circle cx="18" cy="4" r="2"/><circle cx="6" cy="4" r="2"/></svg><span class="hidden sm:inline">Clube+</span>';
  if (clube) clube.classList.add('inline-flex', 'items-center', 'gap-1.5');
  const group = logout.parentNode;
  group.classList.add('flex-wrap', 'justify-end');
  ['button[onclick="openTutorial()"]', 'button[onclick="openCriterioBot()"]', 'button[onclick="mMenu()"]', 'button[onclick="openAdminStats()"]',
    'button[onclick="openNotesModal()"]', 'button[onclick^="openComments"]', 'button[onclick*="\'export\'"]', 'button[onclick*="\'locks\'"]', 'button[onclick="doLogout()"]']
    .forEach(s => { const b = find(s); if (b) group.appendChild(b); });
};
