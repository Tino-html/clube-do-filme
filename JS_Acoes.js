    function openTutorial() {
      state.tutorialStep = 0;
      state.modal = 'tutorial';
      render();
    }

    function setTutorialStep(idx) {
      if (idx < 0) idx = 0;
      if (idx >= TUTORIAL_STEPS.length) {
        state.modal = null;
        render();
        return;
      }
      state.tutorialStep = idx;
      render();
    }

    function getTourRect(selector) {
      if (!selector) return null;
      const el = document.querySelector(selector);
      if (!el) return null;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const r = el.getBoundingClientRect();
      return {
        top: r.top,
        left: r.left,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height
      };
    }

    function positionTutorialOverlay() {
      if (state.modal !== 'tutorial') return;
      const stepIdx = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, state.tutorialStep || 0));
      const curStep = TUTORIAL_STEPS[stepIdx];
      const box = document.getElementById('tour-bubble');
      const ring = document.getElementById('tour-spotlight');
      const blockers = {
        top: document.getElementById('tour-block-top'),
        bottom: document.getElementById('tour-block-bottom'),
        left: document.getElementById('tour-block-left'),
        right: document.getElementById('tour-block-right')
      };

      const r = getTourRect(curStep.selector);
      if (!r || !box || !ring) return;

      ring.style.display = 'block'; // <-- garante que o escurecimento + borda amarela apareçam!

      const pad = 6;
      const sTop = Math.max(0, r.top - pad);
      const sLeft = Math.max(0, r.left - pad);
      const sRight = Math.min(window.innerWidth, r.right + pad);
      const sBottom = Math.min(window.innerHeight, r.bottom + pad);
      const sWidth = Math.max(0, sRight - sLeft);
      const sHeight = Math.max(0, sBottom - sTop);

      // Moldura clara + fundo escuro via box-shadow (sem blur!)
      ring.style.top = sTop + 'px';
      ring.style.left = sLeft + 'px';
      ring.style.width = sWidth + 'px';
      ring.style.height = sHeight + 'px';

      // 4 faixas que bloqueiam clique em tudo FORA do elemento destacado
      blockers.top.style.cssText = `position:fixed;left:0;top:0;width:100vw;height:${sTop}px;z-index:48;background:transparent;pointer-events:auto;`;
      blockers.bottom.style.cssText = `position:fixed;left:0;top:${sBottom}px;width:100vw;height:${Math.max(0, window.innerHeight - sBottom)}px;z-index:48;background:transparent;pointer-events:auto;`;
      blockers.left.style.cssText = `position:fixed;left:0;top:${sTop}px;width:${sLeft}px;height:${sHeight}px;z-index:48;background:transparent;pointer-events:auto;`;
      blockers.right.style.cssText = `position:fixed;left:${sRight}px;top:${sTop}px;width:${Math.max(0, window.innerWidth - sRight)}px;height:${sHeight}px;z-index:48;background:transparent;pointer-events:auto;`;

      // Posição do balão próxima ao item
      const bRect = box.getBoundingClientRect();
      let bTop = (curStep.prefer === 'top') ? (sTop - bRect.height - 12) : (sBottom + 12);
      if (bTop + bRect.height > window.innerHeight - 12) bTop = sTop - bRect.height - 12;
      if (bTop < 12) bTop = sBottom + 12;

      let bLeft = sLeft + (sWidth / 2) - (bRect.width / 2);
      bLeft = Math.max(12, Math.min(window.innerWidth - bRect.width - 12, bLeft));

      box.style.top = Math.max(12, bTop) + 'px';
      box.style.left = bLeft + 'px';
    }

    function runBackup() {

      toast('Gerando backup...');

      google.script.run

        .withSuccessHandler(res => toast('Backup criado: ' + res.fileName))

        .withFailureHandler(err => toast('Erro no backup: ' + (err.message || err)))

        .createBackupAdmin(state.auth.token, '');

    }



    function restoreItem(id) {

      google.script.run

        .withSuccessHandler(res => {

          if (res && res.item) state.items.unshift(res.item);

          state.archivedItems = state.archivedItems.filter(x => x.item && x.item.id !== id);

          render();

          toast('Item restaurado!');

        })

        .withFailureHandler(err => toast('Erro ao restaurar: ' + (err.message || err)))

        .restoreItemAdmin(state.auth.token, '', id);

    }



    function doLogout() {

      const tok = state.auth.token;

      state.user = null;

      state.auth = { token: '', email: '' };

      if (tok) google.script.run.logout(tok);

      showLogin();

    }



    function computeStats() {

      const items = state.items || [];

      const movies = items.filter(i => i.category === 'filmes');

      const totalFilmes = movies.length;

      const protMascCount = items.filter(i => i.category === 'prot_masc').length;

      const protFemCount = items.filter(i => i.category === 'prot_fem').length;

      const coadMascCount = items.filter(i => i.category === 'coad_masc').length;

      const coadFemCount = items.filter(i => i.category === 'coad_fem').length;

      const antagCount = items.filter(i => i.category === 'antagonistas').length;

      const totalPersonagens = protMascCount + protFemCount + coadMascCount + coadFemCount + antagCount;

      const totalCancoes = items.filter(i => i.category === 'cancoes').length;

      const totalItems = items.length;



      const voterStats = VOTERS.map(v => {

        const indicatedMovies = movies.filter(i => (i.indicatedBy || '').toLowerCase() === v.id).length;

        const indicatedOthers = items.filter(i => i.category !== 'filmes' && (i.indicatedBy || '').toLowerCase() === v.id).length;

        const evaluatedItems = items.filter(i => {

          const raw = i.votes && i.votes[v.id];

          return raw !== null && raw !== undefined && raw !== '';

        }).length;



        const myVotes = [];

        items.forEach(it => {

          const raw = it.votes && it.votes[v.id];

          if (raw !== null && raw !== undefined && raw !== '') myVotes.push(Number(raw));

        });

        const avgVote = myVotes.length ? (myVotes.reduce((a, b) => a + b, 0) / myVotes.length) : null;



        const perCategory = SUB_TABS.map(st => {
          const catItems = items.filter(i => i.category === st.id);
          const evaluated = catItems.filter(i => {
            const raw = i.votes && i.votes[v.id];
            return raw !== null && raw !== undefined && raw !== '';
          }).length;

          const top5List = (state.rankings[st.id] && state.rankings[st.id][v.id]) || [];
          const top5Filled = top5List.slice(0, 5).filter(Boolean).length;

          const lastTop5 = (state.lastModifiedTop5 && state.lastModifiedTop5[v.id] && state.lastModifiedTop5[v.id][st.id]) || 'Sem registro';

          return {
            id: st.id,
            label: st.label,
            short: st.short,
            icon: st.icon || '',
            evaluated,
            total: catItems.length,
            top5Filled,
            lastTop5,
          };
        });



        const top5List = (state.rankings[state.subTab] && state.rankings[state.subTab][v.id]) || [];

        const top5Filled = top5List.slice(0, 5).filter(Boolean).length;



        let top5Hits = 0;

        SUB_TABS.forEach(st => {

          const list = (state.rankings[st.id] && state.rankings[st.id][v.id]) || [];

          list.slice(0, 5).forEach(id => {

            const found = items.find(x => x.id === id);

            if (found && (found.indicatedBy || '').toLowerCase() === v.id) top5Hits++;

          });

        });



        const winnersIndicated = items.filter(i => (i.indicatedBy || '').toLowerCase() === v.id && evalAwards(i.awards, i.category).hasWinner).length;



        return {

          voter: v,

          indicatedMovies,

          indicatedOthers,

          evaluatedItems,

          totalItems,

          perCategory,

          top5Filled,

          avgVote,

          top5Hits,

          winnersIndicated,

          lastModified: state.lastModified[v.id] || 'Última modificação: Sem registro',

        };

      });



      const categoryComparison = SUB_TABS.map(st => {

        const catItems = items.filter(i => i.category === st.id).map(it => {

          const vals = VOTERS.map(v => it.votes?.[v.id]).filter(v => v !== null && v !== undefined && v !== '').map(Number);

          const spread = vals.length >= 2 ? Math.max(...vals) - Math.min(...vals) : null;

          return { item: it, spread };

        }).filter(x => x.spread !== null);



        const top5Unanimous = [...catItems].sort((a, b) => a.spread - b.spread).slice(0, 5);

        const top5Controversial = [...catItems].sort((a, b) => b.spread - a.spread).slice(0, 5);

        return { tab: st, top5Unanimous, top5Controversial };

      });



      const mentionMap = {};

      SUB_TABS.forEach(st => {

        const sr = state.rankings[st.id] || {};

        VOTERS.forEach(v => {

          (sr[v.id] || []).slice(0, 5).forEach(id => {

            if (!id) return;

            if (!mentionMap[id]) mentionMap[id] = { id, voters: new Set() };

            mentionMap[id].voters.add(v.name);

          });

        });

      });



      const allMentioned = Object.values(mentionMap).map(m => ({

        item: items.find(x => x.id === m.id),

        votersCount: m.voters.size,

        votersList: Array.from(m.voters),

      })).filter(x => x.item);



      return {

        general: {

          totalFilmes,

          protMascCount,

          protFemCount,

          coadMascCount,

          coadFemCount,

          antagCount,

          totalPersonagens,

          totalCancoes,

        },

        voterStats,

        categoryComparison,

        comparison: {

          inThree: allMentioned.filter(x => x.votersCount === 3),

          inTwo: allMentioned.filter(x => x.votersCount === 2),

          exclusiveByVoter: VOTERS.map(v => ({

            voter: v,

            items: allMentioned.filter(x => x.votersCount === 1 && x.votersList[0] === v.name).map(x => x.item),

          })),

        },

      };

    }



    function getAddedOrder(item, fallbackIdx = 0) {

      if (item && item.createdAt) {

        const t = Date.parse(item.createdAt);

        if (!Number.isNaN(t)) return t;

      }

      const idx = state.items.findIndex(x => x.id === item.id);

      return idx !== -1 ? -idx : -fallbackIdx;

    }



    function sortItems(list, defaultComparator = null) {
  const arr = list.map((item, idx) => ({ item, idx }));
  const mode = state.sortBy || 'default';

  if (mode === 'name_asc' || mode === 'alpha_asc' || mode === 'title_asc') {
    arr.sort((a, b) => String(a.item.title || '').localeCompare(String(b.item.title || ''), 'pt-BR', { sensitivity: 'base' }));
  } else if (mode === 'name_desc' || mode === 'alpha_desc' || mode === 'title_desc') {
    arr.sort((a, b) => String(b.item.title || '').localeCompare(String(a.item.title || ''), 'pt-BR', { sensitivity: 'base' }));
  } else if (mode === 'score_desc') {
    arr.sort((a, b) => (calcMetrics(b.item).finalRaw ?? -1) - (calcMetrics(a.item).finalRaw ?? -1));
  } else if (mode === 'score_asc') {
    arr.sort((a, b) => (calcMetrics(a.item).finalRaw ?? 999) - (calcMetrics(b.item).finalRaw ?? 999));
  } else if (mode === 'date_asc') {
    arr.sort((a, b) => getAddedOrder(a.item, a.idx) - getAddedOrder(b.item, b.idx));
  } else if (mode === 'date_desc') {
    arr.sort((a, b) => getAddedOrder(b.item, b.idx) - getAddedOrder(a.item, a.idx));
  } else if (typeof defaultComparator === 'function') {
    arr.sort((a, b) => defaultComparator(a.item, b.item));
  }

  return arr.map(x => x.item);
}



    function renderSortBar() {
  return `
    <div class="flex items-center justify-end gap-2 mb-3">
      <div class="inline-flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 rounded-xl px-2.5 py-1.5 text-zinc-300">
        ${SORT_ICON}
        <select onchange="state.sortBy=this.value;render()" aria-label="Ordenar" class="bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer">
          <option value="default" class="bg-zinc-900" ${state.sortBy==='default'?'selected':''}>Padrão</option>
          <option value="alpha_asc" class="bg-zinc-900" ${state.sortBy==='alpha_asc'?'selected':''}>A–Z</option>
          <option value="alpha_desc" class="bg-zinc-900" ${state.sortBy==='alpha_desc'?'selected':''}>Z–A</option>
          <option value="score_desc" class="bg-zinc-900" ${state.sortBy==='score_desc'?'selected':''}>Maior nota</option>
          <option value="score_asc" class="bg-zinc-900" ${state.sortBy==='score_asc'?'selected':''}>Menor nota</option>
        </select>
      </div>
    </div>`;
}



    function openAdd() {

      state.editingId = null;

      state.awardDraft = { mult: 1, mention: 'indicado', ceremony: 'oscar' };

      state.awardEntries = [];

      state.modal = 'add';

      render();

    }



    function openEdit(id) {

      const cur = state.items.find(x => x.id === id) || {};

      state.editingId = id;

      state.awardDraft = { mult: 1, mention: 'indicado', ceremony: 'oscar' };

      state.awardEntries = parseAwardsToEntries(cur.awards || '');

      state.modal = 'edit';

      render();

    }



    function addAwardEntry() {

      const mult = Math.max(1, Number(state.awardDraft.mult || 1));

      state.awardEntries.push({

        mult,

        mention: state.awardDraft.mention,

        ceremony: state.awardDraft.ceremony

      });

      render();

    }



    function removeAwardEntry(idx) {

      state.awardEntries.splice(idx, 1);

      render();

    }



    function onVotePreview(itemId, val) {

      const cleaned = val === '' ? null : Math.max(0, Math.min(100, Number(val)));

      const badge = document.getElementById('voteBadge-' + itemId);

      const num = document.getElementById('voteNum-' + itemId);

      const bar = document.getElementById('voteBar-' + itemId);

      if (badge) {

        badge.textContent = cleaned === null ? '--' : cleaned;

        badge.setAttribute('style', scoreStyle(cleaned, 'voter'));

      }

      if (num && num.value !== String(val)) num.value = cleaned === null ? '' : cleaned;

      if (bar) {

        bar.style.width = (cleaned === null ? 0 : cleaned) + '%';

        bar.style.background = scoreBarHex(cleaned);

      }

    }



    function onVote(itemId, val) {

      const cleaned = val === '' ? null : Math.max(0, Math.min(100, Number(val)));

      const it = state.items.find(i => i.id === itemId);

      const prevVal = it && it.votes ? it.votes[state.user.id] : null;

      if (it) { if (!it.votes) it.votes = {}; it.votes[state.user.id] = cleaned; }

      touchLastModified(state.user.id, 'Última nota (Avaliação)');

      state.saveStatus[itemId] = { state: 'saving' };

      render();

      google.script.run

        .withSuccessHandler(res => {

          if (res && res.lastModified) state.lastModified = res.lastModified;

          state.saveStatus[itemId] = { state: 'saved' };

          render();

          setTimeout(() => {

            if (state.saveStatus[itemId]?.state === 'saved') {

              delete state.saveStatus[itemId];

              render();

            }

          }, 3000);

        })

        .withFailureHandler(e => {

          if (it && it.votes) it.votes[state.user.id] = prevVal;

          state.saveStatus[itemId] = { state: 'error' };

          render();

          toast('Erro ao salvar nota: ' + (e.message || e));

        })

        .saveVote(state.auth.token, '', itemId, cleaned);

    }



    function onRank(slotIdx, itemId) {

      const sub = state.subTab;

      if (!state.rankings[sub]) state.rankings[sub] = {};

      const prevList = [...(state.rankings[sub][state.user.id] || [null, null, null, null, null])];

      const list = [...prevList];

      if (itemId) for (let i = 0; i < 5; i++) if (list[i] === itemId) list[i] = null;

      list[slotIdx] = itemId || null;

      state.rankings[sub][state.user.id] = list;

      touchLastModified(state.user.id, 'Último Top 5');

      render();

      google.script.run

        .withSuccessHandler(res => {

          if (res && res.lastModified) state.lastModified = res.lastModified;

          toast('Top 5 salvo!');

        })

        .withFailureHandler(e => {

          state.rankings[sub][state.user.id] = prevList;

          render();

          toast('Erro ao salvar Top 5: ' + (e.message || e));

        })

        .savePersonalRanking(state.auth.token, '', sub, list);

    }



    function toggleLock(key) {

      const prev = Object.assign({}, state.locks);

      state.locks[key] = !state.locks[key];

      render();

      google.script.run

        .withSuccessHandler(() => toast('Bloqueio atualizado!'))

        .withFailureHandler(e => {

          state.locks = prev;

          render();

          toast('Erro ao atualizar bloqueio: ' + (e.message || e));

        })

        .updateLocksAdmin(state.auth.token, '', state.locks);

    }



    function submitItemForm(e) {

      e.preventDefault();

      const f = e.target;

      const isEdit = state.modal === 'edit' && state.editingId;

      const awardsString = state.awardEntries.length

        ? state.awardEntries.map(formatAwardEntry).join(' - ')

        : (f.awards ? formatAwardsDisplay(f.awards.value.trim()) : '');



      const item = {

        category: state.subTab,

        title: f.title.value.trim(),

        originalTitle: f.originalTitle.value.trim(),

        indicatedBy: f.indicatedBy.value,

        awards: awardsString,

        imageUrl: f.imageUrl ? f.imageUrl.value.trim() : '',

        youtubeUrl: f.youtubeUrl ? f.youtubeUrl.value.trim() : '',

      };

      if (!item.title) return;

      if (state.subTab === 'filmes') {

        item.releaseDate = f.releaseDate.value.trim();

        item.watchedAt = f.watchedAt.value.trim();

        item.studio = f.studio.value.trim();

        item.director = f.director.value.trim();

        const rc = f.rottenCritics.value !== '' ? Number(f.rottenCritics.value) : null;

        const ra = f.rottenAudience.value !== '' ? Number(f.rottenAudience.value) : null;

        item.rottenCritics = rc;

        item.rottenAudience = ra;

        item.rottenTomatoes = (rc !== null && ra !== null) ? (rc + ra) / 2 : (rc ?? ra);

        const rawImdb = f.imdb.value !== '' ? Number(f.imdb.value) : null;

        item.imdb = rawImdb !== null ? (rawImdb <= 10 ? rawImdb * 10 : rawImdb) : null;

      } else if (state.subTab === 'cancoes') {

        item.originalSongTitle = f.originalSongTitle.value.trim();

        item.artist = f.artist.value.trim();

        item.composer = f.composer.value.trim();

      } else {

        item.actor = f.actor.value.trim();

        item.dubber = f.dubber.value.trim();

      }



      if (isEdit) {

        item.id = state.editingId;

        google.script.run

          .withSuccessHandler(res => {

            const idx = state.items.findIndex(x => x.id === res.item.id);

            if (idx !== -1) state.items[idx] = res.item;

            state.modal = null; state.editingId = null; state.awardEntries = []; toast('Atualizado!');

          })

          .withFailureHandler(err => toast('Erro: ' + err.message))

          .updateItemAdmin(state.auth.token, '', item);

      } else {

        google.script.run

          .withSuccessHandler(res => {

            state.items.unshift(res.item);

            state.modal = null; state.awardEntries = []; toast('Adicionado!');

          })

          .withFailureHandler(err => toast('Erro: ' + err.message))

          .saveItemAdmin(state.auth.token, '', item);

      }

    }



    function delItem(id) {

      if (!confirm('Arquivar este item? Ele será removido dos rankings e poderá ser restaurado depois em Stats → Arquivados.')) return;

      const prevItems = [...state.items];

      state.items = state.items.filter(i => i.id !== id);

      render();

      google.script.run

        .withSuccessHandler(() => toast('Arquivado com sucesso!'))

        .withFailureHandler(err => {

          state.items = prevItems;

          render();

          toast('Erro ao arquivar: ' + (err.message || err));

        })

        .deleteItemAdmin(state.auth.token, '', id);

    }



    function downloadCSV(name, headers, rows) {

      const nl = String.fromCharCode(10);

      const bom = String.fromCharCode(0xFEFF);

      const blob = new Blob([bom + headers.join(',') + nl + rows.join(nl)], { type: 'text/csv;charset=utf-8;' });

      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();

    }



    function downloadExcel(name, headers, matrixRows) {

      const xmlEsc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

      const headXml = '<Row>' + headers.map(h => '<Cell><Data ss:Type="String">' + xmlEsc(h) + '</Data></Cell>').join('') + '</Row>';

      const bodyXml = matrixRows.map(cols =>

        '<Row>' + cols.map(c => {

          const isNum = typeof c === 'number' || (c !== '' && c !== null && c !== undefined && !Number.isNaN(Number(c)) && String(c).trim() === String(Number(c)));

          return '<Cell><Data ss:Type="' + (isNum ? 'Number' : 'String') + '">' + xmlEsc(c) + '</Data></Cell>';

        }).join('') + '</Row>'

      ).join('');

      const xml = '<?xml version="1.0"?>' +

        '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">' +

        '<Worksheet ss:Name="Dados"><Table>' + headXml + bodyXml + '</Table></Worksheet></Workbook>';

      const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });

      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name.replace(/\.csv$/i, '.xls'); a.click();

    }



    function getGenExportData() {

      const sub = SUB_TABS.find(t => t.id === state.subTab);

      const headers = ['Posição','Categoria','Título','Obra/Original','Indicado','Jarbas','Pablo','Miguel','Descarte','M.Simples','M.Truncada','Pontuação','Média Final'];

      const list = state.items.filter(i => i.category === state.subTab).map(i => ({ i, m: calcMetrics(i) })).sort((a, b) => (b.m.finalRaw ?? -1) - (a.m.finalRaw ?? -1));

      const matrix = list.map(({i,m},x) => [(x+1)+'º', sub.label, i.title, i.originalTitle || '', i.indicatedBy || '', i.votes?.jarbas ?? '', i.votes?.pablo ?? '', i.votes?.miguel ?? '', m.discarded ?? '', m.simple !== null ? m.simple.toFixed(2) : '', m.trunc !== null ? m.trunc.toFixed(2) : '', m.agg, m.finalRounded ?? '']);

      return { filename: 'canva_geral_' + state.subTab + '.csv', headers, matrix };

    }



    function getTop5ExportData() {

      const sub = SUB_TABS.find(t => t.id === state.subTab);

      const headers = ['Posição','Categoria','Título','Pontos','Menções'];

      const map = {}; const sr = state.rankings[state.subTab] || {};

      VOTERS.forEach(v => (sr[v.id]||[]).slice(0,5).forEach((id,x) => { if(!id)return; if(!map[id])map[id]={pts:0,m:0}; map[id].pts+=(TOP5_POINTS[x]||0); map[id].m++; }));

      const rows = Object.entries(map).map(([id,d]) => ({ it: state.items.find(x=>x.id===id), ...d })).filter(r=>r.it).sort((a,b)=>b.pts-a.pts);

      const matrix = rows.map((r,x) => [(x+1)+'º', sub.label, r.it.title, r.pts, r.m]);

      return { filename: 'canva_ranking_' + state.subTab + '.csv', headers, matrix };

    }



    function getAwardsExportData() {

      const headers = ['Premiação', 'Categoria', 'Posição', 'Título', 'Indicado', 'Pontuação'];

      const matrix = [];

      const pushGroup = (awardName, catLabel, list, suffix) => {

        list.forEach((r, x) => {

          matrix.push([awardName, catLabel, (x + 1) + 'º', r.it.title, r.it.indicatedBy || '', (r.val !== null && r.val !== undefined ? r.val : '') + suffix]);

        });

      };

      SUB_TABS.forEach(sub => {

        const subItems = state.items.filter(i => i.category === sub.id);

        const loboTop5 = [...subItems].map(i => ({ it: i, val: calcMetrics(i).finalRounded, raw: calcMetrics(i).finalRaw ?? -1, agg: calcAggregated(i) })).sort((a, b) => (b.raw - a.raw) || (b.agg - a.agg)).slice(0, 5);

        const map = {}; const sr = state.rankings[sub.id] || {};

        VOTERS.forEach(v => (sr[v.id] || []).slice(0, 5).forEach((id, x) => { if (id) map[id] = (map[id] || 0) + (TOP5_POINTS[x] || 0); }));

        const freakTop5 = Object.entries(map).map(([id, pts]) => ({ it: state.items.find(a => a.id === id), val: pts })).filter(r => r.it && r.it.category === sub.id).sort((a, b) => (b.val - a.val) || (getReactionScore(b.it.id) - getReactionScore(a.it.id))).slice(0, 5);

        const criticaTop5 = [...subItems].map(i => ({ it: i, val: calcAggregated(i), lobo: calcMetrics(i).finalRaw ?? -1 })).sort((a, b) => (b.val - a.val) || (b.lobo - a.lobo)).slice(0, 5);

        pushGroup('Prêmio Lobo-Guará de Ouro', sub.label, loboTop5, '');

        pushGroup('Meus Prêmios Freak', sub.label, freakTop5, ' pts');

        pushGroup('O Grande Prêmio da Crítica', sub.label, criticaTop5, ' pts');

      });

      return { filename: 'canva_premiacoes_todas.csv', headers, matrix };

    }



    function runExport(target, format) {

      const data = target === 'gen' ? getGenExportData() : (target === 'top5' ? getTop5ExportData() : getAwardsExportData());

      if (format === 'csv') {

        const q = s => '"' + String(s ?? '').replace(/"/g, '""') + '"';

        downloadCSV(data.filename, data.headers, data.matrix.map(cols => cols.map(q).join(',')));

      } else {

        downloadExcel(data.filename, data.headers, data.matrix);

      }

      state.exportTarget = null;

      render();

    }



    function buildAwardsPayloadForGemini() {

      const categoryOrder = [

        'antagonistas',

        'coad_masc',

        'coad_fem',

        'cancoes',

        'prot_masc',

        'prot_fem',

        'filmes',

      ];

      const awardOrder = [

        { id: 'critica', name: 'O Grande Prêmio da Crítica', music: 'música de premiação tradicional', colors: 'roxo + cores temáticas da categoria' },

        { id: 'freak',   name: 'Meus Prêmios Freak',          music: 'música de premiação teen, mais moderna', colors: 'laranja + cores temáticas da categoria' },

        { id: 'lobo',    name: 'Lobo-Guará de Ouro',          music: 'música de premiação prestigiada', colors: 'dourado + cores temáticas da categoria' },

      ];



      const sections = awardOrder.map(aw => {

        const cats = categoryOrder.map(catId => {

          const sub = SUB_TABS.find(t => t.id === catId);

          const catItems = state.items.filter(i => i.category === catId);



          let ranked = [];

          if (aw.id === 'lobo') {

            ranked = [...catItems]

              .map(i => ({ it: i, score: calcMetrics(i).finalRounded, raw: calcMetrics(i).finalRaw ?? -1 }))

              .sort((a, b) => b.raw - a.raw).slice(0, 5);

          } else if (aw.id === 'freak') {

            const map = {}; const sr = state.rankings[catId] || {};

            VOTERS.forEach(v => (sr[v.id] || []).slice(0, 5).forEach((id, x) => { if (id) map[id] = (map[id] || 0) + (TOP5_POINTS[x] || 0); }));

            ranked = Object.entries(map)

              .map(([id, pts]) => ({ it: state.items.find(a => a.id === id), score: pts }))

              .filter(r => r.it && r.it.category === catId)

              .sort((a, b) => b.score - a.score).slice(0, 5);

          } else {

            ranked = [...catItems]

              .map(i => ({ it: i, score: calcAggregated(i) }))

              .sort((a, b) => b.score - a.score).slice(0, 5);

          }



          const reversedTop5 = [...ranked].reverse().map((r, idxFromBack) => {

            const pos = ranked.length - idxFromBack;

            const it = r.it;

            const { watchedAt, ...rest } = it;

            return {

              posicao: `${pos}º`,

              pontuacao: r.score,

              ...rest,

              premiacoesFormatadas: formatAwardsDisplay(it.awards || ''),

            };

          });



          return { categoria: sub?.label || catId, top5_tras_para_frente: reversedTop5 };

        });

        return { ...aw, categorias: cats };

      });



      return { prompt: GEMINI_CANVA_PROMPT, premiacoes: sections };

    }



    function generateGeminiCanvaBrief(target) {

      if (target !== 'awards') return;

      const payload = buildAwardsPayloadForGemini();

      state.aiLoading = true;

      state.aiSummary = '';

      render();

      if (window.google?.script?.run && typeof google.script.run.generateCanvaSummaryWithGemini === 'function') {

        google.script.run

          .withSuccessHandler(txt => { state.aiLoading = false; state.aiSummary = txt || 'Sem resposta.'; render(); })

          .withFailureHandler(err => { state.aiLoading = false; state.aiSummary = 'Erro Gemini: ' + (err.message || err); render(); })

          .generateCanvaSummaryWithGemini(state.auth.token, '', target, payload.prompt, payload.premiacoes);

      } else {

        navigator.clipboard?.writeText(`${payload.prompt}\n\nDados:\n${JSON.stringify(payload.premiacoes, null, 2)}`);

        state.aiLoading = false;

        state.aiSummary = `${payload.prompt}\n\n(Prompt e dados copiados para a área de transferência.)`;

        render();

      }

    }



    function copySummary() {

      const nl = String.fromCharCode(10);

      const sub = SUB_TABS.find(t => t.id === state.subTab);

      const list = state.items.filter(i => i.category === state.subTab).map(i => ({ i, m: calcMetrics(i) })).sort((a, b) => (b.m.finalRaw ?? -1) - (a.m.finalRaw ?? -1));

      const txt = ['🏆 ' + sub.label.toUpperCase(), '', ...list.map(({i,m},x) => (x+1)+'º ' + i.title + ' — ' + (m.finalRounded !== null ? m.finalRounded : '--'))].join(nl);

      navigator.clipboard?.writeText(txt); toast('Resumo copiado p/ Canva!');

    }

    function openCriterioBot() {
      state.modal = 'criteriobot';
      render();
      setTimeout(() => {
        const el = document.getElementById('criterioChatScroll');
        if (el) el.scrollTop = el.scrollHeight;
      }, 30);
    }

    function getFilteredCriterioQuestions() {
      const q = (state.criterioSearch || '').trim().toLowerCase();
      if (q) {
        const terms = q.split(/\s+/).filter(Boolean);
        const all = [];
        CRITERIOBOT_GROUPS.forEach(g => {
          g.questions.forEach((it, idx) => {
            all.push({ groupId: g.id, groupTitle: stripCriterioNum(g.title), q: stripCriterioNum(it.q), a: it.a, rawIdx: idx });
          });
        });
        return all.filter(it => {
          const hay = (it.q + ' ' + it.groupTitle).toLowerCase();
          return terms.every(t => hay.includes(t));
        });
      }
      const g = CRITERIOBOT_GROUPS.find(x => x.id === Number(state.criterioGroupId)) || CRITERIOBOT_GROUPS[0];
      return g.questions.map((it, idx) => ({ groupId: g.id, groupTitle: stripCriterioNum(g.title), q: stripCriterioNum(it.q), a: it.a, rawIdx: idx }));
    }

    function sendCriterioQuestion() {
      const list = getFilteredCriterioQuestions();
      const item = list[Number(state.criterioQuestionIdx)] || list[0];
      if (!item) return;
      state.criterioMessages.push({ sender: 'user', text: item.q });
      state.criterioMessages.push({ sender: 'bot', text: formatBotReply(item.a) });
      render();
      setTimeout(() => {
        const el = document.getElementById('criterioChatScroll');
        if (el) el.scrollTop = el.scrollHeight;
      }, 30);
    }

    function updateCriterioSearch(val) {
      state.criterioSearch = val;
      state.criterioQuestionIdx = 0;
      const list = getFilteredCriterioQuestions();
      const lbl = document.getElementById('criterioQuestionLabel');
      if (lbl) {
        lbl.textContent = list.length ? list[0].q : 'Nenhuma pergunta encontrada';
      }
      const qList = document.getElementById('criterioQuestionMenuList');
      if (qList) {
        qList.innerHTML = list.length
          ? list.map((it, idx) => {
              const optBg = CRITERIOBOT_COLORS[it.groupId] || '#27272a';
              const optTc = getCriterioTextColor(it.groupId);
              return `<button type="button" onclick="state.criterioQuestionIdx=${idx};state.criterioQuestionMenuOpen=false;render()" style="background:${optBg};color:${optTc};" class="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition ${idx===0?'ring-2 ring-white':''}">${esc(it.q)}</button>`;
            }).join('')
          : `<div class="px-3 py-2 text-xs text-zinc-400">Nenhuma pergunta encontrada</div>`;
      }
      const box = document.getElementById('criterioSuggestions');
      if (box) {
        const q = (val || '').trim();
        if (!q || !list.length) {
          box.classList.add('hidden');
          box.innerHTML = '';
        } else {
          box.classList.remove('hidden');
          box.innerHTML = list.slice(0, 6).map((it, idx) => {
            const bg = CRITERIOBOT_COLORS[it.groupId] || '#27272a';
            const tc = getCriterioTextColor(it.groupId);
            return `<button type="button" onclick="state.criterioQuestionIdx=${idx};sendCriterioQuestion()" class="w-full text-left px-3 py-2 rounded-xl text-xs font-medium hover:opacity-90 transition flex items-center gap-2" style="background:${bg};color:${tc};"><span class="truncate">${esc(it.q)}</span></button>`;
          }).join('');
        }
      }
    }