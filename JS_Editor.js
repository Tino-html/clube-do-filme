
const DOC_FONTS = [['Padrão','ui-sans-serif, system-ui, sans-serif'],['Arial','Arial, sans-serif'],['Times New Roman','"Times New Roman", serif'],['Calibri','Calibri, Carlito, sans-serif'],['Georgia','Georgia, serif'],['Verdana','Verdana, sans-serif'],['Courier','"Courier New", monospace'],['Bebas Neue','"Bebas Neue", sans-serif'],['Roboto','Roboto, sans-serif'],['Lora','Lora, serif'],['Poppins','Poppins, sans-serif'],['Caveat (manuscrita)','Caveat, cursive']];
(() => {
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Carlito&family=Roboto&family=Lora&family=Poppins&family=Caveat&display=swap';
  document.head.appendChild(l);
})();

const DOC_LINES = {
  none: ['Liso'], narrow: ['Pautado estreito', 24], medium: ['Pautado médio', 32], wide: ['Pautado largo', 40],
  school: ['Caderno escolar', 32], grid: ['Quadriculado pequeno', 20], gridL: ['Quadriculado grande', 40],
  mm: ['Milimetrado', 10], dots: ['Pontilhado', 24], column: ['Cornell (coluna de tópicos)', 32]
};
const DOC_OPTS = {
  mode: ['Modo de página', [['scroll','Rolagem infinita'],['a4','Páginas A4']]],
  orient: ['Orientação (A4)', [['portrait','Retrato'],['landscape','Paisagem']]],
  margin: ['Margens', [['24','Estreitas'],['56','Normais'],['96','Largas']]],
  border: ['Borda', [['none','Sem borda'],['solid','Simples'],['double','Dupla'],['dashed','Tracejada']]],
  size: ['Tamanho do texto', [['13','Pequeno'],['16','Médio'],['19','Grande'],['23','Enorme']]]
};

function docCfg(n) {
  return Object.assign({ bg: '#FFFFFF', font: 0, lines: 'none', mode: 'scroll', orient: 'portrait', margin: '56', border: 'none', size: '16' }, n.payload.page);
}

function docStyle(c) {
  const ink = notesGetContrastColor(c.bg);
  const rule = ink === '#18181b' ? 'rgba(30,64,175,.22)' : 'rgba(255,255,255,.22)';
  const h = DOC_LINES[c.lines][1];
  const row = `linear-gradient(transparent ${h - 1}px, ${rule} ${h - 1}px)`;
  const col = `linear-gradient(90deg, transparent ${h - 1}px, ${rule} ${h - 1}px)`;
  let images = [], sizes = [];
  if (c.lines === 'dots') { images = [`radial-gradient(${rule} 1.5px, transparent 2px)`]; sizes = [`${h}px ${h}px`]; }
  else if (['grid','gridL','mm'].includes(c.lines)) { images = [row, col]; sizes = [`100% ${h}px`, `${h}px 100%`]; }
  else if (h) { images = [row]; sizes = [`100% ${h}px`]; }
  if (c.lines === 'school') { images.unshift('linear-gradient(90deg, transparent 46px, #f87171 46px, #f87171 48px, transparent 48px)'); sizes.unshift('100% 100%'); }
  if (c.lines === 'column') { images.unshift(`linear-gradient(90deg, transparent 28%, ${rule} 28%, ${rule} calc(28% + 2px), transparent calc(28% + 2px))`); sizes.unshift('100% 100%'); }
  const a4 = c.mode === 'a4';
  const w = c.orient === 'landscape' ? 1123 : 794;
  const ph = c.orient === 'landscape' ? 794 : 1123;
  if (a4) { images.unshift(`linear-gradient(transparent ${ph - 12}px, #52525b ${ph - 12}px)`); sizes.unshift(`100% ${ph}px`); }
  const pad = c.lines === 'school' ? Math.max(+c.margin, 64) : +c.margin;
  return [`background-color:${c.bg}`, `color:${ink}`, `font-family:${DOC_FONTS[c.font][1].replace(/"/g, "'")}`,
    `font-size:${c.size}px`, `line-height:${h && h >= 20 ? h + 'px' : '1.6'}`, `padding:${h || 24}px ${pad}px`,
    images.length ? `background-image:${images.join(',')};background-size:${sizes.join(',')}` : '',
    c.border === 'none' ? '' : `outline:${c.border === 'double' ? '5px double' : '2px ' + c.border} ${ink};outline-offset:-${Math.round(pad / 2)}px`,
    a4 ? `width:${w}px;min-height:${ph}px;margin:16px auto` : 'width:100%;min-height:100%'].filter(Boolean).join(';');
}

function notesPageHtml(n, ro) {
  return `<style>
    #note-blank-editor h1{font-size:2em;font-weight:800} #note-blank-editor h2{font-size:1.4em;font-weight:700}
    #note-blank-editor table{width:100%;border-collapse:collapse} #note-blank-editor td{border:1px solid currentColor;padding:4px 8px}
  </style>
  <div data-notes-scroll class="flex-1 overflow-auto ${docCfg(n).mode === 'a4' ? 'bg-zinc-800' : ''}">
    <div id="note-blank-editor" contenteditable="${ro ? 'false' : 'true'}" oninput="notesScheduleAutoSave()" class="focus:outline-none" style="${docStyle(docCfg(n))}">${n.payload.html || ''}</div>
  </div>`;
}

function notesDocButtons() {
  const b = (fn, label) => `<button onmousedown="event.preventDefault()" onclick="${fn}" class="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-bold">${label}</button>`;
  return `<div class="ml-auto flex gap-2">${b('docInsertMenu()', '＋ Inserir')}${b('docPageMenu()', '⚙ Página')}</div>`;
}

const docBtn = (fn, label, on) => `<button onclick="${fn}" class="px-3 py-2 rounded-lg text-xs text-left ${on ? 'bg-amber-300 text-zinc-950 font-bold' : 'bg-zinc-800 hover:bg-zinc-700'}">${label}</button>`;
const docSection = (title, body) => `<div class="text-[11px] font-bold uppercase text-zinc-500 pt-2">${title}</div><div class="flex flex-wrap gap-1.5">${body}</div>`;

function docPageMenu() {
  const c = docCfg(notesStateInit().active);
  notesPopup(`${notesPopupHead('Página')}<div class="overflow-y-auto space-y-1">
    ${docSection('Fundo', docBtn('docColorMenu()', 'Escolher cor'))}
    ${docSection('Fonte', DOC_FONTS.map((f, i) => `<span style='font-family:${f[1]}'>${docBtn(`docSet('font',${i})`, f[0], c.font === i)}</span>`).join(''))}
    ${docSection('Linhas e padrões', Object.entries(DOC_LINES).map(([k, v]) => docBtn(`docSet('lines','${k}')`, v[0], c.lines === k)).join(''))}
    ${Object.entries(DOC_OPTS).map(([key, [title, list]]) => docSection(title, list.map(([v, l]) => docBtn(`docSet('${key}','${v}')`, l, c[key] === v)).join(''))).join('')}
    ${docSection('Exportar', docBtn('docExportPdf()', 'PDF') + docBtn('docExportDocx()', 'DOCX (Word)'))}
    <div class="text-xs text-zinc-500 pt-2">${(document.getElementById('note-blank-editor').innerText.trim().match(/\S+/g) || []).length} palavras</div>
  </div>`);
}

function docColorMenu() {
  notesPopup(`${notesPopupHead('Cor da página')}<div class="overflow-y-auto">${NOTES_COLOR_GROUPS.map(([g, list]) => `<div class="text-[11px] font-bold uppercase text-zinc-500 py-1">${g}</div>
    <div class="grid grid-cols-12 gap-1.5">${list.map(([name, h]) => `<button title="${name}" onclick="docSet('bg','#${h}')" class="w-full aspect-square rounded-full border border-white/30" style="background:#${h}"></button>`).join('')}</div>`).join('')}</div>`);
}

function docSet(key, value) {
  const n = notesStateInit().active;
  n.payload.html = document.getElementById('note-blank-editor').innerHTML;
  n.payload.page = Object.assign(docCfg(n), { [key]: value });
  renderNotesOverlay();
  notesScheduleAutoSave();
  docPageMenu();
}

function docInsert(html) {
  notesClosePopup();
  const ed = document.getElementById('note-blank-editor');
  if (!notesRange || !ed.contains(notesRange.commonAncestorContainer)) {
    notesRange = document.createRange();
    notesRange.selectNodeContents(ed);
    notesRange.collapse(false);
  }
  notesFmt('insertHTML', html);
}

const DOC_BLOCKS = [
  ['Título', '<h1>Título</h1>'], ['Subtítulo', '<h2>Subtítulo</h2>'], ['Divisor', '<hr><div><br></div>'],
  ['Tarefa', '<div>☐ Tarefa</div>'], ['Tabela 3×3', '<table>' + ('<tr>' + '<td><br></td>'.repeat(3) + '</tr>').repeat(3) + '</table><div><br></div>'],
  ['Destaque', '<div style="background:#fef3c7;color:#18181b;border-radius:10px;padding:10px 14px">💡 Destaque</div><div><br></div>'],
  ['Citação', '<blockquote style="border-left:4px solid #f59e0b;padding-left:12px;font-style:italic">Citação</blockquote><div><br></div>']
];

function docInsertMenu() {
  notesPopup(`${notesPopupHead('Inserir')}
    ${docSection('Do clube', docBtn("docItemMenu('card','filme')", 'Card de item') + docBtn("docItemMenu('media','filme')", 'Mídia') + docBtn('docComment()', 'Comentário'))}
    ${docSection('Blocos', DOC_BLOCKS.map((b, i) => docBtn(`docInsert(DOC_BLOCKS[${i}][1])`, b[0])).join('') + docBtn("docInsert(new Date().toLocaleString('pt-BR'))", 'Data e hora'))}`);
}

function docItemMenu(kind, cat) {
  const items = (state.items || []).filter(it => notesMatchCat(it, cat) && (kind === 'card' || it.imageUrl || it.youtubeUrl));
  notesPopup(`${notesPopupHead(kind === 'card' ? 'Inserir card' : 'Inserir mídia')}
    <div class="flex flex-wrap gap-2">${NOTE_CAT_META.map(c => `<button title="${c.label}" onclick="docItemMenu('${kind}','${c.key}')" class="w-10 h-10 rounded-full flex items-center justify-center ${c.key === cat ? 'bg-amber-300 text-zinc-950' : 'bg-zinc-800'}">${c.icon}</button>`).join('')}</div>
    <div class="overflow-y-auto flex flex-col gap-1">${items.map(it => docBtn(`docInsertItem('${kind}','${it.id}')`, esc(it.title))).join('') || 'Nada nesta categoria.'}</div>`);
}

function docInsertItem(kind, id) {
  const it = state.items.find(x => x.id === id);
  const yt = it.youtubeUrl ? extractYoutubeId(it.youtubeUrl) : '';
  const img = it.imageUrl || (yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : '');
  const pic = img ? `<img src="${esc(img)}" style="width:${kind === 'card' ? '90px' : '360px'};max-width:100%;border-radius:8px">` : '';
  const link = yt ? `<div><a href="${esc(it.youtubeUrl)}" target="_blank">▶ Ouvir no YouTube</a></div>` : '';
  if (kind === 'media') return docInsert(`<div contenteditable="false">${pic}${link}</div><div><br></div>`);
  const info = [it.originalTitle, it.actor, it.artist, it.director, it.indicatedBy && 'Indicado: ' + it.indicatedBy].filter(Boolean).map(v => `<div style="font-size:13px;color:#a1a1aa">${esc(v)}</div>`).join('');
  docInsert(`<div contenteditable="false" style="display:flex;gap:12px;background:#18181b;color:#fff;border-radius:14px;padding:12px;margin:6px 0;line-height:1.4">${pic}<div><b>${esc(it.title)}</b>${info}${link}</div></div><div><br></div>`);
}

function docComment() {
  docInsert(`<div style="border-left:4px solid #38bdf8;background:#e0f2fe;color:#0c4a6e;border-radius:8px;padding:6px 12px;font-size:14px">💬 <b>${esc(state.user.name)}:</b> escreva aqui</div><div><br></div>`);
}

function docExportHtml() {
  const n = notesStateInit().active;
  const c = docCfg(n);
  const style = docStyle(Object.assign({}, c, { mode: 'scroll' })).replace('min-height:100%', 'min-height:auto');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(n.title || 'Anotação')}</title>
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Carlito&family=Roboto&family=Lora&family=Poppins&family=Caveat">
    <style>@page{size:A4 ${c.orient};margin:8mm}body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}table{width:100%;border-collapse:collapse}td{border:1px solid;padding:4px}img{max-width:100%}</style></head>
    <body><div style="${style};box-sizing:border-box">${document.getElementById('note-blank-editor').innerHTML}</div></body></html>`;
}

function docExportPdf() {
  const w = window.open('', '_blank');
  if (!w) return toast('Libere os pop-ups para exportar o PDF.');
  w.document.write(docExportHtml());
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 900);
}

function docExportDocx() {
  const run = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(htmlDocx.asBlob(docExportHtml(), { orientation: docCfg(notesStateInit().active).orient }));
    a.download = (notesStateInit().active.title || 'anotacao') + '.docx';
    a.click();
  };
  if (window.htmlDocx) return run();
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.js';
  s.onload = run;
  s.onerror = () => toast('Não consegui carregar o exportador de DOCX.');
  document.head.appendChild(s);
}
