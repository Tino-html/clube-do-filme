
    function canManageComment(c) {

      if (!state.user) return false;

      if (state.user.role === 'admin') return true;

      const uid = String(state.user.id || '').toLowerCase();

      const uname = String(state.user.name || '').toLowerCase();

      const cid = String(c.authorId || '').toLowerCase();

      const cauthor = String(c.author || '').toLowerCase();

      return (uid && cid === uid) || (uname && cauthor === uname);

    }



    function openQuickComment(itemId) {

      state.commentItemId = itemId;

      state.commentType = COMMENT_TYPES[0];

      state.commentReactionId = 'sem_reacao';

      state.commentReactionSelected = false;

      state.modal = 'quick_comment';

      render();

      setTimeout(() => document.getElementById('quickCommentText')?.focus(), 40);

    }



    function submitQuickComment(e) {

      e.preventDefault();

      const targetId = state.commentItemId;

      const text = e.target.commentText.value.trim();

      if (!targetId) return;



      const commentData = {

        type: e.target.commentType.value,

        reactionId: state.commentReactionSelected ? state.commentReactionId : 'sem_reacao',

        text

      };



      google.script.run

        .withSuccessHandler(result => {

          state.comments = result.comments || {};

          state.modal = null;

          state.commentReactionSelected = false;

          state.commentReactionId = 'sem_reacao';

          render();

          toast(text ? 'Comentário registrado no histórico!' : 'Reação registrada!');

        })

        .withFailureHandler(err => {

          toast('Erro ao publicar: ' + (err.message || err));

        })

        .saveComment(state.auth.token, '', targetId, commentData);

    }



    function openComments(itemId = null, openComposer = false) {

      const targetItem = itemId

        ? state.items.find(i => i.id === itemId)

        : (state.items.find(i => i.category === state.subTab) || state.items[0] || null);



      state.commentItemId = targetItem ? targetItem.id : null;

      state.commentComposerCategory = targetItem ? targetItem.category : (state.subTab || 'filmes');

      state.commentComposerSearch = '';

      state.commentComposerOpen = openComposer;

      state.commentEmojiPickerOpen = openComposer;

      state.commentReactionSelected = false;

      state.commentReactionId = 'sem_reacao';

      state.commentFilterOpen = false;

      state.editingComment = null;

      state.modal = 'comments';

      render();



      google.script.run

        .withSuccessHandler(comments => {

          state.comments = comments || {};

          if (state.modal === 'comments') render();

        })

        .withFailureHandler(err => {

          console.error('Erro ao carregar comentários:', err);

          toast('Não foi possível atualizar os comentários.');

        })

        .getComments(state.auth.token, '');

    }



    function selectEmojiFromComposer(reactionId) {

      if (state.commentReactionSelected && state.commentReactionId === reactionId) {

        state.commentReactionSelected = false;

        state.commentReactionId = 'sem_reacao';

      } else {

        state.commentReactionId = reactionId;

        state.commentReactionSelected = true;

      }

      state.commentEmojiPickerOpen = false;

      state.commentComposerOpen = true;

      render();

      setTimeout(() => document.getElementById('commentTextInput')?.focus(), 40);

    }


    function submitComment(e) {

      e.preventDefault();

      const targetId = e.target.itemId ? e.target.itemId.value : state.commentItemId;

      const text = e.target.commentText.value.trim();

      if (!targetId) return;



      const commentData = {

        type: state.commentType,

        reactionId: state.commentReactionSelected ? state.commentReactionId : 'sem_reacao',

        text

      };



      google.script.run

        .withSuccessHandler(result => {

          state.comments = result.comments || {};

          state.commentComposerOpen = false;

          state.commentEmojiPickerOpen = false;

          state.commentReactionSelected = false;

          state.commentReactionId = 'sem_reacao';

          render();

          toast(text ? 'Comentário salvo!' : 'Reação enviada!');

        })

        .withFailureHandler(err => {

          toast('Erro ao publicar: ' + (err.message || err));

        })

        .saveComment(state.auth.token, '', targetId, commentData);

    }



    function startEditComment(itemId, commentId) {

      const c = (state.comments[itemId] || []).find(x => x.id === commentId);

      if (!c || !canManageComment(c)) return;

      state.editingComment = {
        isReply: !!c.parentId,

        itemId,

        commentId,

        text: c.text || '',

        type: c.type || COMMENT_TYPES[0],

        reactionId: c.reactionId || 'sem_reacao',

      };

      render();

    }



    function saveEditedComment(e) {

      e.preventDefault();

      const ed = state.editingComment;

      if (!ed) return;

      const list = state.comments[ed.itemId] || [];

      const existing = list.find(x => x.id === ed.commentId);

      if (!existing || !canManageComment(existing)) return;



      const updatedData = {

        text: e.target.editText.value.trim(),

        type: e.target.editType.value,

        reactionId: ed.reactionId || 'sem_reacao'

      };



      google.script.run

        .withSuccessHandler(result => {

          state.comments = result.comments || {};

          state.editingComment = null;

          render();

          toast('Comentário atualizado!');

        })

        .withFailureHandler(err => {

          toast('Erro ao editar: ' + (err.message || err));

        })

        .updateComment(state.auth.token, '', ed.itemId, ed.commentId, updatedData);

    }



    function deleteComment(itemId, commentId) {
  const list = state.comments[itemId] || [];
  const target = list.find(x => String(x.id) === String(commentId));
  if (!target || !canManageComment(target)) return;

  const isOnlyReaction = !(target.text && String(target.text).trim());
  const titulo = isOnlyReaction ? 'Excluir reação?' : 'Excluir comentário?';
  const desc = isOnlyReaction
    ? 'Tem certeza que deseja remover esta reação? Essa ação não pode ser desfeita.'
    : 'Tem certeza que deseja excluir este comentário? Essa ação não pode ser desfeita.';

  openDeleteConfirmModal({ titulo, desc, itemId, commentId });
}

function openDeleteConfirmModal({ titulo, desc, itemId, commentId }) {
  const existing = document.getElementById('custom-delete-modal');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.id = 'custom-delete-modal';
  overlay.className = 'fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4';
  overlay.innerHTML = `
    <div class="w-full max-w-sm rounded-2xl bg-zinc-900 border border-zinc-700/80 shadow-2xl p-6 text-center">
      <div class="mx-auto mb-3 w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/>
        </svg>
      </div>
      <h3 class="text-lg font-bold text-white mb-1">${esc(titulo)}</h3>
      <p class="text-sm text-zinc-400 mb-6">${esc(desc)}</p>
      <div class="flex items-center justify-center gap-3">
        <button type="button" id="cdm-cancel"
          class="flex-1 py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-semibold transition-colors cursor-pointer">
          Cancelar
        </button>
        <button type="button" id="cdm-confirm"
          class="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors cursor-pointer shadow-lg shadow-rose-900/30">
          Excluir
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const close = () => overlay.remove();
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
  overlay.querySelector('#cdm-cancel').addEventListener('click', close);
  overlay.querySelector('#cdm-confirm').addEventListener('click', () => {
    const btn = overlay.querySelector('#cdm-confirm');
    btn.disabled = true;
    btn.textContent = 'Excluindo...';

    google.script.run
      .withSuccessHandler(result => {
        state.comments = result.comments || {};
        if (state.editingComment?.commentId === commentId) {
          state.editingComment = null;
        }
        state.reactingToCommentId = null;
        close();
        render();
        toast('Excluído!');
      })
      .withFailureHandler(err => {
        close();
        toast('Erro ao excluir: ' + (err?.message || err));
      })
      .deleteComment(state.auth.token, state.user.email, itemId, commentId);
  });
}


    function sendCommentReaction(itemId, parentId, reactionId) {
  state.reactingToCommentId = null;
  google.script.run
    .withSuccessHandler(res => {
      if (res && res.comments) state.comments = res.comments;
      render();
    })
    .withFailureHandler(err => {
      toast(esc(err && err.message ? err.message : 'Erro ao reagir ao comentário.'));
      render();
    })
    .saveComment(state.auth.token, '', itemId, {
      parentId,
      kind: 'comment_reaction',
      reactionId
    });
  render();
}

function sendCommentReply(itemId, parentId, rootId) {
  const inp = document.getElementById('reply-input-' + parentId);
  const text = inp ? inp.value.trim() : '';
  if (!text) return;

  state.replyingToCommentId = null;
  if (rootId) state.expandedThreads[rootId] = true;

  google.script.run
    .withSuccessHandler(res => {
      if (res && res.comments) state.comments = res.comments;
      render();
    })
    .withFailureHandler(err => {
      toast(esc(err && err.message ? err.message : 'Erro ao enviar resposta.'));
      render();
    })
    .saveComment(state.auth.token, '', itemId, {
      parentId,
      kind: 'reply',
      text
    });
  render();
}

function getCommentScore(c) {
  if (!c) return 0;
  const list = (state.comments && state.comments[c.itemId]) || [];

  // 1. Pontuação base do comentário/reação raiz
  const hasText = !!String(c.text || '').trim();
  const hasReaction = !!c.reactionId && c.reactionId !== 'sem_reacao';
  let score = (hasText && hasReaction) ? 12 : 7;

  // Helpers para buscar filhos
  const getReplies = id => list.filter(x => x.kind === 'reply' && String(x.parentId) === String(id));
  const getReacts = id => list.filter(x => x.kind === 'comment_reaction' && String(x.parentId) === String(id));
  const countVotes = obj => Object.keys((obj && obj.votes) || {}).length;

  // 2. Comentários-resposta e reações diretas (nível 1): +5 pts cada
  // (Se preferir +3 pts como no exemplo, basta trocar o 5 por 3)
  const directReplies = getReplies(c.id);
  const directReacts = getReacts(c.id);
  score += (directReplies.length + directReacts.length) * 5;

  // 3. Ups e downs diretos no comentário raiz: +3 pts cada
  score += countVotes(c) * 3;

  // 4 e 5. Demais comentários, reações e ups/downs ramificados (nível 2+): +1 pt cada
  const walkDeep = parentId => {
    const subReplies = getReplies(parentId);
    const subReacts = getReacts(parentId);

    // Cada reação ramificada: +1 pt
    score += subReacts.length * 1;

    subReplies.forEach(r => {
      // Cada comentário ramificado: +1 pt
      score += 1;
      // Cada up ou down nesse comentário ramificado: +1 pt
      score += countVotes(r) * 1;
      // Continua descendo se houver mais ramificações
      walkDeep(r.id);
    });
  };

  // Para cada resposta direta (nível 1), os ups/downs dela e o que vem abaixo são ramificados
  directReplies.forEach(r => {
    score += countVotes(r) * 1; // ups/downs da resposta direta
    walkDeep(r.id);             // respostas e reações feitas à resposta direta (e mais abaixo)
  });

  return score;
}

    const pendingVotes = new Set();

function voteComment(itemId, commentId, dir) {
  const key = `${itemId}:${commentId}`;
  if (pendingVotes.has(key)) return;

  const list = state.comments[itemId] || [];
  const c = list.find(x => String(x.id) === String(commentId));
  const me = String((state.user && state.user.id) || '');
  if (!c || !me) return;

  c.votes = c.votes || {};
  const prevVote = c.votes[me]; // salva para rollback se der erro

  // Atualização otimista imediata
  if (prevVote === dir) {
    delete c.votes[me];
  } else {
    c.votes[me] = dir;
  }
  render();

  pendingVotes.add(key);
  google.script.run
    .withSuccessHandler(res => {
      pendingVotes.delete(key);
      // Só atualiza se você quiser sincronizar com o servidor sem travar a UX
      if (res && res.comments) state.comments = res.comments;
    })
    .withFailureHandler(err => {
      pendingVotes.delete(key);
      // Reverte se falhar
      if (prevVote) c.votes[me] = prevVote;
      else delete c.votes[me];
      render();
      toast('Erro ao votar: ' + (err.message || err));
    })
    .voteComment(state.auth.token, '', itemId, commentId, dir);
}

const VOTE_SVG = {
  up: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/>',
  down: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 8v8"/><path d="m8 12 4 4 4-4"/>'
};

const ACTION_SVG = {
  edit: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  removeEmoji: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>'
};

function commentBar(c, list) {
  const me = String((state.user && state.user.id) || '');
  const id = esc(c.id), item = esc(c.itemId);
  const mine = String(c.authorId) === me;
  const canManage = canManageComment(c);
  const canVote = !!state.user;
  const votes = c.votes || {};
  const isReactionFilter = state.commentViewMode === 'reactions';
const isOnlyReaction = !(c.text && String(c.text).trim()) || isReactionFilter;

  const iconBtn = (title, onClick, svgPath, extraClass = '') => `
    <button type="button" title="${title}" aria-label="${title}" onclick="${onClick}"
      class="w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${extraClass}">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svgPath}</svg>
    </button>`;

  const neutralColor = isOnlyReaction ? '#ffffff' : '#a1a1aa';
  const vote = (dir, color) => {
    const active = votes[me] === dir;
    const btnColor = active ? color : neutralColor;
    const btnBg = isOnlyReaction
      ? (active ? 'background:rgba(0,0,0,0.45);' : 'background:rgba(0,0,0,0.28);')
      : '';
    return `<button type="button" ${canVote ? '' : 'disabled'} title="${dir === 'up' ? 'Up' : 'Down'}" onclick="voteComment('${item}','${id}','${dir}')" class="flex flex-col items-center text-[10px] px-1.5 py-1 rounded-md transition-colors ${canVote ? 'cursor-pointer hover:bg-black/40' : 'opacity-50'}" style="color:${btnColor};${btnBg}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${VOTE_SVG[dir]}</svg><span>${Object.values(votes).filter(v => v === dir).length}</span></button>`;
  };

  // Reações puras (reações a obras/personagens, sem texto): Up/Down + lixeira (apenas autor ou admin)
  if (isOnlyReaction) {
    const deleteReactBtn = canManage
      ? iconBtn('Excluir reação', `deleteComment('${item}','${id}')`, ACTION_SVG.trash, 'bg-black/30 hover:bg-rose-700 text-white border border-white/25')
      : '';
    return `<div class="flex items-center gap-1.5 shrink-0">${vote('up', '#4ade80')}${vote('down', '#fb7185')}${deleteReactBtn}</div>`;
  }

  // Botão de responder ao comentário (comentar sobre o comentário)
  const replyBtn = state.user
    ? iconBtn(
        'Responder',
        `state.replyingToCommentId=state.replyingToCommentId==='${id}'?null:'${id}';state.reactingToCommentId=null;render()`,
        '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
        'text-zinc-300 hover:text-white hover:bg-zinc-800'
      )
    : '';

  // Botões de editar/excluir para comentários comuns e respostas (apenas autor ou admin)
  const manageBtns = canManage
    ? `${iconBtn('Editar', `startEditComment('${item}','${id}')`, ACTION_SVG.edit, 'text-zinc-300 hover:text-white hover:bg-zinc-800')}
       ${iconBtn('Excluir', `deleteComment('${item}','${id}')`, ACTION_SVG.trash, 'text-rose-400 hover:text-rose-300 hover:bg-rose-950/60')}`
    : '';

  const reacts = list.filter(x => x.kind === 'comment_reaction' && String(x.parentId) === String(c.id));
  const my = reacts.find(r => String(r.authorId) === me);
  const dot = 'w-7 h-7 rounded-full flex items-center justify-center text-sm border border-white/20';
  const others = reacts.filter(r => r !== my).map(r => {
    const i = getReactionObj(r.reactionId);
    return `<span title="${esc(r.author)}" class="${dot}" style="background:${i.bg}">${i.svg}</span>`;
  }).join('');
  const myInfo = my && getReactionObj(my.reactionId);

  // Mesmo botão para criar (REACT_PLUS_ICON) ou editar/trocar (emoji selecionado)
  const reactBtn = mine ? '' : `<button type="button" title="${my ? 'Editar ou excluir reação' : 'Reagir'}" aria-label="${my ? 'Editar ou excluir reação' : 'Reagir'}" onclick="state.reactingToCommentId=state.reactingToCommentId==='${id}'?null:'${id}';render()" class="${dot} bg-zinc-800 text-zinc-200 cursor-pointer" style="${my ? 'background:' + myInfo.bg : ''}">${my ? myInfo.svg : REACT_PLUS_ICON}</button>`;

  const pickerOpen = String(state.reactingToCommentId) === String(c.id);
  const pickerHtml = pickerOpen ? `
    <div onclick="if(event.target===this){state.reactingToCommentId=null;render()}"
      class="fixed inset-0 z-[9998] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div class="w-full max-w-md rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl p-4">
        <div class="flex items-center justify-between mb-3">
          <span class="text-sm font-semibold text-zinc-200">${my ? 'Editar sua reação' : 'Escolha uma reação'}</span>
          <button type="button" title="Fechar" aria-label="Fechar"
            onclick="state.reactingToCommentId=null;render()"
            class="w-7 h-7 rounded-full flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ACTION_SVG.removeEmoji}</svg>
          </button>
        </div>

        <div class="grid grid-cols-6 sm:grid-cols-7 gap-2 justify-items-center mb-4">
          ${REACTIONS.map(rx => `
            <button type="button" title="${esc(rx.label)}"
              onclick="sendCommentReaction('${item}','${id}','${esc(rx.id)}')"
              class="w-10 h-10 rounded-full flex items-center justify-center text-lg hover:scale-110 transition-transform cursor-pointer ${my && my.reactionId === rx.id ? 'ring-2 ring-white scale-110' : ''}"
              style="background:${rx.bg}">${rx.svg}</button>
          `).join('')}
        </div>

        <div class="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
          ${my ? `
            <button type="button" title="Excluir reação"
              onclick="state.reactingToCommentId=null;deleteComment('${item}','${esc(my.id)}')"
              class="px-3 py-1.5 rounded-lg flex items-center gap-1.5 bg-rose-900/80 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ACTION_SVG.trash}</svg>
              <span>Excluir reação</span>
            </button>
          ` : ''}
          <button type="button"
            onclick="state.reactingToCommentId=null;render()"
            class="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold cursor-pointer">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  ` : '';

  return `<div class="relative flex items-center gap-1.5 shrink-0">${vote('up', '#22c55e')}${vote('down', '#ef4444')}${replyBtn}${others}${reactBtn}${manageBtns}${pickerHtml}</div>`;
}

function renderThreadCard(c) {
  const list = (state.comments[c.itemId] || []);
  const rx = getReactionObj(c.reactionId);
  const only = state.commentViewMode === 'reactions' || !String(c.text || '').trim();
  const name = esc(displayUserName(c.author, c.role));

  const replyBox = (targetId, rootId, marginLeft = 16) =>
    String(state.replyingToCommentId) === String(targetId)
      ? `<div class="mt-1.5 flex items-center gap-2" style="margin-left:${marginLeft}px">
          <input id="reply-input-${esc(targetId)}" type="text" placeholder="Escreva uma resposta..."
            onkeydown="if(event.key==='Enter') sendCommentReply('${esc(c.itemId)}','${esc(targetId)}','${esc(rootId)}')"
            class="flex-1 bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400">
          <button type="button"
            onclick="sendCommentReply('${esc(c.itemId)}','${esc(targetId)}','${esc(rootId)}')"
            class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold cursor-pointer">
            Enviar
          </button>
          <button type="button"
            onclick="state.replyingToCommentId=null;render()"
            class="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold cursor-pointer">
            Cancelar
          </button>
        </div>`
      : '';

  const replies = [];
  const walk = (pid, depth) => list.filter(x => x.kind === 'reply' && String(x.parentId) === String(pid))
    .sort((a, b) => (a.createdTs || 0) - (b.createdTs || 0))
    .forEach(x => { replies.push({ ...x, itemId: c.itemId, rootId: c.id, depth }); walk(x.id, depth + 1); });
  walk(c.id, 0);

  const open = !!state.expandedThreads[c.id];
  const toggle = (!only && replies.length)
    ? `<button type="button" onclick="state.expandedThreads['${esc(c.id)}']=${!open};render()" class="self-start text-[11px] text-zinc-400 hover:text-zinc-200 underline-offset-2 hover:underline cursor-pointer">${open ? 'Ocultar' : 'Mostrar'} ${replies.length} ${replies.length === 1 ? 'Comentário' : 'Comentários'}</button>`
    : '';

  const tree = open ? replies.map(r => {
    const ml = 16 + Math.min(r.depth, 3) * 14;
    return `<div class="rounded-xl bg-zinc-900 border border-zinc-800 px-3 py-2 text-xs" style="margin-left:${ml}px">
      <div class="text-[11px] text-zinc-400">Resposta por: <strong class="text-zinc-200">${esc(r.author)}</strong> · ${esc(r.createdAt)}${r.editedAt ? ' (editado)' : ''}</div>
      <p class="text-zinc-100 mt-1 whitespace-pre-line">${esc(r.text)}</p>${commentBar(r, list)}</div>${replyBox(r.id, c.id, ml + 14)}`;
  }).join('') : '';

  const body = only
    ? `<div class="text-sm font-extrabold text-white">${esc(c.itemTitle)}</div><div class="text-[11px] font-semibold text-white/90">Reação por: ${name}</div>`
    : `<div class="text-zinc-300">Comentário por: <strong style="color:${getMemberColor(c.authorId || c.author)}">${name}</strong> · <span class="text-zinc-400">${esc(c.type)} · ${esc(c.createdAt)}${c.editedAt ? ' (editado)' : ''}</span></div><div class="text-sm font-extrabold text-amber-300">${esc(c.itemTitle)}</div><p class="text-zinc-200 whitespace-pre-line">${esc(c.text)}</p>`;

  return `<div class="flex flex-col gap-1.5 shrink-0 ${state.commentViewMode === 'reactions' ? 'flex-auto min-w-[260px]' : 'w-full'}">
    <div class="rounded-2xl border border-zinc-800 bg-zinc-950 flex items-stretch overflow-hidden">
      <div class="w-20 flex items-center justify-center p-3 shrink-0 text-3xl" style="background:${rx.bg}">${rx.svg}</div>
      <div class="p-3 flex-1 min-w-0 text-xs flex flex-col justify-between gap-2" style="${only ? 'background:' + rx.bg : ''}">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0 flex-1 space-y-1">${body}</div>
          <div class="shrink-0">${commentBar({ ...c, rootId: c.id }, list)}</div>
        </div>
        ${toggle}
      </div>
    </div>${only ? '' : replyBox(c.id, c.id, 16)}${tree}</div>`;
}

function openAdminStats() {

  state.modal = 'stats';

  render();

  if (state.user && state.user.role === 'admin') {

    google.script.run

      .withSuccessHandler(data => {

        state.activityLog = data.activityLog || [];

        state.voteHistory = data.voteHistory || [];

        state.archivedItems = data.archivedItems || [];

        if (state.modal === 'stats') render();

      })

      .withFailureHandler(err => toast('Erro ao atualizar logs: ' + (err.message || err)))

      .getAdminActivity(state.auth.token, '');

  }

}

const TUTORIAL_STEPS = [
      {
        title: '1. As sete categorias',
        text: 'Aqui em cima ficam as 7 categorias do clube: Filme, Protagonista Masculino, Protagonista Feminina, Persoagem Coadjuvante Masculino, Personagem Coadjuvante Feminina, Antagonista e Canção. Clique em cada uma para ver os indicados daquela categoria!',
        selector: '[data-tour="categories"]', // coloque esse atributo na barra das 7 categorias
        prefer: 'bottom'
      },
      {
        title: '2. As abas e o que é restrito',
        text: 'Use as abas para navegar entre a lista de indicados, Avaliações, Rankings (Top 5) e Premiações. Algumas abas podem ficar ocultas enquanto os bloqueios de votação estiverem ativos pelo Admin.',
        selector: '[data-tour="tabs"]',
        prefer: 'bottom'
      },
      {
        title: '3. Cards e premiações',
        text: 'Cada card traz o pôster/imagem, quem indicou, estúdio/detalhes, data e as notas disponíveis. Dica: clique na estrelinha para abrir e conferir as premiações daquele item!',
        selector: '[data-tour="first-card"]',
        prefer: 'bottom'
      },
      {
        title: '4. Comentários e reações nos cards',
        text: 'Dentro dos cards você pode deixar comentários sobre o filme, personagem ou canção e reagir aos comentários dos outros participantes.',
        selector: '[data-tour="card-comments"]',
        prefer: 'top'
      },
      {
        title: '5. Aba de Comentários',
        text: 'Lá no topo existe também o botão Comentários, que reúne todas as discussões e reações do clube em um só lugar.',
        selector: '[data-tour="btn-comments"]',
        prefer: 'bottom'
      },
      {
        title: '6. Anotações',
        text: 'No botão Anotações você cria notas em branco, critérios e fichas de avaliação sobre filmes, personagens e canções. Tudo é salvo automaticamente.',
        selector: '[onclick^="openNotesModal"]',
        prefer: 'bottom'
      },
      {
        title: '7. Estatísticas',
        text: 'No botão Estatísticas você acompanha o progresso geral e o de cada participante: filmes e personagens indicados, itens avaliados e Top 5 preenchido por categoria.',
        selector: '[data-tour="btn-stats"]',
        prefer: 'bottom'
      },
      {
        title: '8. Rob Bot',
        text: 'Ficou com alguma dúvida sobre critérios, regras ou como avaliar? É só me chamar no botão Rob Bot lá no topo que eu te ajudo!',
        selector: '[data-tour="btn-robot"]',
        prefer: 'bottom'
      }
    ];