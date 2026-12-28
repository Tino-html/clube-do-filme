
/* ===== Uma avaliação por item, compartilhada entre os modelos ===== */
const xIsAll = t => t === 'criteria_all' || t === 'sheet_all';
const xFields = ['criteriaByCat', 'profileByCat', 'sheetByCat', 'styleByCat'];

// A qual item pertence o bloco de notas "key" da anotação n
function xItemId(n, key) {
  const [cat, sub] = key.split('::');
  if (sub || n.itemId) return sub || n.itemId;
  const list = (state.items || []).filter(i => notesMatchCat(i, cat));
  if (cat === 'filme') return (list.find(i => notesNorm(i.title) === notesNorm(n.filmOrigin)) || {}).id;
  const linked = list.filter(i => notesItemBelongsToFilm(i, n.filmOrigin));
  return linked.length === 1 ? linked[0].id : '';
}
const xSlot = (n, key) => JSON.stringify(xFields.map(f => (n.payload[f] || {})[key]));
function xFilled(n, key) {
  return (n.payload.criteriaByCat[key] || []).some(r => r.score !== '' && r.score != null)
    || Object.values((n.payload.sheetByCat || {})[key] || {}).flat(2).some(Boolean);
}
const xStamp = (n, key) => new Date((n.payload.slotTs || {})[key] || n.updatedAt).getTime();

// Versão mais recente da avaliação de um item, entre todas as anotações do autor
function xLatest(owner, cat, id) {
  let best = null;
  (notesStateInit().list || []).forEach(n => {
    if (n.owner !== owner || n.type === 'blank' || n.deletedAt || !n.payload || !n.payload.criteriaByCat) return;
    Object.keys(n.payload.criteriaByCat).forEach(key => {
      if (key.split('::')[0] !== cat || xItemId(n, key) !== id) return;
      if (!(n.payload.slotTs || {})[key] && !xFilled(n, key)) return;
      if (!best || xStamp(n, key) > best.ts) best = { n, key, ts: xStamp(n, key) };
    });
  });
  return best;
}

let xSnap = {}, xSnapNote = null;
function xPull() {
  const n = notesStateInit().active;
  if (!n || n.type === 'blank') return false;
  if (xSnapNote !== n) { xSnapNote = n; xSnap = {}; }
  let changed = false;
  Object.keys(n.payload.criteriaByCat || {}).forEach(key => {
    if (key in xSnap) return;
    const id = xItemId(n, key);
    const best = id && xLatest(n.owner, key.split('::')[0], id);
    const ownTs = (n.payload.slotTs || {})[key] || xFilled(n, key) ? xStamp(n, key) : 0;
    if (best && best.ts > ownTs) {
      xFields.forEach(f => {
        const v = (best.n.payload[f] || {})[best.key];
        if (v !== undefined) (n.payload[f] = n.payload[f] || {})[key] = JSON.parse(JSON.stringify(v));
      });
      (n.payload.slotTs = n.payload.slotTs || {})[key] = new Date(best.ts).toISOString();
      changed = true;
    }
    xSnap[key] = xSlot(n, key);
  });
  return changed;
}

const xRenderBase = renderNotesOverlay;
renderNotesOverlay = () => {
  xRenderBase();
  if (xPull()) { xRenderBase(); if (!notesIsReadOnly()) notesScheduleAutoSave(); }
};
const xSaveBase = notesSaveNow;
notesSaveNow = () => {
  const n = notesStateInit().active;
  if (n && n.type !== 'blank' && !notesIsReadOnly()) Object.keys(xSnap).forEach(key => {
    const now = xSlot(n, key);
    if (now !== xSnap[key]) { (n.payload.slotTs = n.payload.slotTs || {})[key] = new Date().toISOString(); xSnap[key] = now; }
  });
  xSaveBase();
};

// Um modelo de cada tipo por item (ou por filme, nos gerais)
const xCreateBase = notesCreate;
notesCreate = (type, cat, itemId) => {
  const ns = notesStateInit();
  if (type !== 'blank' && itemId) {
    const film = ((state.items || []).find(i => i.id === itemId) || {}).title;
    const old = (ns.list || []).find(n => n.type === type && n.owner === state.user.name && !n.deletedAt
      && (xIsAll(type) ? notesNorm(n.filmOrigin) === notesNorm(film) : n.itemId === itemId));
    if (old) {
      ns.fabOpen = false; ns.selectMode = false; ns.longPressed = false;
      notesOpenEdit(old.id);
      return toast('Essa avaliação já existe. Abri a anotação salva.');
    }
  }
  xCreateBase(type, cat, itemId);
};

// A comparação usa a versão mais recente de cada item
cmpData = catKey => {
  const out = {};
  (notesStateInit().list || []).forEach(n => {
    if (n.type === 'blank' || n.deletedAt || !n.payload) return;
    Object.keys(n.payload.criteriaByCat || {}).forEach(key => {
      if (key.split('::')[0] !== catKey) return;
      const id = xItemId(n, key);
      const best = id && xLatest(n.owner, catKey, id);
      if (best && xFilled(best.n, best.key)) (out[n.owner] = out[n.owner] || {})[id] = best.n.payload.criteriaByCat[best.key];
    });
  });
  return out;
};

/* ===== Emojis no texto ===== */
function xEmojiHtml(k) {
  return NOTE_ICON_LIB[k].replace('width="20" height="20"', 'width="1.15em" height="1.15em" style="display:inline-block;vertical-align:-0.2em"');
}
function xEmojiGrid(q) {
  const s = notesNorm(q).replace(/ /g, '-');
  return Object.keys(NOTE_ICON_LIB).filter(k => k.includes(s)).sort((a, b) => NOTE_EMOJI_KEYS.has(b) - NOTE_EMOJI_KEYS.has(a))
    .map(k => `<button title=":${k}" onclick="docInsert(xEmojiHtml('${k}'))" class="w-10 h-10 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center">${NOTE_ICON_LIB[k]}</button>`).join('') || 'Nada encontrado.';
}
function xEmojiMenu() {
  notesPopup(`${notesPopupHead('Emojis')}<input placeholder="Pesquisar..." oninput="document.getElementById('x-emojis').innerHTML=xEmojiGrid(this.value)" class="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm">
    <div id="x-emojis" class="overflow-y-auto flex flex-wrap gap-1.5">${xEmojiGrid('')}</div>`);
}

/* ===== Recuo especial ===== */
function xBlocks() {
  const ed = edEl();
  if (!notesRange || !ed.contains(notesRange.commonAncestorContainer)) return [];
  let list = [...ed.querySelectorAll('div,p,li,h1,h2,h3,blockquote')].filter(b => notesRange.intersectsNode(b) && !b.querySelector('div,p,li'));
  if (!list.length) { document.execCommand('formatBlock', false, 'div'); const s = window.getSelection().anchorNode; if (s && s !== ed) list = [s.nodeType === 3 ? s.parentElement : s].filter(b => b !== ed); }
  return list;
}
function xIndent(mode) {
  const cm = Math.min(8, Math.max(0, parseFloat(document.getElementById('x-cm').value) || 1.27));
  notesClosePopup();
  edEl().focus();
  xBlocks().forEach(b => {
    b.style.textIndent = mode === 'first' ? cm + 'cm' : mode === 'hang' ? -cm + 'cm' : '';
    b.style.paddingLeft = mode === 'hang' ? cm + 'cm' : '';
  });
  edChanged();
}
function xIndentMenu() {
  notesPopup(`${notesPopupHead('Recuo especial')}<label class="text-sm">Medida (cm) <input id="x-cm" type="number" step="0.01" value="1.27" class="w-24 bg-zinc-950 border border-zinc-700 rounded px-2"></label>
    <div class="flex flex-wrap gap-2">${docBtn("xIndent('none')", 'Nenhum')}${docBtn("xIndent('first')", 'Primeira linha')}${docBtn("xIndent('hang')", 'Deslocado')}</div>`);
}
const X_INDENT_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 5H3M21 12H8M21 19H8M3 12v7"/></svg>';
const xToolbarBase = notesToolbar;
notesToolbar = ro => {
  const b = (fn, html, title) => `<button onmousedown="event.preventDefault()" onclick="${fn}" title="${title}" class="h-8 min-w-[32px] px-1.5 rounded hover:bg-zinc-800 flex items-center justify-center">${html}</button>`;
  return xToolbarBase(ro).replace('<div class="ml-auto flex gap-2">',
    b('xIndentMenu()', X_INDENT_ICON, 'Recuo especial') + b('xEmojiMenu()', '☺', 'Emoji') + b('xHelp()', '⌨', 'Atalhos') + '<div class="ml-auto flex gap-2">');
};

/* ===== Localizar, atalhos e comandos ===== */
function xFind(replace) {
  const q = document.getElementById('x-find').value;
  if (!q) return;
  const ed = edEl(), walker = document.createTreeWalker(ed, NodeFilter.SHOW_TEXT), hits = [];
  while (walker.nextNode()) {
    const t = walker.currentNode, low = t.data.toLowerCase();
    for (let i = low.indexOf(q.toLowerCase()); i >= 0; i = low.indexOf(q.toLowerCase(), i + q.length)) hits.push([t, i]);
  }
  const info = document.getElementById('x-found');
  if (!hits.length) return info.textContent = 'Nada encontrado.';
  if (replace !== undefined) {
    if (notesIsReadOnly()) return;
    hits.reverse().forEach(([t, i]) => t.replaceData(i, q.length, replace));
    edChanged();
    return info.textContent = hits.length + ' substituição(ões).';
  }
  xFind.pos = ((xFind.pos || 0) % hits.length);
  const [t, i] = hits[xFind.pos++];
  const r = document.createRange();
  r.setStart(t, i); r.setEnd(t, i + q.length);
  window.getSelection().removeAllRanges(); window.getSelection().addRange(r);
  t.parentElement.scrollIntoView({ block: 'center' });
  info.textContent = `${xFind.pos} de ${hits.length}`;
}
function xFindMenu() {
  const cls = 'bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm';
  notesPopup(`${notesPopupHead('Localizar e substituir')}<input id="x-find" placeholder="Localizar" class="${cls}" onkeydown="if(event.key==='Enter'){event.preventDefault();xFind()}">
    <input id="x-rep" placeholder="Substituir por" class="${cls}"><div class="flex gap-2">${docBtn('xFind()', 'Próximo')}${docBtn("xFind(document.getElementById('x-rep').value)", 'Substituir tudo')}</div><div id="x-found" class="text-xs text-zinc-400"></div>`);
  document.getElementById('x-find').focus();
}
const X_KEYS = {
  'ctrl+f': ['Localizar e substituir', xFindMenu], 'ctrl+h': ['Substituir', xFindMenu], 'ctrl+k': ['Inserir link', () => edCmd('link')],
  'ctrl+p': ['Exportar PDF', () => docExportPdf()], 'ctrl+\\': ['Limpar formatação', () => edCmd('clear')],
  'ctrl+shift+x': ['Tachado', () => edCmd('strikeThrough')], 'ctrl+shift+l': ['Alinhar à esquerda', () => notesFmt('justifyLeft')],
  'ctrl+shift+e': ['Centralizar', () => notesFmt('justifyCenter')], 'ctrl+shift+r': ['Alinhar à direita', () => notesFmt('justifyRight')],
  'ctrl+shift+j': ['Justificar', () => notesFmt('justifyFull')], 'ctrl+shift+7': ['Lista numerada', () => notesFmt('insertOrderedList')],
  'ctrl+shift+8': ['Marcadores', () => notesFmt('insertUnorderedList')], 'ctrl+shift+9': ['Lista de tarefas', () => edTodo()],
  'ctrl+alt+m': ['Comentar', () => docComment()], 'ctrl+alt+1': ['Título 1', () => notesFmt('formatBlock', 'h1')],
  'ctrl+alt+2': ['Título 2', () => notesFmt('formatBlock', 'h2')], 'ctrl+alt+3': ['Título 3', () => notesFmt('formatBlock', 'h3')],
  'ctrl+enter': ['Quebra de página', () => docInsert(DOC_BLOCKS.find(b => b[0] === 'Quebra de página')[1])]
};
function xHelp() {
  notesPopup(`${notesPopupHead('Atalhos')}<div class="overflow-y-auto text-sm space-y-1">
    ${[['ctrl+s', 'Salvar'], ['ctrl+c / x / v', 'Copiar, recortar, colar'], ['ctrl+z / y', 'Desfazer, refazer'], ['ctrl+b / i / u', 'Negrito, itálico, sublinhado'], ...Object.entries(X_KEYS).map(([k, v]) => [k, v[0]]), [':nome + espaço', 'Emoji'], ['/emoji + espaço', 'Lista de emojis'], ['/ + espaço', 'Inserir bloco']]
      .map(([k, l]) => `<div class="flex justify-between gap-4"><span>${l}</span><kbd class="text-amber-300">${k}</kbd></div>`).join('')}</div>`);
}
window.addEventListener('keydown', e => {
  const ns = notesStateInit(), ed = edEl();
  const combo = (e.ctrlKey || e.metaKey ? 'ctrl+' : '') + (e.altKey ? 'alt+' : '') + (e.shiftKey ? 'shift+' : '') + (/^Digit/.test(e.code) ? e.code.slice(5) : e.key.toLowerCase());
  if (ns.active && combo === 'ctrl+s') { e.preventDefault(); return notesSaveNow(); }
  if (!ns.active || !ed) return;
  if (X_KEYS[combo]) { e.preventDefault(); e.stopPropagation(); return X_KEYS[combo][1](); }
  if (!ed.contains(e.target) || notesIsReadOnly()) return;
  if (e.key === '/') return e.stopPropagation(); // deixa digitar "/emoji"
  if (e.key !== ' ' && e.key !== 'Enter') return;
  const s = window.getSelection(), node = s.anchorNode;
  if (!s.isCollapsed || !node || node.nodeType !== 3) return;
  const m = node.data.slice(0, s.anchorOffset).match(/(?:^|\s)(\/emoji|\/|:([a-z0-9-]+):?)$/);
  if (!m || (m[2] && !NOTE_ICON_LIB[m[2]])) return;
  e.preventDefault(); e.stopPropagation();
  const r = document.createRange();
  r.setStart(node, s.anchorOffset - m[1].length); r.setEnd(node, s.anchorOffset);
  s.removeAllRanges(); s.addRange(r);
  if (m[2]) document.execCommand('insertHTML', false, xEmojiHtml(m[2]));
  else { document.execCommand('delete'); notesRange = s.getRangeAt(0).cloneRange(); m[1] === '/' ? docInsertMenu() : xEmojiMenu(); }
  edChanged();
}, true);

/* ===== PDF com a mesma aparência da tela ===== */
const xExportBase = notesExportRecord;
notesExportRecord = fmt => {
  if (fmt !== 'pdf') return xExportBase(fmt);
  const ns = notesStateInit(), n = ns.active;
  notesClosePopup();
  const keep = [ns.activeCatTab, ns.activeSubItemId, ns.menuOpen];
  const filled = Object.keys(n.payload.criteriaByCat || {}).filter(k => xFilled(n, k));
  const keys = filled.length ? filled : [notesCurrentSlotKey()];
  const sections = keys.map(key => {
    const [cat, sub] = key.split('::');
    ns.activeCatTab = cat; ns.activeSubItemId = sub || ''; ns.menuOpen = false;
    const area = new DOMParser().parseFromString(renderNotesEditorHtml(), 'text/html').querySelector('[data-notes-scroll]');
    // tira o que só serve para navegar e editar
    area.querySelectorAll('select:not([id])').forEach(el => el.remove());
    area.querySelectorAll('button').forEach(b => {
      if (!b.textContent.trim() || /activeCatTab|activeSubItemId|menuOpen|notesPick/.test(b.getAttribute('onclick') || '')) b.remove();
    });
    return `<section><h2 class="text-base font-bold text-amber-300 mt-4 mb-2">${esc(NOTE_CAT_MAP[cat].label)}</h2><div class="space-y-4">${area.innerHTML}</div></section>`;
  }).join('');
  [ns.activeCatTab, ns.activeSubItemId, ns.menuOpen] = keep;
  const title = n.title || NOTE_META_MAP[n.type].label;
  xPdfDialog(title, `<h1 class="text-xl font-bold mb-2">${esc(title)}</h1>${sections}`, { dark: true });
};

/* ===== Exportar PDF: prévia dentro do app, sem a janela de impressão ===== */
document.head.insertAdjacentHTML('beforeend', `<style>#x-sheet{width:794px;box-sizing:border-box}
  #x-sheet.dark-sheet{background:#09090b;color:#f4f4f5;padding:32px}
  #x-sheet.dark-sheet img{max-width:140px;max-height:200px;object-fit:cover} #x-sheet textarea{resize:none}</style>`);

function xPdfDialog(title, inner, opts) {
  const old = document.getElementById('x-pdf');
  if (old) old.remove();
  const el = document.createElement('div');
  el.id = 'x-pdf';
  el.className = 'fixed inset-0 z-[95] bg-black/90 flex flex-col text-zinc-100';
  el.innerHTML = `<div class="flex flex-wrap items-center gap-2 p-3 bg-zinc-900 border-b border-zinc-700">
      <b class="mr-auto">Exportar PDF</b>
      <select data-o class="bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-2 text-sm"><option value="portrait">Retrato</option><option value="landscape" ${opts.landscape ? 'selected' : ''}>Paisagem</option></select>
      <button data-no class="px-4 py-2 rounded-xl bg-zinc-800 text-sm">Cancelar</button>
      <button data-ok class="px-4 py-2 rounded-xl bg-amber-300 text-zinc-950 text-sm font-bold">Baixar PDF</button></div>
    <div class="flex-1 overflow-auto p-4"><div class="mx-auto" style="width:794px"><div id="x-sheet" class="${opts.dark ? 'dark-sheet' : ''}">${inner}</div></div></div>`;
  document.body.appendChild(el);
  el.querySelector('[data-no]').onclick = () => el.remove();
  el.querySelector('[data-ok]').onclick = e => {
    const btn = e.currentTarget, sheet = el.querySelector('#x-sheet');
    const orientation = el.querySelector('[data-o]').value;
    btn.textContent = 'Gerando...';
    btn.disabled = true;
    const fail = () => { btn.textContent = 'Baixar PDF'; btn.disabled = false; toast('Não consegui gerar o PDF.'); };
    const run = () => {
      // completa a última página para o fundo não ficar cortado
      const page = sheet.offsetWidth * (orientation === 'portrait' ? 297 / 210 : 210 / 297);
      sheet.style.minHeight = Math.ceil(sheet.scrollHeight / page) * page - 2 + 'px';
      html2pdf().set({
        margin: 0, filename: title.replace(/[\\/:*?"<>|]/g, '') + '.pdf',
        image: { type: 'jpeg', quality: 0.95 },
        html2canvas: { scale: sheet.scrollHeight > 7000 ? 1.2 : 2, useCORS: true, backgroundColor: opts.dark ? '#09090b' : '#ffffff', scrollY: 0 },
        jsPDF: { unit: 'mm', format: 'a4', orientation },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['.rounded-2xl', '.rounded-xl', 'img', 'h2', 'tr'] }
      }).from(sheet).save().then(() => el.remove()).catch(fail);
    };
    if (window.html2pdf) return run();
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    s.onload = run;
    s.onerror = fail;
    document.head.appendChild(s);
  };
}

docExportPdf = () => {
  const n = notesStateInit().active, c = docCfg(n);
  const style = docStyle(Object.assign({}, c, { mode: 'scroll' })).replace('min-height:100%', 'min-height:1100px');
  notesClosePopup();
  // o id mantém na prévia os estilos de listas, tabelas e títulos da nota
  const html = edEl().innerHTML;
  xPdfDialog(n.title || 'Anotação', `<div id="note-blank-editor" style="${style};box-sizing:border-box;width:100%">${html}</div>`, { landscape: c.orient === 'landscape' });
  const ed = document.querySelector('#x-pdf #note-blank-editor');
  if (ed) ed.removeAttribute('contenteditable');
};

/* ===== Ícones carregados aos poucos ===== */
const xPages = {};
function xChunk(name) {
  const p = xPages[name];
  const items = p.keys.slice(p.done, p.done + 120);
  p.done += items.length;
  return items.map(k => {
    const g = p.group ? p.group(k) : '';
    const head = g && g !== p.last ? `<div class="w-full text-[11px] font-bold uppercase text-zinc-500 pt-2">${p.last = g}</div>` : '';
    return head + `<button title=":${k}" onclick="${p.action(k)}" class="w-10 h-10 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center">${NOTE_ICON_LIB[k]}</button>`;
  }).join('') + (p.done < p.keys.length ? `<div data-more="${name}" class="w-full h-4"></div>` : '');
}
function xGrid(name, keys, action, group) {
  xPages[name] = { keys, action, group, done: 0, last: '' };
  return keys.length ? `<div class="flex flex-wrap gap-1.5">${xChunk(name)}</div>` : '<p class="text-sm text-zinc-500">Nada encontrado.</p>';
}
document.addEventListener('scroll', e => {
  const box = e.target;
  if (!box.querySelector) return;
  const more = box.querySelector('[data-more]');
  if (more && box.scrollTop + box.clientHeight > box.scrollHeight - 300) {
    const name = more.dataset.more;
    more.insertAdjacentHTML('beforebegin', xChunk(name));
    more.remove();
  }
}, true);
const xMatch = q => {
  const s = notesNorm(q).replace(/[ -]+/g, '-');
  return Object.keys(NOTE_ICON_LIB).filter(k => k.includes(s));
};
xEmojiGrid = q => xGrid('emoji', xMatch(q).sort((a, b) => NOTE_EMOJI_KEYS.has(b) - NOTE_EMOJI_KEYS.has(a)), k => `docInsert(xEmojiHtml('${k}'))`);
notesIconGrid = q => {
  const group = k => NOTE_EMOJI_KEYS.has(k) ? 'Emojis e reações' : (NOTES_ICON_GROUPS.find(x => x[1].test(k)) || ['Objetos, lugares e interface'])[0];
  const groups = {};
  xMatch(q).forEach(k => (groups[group(k)] = groups[group(k)] || []).push(k));
  return xGrid('icon', Object.values(groups).flat(), k => `notesSetLook('icon','${k}')`, group);
};

/* ===== Ícone no texto se comporta como uma letra ===== */
xEmojiHtml = k => `<span class="emo" data-new contenteditable="false">${NOTE_ICON_LIB[k].replace('width="20" height="20"', 'width="1.15em" height="1.15em" style="display:inline-block;vertical-align:-0.2em"')}</span>\u200B`;
// o navegador deixa o cursor antes do ícone: move para depois dele
function xCaretAfter() {
  const el = document.querySelector('#note-blank-editor .emo[data-new]');
  if (!el) return;
  el.removeAttribute('data-new');
  const next = el.nextSibling;
  const r = document.createRange();
  if (next && next.nodeType === 3 && next.data[0] === '\u200B') r.setStart(next, 1);
  else r.setStartAfter(el);
  r.collapse(true);
  const s = window.getSelection();
  s.removeAllRanges();
  s.addRange(r);
}
document.addEventListener('input', () => setTimeout(xCaretAfter, 0));

// vizinho do cursor, para trás (-1) ou para a frente (1)
function xNeighbor(range, dir, root) {
  let node = range.startContainer, offset = range.startOffset;
  if (node.nodeType === 3) {
    const rest = dir < 0 ? node.data.slice(0, offset) : node.data.slice(offset);
    if (rest.replace(/\u200B/g, '')) return null;
  } else {
    const child = node.childNodes[dir < 0 ? offset - 1 : offset];
    if (child) return child.nodeType === 3 && !child.data ? xNeighbor({ startContainer: child, startOffset: 0 }, dir, root) : child;
  }
  while (node && node !== root) {
    let sib = dir < 0 ? node.previousSibling : node.nextSibling;
    while (sib && sib.nodeType === 3 && !sib.data) sib = dir < 0 ? sib.previousSibling : sib.nextSibling;
    if (sib) return sib;
    if (/^(DIV|P|LI|TD|H[1-6]|BLOCKQUOTE)$/.test(node.nodeName)) return null;
    node = node.parentNode;
  }
  return null;
}
window.addEventListener('keydown', e => {
  const ed = edEl();
  if (!ed || !ed.contains(e.target) || notesIsReadOnly() || e.ctrlKey || e.metaKey) return;
  if (e.key !== 'Backspace' && e.key !== 'Delete') return;
  const s = window.getSelection();
  if (!s.rangeCount || !s.isCollapsed) return;
  const n = xNeighbor(s.getRangeAt(0), e.key === 'Backspace' ? -1 : 1, ed);
  if (!n || !n.classList || !n.classList.contains('emo')) return;
  e.preventDefault();
  e.stopPropagation();
  const r = document.createRange();
  r.selectNode(n);
  const after = n.nextSibling;
  if (after && after.nodeType === 3 && after.data[0] === '\u200B') r.setEnd(after, 1);
  s.removeAllRanges();
  s.addRange(r);
  document.execCommand('delete');
  edChanged();
}, true);

// a cor do texto também vale para os ícones selecionados
const xFmtBase = notesFmt;
notesFmt = (cmd, val) => {
  xFmtBase(cmd, val);
  if (cmd !== 'foreColor' || !notesRange) return;
  edEl().querySelectorAll('.emo').forEach(el => { if (notesRange.intersectsNode(el)) el.style.color = val; });
  edChanged();
};
// ícones inseridos antes desta versão passam a seguir a mesma regra
const xOverlayBase2 = renderNotesOverlay;
renderNotesOverlay = () => {
  xOverlayBase2();
  const ed = edEl();
  if (ed) ed.querySelectorAll('svg').forEach(svg => {
    if (svg.parentNode.closest('[contenteditable="false"], [data-cmt], div[style*="border-radius"]')) return;
    const span = document.createElement('span');
    span.className = 'emo';
    span.contentEditable = 'false';
    svg.replaceWith(span);
    span.appendChild(svg);
  });
};

/* ===== Ícone no texto como caractere de verdade (fonte própria, JS_Fonte) ===== */
if (typeof NOTE_GLYPHS !== 'undefined') {
  // aspas duplas: o menu Página usa o nome dentro de style='...'
  DOC_FONTS.forEach(f => (f[1] = '"NotaIcones", ' + f[1]));
  xEmojiHtml = k => String.fromCharCode(NOTE_GLYPHS[k]);
  // converte os ícones inseridos como imagem nas versões anteriores
  let xByShape = null;
  const xOverlayBase3 = renderNotesOverlay;
  renderNotesOverlay = () => {
    xOverlayBase3();
    const ed = edEl();
    if (!ed) return;
    ed.querySelectorAll('.emo').forEach(el => {
      const inner = el.innerHTML.replace(/ (width|height|style|class)="[^"]*"/g, '');
      // índice montado uma vez só, para não percorrer 2.000 ícones a cada redesenho
      xByShape = xByShape || new Map(Object.keys(NOTE_GLYPHS).filter(k => NOTE_ICON_LIB[k]).map(k => [NOTE_ICON_LIB[k].replace(/^<svg[^>]*>|<\/svg>$/g, ''), k]));
      const key = xByShape.get(inner.replace(/^<svg[^>]*>|<\/svg>$/g, ''));
      if (!key) return;
      const char = document.createElement('span');
      if (el.style.color) char.style.color = el.style.color;
      char.textContent = xEmojiHtml(key);
      if (el.nextSibling && el.nextSibling.nodeType === 3) el.nextSibling.data = el.nextSibling.data.replace(/^\u200B/, '');
      el.replaceWith(char);
    });
  };
}

/* ===== Ícone e cor: a janela fica aberta, com recentes no topo ===== */
const xRecent = () => { try { return JSON.parse(localStorage.getItem('notesRecentIcons')) || []; } catch (e) { return []; } };
function xMarkIcon() {
  const n = notesStateInit().active, key = n && n.payload.icon;
  const bar = document.getElementById('x-recent');
  if (bar) bar.innerHTML = xRecent().filter(k => NOTE_ICON_LIB[k]).map(k => `<button title=":${k}" onclick="notesSetLook('icon','${k}')" class="w-10 h-10 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">${NOTE_ICON_LIB[k]}</button>`).join('') || '<span class="text-xs text-zinc-500 py-2">Os ícones usados aparecem aqui.</span>';
  let style = document.getElementById('x-mark');
  if (!style) { style = document.createElement('style'); style.id = 'x-mark'; document.head.appendChild(style); }
  style.textContent = key ? `#notes-popup button[title=":${key}"]{background:#fcd34d!important;color:#18181b;box-shadow:0 0 0 2px #fff}` : '';
}
notesSetLook = (key, value) => {
  const n = notesStateInit().active;
  if (!n || notesIsReadOnly()) return;
  const ed = edEl();
  if (ed) n.payload.html = ed.innerHTML;
  n.payload[key] = value;
  if (key === 'icon') {
    try { localStorage.setItem('notesRecentIcons', JSON.stringify([value, ...xRecent().filter(k => k !== value)].slice(0, 16))); } catch (e) {}
  }
  renderNotesOverlay();
  notesScheduleAutoSave();
  xMarkIcon();
};
const xLookBase = notesOpenLook;
notesOpenLook = tab => {
  xLookBase(tab);
  const grid = document.getElementById('notes-icon-grid');
  if (grid) grid.insertAdjacentHTML('beforebegin', '<div class="text-[11px] font-bold uppercase text-zinc-500">Recentes</div><div id="x-recent" class="flex gap-1.5 overflow-x-auto shrink-0 p-1 border-b border-zinc-700"></div>');
  xMarkIcon();
};

/* ===== Cores de cada grupo, da mais clara para a mais escura ===== */
const xLight = hex => { const v = parseInt(hex.replace('#', ''), 16); return 0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255); };
NOTES_COLOR_GROUPS.forEach(g => g[1].sort((a, b) => xLight(b[1]) - xLight(a[1])));
