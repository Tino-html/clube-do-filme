
const nxUid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
const nxGroups = () => notesStateInit().groups || [];
const nxFind = id => nxGroups().find(g => g.id === id);
const nxInk = c => notesGetContrastColor(c);

/* ===== Grupos: carregar e salvar ===== */
function nxLoad() {
  const ns = notesStateInit();
  if (ns.groups || ns.groupsLoading) return;
  ns.groupsLoading = true;
  google.script.run
    .withSuccessHandler(g => { ns.groups = g || []; ns.groupsLoading = false; renderNotesOverlay(); })
    .withFailureHandler(err => { ns.groupsLoading = false; ns.groupsError = true; toast('Não consegui carregar os grupos: ' + err.message); })
    .apiNoteGroups(notesAuthObj(), null);
}
function nxSave() {
  google.script.run
    .withFailureHandler(err => toast('Erro ao salvar o grupo: ' + err.message))
    .apiNoteGroups(notesAuthObj(), nxGroups());
}
const nxOverlayBase = renderNotesOverlay;
renderNotesOverlay = () => {
  nxOverlayBase();
  const ns = notesStateInit();
  if (!ns.groupsError && document.querySelector('[data-notes-scroll]') && !ns.active) nxLoad();
};

/* ===== Barra lateral e etiquetas ===== */
function nxSidebar(ns) {
  const row = (on, action, label, color) => `<button onclick="${action}" class="flex-1 text-left px-2 py-1.5 rounded-lg text-xs font-bold truncate ${on ? 'ring-2 ring-white' : ''}" style="background:${color || '#27272a'};color:${color ? nxInk(color) : '#f4f4f5'}">${label}</button>`;
  return `<div class="space-y-1 pb-2 mt-1 border-b border-zinc-800">
    <div class="flex">${row(!ns.groupFilter, "notesSet('groupFilter','')", 'Minhas notas')}</div>
    ${nxGroups().map(g => `<div class="flex items-center gap-1">${row(ns.groupFilter === g.id, `notesSet('groupFilter','${g.id}')`, esc(g.name), g.color)}<button onclick="nxDelete('${g.id}')" title="Excluir grupo" class="px-1 text-zinc-500">×</button></div>`).join('')}
    <button onclick="nxNewGroup()" class="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs text-zinc-300 hover:bg-zinc-800">${NOTES_ICON_PLUS_SMALL} Criar Grupo</button>
  </div>`;
}
const NOTES_ICON_PLUS_SMALL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>';
function nxTags(n) {
  return nxGroups().filter(g => g.notes.includes(n.id)).map(g => `<span class="inline-block px-1.5 py-0.5 mr-1 mt-1 rounded text-[10px] font-bold border border-black/20" style="background:${g.color};color:${nxInk(g.color)}">${esc(g.name)}</span>`).join('');
}
const nxInGroup = (groupId, noteId) => { const g = nxFind(groupId); return !g || g.notes.includes(noteId); };

/* ===== Criar, excluir e preencher grupos ===== */
function nxAsk(title, body, okLabel, onOk) {
  const box = notesPopup(`${notesPopupHead(title)}<div class="overflow-y-auto space-y-3">${body}</div>
    <div class="flex justify-end gap-2"><button onclick="notesClosePopup()" class="px-4 py-2 rounded-xl bg-zinc-800 text-sm">Cancelar</button>
    <button data-ok class="px-4 py-2 rounded-xl bg-amber-300 text-zinc-950 text-sm font-bold">${okLabel}</button></div>`);
  box.querySelector('[data-ok]').onclick = () => onOk(box);
  return box;
}
const nxInput = (value, ph) => `<input data-name value="${esc(value)}" placeholder="${ph}" maxlength="60" class="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm">`;

function nxNewGroup(noteIds = []) {
  if (!notesStateInit().groups) return toast('Aguarde os grupos carregarem.');
  let color = '#FFD700';
  const box = nxAsk('Criar Grupo', nxInput('', 'Nome do grupo') + NOTES_COLOR_GROUPS.map(([g, list]) => `<div class="text-[11px] font-bold uppercase text-zinc-500">${g}</div>
    <div class="grid grid-cols-12 gap-1.5">${list.map(([name, h]) => `<button title="${name}" data-color="#${h}" class="w-full aspect-square rounded-full border border-white/30" style="background:#${h}"></button>`).join('')}</div>`).join(''), 'Criar', el => {
    const name = el.querySelector('[data-name]').value.trim();
    if (!name) return toast('Dê um nome ao grupo.');
    nxGroups().push({ id: nxUid(), name, color, notes: [...noteIds] });
    nxSave(); nxDone();
  });
  box.querySelectorAll('[data-color]').forEach(b => b.onclick = () => {
    color = b.dataset.color;
    box.querySelectorAll('[data-color]').forEach(x => x.style.outline = x === b ? '3px solid #fff' : '');
  });
}
function nxDone() {
  const ns = notesStateInit();
  ns.selectMode = false; ns.selectedIds = [];
  notesClosePopup();
  renderNotesOverlay();
}
function nxAddSelected() {
  const ids = [...notesStateInit().selectedIds];
  if (!ids.length) return toast('Selecione ao menos uma nota.');
  const box = notesPopup(`${notesPopupHead('Adicionar a grupo')}<div class="overflow-y-auto space-y-1">${nxGroups().map(g => `<button data-g="${g.id}" class="w-full text-left px-3 py-2 rounded-lg text-sm font-bold" style="background:${g.color};color:${nxInk(g.color)}">${esc(g.name)}</button>`).join('') || '<p class="text-sm text-zinc-400">Ainda não há grupos.</p>'}</div>
    <button data-new class="px-3 py-2 rounded-xl bg-zinc-800 text-sm">＋ Novo grupo</button>`);
  box.querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const g = nxFind(b.dataset.g);
    g.notes = [...new Set([...g.notes, ...ids])];
    nxSave(); nxDone();
  });
  box.querySelector('[data-new]').onclick = () => nxNewGroup(ids);
}
function nxAddNotes() {
  const ns = notesStateInit(), g = nxFind(ns.groupFilter);
  if (!g) return;
  ns.fabOpen = false; renderNotesOverlay();
  const list = (ns.list || []).filter(n => !n.deletedAt && !g.notes.includes(n.id));
  nxAsk('Adicionar notas ao grupo', list.map(n => `<label class="flex items-center gap-2 px-3 py-2 rounded-lg bg-zinc-800 text-sm"><input type="checkbox" value="${n.id}">${esc(n.title || NOTE_META_MAP[n.type].label)}</label>`).join('') || '<p class="text-sm text-zinc-400">Não há outras notas para adicionar.</p>', 'Adicionar', el => {
    g.notes.push(...[...el.querySelectorAll('input:checked')].map(i => i.value));
    nxSave(); nxDone();
  });
}
function nxDelete(id) {
  const g = nxFind(id);
  nxAsk('Excluir grupo', `<p class="text-sm">Excluir o grupo "${esc(g.name)}"? As notas continuam em Minhas notas.</p>`, 'Excluir', () => {
    const ns = notesStateInit();
    ns.groups = nxGroups().filter(x => x.id !== id);
    if (ns.groupFilter === id) ns.groupFilter = '';
    nxSave(); nxDone();
  });
}

// nota criada de dentro de um grupo já entra nele
const nxCreateBase = notesCreate;
notesCreate = (type, cat, itemId) => {
  const ns = notesStateInit(), before = ns.active;
  nxCreateBase(type, cat, itemId);
  const n = ns.active, g = nxFind(ns.groupFilter);
  if (!n || n === before || n.id) return;
  n.id = nxUid();
  if (g) { g.notes.push(n.id); nxSave(); }
};

/* ===== Duplicar ===== */
function nxDuplicate(id) {
  const ns = notesStateInit(), src = (ns.list || []).find(n => n.id === id);
  if (!src) return;
  nxAsk('Duplicar anotação', nxInput('Cópia de ' + (src.title || NOTE_META_MAP[src.type].label), 'Nome da cópia'), 'Duplicar', box => {
    const copy = Object.assign(JSON.parse(JSON.stringify(src)), { id: nxUid(), owner: state.user.name, title: box.querySelector('[data-name]').value.trim() || 'Cópia', deletedAt: '' });
    const btn = box.querySelector('[data-ok]');
    btn.disabled = true; btn.textContent = 'Duplicando...';
    google.script.run
      .withSuccessHandler(res => {
        if (res && res.notes) ns.list = res.notes;
        // a cópia entra nos mesmos grupos da original
        nxGroups().filter(g => g.notes.includes(id)).forEach(g => g.notes.push(copy.id));
        nxSave(); nxDone();
      })
      .withFailureHandler(err => { btn.disabled = false; btn.textContent = 'Duplicar'; toast('Erro: ' + err.message); })
      .apiSaveNote(notesAuthObj(), copy);
  });
}

/* ===== Ícones por categoria, com filtro ===== */
let nxCat = -1, nxQuery = { emoji: '', icon: '' };
function nxKeys(q) {
  const s = notesNorm(q).replace(/[ -]+/g, '-');
  return Object.keys(NOTE_ICON_LIB).filter(k => k.includes(s) && (nxCat < 0 || NOTE_ICON_CAT[k] === nxCat)).sort((a, b) => NOTE_ICON_CAT[a] - NOTE_ICON_CAT[b]);
}
const nxChips = name => `<div class="w-full flex gap-1 overflow-x-auto pb-1">${['Todas', ...NOTE_CATS].map((c, i) => `<button onclick="nxSetCat('${name}',${i - 1})" class="shrink-0 px-2 py-1 rounded-lg text-[11px] ${nxCat === i - 1 ? 'bg-amber-300 text-zinc-950 font-bold' : 'bg-zinc-800'}">${c}</button>`).join('')}</div>`;
function nxGrid(name, q) {
  nxQuery[name] = q;
  const action = name === 'emoji' ? k => `docInsert(xEmojiHtml('${k}'))` : k => `notesSetLook('icon','${k}')`;
  return nxChips(name) + xGrid(name, nxKeys(q), action, k => NOTE_CATS[NOTE_ICON_CAT[k]]);
}
function nxSetCat(name, i) {
  nxCat = i;
  const el = document.getElementById(name === 'emoji' ? 'x-emojis' : 'notes-icon-grid');
  el.innerHTML = nxGrid(name, nxQuery[name]);
  el.scrollTop = 0;
}
xEmojiGrid = q => nxGrid('emoji', q);
notesIconGrid = q => nxGrid('icon', q);

/* ===== Cabeçalho da lista: botões coloridos só com ícones ===== */
const nxSvg = (body, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const nxP = d => `<path d="${d}"/>`;
const NX_ARROW = nxP('m3 16 4 4 4-4');
const NX_EYE = nxP('M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0') + '<circle cx="12" cy="12" r="3"/>';
const NX_ICONS = {
  updown: nxP('m21 16-4 4-4-4M17 20V4M3 8l4-4 4 4M7 4v16'),
  newest: NX_ARROW + nxP('M7 20V4') + '<rect x="15" y="4" width="4" height="6" ry="2"/>' + nxP('M17 20v-6h-2M15 20h4'),
  oldest: NX_ARROW + nxP('M7 20V4M17 10V4h-2M15 10h4') + '<rect x="15" y="14" width="4" height="6" ry="2"/>',
  alpha_asc: NX_ARROW + nxP('M7 20V4M20 8h-5M15 10V6.5a2.5 2.5 0 0 1 5 0V10M15 14h5l-5 6h5'),
  alpha_desc: NX_ARROW + nxP('M7 4v16M15 4h5l-5 6h5M15 20v-3.5a2.5 2.5 0 0 1 5 0V20M20 18h-5'),
  dashedEye: nxP('M13.054 18.946a11 11 0 0 1-2.11 0M13.054 5.054a11 11 0 0 0-2.11-.001M17.072 6.274a11 11 0 0 1 1.753 1.173M18.825 16.552a11 11 0 0 1-1.753 1.174M2.514 13.303a11 11 0 0 1-.452-.954 1 1 0 0 1 0-.697 11 11 0 0 1 .45-.955M21.485 10.697a11 11 0 0 1 .453.955 1 1 0 0 1 0 .697 11 11 0 0 1-.453.954M5.173 7.448a11 11 0 0 1 1.753-1.174M6.926 17.726a11 11 0 0 1-1.753-1.174') + '<circle cx="12" cy="12" r="3"/>',
  eyeOff: nxP('M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49M14.084 14.158a3 3 0 0 1-4.242-4.242M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143M2 2l20 20'),
  scale: nxP('M12 3v18M19 8l3 8a5 5 0 0 1-6 0zV7M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1M5 8l3 8a5 5 0 0 1-6 0zV7M7 21h10'),
  select: nxP('M5 3a2 2 0 0 0-2 2M19 3a2 2 0 0 1 2 2M21 19a2 2 0 0 1-2 2M5 21a2 2 0 0 1-2-2M9 3h1M9 21h1M14 3h1M14 21h1M3 9v1M21 9v1M3 14v1M21 14v1')
};
const NX_SORTS = [['newest', 'Mais recente'], ['oldest', 'Mais antigo'], ['alpha_asc', 'A–Z'], ['alpha_desc', 'Z–A']];

function nxMenu(name) { const ns = notesStateInit(); ns.menu = ns.menu === name ? '' : name; renderNotesOverlay(); }
function nxSort(value) { const ns = notesStateInit(); ns.sort = value; ns.sortChosen = true; ns.menu = ''; renderNotesOverlay(); }
function nxVoter(index) {
  const ns = notesStateInit(), all = ns.voterList;
  let chosen = ns.voterFilter === 'ALL' ? [...all] : [].concat(ns.voterFilter);
  if (index < 0) chosen = chosen.length === all.length ? [] : [...all];
  else chosen = chosen.includes(all[index]) ? chosen.filter(v => v !== all[index]) : [...chosen, all[index]];
  ns.voterFilter = chosen.length === all.length ? 'ALL' : chosen;
  ns.selectedIds = [];
  renderNotesOverlay();
}
function nxHeader(ns, isAdmin, voters) {
  ns.voterList = voters;
  const btn = (color, action, icon, title, ink = '#fff') => `<button onclick="${action}" title="${title}" aria-label="${title}" class="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center hover:opacity-90" style="background:${color};color:${ink}">${icon}</button>`;
  const item = (action, label, on) => `<button onclick="${action}" class="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left ${on ? 'bg-zinc-800 font-bold' : 'hover:bg-zinc-800'}">${label}</button>`;
  const drop = (name, button, body) => `<div class="relative">${button}${ns.menu === name ? `<div class="absolute right-0 top-12 z-50 w-48 p-1 rounded-xl bg-zinc-900 border border-zinc-700 shadow-2xl text-zinc-100">${body}</div>` : ''}</div>`;
  let voterHtml = '';
  if (isAdmin) {
    const all = ns.voterFilter === 'ALL', chosen = all ? voters : [].concat(ns.voterFilter);
    let icon = nxSvg(NX_EYE), color = '#0284c7';
    if (!all && !chosen.length) { icon = nxSvg(NX_ICONS.eyeOff); color = '#52525b'; }
    else if (!all && chosen.length === 1) { icon = getVoterIcon(chosen[0]) || nxSvg(NX_EYE); color = getMemberColor(chosen[0]); }
    else if (!all) icon = nxSvg(NX_ICONS.dashedEye);
    voterHtml = drop('voter', btn(color, "nxMenu('voter')", icon, 'Votantes', notesGetContrastColor(color)),
      item('nxVoter(-1)', `<span>${all ? '☑' : '☐'}</span> Todos`, all) + voters.map((v, i) => item(`nxVoter(${i})`, `<span>${chosen.includes(v) ? '☑' : '☐'}</span><span style="color:${getMemberColor(v)}">${getVoterIcon(v)}</span> ${esc(v)}`, chosen.includes(v))).join(''));
  }
  const sortIcon = ns.sortChosen ? NX_ICONS[ns.sort] || NX_ICONS.updown : NX_ICONS.updown;
  return voterHtml
    + drop('sort', btn('#7c3aed', "nxMenu('sort')", nxSvg(sortIcon), 'Ordenar'), NX_SORTS.map(([v, l]) => item(`nxSort('${v}')`, nxSvg(NX_ICONS[v], 16) + l, ns.sort === v)).join(''))
    + btn('#fbbf24', 'notesCompareOpen()', nxSvg(NX_ICONS.scale), 'Comparar', '#18181b')
    + btn(ns.selectMode ? '#047857' : '#10b981', 'notesStateInit().selectMode=!notesStateInit().selectMode;notesStateInit().selectedIds=[];renderNotesOverlay()', nxSvg(NX_ICONS.select), 'Selecionar')
    + btn('#dc2626', 'notesTopTrash()', NOTES_ICON_TRASH, ns.selectedIds.length ? 'Apagar selecionadas' : 'Selecionar para apagar');
}
const NX_COPY = nxSvg(nxP('M5 7a2 2 0 0 0-2 2v11M5.803 18H5a2 2 0 0 0 0 4h9.5a.5.5 0 0 0 .5-.5V21M9 15V4a2 2 0 0 1 2-2h9.5a.5.5 0 0 1 .5.5v14a.5.5 0 0 1-.5.5H11a2 2 0 0 1 0-4h10'), 16);
