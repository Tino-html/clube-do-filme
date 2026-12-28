
const TODO_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 5h8"/><path d="M13 12h8"/><path d="M13 19h8"/><path d="m3 17 2 2 4-4"/><rect x="3" y="4" width="6" height="6" rx="1"/></svg>';
const edEl = () => document.getElementById('note-blank-editor');
function edChanged() { notesStateInit().active.payload.html = edEl().innerHTML; notesScheduleAutoSave(); }

/* ===== Texto ===== */
function edSize(px) {
  notesFmt('fontSize', '7');
  edEl().querySelectorAll('font[size="7"]').forEach(f => { f.removeAttribute('size'); f.style.fontSize = px + 'px'; f.style.lineHeight = '1.3'; });
  edChanged();
}
function edStroke(v) {
  const r = notesRange;
  if (!r || r.collapsed) return toast('Selecione um texto primeiro.');
  const frag = r.cloneContents();
  frag.querySelectorAll('[style]').forEach(e => e.style.webkitTextStroke = '');
  const box = document.createElement('div');
  box.appendChild(frag);
  notesClosePopup();
  notesFmt('insertHTML', `<span style="-webkit-text-stroke:${v}">${box.innerHTML}</span>`);
}
function edStrokeMenu() {
  notesPopup(`${notesPopupHead('Contorno do texto')}<div class="flex flex-wrap gap-2">${[['Remover contorno','0 transparent'],['Preto fino','0.6px #000'],['Preto grosso','1.4px #000'],['Vermelho','1px #dc2626'],['Azul','1px #2563eb'],['Dourado','1px #d97706']].map(([l, v]) => docBtn(`edStroke('${v}')`, l)).join('')}</div>`);
}
async function edCmd(cmd) {
  edMenuClose();
  const text = String(notesRange || '').trim();
  if (cmd === 'clear') { notesFmt('removeFormat'); notesFmt('unlink'); return notesFmt('hiliteColor', 'transparent'); }
  if (cmd === 'paste') {
    try { return notesFmt('insertText', await navigator.clipboard.readText()); }
    catch (e) { return toast('O navegador bloqueou a área de transferência. Use Ctrl+V.'); }
  }
  if (cmd === 'dict' || cmd === 'search') {
    if (!text) return toast('Selecione uma palavra.');
    return window.open((cmd === 'dict' ? 'https://www.dicio.com.br/pesquisa.php?q=' : 'https://www.google.com/search?q=') + encodeURIComponent(text), '_blank');
  }
  if (cmd === 'link') { const url = prompt('Endereço do link:', 'https://'); return url && notesFmt('createLink', url); }
  if (cmd === 'comment') return docComment();
  notesFmt(cmd);
}
function edTodo() { docInsert('<ul class="todo"><li>Tarefa</li></ul><div><br></div>'); }

const ED_ACTIONS = [['bold','Negrito'],['italic','Itálico'],['underline','Sublinhar'],['strikeThrough','Tachado'],['superscript','Sobrescrito'],['subscript','Subscrito'],['clear','Limpar formatação'],['copy','Copiar'],['cut','Recortar'],['paste','Colar'],['delete','Excluir'],['selectAll','Selecionar tudo'],['link','Inserir link'],['comment','Comentar'],['dict','Dicionário'],['search','Pesquisar no Google']];

/* ===== Menu de seleção e botão direito ===== */
function edMenuClose() { const m = document.getElementById('ed-menu'); if (m) m.remove(); }
function edMenu(x, y, list, row) {
  edMenuClose();
  const m = document.createElement('div');
  m.id = 'ed-menu';
  m.className = `fixed z-[80] bg-zinc-900 border border-zinc-700 rounded-xl p-1 shadow-2xl text-zinc-100 text-xs flex ${row ? 'gap-0.5' : 'flex-col w-56 max-h-[70vh] overflow-y-auto'}`;
  m.onmousedown = e => e.preventDefault();
  list.forEach(([label, fn]) => {
    const b = document.createElement('button');
    b.className = 'px-3 py-1.5 rounded-lg hover:bg-zinc-700 text-left whitespace-nowrap';
    b.textContent = label;
    b.onclick = () => { edMenuClose(); fn(); };
    m.appendChild(b);
  });
  document.body.appendChild(m);
  m.style.left = Math.max(4, Math.min(x, window.innerWidth - m.offsetWidth - 8)) + 'px';
  m.style.top = Math.max(4, Math.min(y, window.innerHeight - m.offsetHeight - 8)) + 'px';
}

/* ===== Planilha ===== */
function edSheetMenu() {
  notesPopup(`${notesPopupHead('Inserir planilha')}
    <label class="text-sm">Linhas <input id="sh-r" type="number" value="4" min="1" max="100" class="w-20 bg-zinc-950 border border-zinc-700 rounded px-2"></label>
    <label class="text-sm">Colunas <input id="sh-c" type="number" value="3" min="1" max="26" class="w-20 bg-zinc-950 border border-zinc-700 rounded px-2"></label>
    ${docBtn('edSheet()', 'Inserir', true)}
    <p class="text-xs text-zinc-500">Clique com o botão direito numa célula para mesclar, definir cabeçalho ou anotar.</p>`);
}
function edSheet() {
  const num = (id, max) => Math.min(max, Math.max(1, +document.getElementById(id).value || 1));
  const r = num('sh-r', 100), c = num('sh-c', 26);
  docInsert('<table>' + ('<tr>' + '<td><br></td>'.repeat(c) + '</tr>').repeat(r) + '</table><div><br></div>');
}
function edCellMenu(td) {
  const table = td.closest('table');
  const picked = [...table.querySelectorAll('td')].filter(c => notesRange && notesRange.intersectsNode(c));
  const done = fn => () => { fn(); edChanged(); };
  return [
    ['Mesclar células selecionadas', done(() => {
      if (picked.length < 2) return toast('Arraste para selecionar as células.');
      const first = picked[0];
      const sameRow = picked.every(c => c.parentNode === first.parentNode);
      const sameCol = picked.every(c => c.cellIndex === first.cellIndex);
      if (!sameRow && !sameCol) return toast('Mescle células de uma só linha ou coluna.');
      const total = picked.reduce((s, c) => s + (sameRow ? c.colSpan : c.rowSpan), 0);
      picked.slice(1).forEach(c => { if (c.innerText.trim()) first.innerHTML += ' ' + c.innerHTML; c.remove(); });
      if (sameRow) first.colSpan = total; else first.rowSpan = total;
    })],
    ['Definir/remover linha de cabeçalho', done(() => td.parentNode.classList.toggle('head'))],
    ['Nota na célula', done(() => {
      const t = prompt('Nota da célula (vazio remove):', td.title);
      if (t === null) return;
      td.title = t;
      td.classList.toggle('noted', !!t);
    })],
    ['Nova linha abaixo', done(() => { const tr = table.insertRow(td.parentNode.rowIndex + 1); for (let i = 0; i < td.parentNode.cells.length; i++) tr.insertCell().innerHTML = '<br>'; })],
    ['Nova coluna à direita', done(() => [...table.rows].forEach(tr => tr.insertCell(Math.min(td.cellIndex + 1, tr.cells.length)).innerHTML = '<br>'))],
    ['Excluir linha', done(() => td.parentNode.remove())],
    ['Excluir coluna', done(() => { const i = td.cellIndex; [...table.rows].forEach(tr => tr.cells[i] && tr.cells[i].remove()); })]
  ];
}

/* ===== Eventos ===== */
document.addEventListener('contextmenu', e => {
  const ed = edEl();
  if (!ed || !ed.contains(e.target) || notesIsReadOnly()) return;
  e.preventDefault();
  const td = e.target.closest('td');
  edMenu(e.clientX, e.clientY, (td ? edCellMenu(td) : []).concat(ED_ACTIONS.map(([c, l]) => [l, () => edCmd(c)])));
});
document.addEventListener('mouseup', e => {
  const ed = edEl();
  if (e.button !== 0 || e.target.closest('#ed-menu')) return;
  if (!ed || !ed.contains(e.target) || notesIsReadOnly()) return edMenuClose();
  setTimeout(() => {
    const s = window.getSelection();
    if (!s.rangeCount || s.isCollapsed) return edMenuClose();
    const r = s.getRangeAt(0).getBoundingClientRect();
    edMenu(r.left, r.top - 44, [['B','bold'],['I','italic'],['U','underline'],['S','strikeThrough'],['Limpar','clear'],['Copiar','copy'],['Link','link'],['💬','comment'],['Dicionário','dict']].map(([l, c]) => [l, () => edCmd(c)]), true);
  }, 10);
});
document.addEventListener('click', e => {
  const li = e.target.closest('#note-blank-editor ul.todo li');
  if (li && e.offsetX < 26 && !notesIsReadOnly()) { li.classList.toggle('done'); edChanged(); }
});
document.addEventListener('keydown', e => {
  const ed = edEl();
  if (e.key !== '/' || !ed || !ed.contains(e.target) || notesIsReadOnly()) return;
  const s = window.getSelection();
  if (s.anchorOffset === 0) { e.preventDefault(); docInsertMenu(); }
});

/* ===== Blocos, quebras, colunas ===== */
DOC_BLOCKS.unshift(['Título 3', '<h3>Título 3</h3>']);
DOC_BLOCKS.push(
  ['Propriedades', '<table class="props"><tr><td>Status</td><td>Rascunho</td></tr><tr><td>Data</td><td><br></td></tr><tr><td>Etiquetas</td><td><br></td></tr></table><div><br></div>'],
  ['Lista recolhível', '<details open><summary>Título da seção</summary><div>Conteúdo</div></details><div><br></div>'],
  ['Quebra de página', '<div class="pagebreak" contenteditable="false">— quebra de página —</div><div><br></div>'],
  ['Quebra de coluna', '<div class="colbreak" contenteditable="false">— quebra de coluna —</div><div><br></div>'],
  ['Quebra de linha', '<br><br>']
);
DOC_OPTS.cols = ['Colunas de texto', [['1','1'],['2','2'],['3','3'],['4','4']]];
DOC_OPTS.rule = ['Divisória entre colunas', [['none','Sem'],['solid','Linha'],['dashed','Tracejada']]];
DOC_OPTS.align = ['Alinhamento da página', [['left','Esquerda'],['center','Centro'],['justify','Justificado']]];
const docCfgBase = docCfg, docStyleBase = docStyle;
docCfg = n => Object.assign({ cols: '1', rule: 'none', align: 'left' }, docCfgBase(n));
docStyle = c => `${docStyleBase(c)};column-count:${c.cols};column-gap:32px;column-rule:1px ${c.rule};text-align:${c.align}`;

const ED_CSS = `#note-blank-editor h3{font-size:1.15em;font-weight:700} #note-blank-editor a{color:#2563eb;text-decoration:underline}
  ul.todo{list-style:none!important;padding-left:0!important} ul.todo li{padding-left:26px;position:relative} ul.todo li::before{content:'☐';position:absolute;left:2px} ul.todo li.done{text-decoration:line-through;opacity:.6} ul.todo li.done::before{content:'☑'}
  tr.head td{font-weight:700;background:rgba(113,113,122,.25)} td.noted{background-image:linear-gradient(225deg,#f59e0b 7px,transparent 7px)} table.props td:first-child{width:30%;opacity:.65}
  .pagebreak,.colbreak{border-top:2px dashed #a1a1aa;color:#a1a1aa;text-align:center;font-size:11px} .pagebreak{break-after:page;column-span:all} .colbreak{break-after:column}`;
document.head.insertAdjacentHTML('beforeend', `<style>${ED_CSS}</style>`);

/* ===== Barra ===== */
const docButtonsBase = notesDocButtons;
notesDocButtons = () => {
  const b = (fn, label, title) => `<button onmousedown="event.preventDefault()" onclick="${fn}" title="${title}" class="px-2 py-1.5 rounded hover:bg-zinc-800 text-xs font-bold">${label}</button>`;
  const sizes = [6,7,8,9,10,11,12,14,16,18,20,22,24,26,28,32,36,40,44,48,50];
  return `<label class="flex items-center gap-1 text-xs font-bold" title="Tamanho do texto">Aa
      <select onchange="edSize(this.value);this.selectedIndex=0" class="bg-zinc-950 border border-zinc-700 rounded px-1 py-1"><option>–</option>${sizes.map(s => `<option>${s}</option>`).join('')}</select></label>
    ${b('edTodo()', TODO_ICON, 'Lista de tarefas')}${b("edCmd('strikeThrough')", '<s>S</s>', 'Tachado')}${b('edStrokeMenu()', 'Contorno', 'Contorno do texto')}${b("edCmd('clear')", 'T✕', 'Limpar formatação')}
    ${b("edCmd('copy')", 'Copiar', 'Copiar')}${b("edCmd('cut')", 'Recortar', 'Recortar')}${b("edCmd('paste')", 'Colar', 'Colar')}${b("edCmd('delete')", 'Excluir', 'Excluir')}${b("edCmd('link')", '🔗', 'Link')}${b("edCmd('dict')", '📖', 'Dicionário')}${b('edSheetMenu()', '▦ Planilha', 'Inserir planilha')}
    ${docButtonsBase()}`;
};

/* ===== Exportar os outros modelos ===== */
function notesExportMenu() {
  notesPopup(`${notesPopupHead('Exportar')}<div class="flex gap-2">${docBtn("notesExportRecord('pdf')", 'PDF')}${docBtn("notesExportRecord('docx')", 'DOCX (Word)')}</div>`);
}
function notesExportRecord(fmt) {
  const n = notesStateInit().active;
  const labels = { summary: 'Resumo', tags: 'Tags', conviction: 'Convicção', pros: 'Prós', cons: 'Contras', comparison: 'Comparação', quote: 'Citação', timestamps: 'Momentos' };
  const keys = [...new Set([...Object.keys(n.payload.criteriaByCat || {}), ...Object.keys(n.payload.sheetByCat || {})])];
  const body = keys.map(k => {
    const [cat, id] = k.split('::');
    const it = state.items.find(x => x.id === (id || n.itemId));
    const rows = n.payload.criteriaByCat[k] || [];
    const sheet = (n.payload.sheetByCat || {})[k] || {};
    const fields = Object.entries(sheet).map(([f, v]) => [labels[f] || f, [v].flat(2).filter(Boolean).join(' · ')]).filter(x => x[1]);
    const total = rows.reduce((s, r) => s + (Number(String(r.score).replace(',', '.')) || 0), 0);
    if (!fields.length && !it && !rows.some(r => r.score !== '')) return '';
    return `<h2>${esc(NOTE_CAT_MAP[cat].label)}${it ? ' — ' + esc(it.title) : ''}</h2>
      <table><tr><th>Critério</th><th>Peso</th><th>Nota</th></tr>${rows.map(r => `<tr><td>${esc(r.name)}</td><td>${r.weight}</td><td>${esc(String(r.score))}</td></tr>`).join('')}<tr><th>Total</th><th></th><th>${total}</th></tr></table>
      ${fields.map(([l, v]) => `<p><b>${l}:</b> ${esc(v)}</p>`).join('')}`;
  }).join('');
  const title = n.title || NOTE_META_MAP[n.type].label;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:Arial,sans-serif}table{width:100%;border-collapse:collapse}td,th{border:1px solid #999;padding:4px;text-align:left}</style></head><body><h1>${esc(title)}</h1>${body || '<p>Nada preenchido ainda.</p>'}</body></html>`;
  notesClosePopup();
  if (fmt === 'pdf') {
    const w = window.open('', '_blank');
    if (!w) return toast('Libere os pop-ups para exportar o PDF.');
    w.document.write(html); w.document.close();
    return setTimeout(() => w.print(), 600);
  }
  const run = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(htmlDocx.asBlob(html)); a.download = title + '.docx'; a.click(); };
  if (window.htmlDocx) return run();
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.js';
  s.onload = run;
  document.head.appendChild(s);
}
const docExportHtmlBase = docExportHtml;
docExportHtml = () => docExportHtmlBase().replace('</head>', `<style>${ED_CSS}</style></head>`);

/* ===== Ícones ===== */
const ED_ICON = {};
Object.entries({
  bold: 'M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8', italic: 'M19 4h-9M14 20H5M15 4 9 20', underline: 'M6 4v6a6 6 0 0 0 12 0V4M4 20h16',
  strikeThrough: 'M16 4H9a3 3 0 0 0-2.83 4M14 12a4 4 0 0 1 0 8H6M4 12h16', superscript: 'm4 19 8-8M12 19l-8-8M20 12h-4c0-1.5.442-2 1.5-2.5S20 8.334 20 7.002c0-.472-.17-.93-.484-1.29a2.105 2.105 0 0 0-2.617-.436c-.42.239-.738.614-.899 1.06',
  subscript: 'm4 5 8 8M12 5l-8 8M20 19h-4c0-1.5.44-2 1.5-2.5S20 15.33 20 14c0-.47-.17-.93-.48-1.29a2.11 2.11 0 0 0-2.62-.44c-.42.24-.74.62-.9 1.07', clear: 'M4 7V4h16v3M5 20h6M13 4 8 20M15 15l5 5M20 15l-5 5',
  copy: 'M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2', cut: 'M3 6a3 3 0 1 0 6 0 3 3 0 1 0-6 0M8.12 8.12 12 12M20 4 8.12 15.88M3 18a3 3 0 1 0 6 0 3 3 0 1 0-6 0M14.8 14.8 20 20',
  paste: 'M15 2H9a1 1 0 0 0-1 1v2c0 .6.4 1 1 1h6c.6 0 1-.4 1-1V3c0-.6-.4-1-1-1ZM8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2M16 4h2a2 2 0 0 1 2 2v2M11 14h10M17 10l4 4-4 4', delete: 'M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6',
  selectAll: 'M5 3a2 2 0 0 0-2 2M19 3a2 2 0 0 1 2 2M21 19a2 2 0 0 1-2 2M5 21a2 2 0 0 1-2-2M9 3h1M9 21h1M14 3h1M14 21h1M3 9v1M21 9v1M3 14v1M21 14v1', link: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71',
  comment: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM12 7v6M9 10h6', dict: 'M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20M8 13l4-7 4 7M9.1 11h5.7',
  search: 'M3 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0M21 21l-4.3-4.3', sheet: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 9h18M3 15h18M9 9v12M15 9v12',
  justifyLeft: 'M3 6h18M3 12h12M3 18h15', justifyCenter: 'M3 6h18M6 12h12M5 18h14', justifyRight: 'M3 6h18M9 12h12M6 18h15', justifyFull: 'M3 6h18M3 12h18M3 18h18',
  insertUnorderedList: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', insertOrderedList: 'M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1',
  indent: 'M3 8l4 4-4 4M21 6H11M21 12H11M21 18H11', outdent: 'M7 8l-4 4 4 4M21 6H11M21 12H11M21 18H11', undo: 'M3 7v6h6M21 17a9 9 0 0 0-15-6.7L3 13', redo: 'M21 7v6h-6M3 17a9 9 0 0 1 15-6.7l3 2.7'
}).forEach(([k, d]) => ED_ICON[k] = `<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`);

/* ===== Barra agrupada ===== */
notesToolbar = ro => {
  if (ro) return '';
  const b = (fn, html, title) => `<button onmousedown="event.preventDefault()" onclick="${fn}" title="${title}" class="h-8 min-w-[32px] px-1.5 rounded hover:bg-zinc-800 flex items-center justify-center gap-1 text-xs font-bold">${html}</button>`;
  const f = (cmd, title) => b(`edCmd('${cmd}')`, ED_ICON[cmd], title);
  const g = items => `<div class="flex items-center gap-0.5 pr-2 border-r border-zinc-700">${items.join('')}</div>`;
  const color = (label, cmd, title) => `<label title="${title}" class="h-8 px-1.5 flex items-center gap-1 text-xs font-bold">${label}<input type="color" class="w-4 h-4 bg-transparent border-0" onchange="notesFmt('${cmd}', this.value)"></label>`;
  const sizes = [6,7,8,9,10,11,12,14,16,18,20,22,24,26,28,32,36,40,44,48,50];
  return `<div class="px-3 py-2 border-b border-zinc-800 bg-zinc-900/70 flex flex-wrap items-center gap-x-2 gap-y-1 text-zinc-100">
    ${g([f('undo','Desfazer'), f('redo','Refazer')])}
    ${g([`<select title="Tamanho do texto" onchange="edSize(this.value);this.selectedIndex=0" class="h-8 bg-zinc-950 border border-zinc-700 rounded text-xs px-1"><option>Aa</option>${sizes.map(s => `<option>${s}</option>`).join('')}</select>`])}
    ${g([f('bold','Negrito'), f('italic','Itálico'), f('underline','Sublinhado'), f('strikeThrough','Tachado'), f('superscript','Sobrescrito'), f('subscript','Subscrito')])}
    ${g([color('A','foreColor','Cor do texto'), color('<span class="bg-amber-300 text-zinc-950 px-1 rounded">ab</span>','hiliteColor','Marca-texto'), b('edStrokeMenu()','Contorno','Contorno do texto'), f('clear','Limpar formatação')])}
    ${g([f('justifyLeft','Esquerda'), f('justifyCenter','Centro'), f('justifyRight','Direita'), f('justifyFull','Justificar')])}
    ${g([f('insertUnorderedList','Marcadores'), f('insertOrderedList','Numerada'), b('edTodo()', TODO_ICON, 'Lista de tarefas'), f('outdent','Reduzir recuo'), f('indent','Aumentar recuo')])}
    ${g([f('cut','Recortar'), f('copy','Copiar'), f('paste','Colar'), f('delete','Excluir'), f('selectAll','Selecionar tudo')])}
    ${g([f('link','Inserir link'), f('comment','Comentar'), f('dict','Dicionário'), f('search','Pesquisar no Google'), b('edSheetMenu()', ED_ICON.sheet, 'Planilha')])}
    ${docButtonsBase()}
  </div>`;
};
const edMenuBase = edMenu;
edMenu = (x, y, list, row) => {
  edMenuBase(x, y, list, row);
  const byLabel = Object.fromEntries(ED_ACTIONS.map(([c, l]) => [l, c]));
  document.querySelectorAll('#ed-menu button').forEach(btn => {
    const cmd = row ? { B: 'bold', I: 'italic', U: 'underline', S: 'strikeThrough', Limpar: 'clear', Copiar: 'copy', Link: 'link', '💬': 'comment', 'Dicionário': 'dict' }[btn.textContent] : byLabel[btn.textContent];
    if (!cmd) return;
    btn.title = btn.textContent;
    btn.classList.add('flex', 'items-center', 'gap-2');
    btn.innerHTML = ED_ICON[cmd] + (row ? '' : btn.title);
  });
};

/* ===== Objetos: imagens, cards, comentários e tabelas ===== */
let edObj = null, edClip = '';
function edPick(el) {
  document.querySelectorAll('#note-blank-editor .objsel').forEach(e => e.classList.remove('objsel'));
  edObj = el;
  if (el) { el.classList.add('objsel'); window.getSelection().removeAllRanges(); }
}
function edFindObj(e) {
  const ed = edEl();
  let t = e.target.closest('img, [contenteditable="false"]');
  if (t && t.classList.contains('emo')) return null;
  // imagem atrás do texto: procura por baixo do ponteiro
  if (!t || !ed.contains(t) || t === ed) t = document.elementsFromPoint(e.clientX, e.clientY).find(x => x.tagName === 'IMG' && ed.contains(x) && x.closest('[data-layer]')) || null;
  if (!t) return null;
  return t.closest('[contenteditable="false"]') !== ed ? (t.closest('[contenteditable="false"]') || t) : t;
}
const edCmdBase = edCmd;
edCmd = async cmd => {
  const cells = [...edEl().querySelectorAll('td.sel')];
  if (edObj && edObj.isConnected && ['copy', 'cut', 'delete'].includes(cmd)) {
    edMenuClose();
    if (cmd !== 'delete') { const c = edObj.cloneNode(true); c.classList.remove('objsel'); edClip = c.outerHTML; }
    if (cmd !== 'copy') { edObj.remove(); edObj = null; edChanged(); }
    return;
  }
  if (cells.length > 1 && ['copy', 'cut', 'delete'].includes(cmd)) {
    edMenuClose();
    edClip = '';
    if (cmd !== 'delete') navigator.clipboard?.writeText(cells.map(c => c.innerText.trim()).join('\t'));
    if (cmd !== 'copy') { cells.forEach(c => c.innerHTML = '<br>'); edChanged(); }
    return;
  }
  if (cmd === 'paste' && edClip) { edMenuClose(); return docInsert(edClip + '<div><br></div>'); }
  if (cmd === 'copy' || cmd === 'cut') edClip = '';
  return edCmdBase(cmd);
};
function edImage(mode) {
  const o = edObj;
  o.removeAttribute('data-layer');
  Object.assign(o.style, { float: '', display: '', margin: '', position: '', zIndex: '', left: '', top: '', width: o.style.width });
  if (mode === 'inline') o.style.display = 'inline-block';
  if (mode === 'left') Object.assign(o.style, { float: 'left', margin: '4px 16px 8px 0' });
  if (mode === 'right') Object.assign(o.style, { float: 'right', margin: '4px 0 8px 16px' });
  if (mode === 'center') Object.assign(o.style, { display: 'block', margin: '8px auto' });
  if (mode === 'front' || mode === 'behind') {
    const top = o.offsetTop, left = o.offsetLeft;
    o.dataset.layer = mode;
    Object.assign(o.style, { position: 'absolute', zIndex: mode === 'front' ? '5' : '-1', top: top + 'px', left: left + 'px' });
  }
  if (o.tagName !== 'IMG') o.style.width = o.style.width || 'fit-content';
  edChanged();
}
function edImageWidth(px) {
  const img = edObj.tagName === 'IMG' ? edObj : edObj.querySelector('img');
  if (img) { img.style.width = px + 'px'; edChanged(); }
}
function edObjMenu() {
  const items = [['Copiar', () => edCmd('copy')], ['Recortar', () => edCmd('cut')], ['Excluir', () => edCmd('delete')]];
  if (edObj.tagName === 'IMG' || edObj.querySelector('img')) items.unshift(
    ['Em linha com o texto', () => edImage('inline')], ['À esquerda (texto contorna)', () => edImage('left')], ['À direita (texto contorna)', () => edImage('right')],
    ['Centralizada', () => edImage('center')], ['Em frente ao texto', () => edImage('front')], ['Atrás do texto', () => edImage('behind')],
    ['Tamanho pequeno', () => edImageWidth(150)], ['Tamanho médio', () => edImageWidth(360)], ['Tamanho grande', () => edImageWidth(640)]);
  return items;
}

/* ===== Planilha no estilo da ficha ===== */
function edPaint(table) {
  const st = JSON.parse(table.dataset.style || '{"mode":"intercalado","c1":"#F8FAFC","c2":"#E2E8F0"}');
  table.classList.add('sheet');
  [...table.rows].forEach((tr, i) => {
    const bg = notesRowBg(st, i, table.rows.length);
    [...tr.cells].forEach(td => { td.style.backgroundColor = bg; td.style.color = notesGetContrastColor(bg); });
  });
}
function edStyleMenu(table) {
  const opts = [['Intercalado', { mode: 'intercalado', c1: '#F8FAFC', c2: '#E2E8F0' }], ['Branco', { mode: 'mono', mono: '#FFFFFF' }], ['Amarelo', { mode: 'mono', mono: '#FEF3C7' }],
    ...Object.keys(TONAL_PALETTES).map(k => ['Tons ' + k, { mode: 'tonal', palette: k }])];
  notesPopup(`${notesPopupHead('Estilo da planilha')}<div class="flex flex-wrap gap-2">${opts.map((o, i) => docBtn('', o[0]).replace('onclick=""', `data-i="${i}"`)).join('')}</div>`)
    .querySelectorAll('[data-i]').forEach(b => b.onclick = () => { table.dataset.style = JSON.stringify(opts[b.dataset.i][1]); edPaint(table); notesClosePopup(); edChanged(); });
}
const edSheetBase = edSheet;
edSheet = () => { edSheetBase(); edEl().querySelectorAll('table:not(.props)').forEach(edPaint); edChanged(); };

function edGrid(table) {
  const grid = [];
  [...table.rows].forEach((tr, r) => {
    grid[r] = grid[r] || [];
    let c = 0;
    [...tr.cells].forEach(td => {
      while (grid[r][c]) c++;
      for (let i = 0; i < td.rowSpan; i++) for (let j = 0; j < td.colSpan; j++) (grid[r + i] = grid[r + i] || [])[c + j] = td;
      c += td.colSpan;
    });
  });
  return grid;
}
function edSelectCells(a, b) {
  const table = a.closest('table'), grid = edGrid(table);
  const pos = td => { for (let r = 0; r < grid.length; r++) { const c = grid[r].indexOf(td); if (c >= 0) return [r, c]; } };
  const [r1, c1] = pos(a), [r2, c2] = pos(b);
  table.querySelectorAll('td').forEach(td => td.classList.remove('sel'));
  for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) grid[r][c] && grid[r][c].classList.add('sel');
}
const edCellMenuBase = edCellMenu;
edCellMenu = td => {
  const table = td.closest('table');
  const repaint = fn => () => { fn(); if (table.isConnected) edPaint(table); edChanged(); };
  const list = edCellMenuBase(td).slice(1).map(([l, fn]) => [l, repaint(fn)]);
  list.unshift(['Mesclar células selecionadas', repaint(() => {
    const cells = [...table.querySelectorAll('td.sel')];
    if (cells.length < 2) return toast('Arraste sobre as células para selecionar.');
    const grid = edGrid(table), rows = [], cols = [];
    grid.forEach((row, r) => row.forEach((c, i) => { if (cells.includes(c)) { rows.push(r); cols.push(i); } }));
    const h = Math.max(...rows) - Math.min(...rows) + 1, w = Math.max(...cols) - Math.min(...cols) + 1;
    if (h * w !== rows.length) return toast('Selecione um bloco retangular.');
    const first = cells[0];
    cells.slice(1).forEach(c => { if (c.innerText.trim()) first.innerHTML += ' ' + c.innerHTML; c.remove(); });
    first.colSpan = w; first.rowSpan = h;
  })], ['Desfazer mesclagem', repaint(() => {
    const span = td.colSpan, rowsDown = td.rowSpan, start = td.cellIndex, r = td.parentNode.rowIndex;
    td.colSpan = td.rowSpan = 1;
    for (let i = 0; i < rowsDown; i++) for (let j = i ? 0 : 1; j < span; j++) { const tr = table.rows[r + i]; tr.insertCell(Math.min(start + (i ? 0 : 1), tr.cells.length)).innerHTML = '<br>'; }
  })], ['Estilo da planilha', () => edStyleMenu(table)], ['Excluir planilha', () => { table.remove(); edChanged(); }]);
  return list;
};

/* ===== Mouse e teclado ===== */
let edFrom = null, edDrag = null;
document.addEventListener('mousedown', e => {
  const ed = edEl();
  if (!ed || e.target.closest('#ed-menu, #notes-popup, button, select, label')) return;
  const td = ed.contains(e.target) ? e.target.closest('td') : null;
  if (e.button === 0 || !td || !td.classList.contains('sel')) ed.querySelectorAll('td.sel').forEach(c => c.classList.remove('sel'));
  if (!ed.contains(e.target) || notesIsReadOnly()) return edPick(null);
  const obj = edFindObj(e);
  edPick(obj);
  if (obj) {
    e.preventDefault();
    if (obj.dataset.layer && e.button === 0) edDrag = { x: e.clientX - obj.offsetLeft, y: e.clientY - obj.offsetTop };
  } else if (td && e.button === 0) edFrom = td;
}, true);
document.addEventListener('mousemove', e => {
  if (edDrag && edObj) Object.assign(edObj.style, { left: e.clientX - edDrag.x + 'px', top: e.clientY - edDrag.y + 'px' });
  const td = e.target.closest && e.target.closest('#note-blank-editor td');
  if (edFrom && td && td.closest('table') === edFrom.closest('table') && (td !== edFrom || edFrom.classList.contains('sel'))) {
    e.preventDefault();
    window.getSelection().removeAllRanges();
    edSelectCells(edFrom, td);
  }
});
document.addEventListener('mouseup', () => { if (edDrag) edChanged(); edDrag = edFrom = null; });
document.addEventListener('contextmenu', e => {
  const ed = edEl();
  if (!ed || !ed.contains(e.target) || notesIsReadOnly()) return;
  const obj = edFindObj(e);
  const cmt = e.target.closest('#note-blank-editor div');
  if (obj) { e.preventDefault(); e.stopImmediatePropagation(); edPick(obj); edMenu(e.clientX, e.clientY, edObjMenu()); }
  else if (cmt && cmt !== ed && cmt.textContent.startsWith('💬')) { e.preventDefault(); e.stopImmediatePropagation(); edMenu(e.clientX, e.clientY, [['Excluir comentário', () => { cmt.remove(); edChanged(); }], ['Copiar comentário', () => edClip = cmt.outerHTML]]); }
}, true);
document.addEventListener('keydown', e => {
  if (!edEl()) return;
  const cells = edEl().querySelectorAll('td.sel').length > 1;
  const cmd = e.key === 'Delete' || e.key === 'Backspace' ? 'delete' : (e.ctrlKey || e.metaKey) && { c: 'copy', x: 'cut', v: 'paste' }[e.key.toLowerCase()];
  if (cmd && ((edObj && edObj.isConnected) || cells || (cmd === 'paste' && edClip.startsWith('<')))) { e.preventDefault(); edCmd(cmd); }
}, true);
document.addEventListener('copy', () => { if (!edObj) edClip = ''; });

const ED_CSS2 = `#note-blank-editor{position:relative;isolation:isolate} #note-blank-editor .objsel{outline:3px solid #3b82f6;cursor:move}
  #note-blank-editor table.sheet{border-collapse:separate;border-spacing:0 6px} #note-blank-editor table.sheet td{border:0;border-right:1px solid rgba(113,113,122,.25);padding:10px 14px}
  #note-blank-editor table.sheet td:first-child{border-radius:14px 0 0 14px} #note-blank-editor table.sheet td:last-child{border-radius:0 14px 14px 0;border-right:0}
  #note-blank-editor table td:hover{box-shadow:inset 0 0 0 2px #93c5fd} #note-blank-editor table td.sel{box-shadow:inset 0 0 0 100px rgba(59,130,246,.3)}`;
document.head.insertAdjacentHTML('beforeend', `<style>${ED_CSS2}</style>`);
const docExportHtmlBase2 = docExportHtml;
docExportHtml = () => docExportHtmlBase2().replace('</head>', `<style>${ED_CSS2.replace(/objsel/g, 'x').replace(/td\.sel/g, 'td.x')}</style></head>`);

/* ===== Ícones dos blocos e do menu da planilha ===== */
const edSvg = (body, size = 17) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-3px;flex-shrink:0">${body}</svg>`;
const edPath = d => `<path d="${d}"/>`;
const edBox = '<rect width="18" height="18" x="3" y="3" rx="2"/>';
const ICON_CONTORNO = edSvg(edPath('M21 11a8 8 0 0 0-8-8M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'));
const ICON_LAMPADA = edSvg(edPath('M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4'));
const ICON_BALAO = edSvg(edPath('M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z'));
const MENU_ICONS = {
  'Mesclar células selecionadas': edBox + edPath('M12 21v-6M12 9V3M3 15h18M3 9h18'),
  'Desfazer mesclagem': edBox + edPath('M12 15V9M3 15h18M3 9h18'),
  'Estilo da planilha': '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/>' + edPath('M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z'),
  'Excluir planilha': edPath('M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6'),
  'Definir/remover linha de cabeçalho': edBox + edPath('M3 9h18'),
  'Nota na célula': edPath('M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8ZM15 3v4a2 2 0 0 0 2 2h4'),
  'Nova linha abaixo': '<rect width="13" height="7" x="3" y="3" rx="1"/><rect width="13" height="7" x="3" y="14" rx="1"/>' + edPath('m22 15-3-3 3-3'),
  'Nova coluna à direita': '<rect width="7" height="13" x="3" y="3" rx="1"/><rect width="7" height="13" x="14" y="3" rx="1"/>' + edPath('m9 22 3-3 3 3'),
  'Excluir linha': edBox + edPath('M3 12h18'),
  'Excluir coluna': edBox + edPath('M12 3v18'),
  'Excluir comentário': edPath('M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6'),
  'Copiar comentário': edPath('M22 17a2 2 0 0 1-2 2H7l-5 3V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z')
};
const edMenuBase2 = edMenu;
edMenu = (x, y, list, row) => {
  edMenuBase2(x, y, list, row);
  document.querySelectorAll('#ed-menu button').forEach(b => {
    const body = MENU_ICONS[b.textContent];
    if (!body) return;
    const label = b.textContent;
    b.classList.add('flex', 'items-center', 'gap-2');
    b.innerHTML = edSvg(body) + label;
  });
};
const notesToolbarBase = notesToolbar;
notesToolbar = ro => notesToolbarBase(ro).replace('>Contorno</button>', `>${ICON_CONTORNO}</button>`);

/* ===== Blocos ===== */
DOC_BLOCKS.find(b => b[0] === 'Destaque')[1] = `<div style="background:#fef3c7;color:#18181b;border-radius:10px;padding:10px 14px">${ICON_LAMPADA} Destaque</div><div><br></div>`;
DOC_BLOCKS.find(b => b[0] === 'Divisor')[0] = 'Linha horizontal (---)';
docComment = () => docInsert(`<div data-cmt="1" style="border-left:4px solid #38bdf8;background:#e0f2fe;color:#0c4a6e;border-radius:8px;padding:6px 12px;font-size:14px">${ICON_BALAO} <b>${esc(state.user.name)}:</b> escreva aqui</div><div><br></div>`);
document.addEventListener('contextmenu', e => {
  const cmt = edEl() && !notesIsReadOnly() && e.target.closest('#note-blank-editor [data-cmt]');
  if (!cmt) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  edMenu(e.clientX, e.clientY, [['Excluir comentário', () => { cmt.remove(); edChanged(); }], ['Copiar comentário', () => edClip = cmt.outerHTML]]);
}, true);
document.head.insertAdjacentHTML('beforeend', '<style>#note-blank-editor hr{border:0;border-top:1px solid currentColor;opacity:.5;margin:12px 0;width:100%}</style>');

/* ===== Pop-ups de link e nota de célula ===== */
function edAsk(title, value, onOk) {
  const box = notesPopup(`${notesPopupHead(title)}<input data-v class="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm">
    <div class="flex justify-end gap-2"><button onclick="notesClosePopup()" class="px-4 py-2 rounded-xl bg-zinc-800 text-sm">Cancelar</button>
    <button data-ok class="px-4 py-2 rounded-xl bg-amber-300 text-zinc-950 text-sm font-bold">OK</button></div>`);
  const input = box.querySelector('[data-v]');
  input.value = value;
  input.focus();
  const ok = () => { const v = input.value.trim(); notesClosePopup(); onOk(v); };
  box.querySelector('[data-ok]').onclick = ok;
  input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } };
}
const edCmdBase2 = edCmd;
edCmd = async cmd => {
  if (cmd !== 'link') return edCmdBase2(cmd);
  edMenuClose();
  const range = notesRange && notesRange.cloneRange();
  edAsk('Inserir link', 'https://', url => {
    if (!url || url === 'https://') return;
    if (!/^(https?:|mailto:)/i.test(url)) url = 'https://' + url;
    notesRange = range;
    if (range && !range.collapsed) notesFmt('createLink', url);
    else docInsert(`<a href="${esc(url)}" target="_blank">${esc(url)}</a>&nbsp;`);
  });
};
const edCellMenuBase2 = edCellMenu;
edCellMenu = td => edCellMenuBase2(td).map(([l, fn]) => l !== 'Nota na célula' ? [l, fn] : [l, () => edAsk('Nota na célula (vazio remove)', td.title, t => { td.title = t; td.classList.toggle('noted', !!t); edChanged(); })]);

/* ===== Estilo da planilha, como o da ficha ===== */
edStyleMenu = (table, mode) => {
  const s = JSON.parse(table.dataset.style || '{"mode":"intercalado","c1":"#F8FAFC","c2":"#E2E8F0"}');
  const dm = mode || s.mode;
  const cls = 'w-full mt-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5 text-sm';
  const sel = (id, options, cur) => `<select data-${id} class="${cls}">${options.map(([v, l]) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  const colors = MONO_COLORS_24.map(([n, h]) => [h, n]);
  const fields = dm === 'mono' ? `<label>Cor única${sel('c1', colors, s.mono)}</label>`
    : dm === 'intercalado' ? `<div class="grid grid-cols-2 gap-2"><label>Cor 1 (ímpar)${sel('c1', colors, s.c1)}</label><label>Cor 2 (par)${sel('c2', colors, s.c2)}</label></div>`
    : dm === 'artes' ? `<label>Paleta Artes<select data-pal class="${cls}">${notesArtOptions(s.palette)}</select></label>`
    : `<label>${dm === 'especial' ? 'Paleta Especial' : 'Paleta Tonalizada'}${sel('pal', (dm === 'especial' ? SPECIAL_ONLY_KEYS : TONAL_ONLY_KEYS).map(k => [k, TONAL_PALETTES[k].label]), s.palette)}</label>`;
  const box = notesPopup(`${notesPopupHead('Estilo da Tabela')}${sel('mode', [['mono', 'Monocromático (1 cor)'], ['intercalado', 'Intercalado (2 cores)'], ['tonal', 'Paletas Tonalizadas'], ['especial', 'Paletas Especiais'], ['artes', 'Paletas Artes']], dm)}${fields}
    <button data-ok class="w-full py-2 rounded-xl font-bold text-zinc-950" style="background:#fffeb3">Aplicar estilo</button>`);
  box.querySelector('[data-mode]').onchange = e => edStyleMenu(table, e.target.value);
  box.querySelector('[data-ok]').onclick = () => {
    const get = id => (box.querySelector(`[data-${id}]`) || {}).value;
    const style = { mode: dm };
    if (dm === 'mono') style.mono = get('c1');
    else if (dm === 'intercalado') { style.c1 = get('c1'); style.c2 = get('c2'); }
    else style.palette = get('pal');
    table.dataset.style = JSON.stringify(style);
    edPaint(table);
    notesClosePopup();
    edChanged();
  };
};

/* ===== Enter: "---" e comandos secretos ===== */
document.addEventListener('keydown', e => {
  const ed = edEl();
  if (e.key !== 'Enter' || e.shiftKey || !ed || !ed.contains(e.target) || notesIsReadOnly()) return;
  const key = ed.innerText.trim().toLowerCase().replace(/\s+/g, ' ');
  const secret = typeof NOTE_SECRETS !== 'undefined' && NOTE_SECRETS[key];
  if (secret && !ed.querySelector('img, table, hr')) {
    e.preventDefault();
    const n = notesStateInit().active;
    Object.assign(n.payload, { icon: secret.icon, color: secret.color, html: esc(secret.text.trim()).replace(/\n/g, '<br>') });
    if (secret.title) n.title = secret.title;
    renderNotesOverlay();
    notesScheduleAutoSave();
    if (!secret.text.trim()) toast('Comando reconhecido, mas o texto dele ainda está vazio no JS_Segredos.');
    return;
  }
  const s = window.getSelection();
  const node = s.anchorNode;
  if (node && node.nodeType === 3 && node.textContent.trim() === '---') {
    e.preventDefault();
    const r = document.createRange();
    r.selectNodeContents(node);
    s.removeAllRanges();
    s.addRange(r);
    document.execCommand('insertHTML', false, '<hr><div><br></div>');
    edChanged();
  }
}, true);

/* ===== Mais 20 fontes ===== */
const EXTRA_FONTS = ['Open Sans','Montserrat','Oswald','Raleway','Nunito','Merriweather','Playfair Display','Inter','Ubuntu','PT Serif','Source Code Pro','Dancing Script','Pacifico','Lobster','Anton','Comic Neue','Cinzel','Special Elite','Indie Flower','Press Start 2P'];
const EXTRA_FONTS_URL = 'https://fonts.googleapis.com/css2?' + EXTRA_FONTS.map(f => 'family=' + f.replace(/ /g, '+')).join('&') + '&display=swap';
EXTRA_FONTS.forEach(f => DOC_FONTS.push([f, `"${f}", sans-serif`]));
document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${EXTRA_FONTS_URL}">`);
const docExportHtmlBase3 = docExportHtml;
docExportHtml = () => docExportHtmlBase3().replace('</head>', `<link rel="stylesheet" href="${EXTRA_FONTS_URL}"></head>`);

/* ===== Barra recolhível no celular ===== */
let edBarOpen = false;
function edToggleBar(btn) {
  edBarOpen = !edBarOpen;
  btn.parentNode.classList.toggle('ed-min', !edBarOpen);
  btn.textContent = edBarOpen ? 'Reduzir ▲' : 'Ampliar ▼';
}
const notesToolbarBase3 = notesToolbar;
notesToolbar = ro => {
  const html = notesToolbarBase3(ro).trim();
  if (!html) return '';
  const toggle = `<button onmousedown="event.preventDefault()" onclick="edToggleBar(this)" class="ed-toggle h-8 px-3 rounded-lg bg-amber-300 text-zinc-950 text-xs font-bold">${edBarOpen ? 'Reduzir ▲' : 'Ampliar ▼'}</button>`;
  return html.replace('<div class="px-3', `<div class="ed-bar ${edBarOpen ? '' : 'ed-min'} px-3`).replace('>', '>' + toggle);
};
document.head.insertAdjacentHTML('beforeend', `<style>.ed-toggle{display:none}
@media (max-width:640px){ .ed-toggle{display:block;flex-shrink:0} .ed-bar.ed-min{flex-wrap:nowrap;overflow-x:auto} .ed-bar.ed-min>*{flex-shrink:0} }</style>`);
