
    function render() {

      const root = document.getElementById('app');

      if (!root) return;

      const activeId = document.activeElement ? document.activeElement.id : '';

      const selStart = activeId ? document.activeElement.selectionStart : null;

      const selEnd = activeId ? document.activeElement.selectionEnd : null;



      root.className = 'min-h-screen w-full pb-24';

      const u = state.user || { id: '', name: '', role: 'voter', color: '#a1a1aa' };

      const uColor = getMemberColor(u.role === 'admin' ? 'admin' : u.id);

      const isAdmin = u.role === 'admin';

      const caps = state.capabilities || {};

      const canGen = isAdmin || (caps.canSeeGeneralRanking !== undefined ? caps.canSeeGeneralRanking : !state.locks.generalRankingLocked);

      const canCross = isAdmin || (caps.canSeeCrossRanking !== undefined ? caps.canSeeCrossRanking : !state.locks.personalCrossRankingLocked);

      const canOthers = isAdmin || (caps.canSeeOthers !== undefined ? caps.canSeeOthers : !state.locks.hideOthersAndAverages);

      const canAwards = isAdmin || (caps.canSeeAwards !== undefined ? caps.canSeeAwards : !state.locks.awardsLocked);

      const subObj = SUB_TABS.find(t => t.id === state.subTab) || SUB_TABS[0];

      const subItems = state.items.filter(i => i.category === state.subTab && (!state.search || (i.title||'').toLowerCase().includes(state.search.toLowerCase())));



      let body = '';

      if (state.tab === 'miscelanea') {

        const miscItems = sortItems(subItems);

        body = `

          <div class="space-y-4">

            <div class="flex gap-2">

              <input id="searchInput" value="${esc(state.search)}" oninput="state.search=this.value;render()" placeholder="Buscar em ${subObj.label}..."

                class="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400" />
                <div class="relative shrink-0">
              <button type="button" onclick="state.sortMenuOpen=!state.sortMenuOpen;render()" title="Ordenar" aria-label="Ordenar" style="background:#2e2a27;" class="h-[42px] w-[42px] rounded-xl border border-zinc-700 text-zinc-200 flex items-center justify-center hover:border-amber-400/60 transition">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="m21 16-4 4-4-4"/><path d="M17 20V4"/><path d="m3 8 4-4 4 4"/><path d="M7 4v16"/></svg>
              </button>
              ${state.sortMenuOpen ? `
                <div class="absolute right-0 top-full mt-2 w-52 bg-zinc-900 border border-zinc-700 rounded-xl p-1.5 shadow-2xl z-40 flex flex-col gap-1">
                  ${[
                    { val: 'default', label: 'Padrão da aba' },
                    { val: 'alpha_asc', label: 'A → Z' },
                    { val: 'alpha_desc', label: 'Z → A' },
                    { val: 'score_desc', label: 'Maior nota' },
                    { val: 'score_asc', label: 'Menor nota' }
                  ].map(opt => `<button type="button" onclick="state.sortBy='${opt.val}';state.sortMenuOpen=false;render()" class="w-full text-left px-3 py-2 rounded-lg text-xs transition ${state.sortBy===opt.val?'bg-amber-400 text-zinc-950 font-bold':'text-zinc-200 hover:bg-zinc-800'}">${opt.label}</button>`).join('')}
                </div>
              ` : ''}
            </div>
              ${isAdmin ? `<button onclick="openAdd()" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-yellow-300 text-zinc-950 text-sm font-bold shrink-0">${ADD_ICON}Adicionar</button>` : ''}

            </div>

            <div class="grid grid-cols-1 ${miscItems.length > 1 ? 'xl:grid-cols-2' : ''} gap-3.5">

              ${miscItems.map((it, idx) => {

                const isSong = it.category === 'cancoes';

                const isMin = isSong && isSongMinimized(it.id);

                const toggleBtn = isSong

                  ? `<button type="button" onclick="togglePlayerSize('${esc(it.id)}')" title="${isMin ? 'Expandir player' : 'Minimizar player'}" aria-label="${isMin ? 'Expandir player' : 'Minimizar player'}" class="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 border border-zinc-700">${isMin ? EXPAND_ICON : MINIMIZE_ICON}</button>`

                  : '';

                const adminBtns = isAdmin

                  ? `<div class="flex items-center gap-1 shrink-0">

                       ${toggleBtn}

                       <button onclick="openEdit('${it.id}')" class="inline-flex items-center gap-1 text-xs text-amber-300 hover:text-yellow-200 px-2 py-1 rounded bg-amber-400/10 border border-amber-400/30">${EDIT_ICON}Editar</button>

                       <button onclick="delItem('${it.id}')" class="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-rose-400 px-2 py-1">${DELETE_ICON}Arquivar</button>

                     </div>`

                  : (toggleBtn ? `<div class="flex items-center gap-1 shrink-0">${toggleBtn}</div>` : '');



                return `

                <div ${idx === 0 ? 'data-tour="first-card"' : ''} class="bg-zinc-900 border border-zinc-800 rounded-2xl p-3 sm:p-4 hover:border-amber-400/40 transition">

  <div class="${isMin ? 'flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5' : 'flex items-start gap-2.5 sm:gap-3.5'}">

    ${!isSong ? renderMedia(it) : (isMin ? renderMedia(it, 'full') : '')}

    <div class="flex-1 min-w-0 space-y-1.5 sm:space-y-2">

      <div class="flex items-start justify-between gap-2">

        <div class="min-w-0">

          <h3 class="font-bold text-sm sm:text-base text-white truncate">${esc(it.title)}</h3>

          ${isSong && it.originalSongTitle ? `<p class="text-[11px] sm:text-xs text-zinc-300 italic truncate">${esc(it.originalSongTitle)}</p>` : ''}

          ${it.originalTitle ? `<p class="text-[11px] sm:text-xs text-zinc-400 truncate">${esc(it.originalTitle)}</p>` : ''}

        </div>

        ${adminBtns}

      </div>

                      ${(isSong && !isMin) ? renderMedia(it, 'full') : ''}

                      ${renderMetaBadges(it)}

                    </div>

                  </div>

                </div>`;

              }).join('') || '<p class="col-span-full text-sm text-zinc-500 text-center py-10">Nenhum item nesta sub-aba.</p>'}

            </div>

          </div>`;

      } else if (state.tab === 'avaliacao') {

        const evalItems = sortItems(subItems);

        body = `

          <div class="space-y-3">

            ${renderTrophyBanner(

              'Concorrentes ao Prêmio Lobo-Guará de Ouro',

              'Prêmio 202 Niterói de melhor ' + subObj.label + '.',

              TROPHY_IMAGES.loboGuara,

              '#c59733',

              '#c59733'

            )}

            ${renderSortBar()}

            ${!canOthers ? `<div class="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-300">As notas dos colegas e as médias estão ocultas.</div>` : ''}

            <div class="space-y-3">

            ${evalItems.map(it => {

              const mv = isAdmin ? '' : (it.votes && it.votes[u.id] !== undefined && it.votes[u.id] !== null ? it.votes[u.id] : '');

              const m = calcMetrics(it);

              return `

                <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">

                  <div class="flex flex-col sm:flex-row sm:items-center gap-3">

                    ${renderMedia(it, 'compact')}

                    <div class="flex-1 min-w-0 space-y-1.5">

                      <div class="flex items-start justify-between gap-2">

                        <div class="min-w-0">

                          <div class="flex items-center gap-2 flex-wrap">

                            <h3 class="font-bold text-white truncate">${esc(it.title)}</h3>

                            ${saveStatusBadge(state.saveStatus[it.id])}

                          </div>

                          ${it.category === 'cancoes' && it.originalSongTitle ? `<p class="text-xs text-zinc-300 italic truncate">${esc(it.originalSongTitle)}</p>` : ''}

                          ${it.originalTitle ? `<p class="text-xs text-zinc-400 truncate">${esc(it.originalTitle)}</p>` : ''}

                        </div>

                        ${!isAdmin ? `<span id="voteBadge-${it.id}" class="px-3 py-1 rounded-xl bg-zinc-950 border border-amber-400/40 font-extrabold text-sm shrink-0" style="${scoreStyle(mv, 'voter')}">${mv === '' ? '--' : mv}</span>` : ''}

                      </div>

                      ${renderMetaBadges(it)}

                    </div>

                  </div>

                  ${!isAdmin ? `

                    <div class="flex items-center gap-3 pt-1">

                      <input type="range" min="0" max="100" value="${mv === '' ? 50 : mv}" oninput="onVotePreview('${it.id}', this.value)" onchange="onVote('${it.id}', this.value)" class="flex-1 accent-amber-400" />

                      <input id="voteNum-${it.id}" type="number" min="0" max="100" value="${mv}" placeholder="0-100" onchange="onVote('${it.id}', this.value)" class="w-20 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5 text-center text-sm text-white focus:border-amber-400 focus:outline-none" />

                    </div>

                    <div class="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">

                      <div id="voteBar-${it.id}" class="h-full transition-all" style="width:${mv === '' ? 0 : mv}%;background:${scoreBarHex(mv)};"></div>

                    </div>` : ''}

                  ${canOthers ? `

                    <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-2 border-t border-zinc-800">

                      <div class="p-2 rounded-lg border" style="${scoreStyle(it.votes?.jarbas, 'voter')}">Jarbas: <strong>${it.votes?.jarbas ?? '--'}</strong></div>

                      <div class="p-2 rounded-lg border" style="${scoreStyle(it.votes?.pablo, 'voter')}">Pablo: <strong>${it.votes?.pablo ?? '--'}</strong></div>

                      <div class="p-2 rounded-lg border" style="${scoreStyle(it.votes?.miguel, 'voter')}">Miguel: <strong>${it.votes?.miguel ?? '--'}</strong></div>

                      <div class="p-2 rounded-lg border" style="${scoreStyle(m.finalRounded, 'final')}">Final: <strong>${m.finalRounded !== null ? m.finalRounded : '--'}</strong></div>

                    </div>` : ''}

                </div>`;

            }).join('')}

            </div>

          </div>`;

      } else if (state.tab === 'classificacao') {

        if (!canGen) {

          body = `<div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center mt-6"><p class="text-3xl mb-2"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock-keyhole mx-auto"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg></p><h3 class="text-lg font-bold text-amber-400">Classificação Geral Bloqueada</h3><p class="text-sm text-zinc-400 mt-1">Disponível apenas para o Admin até a revelação final.</p></div>`;

        } else {

          const sorted = [...subItems]

            .map(i => ({ i, m: calcMetrics(i) }))

            .sort((a, b) => {
            const ma = a.m.finalRaw ?? -1;
            const mb = b.m.finalRaw ?? -1;
            return (mb - ma) || ((b.m.agg ?? calcAggregated(b.i)) - (a.m.agg ?? calcAggregated(a.i)));
          });

          body = `<div class="space-y-3">

            ${renderTrophyBanner(

              'Concorrentes ao Prêmio Lobo-Guará de Ouro',

              'Prêmio 202 Niterói de melhor ' + subObj.label + '.',

              TROPHY_IMAGES.loboGuara,

              '#c59733',

              '#c59733'

            )}

            <div class="space-y-3">

            ${sorted.map(({i,m},x) => `

            <div class="border rounded-2xl overflow-hidden flex flex-col sm:flex-row items-stretch ${podiumCardClass(x)}">

              ${renderRankStripe(x)}

              <div class="p-3.5 flex-1 min-w-0 space-y-3">

                <div class="flex flex-col sm:flex-row sm:items-center gap-3">

                  ${renderMedia(i, 'compact')}

                  <div class="flex-1 min-w-0 space-y-1.5">

                    <div class="flex items-start justify-between gap-2">

                      <div class="min-w-0">

                        <h3 class="font-bold text-white text-sm truncate">${esc(i.title)}</h3>

                        ${i.category === 'cancoes' && i.originalSongTitle ? `<p class="text-xs text-zinc-300 italic truncate">${esc(i.originalSongTitle)}</p>` : ''}

                        ${i.originalTitle ? `<p class="text-xs text-zinc-400 truncate">${esc(i.originalTitle)}</p>` : ''}

                      </div>

                      <span class="px-3 py-1 rounded-xl bg-zinc-950 border border-amber-400/40 text-amber-200 font-extrabold text-sm shrink-0">${m.finalRounded !== null ? m.finalRounded : '--'}</span>

                    </div>

                    ${renderMetaBadges(i)}

                  </div>

                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">

                  <div class="p-2 rounded-lg border" style="${scoreStyle(i.votes?.jarbas, 'voter')}">Jarbas: <strong>${i.votes?.jarbas ?? '--'}</strong></div>

                  <div class="p-2 rounded-lg border" style="${scoreStyle(i.votes?.pablo, 'voter')}">Pablo: <strong>${i.votes?.pablo ?? '--'}</strong></div>

                  <div class="p-2 rounded-lg border" style="${scoreStyle(i.votes?.miguel, 'voter')}">Miguel: <strong>${i.votes?.miguel ?? '--'}</strong></div>

                  <div class="p-2 rounded-lg border" style="${scoreStyle(m.discarded, 'discard')}">Descarte: <strong>${m.discarded ?? '--'}</strong></div>

                  <div class="p-2 rounded-lg border" style="${scoreStyle(m.simple, 'avg')}">M. Simples: <strong>${m.simple !== null ? m.simple.toFixed(2) : '--'}</strong></div>

                  <div class="p-2 rounded-lg border" style="${scoreStyle(m.trunc, 'avg')}">M. Truncada: <strong>${m.trunc !== null ? m.trunc.toFixed(2) : '--'}</strong></div>

                </div>

              </div>

            </div>`).join('')}

            </div>

          </div>`;

        }

      } else if (state.tab === 'ranking_pessoal') {

        const list = (state.rankings[state.subTab] && state.rankings[state.subTab][u.id]) || [null,null,null,null,null];

        const selectOptions = [...subItems].sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'pt-BR', { sensitivity: 'base' }));

        const freakBanner = renderTrophyBanner(

          'Concorrentes ao Meus Prêmios Freak',

          'Melhor ' + subObj.label + ' da galera!',

          TROPHY_IMAGES.freak,

          '#ffb01c',

          '#ffb01c'

        );

        const top5Content = isAdmin

          ? `<div class="space-y-4">${VOTERS.map(v => {

              const vl = (state.rankings[state.subTab] && state.rankings[state.subTab][v.id]) || [];

              const isFilme = state.subTab === 'filmes';

              const isCancao = state.subTab === 'cancoes';

              const ratioCls = isFilme ? 'aspect-[2/3]' : (isCancao ? 'aspect-video' : 'aspect-square');

              const placeholderIcon = isFilme ? FILM_PLACEHOLDER_ICON : (isCancao ? SONG_PLACEHOLDER_ICON : PERSON_PLACEHOLDER_ICON);

              return `

                <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">

                  <h3 class="font-bold text-amber-300 inline-flex items-center gap-1.5" style="color:${v.color}">

                    ${v.icon}

                    <span class="text-amber-300">Top 5 — ${v.name}</span>

                  </h3>

                  <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">

                    ${[0,1,2,3,4].map(x => {

                      const it = state.items.find(a => a.id === vl[x]);

                      const badgeCls = x === 0 ? 'bg-yellow-400 text-zinc-950'

                        : x === 1 ? 'bg-slate-200 text-zinc-950'

                        : x === 2 ? 'bg-amber-600 text-white'

                        : 'bg-zinc-800 text-zinc-200';

                      const ytId = (it && isCancao) ? extractYoutubeId(it.youtubeUrl || '') : '';

                      const imgSrc = it ? (isCancao ? (ytId ? `https://img.youtube.com/vi/${esc(ytId)}/hqdefault.jpg` : '') : (it.imageUrl || '')) : '';



                      return `

                        <div class="flex flex-col items-center text-center gap-2">

                          <div class="relative w-full ${ratioCls} rounded-xl overflow-hidden border ${it ? 'border-zinc-700 bg-zinc-950' : 'border-dashed border-zinc-800 bg-zinc-950'} flex items-center justify-center">

                            ${imgSrc

                              ? `<img src="${esc(imgSrc)}" alt="${esc(it.title)}" class="w-full h-full object-cover object-top" onerror="this.style.display='none'" />`

                              : `<span class="opacity-30 text-zinc-400">${it ? placeholderIcon : '—'}</span>`}

                            <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold shadow ${badgeCls}">${x+1}º</span>

                            <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-zinc-950 text-amber-300 border border-amber-400/30">${TOP5_POINTS[x]} pts</span>

                          </div>

                          <p class="text-xs font-semibold leading-tight line-clamp-2 ${it ? 'text-zinc-100' : 'text-zinc-600'}">

                            ${it ? esc(it.title) : 'Vazio'}

                          </p>

                        </div>`;

                    }).join('')}

                  </div>

                </div>`;

            }).join('')}</div>`

          : (() => {

              const isFilme = state.subTab === 'filmes';

              const isCancao = state.subTab === 'cancoes';

              const ratioCls = isFilme ? 'aspect-[2/3]' : (isCancao ? 'aspect-video' : 'aspect-square');

              const placeholderIcon = isFilme ? FILM_PLACEHOLDER_ICON : (isCancao ? SONG_PLACEHOLDER_ICON : PERSON_PLACEHOLDER_ICON);

              return `

                <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-4">

                  <h3 class="font-bold text-white inline-flex items-center gap-1.5">

                    <span style="color:${uColor}">${getVoterIcon(u.id)}</span>

                    <span>Seu Top 5 — ${esc(displayUserName(u.name, u.role))}</span>

                  </h3>

                  <div class="grid grid-cols-2 sm:grid-cols-5 gap-3">

                    ${[0,1,2,3,4].map(x => {

                      const it = state.items.find(a => a.id === list[x]);

                      const badgeCls = x === 0 ? 'bg-yellow-400 text-zinc-950'

                        : x === 1 ? 'bg-slate-200 text-zinc-950'

                        : x === 2 ? 'bg-amber-600 text-white'

                        : 'bg-zinc-800 text-zinc-200';

                      const ytId = (it && isCancao) ? extractYoutubeId(it.youtubeUrl || '') : '';

                      const imgSrc = it ? (isCancao ? (ytId ? `https://img.youtube.com/vi/${esc(ytId)}/hqdefault.jpg` : '') : (it.imageUrl || '')) : '';

                      return `

                        <div class="flex flex-col gap-2">

                          <div class="relative w-full ${ratioCls} rounded-xl overflow-hidden border ${it ? 'border-zinc-700 bg-zinc-950' : 'border-dashed border-zinc-800 bg-zinc-950'} flex items-center justify-center">

                            ${imgSrc

                              ? `<img src="${esc(imgSrc)}" alt="${esc(it.title)}" class="w-full h-full object-cover object-top" onerror="this.style.display='none'" />`

                              : `<span class="opacity-30 text-zinc-400">${it ? placeholderIcon : '—'}</span>`}

                            <span class="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold shadow ${badgeCls}">${x+1}º</span>

                            <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-zinc-950 text-amber-300 border border-amber-400/30">${TOP5_POINTS[x]} pts</span>

                          </div>

                          <p class="text-xs font-semibold text-center leading-tight line-clamp-2 min-h-[2rem] flex items-center justify-center ${it ? 'text-zinc-100' : 'text-zinc-600'}">

                            ${it ? esc(it.title) : 'Vazio'}

                          </p>

                          <select onchange="onRank(${x}, this.value)" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1.5 text-[11px] text-white focus:border-amber-400 focus:outline-none">

                            <option value="">Selecionar...</option>

                            ${selectOptions.map(opt => `<option value="${opt.id}" ${list[x]===opt.id?'selected':''}>${esc(opt.title)}</option>`).join('')}

                          </select>

                        </div>`;

                    }).join('')}

                  </div>

                </div>`;

            })();

        body = `<div class="space-y-4">${freakBanner}${top5Content}</div>`;

      } else if (state.tab === 'classificacao_pessoal') {

        if (!canCross) {

          body = `<div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center mt-6"><p class="text-3xl mb-2"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock-keyhole mx-auto"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg></p><h3 class="text-lg font-bold text-amber-400">Ranking Bloqueado</h3><p class="text-sm text-zinc-400 mt-1">Disponível apenas para o Admin até o encerramento.</p></div>`;

        } else {

          const map = {}; const sr = state.rankings[state.subTab] || {};

          VOTERS.forEach(v => (sr[v.id]||[]).slice(0,5).forEach((id,x) => { if(id) map[id] = (map[id]||0) + (TOP5_POINTS[x]||0); }));

          const rows = Object.entries(map).map(([id,pts]) => ({ it: state.items.find(a=>a.id===id), pts })).filter(r=>r.it).sort((a,b)=>b.pts-a.pts);

          body = `<div class="space-y-3">

            ${renderTrophyBanner(

              'Concorrentes ao Meus Prêmios Freak',

              'Melhor ' + subObj.label + ' da galera!',

              TROPHY_IMAGES.freak,

              '#ffb01c',

              '#ffb01c'

            )}

            <div class="space-y-3">

            ${rows.map((r,x) => `

            <div class="border rounded-2xl overflow-hidden flex flex-col sm:flex-row items-stretch ${podiumCardClass(x)}">

              ${renderRankStripe(x)}

              <div class="p-3.5 flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-3">

                ${renderMedia(r.it, 'compact')}

                <div class="flex-1 min-w-0 space-y-1.5">

                  <div class="flex items-start justify-between gap-2">

                    <div class="min-w-0">

                      <h3 class="font-bold text-white text-sm truncate">${esc(r.it.title)}</h3>

                      ${r.it.category === 'cancoes' && r.it.originalSongTitle ? `<p class="text-xs text-zinc-300 italic truncate">${esc(r.it.originalSongTitle)}</p>` : ''}

                      ${r.it.originalTitle ? `<p class="text-xs text-zinc-400 truncate">${esc(r.it.originalTitle)}</p>` : ''}

                    </div>

                    <span class="px-3 py-1 rounded-xl bg-zinc-950 border border-amber-400/40 text-amber-200 font-extrabold text-sm shrink-0">${r.pts} pts</span>

                  </div>

                  ${renderMetaBadges(r.it)}

                </div>

              </div>

            </div>`).join('') || '<p class="text-sm text-zinc-500 text-center py-8">Nenhum Top 5 preenchido.</p>'}

            </div>

          </div>`;

        }

      } else if (state.tab === 'premiacoes') {

        if (!canAwards) {

          body = `<div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center mt-6"><p class="text-3xl mb-2"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock-keyhole mx-auto"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg></p><h3 class="text-lg font-bold text-amber-400">Premiações Bloqueadas</h3><p class="text-sm text-zinc-400 mt-1">Os resultados finais das 3 premiações estão disponíveis apenas para o Admin até a revelação.</p></div>`;

        } else {

          const loboTop5 = [...subItems]

            .map(i => ({ it: i, val: calcMetrics(i).finalRounded, raw: calcMetrics(i).finalRaw ?? -1 }))

            .sort((a, b) => b.raw - a.raw)

            .slice(0, 5);



          const map = {}; const sr = state.rankings[state.subTab] || {};

          VOTERS.forEach(v => (sr[v.id]||[]).slice(0,5).forEach((id,x) => { if(id) map[id] = (map[id]||0) + (TOP5_POINTS[x]||0); }));

          const freakTop5 = Object.entries(map)

            .map(([id,pts]) => ({ it: state.items.find(a=>a.id===id), val: pts }))

            .filter(r => r.it && r.it.category === state.subTab)

            .sort((a, b) => (b.val - a.val) || (getReactionScore(b.it.id) - getReactionScore(a.it.id)))

            .slice(0, 5);



          const criticaTop5 = [...subItems]
          .map(i => ({ it: i, val: calcAggregated(i), lobo: calcMetrics(i).finalRaw ?? -1 }))
          .sort((a, b) => (b.val - a.val) || (b.lobo - a.lobo))
          .slice(0, 5);



          const AWARDS = [

            {

              id: 'lobo',

              short: 'Lobo-Guará de Ouro',

              title: 'Prêmio Lobo-Guará de Ouro',

              subtitle: 'Prêmio 202 Niterói de melhor ' + subObj.label + '.',

              img: TROPHY_IMAGES.loboGuara,

              activeBtn: 'bg-[#c59733] border-[#c59733] ring-2 ring-amber-300/60',

              solidBg: '#c59733',

              borderHex: '#c59733',

              list: loboTop5,

              suffix: ''

            },

            {

              id: 'freak',

              short: 'Meus Prêmios Freak',

              title: 'Meus Prêmios Freak',

              subtitle: 'Melhor ' + subObj.label + ' da galera!',

              img: TROPHY_IMAGES.freak,

              activeBtn: 'bg-[#ffb01c] border-[#ffb01c] ring-2 ring-yellow-200/70',

              solidBg: '#ffb01c',

              borderHex: '#ffb01c',

              list: freakTop5,

              suffix: ' pts'

            },

            {

              id: 'critica',

              short: 'Prêmio da Crítica',

              title: 'O Grande Prêmio da Crítica',

              subtitle: 'Agregado de notas da crítica na Categoria ' + subObj.label + '.',

              img: TROPHY_IMAGES.critica,

              activeBtn: 'bg-[#a4079f] border-[#a4079f] ring-2 ring-fuchsia-300/70',

              solidBg: '#a4079f',

              borderHex: '#a4079f',

              list: criticaTop5,

              suffix: ' pts'

            }

          ];



          const cur = AWARDS.find(a => a.id === state.awardTab) || AWARDS[0];



          body = `

            <div class="space-y-4">

              <div class="flex items-center justify-center gap-3">

                ${AWARDS.map(a => `

                  <button type="button" onclick="state.awardTab='${a.id}';render()" title="${esc(a.short)}" aria-label="${esc(a.short)}" class="w-16 h-16 sm:w-20 sm:h-20 p-1.5 rounded-2xl border flex items-center justify-center transition ${state.awardTab === a.id ? a.activeBtn : 'bg-zinc-900 border-zinc-800 opacity-75 hover:opacity-100 hover:border-zinc-600'}">

                    ${a.img

                      ? `<img src="${esc(a.img)}" alt="${esc(a.short)}" class="w-full h-full rounded-xl object-cover" />`

                      : `<span class="text-zinc-300">${TROPHY_PLACEHOLDER_ICON}</span>`}

                  </button>`).join('')}

              </div>



              ${renderTrophyBanner(cur.title, cur.subtitle, cur.img, cur.solidBg, cur.borderHex)}



              <div class="space-y-2.5">

                ${cur.list.map((r, x) => `

                  <div class="border rounded-2xl overflow-hidden flex flex-col sm:flex-row items-stretch ${podiumCardClass(x)}">

                    ${renderRankStripe(x)}

                    <div class="p-3.5 flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center gap-3">

                      ${renderMedia(r.it, 'compact')}

                      <div class="flex-1 min-w-0 space-y-1.5">

                        <div class="flex items-start justify-between gap-2">

                          <div class="min-w-0">

                            <h4 class="font-bold text-sm text-white truncate">${esc(r.it.title)}</h4>

                            ${r.it.category === 'cancoes' && r.it.originalSongTitle ? `<p class="text-[11px] text-zinc-300 italic truncate">${esc(r.it.originalSongTitle)}</p>` : ''}

                            ${r.it.originalTitle ? `<p class="text-[11px] text-zinc-400 truncate">${esc(r.it.originalTitle)}</p>` : ''}

                          </div>

                          <span class="px-3 py-1 rounded-xl bg-zinc-950 border border-amber-400/40 text-amber-200 font-extrabold text-sm shrink-0">${r.val !== null && r.val !== undefined ? r.val : '--'}${cur.suffix}</span>

                        </div>

                        ${renderMetaBadges(r.it)}

                      </div>

                    </div>

                  </div>`).join('') || '<p class="text-xs text-zinc-500 text-center py-6">Sem concorrentes nesta categoria.</p>'}

              </div>

            </div>`;

        }

      }



      let modalHtml = '';

      if (state.modal === 'locks' && isAdmin) {

        modalHtml = `<div class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"><div class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm p-5 space-y-3">

          <div class="flex justify-between items-center"><h3 class="font-bold text-amber-300">Controle de Bloqueios</h3><button onclick="state.modal=null;render()" aria-label="Fechar" class="text-zinc-400 hover:text-white">${CLOSE_ICON}</button></div>

          ${[['hideOthersAndAverages','Ocultar notas dos colegas e médias'],['generalRankingLocked','Bloquear Classificação Geral'],['personalCrossRankingLocked','Bloquear Ranking'],['awardsLocked','Bloquear Aba Premiações']].map(([k,l]) => `

            <button onclick="toggleLock('${k}')" class="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex justify-between items-center text-sm hover:border-amber-400/50"><span>${l}</span><span>${state.locks[k]?'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><circle cx="12" cy="16" r="1"/><rect x="3" y="10" width="18" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/></svg>':'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><circle cx="12" cy="16" r="1"/><rect width="18" height="12" x="3" y="10" rx="2"/><path d="M7 10V7a5 5 0 0 1 9.33-2.5"/></svg>'}</span></button>`).join('')}

        </div></div>`;

      } else if (state.modal === 'export' && isAdmin) {

        const targetLabels = {

          gen: 'Classificação Geral',

          top5: 'Ranking (Top 5)',

          awards: 'Premiações (Todas as Categorias)',

        };

        modalHtml = `<div class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"><div class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-5 space-y-3 max-h-[90vh] overflow-y-auto">

          <div class="flex justify-between items-center">

            <h3 class="font-bold text-amber-300">${state.exportTarget ? 'Escolher Formato' : 'Exportar p/ Canva'}</h3>

            <button onclick="state.modal=null;state.exportTarget=null;state.aiSummary='';render()" aria-label="Fechar" class="text-zinc-400 hover:text-white">${CLOSE_ICON}</button>

          </div>

          ${!state.exportTarget ? `

            <button onclick="state.exportTarget='gen';state.aiSummary='';render()" class="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm hover:border-amber-400 text-left">Classificação Geral</button>

            <button onclick="state.exportTarget='top5';state.aiSummary='';render()" class="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm hover:border-amber-400 text-left">Ranking</button>

            <button onclick="state.exportTarget='awards';state.aiSummary='';render()" class="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm hover:border-amber-400 text-left">Premiações (Todas as Categorias)</button>

            <button onclick="copySummary()" class="w-full p-3 rounded-xl bg-amber-400 text-zinc-950 text-sm font-bold">Copiar Resumo Formatado</button>` : `

            <p class="text-xs text-zinc-400">Exportando: <strong class="text-white">${esc(targetLabels[state.exportTarget] || '')}</strong></p>

            <button onclick="runExport('${state.exportTarget}','csv')" class="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm hover:border-amber-400 inline-flex items-center justify-center gap-2">${CSV_ICON}<span>CSV</span></button>

            <button onclick="runExport('${state.exportTarget}','excel')" class="w-full p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-sm hover:border-amber-400 inline-flex items-center justify-center gap-2">${EXCEL_ICON}<span>Excel</span></button>

            ${state.exportTarget === 'awards' ? `

              <button onclick="generateGeminiCanvaBrief('awards')" class="w-full p-3 rounded-xl bg-indigo-950 border border-indigo-400/50 text-indigo-200 text-sm font-semibold hover:bg-indigo-900 inline-flex items-center justify-center gap-2">${GEMINI_ICON}<span>${state.aiLoading ? 'Gerando...' : 'Gemini'}</span></button>` : ''}

            ${state.aiSummary ? `<div class="bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-xs text-zinc-200 whitespace-pre-wrap">${esc(state.aiSummary)}</div>` : ''}

            <button onclick="state.exportTarget=null;state.aiSummary='';render()" class="w-full py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-semibold">Voltar</button>`}

        </div></div>`;

      } else if (state.modal === 'tutorial') {
      const stepIdx = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, state.tutorialStep || 0));
      const curStep = TUTORIAL_STEPS[stepIdx];
      const isFirst = stepIdx === 0;
      const isLast = stepIdx === TUTORIAL_STEPS.length - 1;

      const botIconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>`;

      modalHtml = `
        <div id="tour-block-top"></div>
        <div id="tour-block-bottom"></div>
        <div id="tour-block-left"></div>
        <div id="tour-block-right"></div>

        <div id="tour-spotlight" class="fixed rounded-xl border-2 border-amber-400 pointer-events-none transition-all duration-200" style="z-index:49; display:none; box-shadow: 0 0 0 9999px rgba(0,0,0,0.72), 0 0 20px 2px rgba(251,191,36,0.55);"></div>

        <div id="tour-bubble" class="fixed w-[calc(100vw-24px)] max-w-sm rounded-2xl shadow-2xl p-4 space-y-3 transition-all duration-200" style="z-index:50; pointer-events:auto; background:#69bbff; border:2px solid #3a96e6; color:#0a1929;">
          <div class="flex items-start gap-3">
            <div class="shrink-0 w-9 h-9 rounded-full flex items-center justify-center" style="background:rgba(10,25,41,0.14); border:1px solid rgba(10,25,41,0.25); color:#0a1929;">
              ${botIconSvg}
            </div>
            <div class="space-y-1">
              <div class="text-[11px] font-extrabold uppercase tracking-wider" style="color:#0a1929;">Rob Bot • ${esc(curStep.title)}</div>
              <p class="text-xs sm:text-sm font-medium leading-relaxed" style="color:#0f253c;">${esc(curStep.text)}</p>
            </div>
          </div>

          <div class="flex items-center justify-between gap-2 pt-2" style="border-top:1px solid rgba(10,25,41,0.18);">
            <div class="flex items-center gap-1 shrink-0">
              ${isFirst ? `
                <button type="button" onclick="setTutorialStep(1)" class="px-2.5 py-1 rounded-lg text-xs font-bold transition hover:opacity-90" style="background:#0a1929; color:#69bbff;">Iniciar</button>
              ` : `
                <button type="button" onclick="setTutorialStep(0)" title="Voltar ao início" aria-label="Voltar ao início" class="p-1.5 rounded-lg transition hover:bg-black/10" style="color:#0a1929;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="m10 9-3 3 3 3"/><path d="m16 9-3 3 3 3"/><circle cx="12" cy="12" r="10"/></svg>
                </button>
                <button type="button" onclick="setTutorialStep(${stepIdx - 1})" title="Voltar" aria-label="Voltar" class="p-1.5 rounded-lg transition hover:bg-black/10" style="color:#0a1929;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="m14 16-4-4 4-4"/></svg>
                </button>
              `}
            </div>

            <div class="flex items-center justify-center gap-1">
              ${TUTORIAL_STEPS.map((_, i) => `
                <button type="button" onclick="setTutorialStep(${i})" aria-label="Etapa ${i + 1}" class="h-2 rounded-full transition-all" style="${i === stepIdx ? 'width:1rem; background:#0a1929;' : 'width:0.5rem; background:rgba(10,25,41,0.3);'}"></button>
              `).join('')}
            </div>

            <div class="flex items-center gap-1 shrink-0">
              ${isLast ? `
                <button type="button" onclick="state.modal=null;render()" class="px-2.5 py-1 rounded-lg text-xs font-bold transition hover:opacity-90" style="background:#0a1929; color:#69bbff;">Finalizar</button>
              ` : `
                <button type="button" onclick="setTutorialStep(${stepIdx + 1})" title="Avançar" aria-label="Avançar" class="p-1.5 rounded-lg transition hover:bg-black/10" style="color:#0a1929;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="m10 8 4 4-4 4"/></svg>
                </button>
                <button type="button" onclick="state.modal=null;render()" title="Pular tutorial" aria-label="Pular tutorial" class="p-1.5 rounded-lg transition hover:bg-black/10" style="color:#0a1929;">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="m14 15 3-3-3-3"/><path d="m8 15 3-3-3-3"/><circle cx="12" cy="12" r="10"/></svg>
                </button>
              `}
            </div>
          </div>
        </div>

            <div class="flex items-center justify-center gap-1">
              ${TUTORIAL_STEPS.map((_, i) => `
                <button type="button" onclick="setTutorialStep(${i})" aria-label="Etapa ${i + 1}" class="h-2 rounded-full transition-all ${i === stepIdx ? 'w-4 bg-amber-400' : 'w-2 bg-zinc-600 hover:bg-zinc-500'}"></button>
              `).join('')}
            </div>

            <div class="flex items-center gap-1 shrink-0">
              ${isLast ? `
                <button type="button" onclick="state.modal=null;render()" class="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-zinc-950 text-xs font-bold transition">Finalizar</button>
              ` : `
                <button type="button" onclick="setTutorialStep(${stepIdx + 1})" title="Avançar" aria-label="Avançar" class="p-1.5 rounded-lg text-amber-300 hover:text-amber-200 hover:bg-zinc-800 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><circle cx="12" cy="12" r="10"/><path d="m10 8 4 4-4 4"/></svg>
                </button>
                <button type="button" onclick="state.modal=null;render()" title="Pular tutorial" aria-label="Pular tutorial" class="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5"><path d="m14 15 3-3-3-3"/><path d="m8 15 3-3-3-3"/><circle cx="12" cy="12" r="10"/></svg>
                </button>
              `}
            </div>
          </div>
        </div>
      `;

      } else if (state.modal === 'stats') {

        const st = computeStats();

        const g = st.general;

        const subTabById = Object.fromEntries(SUB_TABS.map(t => [t.id, t]));

        const curCompCat = st.categoryComparison.find(c => c.tab.id === state.comparisonCatTab) || st.categoryComparison[0];

        modalHtml = `

          <div class="fixed inset-0 z-50 bg-zinc-900 flex flex-col">

            <div class="shrink-0 bg-zinc-950 border-b border-zinc-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2">

              <h3 class="font-bold text-amber-300 text-base">${isAdmin ? 'Painel de Estatísticas & Admin' : 'Estatísticas'}</h3>

              <div class="flex items-center gap-2">

                ${isAdmin ? `<button onclick="runBackup()" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-yellow-300 text-zinc-950 text-xs font-bold">Criar Backup</button>` : ''}

                <button onclick="state.modal=null;render()" aria-label="Fechar" class="text-zinc-400 hover:text-white">${CLOSE_ICON}</button>

              </div>

            </div>

            <div class="shrink-0 bg-zinc-950 border-b border-zinc-800 px-4 sm:px-6 py-2.5">

              <div class="w-full max-w-6xl mx-auto grid ${isAdmin ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-2'} gap-2 text-xs">

                <button onclick="state.statsTab='participantes';render()" class="py-2 rounded-xl border ${state.statsTab==='participantes'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-900 border-zinc-800 text-zinc-300'}">Participantes</button>

                <button onclick="state.statsTab='geral';render()" class="py-2 rounded-xl border ${state.statsTab==='geral'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-900 border-zinc-800 text-zinc-300'}">Estatísticas Gerais</button>

                ${isAdmin ? `

                <button onclick="state.statsTab='comparacao';render()" class="py-2 rounded-xl border ${state.statsTab==='comparacao'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-900 border-zinc-800 text-zinc-300'}">Comparação</button>

                <button onclick="state.statsTab='atividade';render()" class="py-2 rounded-xl border ${state.statsTab==='atividade'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-900 border-zinc-800 text-zinc-300'}">Atividades</button>

                <button onclick="state.statsTab='votos';render()" class="py-2 rounded-xl border ${state.statsTab==='votos'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-900 border-zinc-800 text-zinc-300'}">Histórico Notas</button>

                <button onclick="state.statsTab='arquivados';render()" class="py-2 rounded-xl border ${state.statsTab==='arquivados'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-900 border-zinc-800 text-zinc-300'}">Arquivados (${state.archivedItems.length})</button>

                ` : ''}

              </div>

            </div>

            <div class="flex-1 overflow-y-auto px-4 sm:px-6 py-5">

              <div class="w-full max-w-6xl mx-auto space-y-4">

                ${state.statsTab === 'participantes' ? `

                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">

                    ${st.voterStats.map(vs => `

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-2 text-xs">
                    <div class="font-bold text-sm inline-flex items-center gap-1.5" style="color:${vs.voter.color}">${vs.voter.icon}<span>${esc(vs.voter.name)}</span></div>

                    <div>Filmes indicados: <strong>${vs.indicatedMovies}</strong></div>
                    <div>Personagens/canções indicados: <strong>${vs.indicatedOthers}</strong></div>

                    <div class="pt-2 border-t border-zinc-800 space-y-1.5">
                      ${vs.perCategory.map(c => `
                        <div class="bg-zinc-900/70 rounded-lg px-2.5 py-1.5 space-y-0.5">
                          <div class="font-semibold text-zinc-200 inline-flex items-center gap-1">${c.icon}<span>${esc(c.label)}</span></div>
                          <div class="flex justify-between text-[11px] text-zinc-400">
                            <span>Avaliados: <strong class="text-zinc-200">${c.evaluated}/${c.total}</strong></span>
                            <span>Top 5: <strong class="text-zinc-200">${c.top5Filled}/5</strong></span>
                          </div>
                          <div class="text-[11px] text-zinc-500">Últ. Top 5: ${esc(c.lastTop5)}</div>
                        </div>
                      `).join('')}
                    </div>

                    ${isAdmin ? `
                      <div class="pt-2 border-t border-zinc-800 space-y-1">
                        <div>Nota média: <strong>${vs.avgVote !== null ? vs.avgVote.toFixed(2) : '--'}</strong></div>
                        <div>Indicações no Top 5: <strong>${vs.top5Hits}</strong></div>
                        <div>Vencedores indicados: <strong>${vs.winnersIndicated}</strong></div>
                      </div>
                    ` : ''}

                      </div>`).join('')}

                  </div>` : (state.statsTab === 'geral' ? `

                  <div class="space-y-3 text-xs">

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        <span class="text-amber-300">${subTabById.filmes.icon}</span>

                        <div>Filmes: <strong class="text-sm">${g.totalFilmes}</strong></div>

                      </div>

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        ${PERSONAGENS_GROUP_ICON}

                        <div>Total de personagens: <strong class="text-sm">${g.totalPersonagens}</strong></div>

                      </div>

                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        <span class="text-blue-400">${subTabById.prot_masc.icon}</span>

                        <div>Protagonista Masculino: <strong class="text-sm">${g.protMascCount}</strong></div>

                      </div>

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        <span class="text-pink-400">${subTabById.prot_fem.icon}</span>

                        <div>Protagonista Feminina: <strong class="text-sm">${g.protFemCount}</strong></div>

                      </div>

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        <span class="text-green-400">${subTabById.antagonistas.icon}</span>

                        <div>Antagonista: <strong class="text-sm">${g.antagCount}</strong></div>

                      </div>

                    </div>

                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        <span class="text-cyan-400">${subTabById.coad_masc.icon}</span>

                        <div>Coadjuvante Masculino: <strong class="text-sm">${g.coadMascCount}</strong></div>

                      </div>

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        <span class="text-rose-400">${subTabById.coad_fem.icon}</span>

                        <div>Coadjuvante Feminina: <strong class="text-sm">${g.coadFemCount}</strong></div>

                      </div>

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 flex items-center gap-3">

                        <span class="text-purple-400">${subTabById.cancoes.icon}</span>

                        <div>Canção: <strong class="text-sm">${g.totalCancoes}</strong></div>

                      </div>

                    </div>

                  </div>` : (state.statsTab === 'comparacao' ? `

                  <div class="space-y-4 text-xs">

                    <div class="grid grid-cols-2 gap-2">

                      <button onclick="state.comparisonTab='avaliacao';render()" class="py-2 rounded-xl border ${state.comparisonTab==='avaliacao'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-950 border-zinc-800 text-zinc-300'}">Avaliação</button>

                      <button onclick="state.comparisonTab='top5';render()" class="py-2 rounded-xl border ${state.comparisonTab==='top5'?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-950 border-zinc-800 text-zinc-300'}">Top 5</button>

                    </div>

                    ${state.comparisonTab === 'avaliacao' ? `

                      <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">

                        ${SUB_TABS.map(st => `

                          <button type="button" onclick="state.comparisonCatTab='${st.id}';render()" class="px-3 py-1.5 rounded-xl border shrink-0 inline-flex items-center gap-1.5 ${state.comparisonCatTab===st.id?'bg-amber-400 text-zinc-950 border-amber-300 font-bold':'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-600'}">

                            ${st.icon}<span>${st.short}</span>

                          </button>`).join('')}

                      </div>

                      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

                        <div class="bg-zinc-950 border border-emerald-500/30 rounded-2xl p-4 space-y-2.5">

                          <div class="font-bold text-emerald-300 text-sm">5 mais unânimes — Tópico: Consenso</div>

                          ${(curCompCat?.top5Unanimous || []).map((entry, idx) => `

                            <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-2">

                              <div class="min-w-0">

                                <div class="font-bold text-white truncate">${idx + 1}º ${esc(entry.item.title)}</div>

                                <div class="text-[11px] text-zinc-400">Tópico: Consenso</div>

                              </div>

                              <span class="px-2.5 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-500/40 font-bold shrink-0">Δ ${entry.spread.toFixed(1)}</span>

                            </div>`).join('') || '<div class="text-zinc-500">Sem itens avaliados por 2+ participantes.</div>'}

                        </div>

                        <div class="bg-zinc-950 border border-rose-500/30 rounded-2xl p-4 space-y-2.5">

                          <div class="font-bold text-rose-300 text-sm">5 mais controversos — Tópico: Controvérsia</div>

                          ${(curCompCat?.top5Controversial || []).map((entry, idx) => `

                            <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-2">

                              <div class="min-w-0">

                                <div class="font-bold text-white truncate">${idx + 1}º ${esc(entry.item.title)}</div>

                                <div class="text-[11px] text-zinc-400">Tópico: Controvérsia</div>

                              </div>

                              <span class="px-2.5 py-1 rounded-lg bg-rose-950 text-rose-300 border border-rose-500/40 font-bold shrink-0">Δ ${entry.spread.toFixed(1)}</span>

                            </div>`).join('') || '<div class="text-zinc-500">Sem itens avaliados por 2+ participantes.</div>'}

                        </div>

                      </div>` : `

                      <div class="space-y-3">

                        <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-1.5">

                          <div class="font-bold text-amber-300">Unânimes (nos 3 Top 5)</div>

                          ${st.comparison.inThree.map(x => `<div>• ${esc(x.item.title)}</div>`).join('') || '<div class="text-zinc-500">Nenhuma obra nos 3 rankings.</div>'}

                        </div>

                        <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-1.5">

                          <div class="font-bold text-amber-300">Em 2 Top 5</div>

                          ${st.comparison.inTwo.map(x => `<div>• ${esc(x.item.title)} <span class="text-zinc-400">[${x.votersList.join(', ')}]</span></div>`).join('') || '<div class="text-zinc-500">Nenhuma obra em 2 rankings.</div>'}

                        </div>

                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">

                          ${st.comparison.exclusiveByVoter.map(ex => `

                            <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-4 space-y-1">

                              <div class="font-bold" style="color:${ex.voter.color}">Exclusivas — ${ex.voter.name}</div>

                              ${ex.items.map(it => `<div>• ${esc(it.title)}</div>`).join('') || '<div class="text-zinc-500">Nenhuma.</div>'}

                            </div>`).join('')}

                        </div>

                      </div>`}

                  </div>` : (state.statsTab === 'atividade' ? `

                  <div class="space-y-2 text-xs">

                    ${state.activityLog.map(a => `

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex justify-between items-center gap-3">

                        <div><strong class="text-amber-300">${esc(displayUserName(a.userName))}</strong> · ${esc(a.action)} — <span class="text-zinc-300">${esc(a.details)}</span></div>

                        <span class="text-zinc-500 shrink-0">${esc(a.at)}</span>

                      </div>`).join('') || '<p class="text-zinc-500 text-center py-6">Nenhuma atividade registrada.</p>'}

                  </div>` : (state.statsTab === 'votos' ? `

                  <div class="space-y-2 text-xs">

                    ${state.voteHistory.map(v => `

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex justify-between items-center gap-3">

                        <div><strong class="text-white">${esc(displayUserName(v.userName))}</strong> em <span class="text-amber-300">${esc(v.itemTitle)}</span>: <strong>${v.oldScore ?? '--'} → ${v.newScore ?? '--'}</strong></div>

                        <span class="text-zinc-500 shrink-0">${esc(v.at)}</span>

                      </div>`).join('') || '<p class="text-zinc-500 text-center py-6">Nenhuma alteração de nota registrada.</p>'}

                  </div>` : `

                  <div class="space-y-2 text-xs">

                    ${state.archivedItems.map(ar => `

                      <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex justify-between items-center gap-3">

                        <div><strong class="text-white">${esc(ar.item?.title || 'Item')}</strong> <span class="text-zinc-500">· Arquivado em ${esc(ar.archivedAt || '')}</span></div>

                        <button onclick="restoreItem('${esc(ar.item?.id || '')}')" class="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold">Restaurar</button>

                      </div>`).join('') || '<p class="text-zinc-500 text-center py-6">Nenhum item arquivado.</p>'}

                  </div>`))))}

              </div>

            </div>

          </div>`;

      } else if (state.modal === 'quick_comment') {

        const targetItem = state.items.find(x => x.id === state.commentItemId);

        const rxSelectedLabel = state.commentReactionSelected && state.commentReactionId !== 'sem_reacao'

          ? getReactionObj(state.commentReactionId).label

          : 'Nenhuma selecionada';

        modalHtml = `

          <div class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">

            <form onsubmit="submitQuickComment(event)" class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-5 space-y-3 shadow-2xl">

              <div class="flex justify-between items-center gap-2">

                <div class="min-w-0">

                  <h3 class="font-bold text-amber-300 text-sm">Comentar item</h3>

                  <p class="text-xs text-zinc-300 truncate">${esc(targetItem?.title || '')}</p>

                </div>

                <button type="button" onclick="state.modal=null;render()" aria-label="Fechar" class="text-zinc-400 hover:text-white">${CLOSE_ICON}</button>

              </div>



              <select name="commentType" class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none">

                ${COMMENT_TYPES.map(ct => `<option value="${esc(ct)}">${esc(ct)}</option>`).join('')}

              </select>



              <div class="space-y-1.5">

                <div class="flex items-center justify-between text-[11px] text-zinc-400">

                  <span>Reação (opcional)</span>

                  <span class="font-semibold text-zinc-200">${esc(rxSelectedLabel)}</span>

                </div>

                <div class="flex flex-wrap gap-1.5">

                  ${REACTIONS.map(r => {

                    const isSel = state.commentReactionSelected && state.commentReactionId === r.id;

                    return `<button type="button" onclick="if(${isSel}){state.commentReactionSelected=false;state.commentReactionId='sem_reacao';}else{state.commentReactionSelected=true;state.commentReactionId='${r.id}';}render()" title="${esc(r.label)}" style="background:${r.bg};" class="w-11 h-11 text-2xl rounded-full flex items-center justify-center border-2 ${isSel ? 'border-white scale-110' : 'border-zinc-950 opacity-90 hover:opacity-100'} transition">${r.svg}</button>`;

                  }).join('')}

                </div>

              </div>



              <textarea id="quickCommentText" name="commentText" rows="3" placeholder="Escreva seu comentário (ou deixe vazio para enviar só a reação)" class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none"></textarea>



              <div class="flex items-center justify-between gap-2 pt-1">

                <button type="button" onclick="openComments('${esc(state.commentItemId)}', false)" class="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold">Ver histórico</button>

                <button type="submit" class="px-4 py-2 rounded-xl bg-amber-400 hover:bg-yellow-300 text-zinc-950 font-bold text-sm">Publicar</button>

              </div>

            </form>

          </div>`;

          } else if (state.modal === 'criteriobot') {
        const curGroup = CRITERIOBOT_GROUPS.find(g => g.id === Number(state.criterioGroupId)) || CRITERIOBOT_GROUPS[0];
        const filteredQuestions = getFilteredCriterioQuestions();
        const curIdx = Math.min(Number(state.criterioQuestionIdx) || 0, Math.max(0, filteredQuestions.length - 1));
        const curColor = CRITERIOBOT_COLORS[curGroup.id] || '#dc40ff';
        const curTextColor = getCriterioTextColor(curGroup.id);
        const userIcon = getVoterIcon(u.id) || `<span class="w-2 h-2 rounded-full inline-block" style="background:${uColor}"></span>`;
        modalHtml = `
         <div class="fixed inset-0 z-50 flex flex-col" style="background: linear-gradient(rgba(9,9,11,0.72), rgba(9,9,11,0.82)), url('https://images.wallpapersden.com/image/download/wandavision-poster_bGptaGqUmZqaraWkpJRobWllrWdma2U.jpg') center / cover no-repeat;">
            <div class="shrink-0 bg-transparent px-4 sm:px-6 py-3 flex items-start justify-between gap-2">
        <div class="px-3 py-1.5 rounded-xl text-white text-sm font-bold" >v. άλφα 2.43</div>
        <div class="flex flex-col items-center gap-2 pt-0.5">
          <button onclick="state.modal=null;render()" aria-label="Fechar" title="Fechar"
            class="w-9 h-9 rounded-full flex items-center justify-center bg-zinc-900/75 hover:bg-zinc-800 border border-white/15 text-zinc-200 hover:text-white cursor-pointer">
            ${CLOSE_ICON}
          </button>
          <button type="button" onclick="openBotFeedbackModal()"
            title="${state.user && state.user.role === 'admin' ? 'Ver feedbacks recebidos' : 'Enviar feedback'}"
            aria-label="${state.user && state.user.role === 'admin' ? 'Ver feedbacks recebidos' : 'Enviar feedback'}"
            class="relative w-9 h-9 rounded-full flex items-center justify-center bg-zinc-900/75 hover:bg-zinc-800 border border-white/15 text-zinc-200 hover:text-white cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-message-circle-question-mark preview-icon"><path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"/><path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5"/><path d="M12 17h.01"/></svg>
            ${state.user && state.user.role === 'admin' && (state.botFeedbacks || []).some(f => !f.read)
              ? `<span class="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">${(state.botFeedbacks || []).filter(f => !f.read).length}</span>`
              : ''}
          </button>
        </div>
      </div>

            <div id="criterioChatScroll" class="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col gap-3">
              <div class="mt-auto"></div>
              ${state.criterioMessages.map(m => {
                const isBot = m.sender === 'bot';
                if (isBot) {
                  return `
                    <div class="flex items-end gap-2 max-w-[85%] sm:max-w-[70%] self-start">
                      <div class="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0" style="background:#dc40ff;">${CRITERIOBOT_ICON}</div>
                      <div class="rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-sm text-white whitespace-pre-line border" style="background:rgba(220,64,255,0.22);border-color:rgba(220,64,255,0.45);">${m.text}</div>
                    </div>`;
                }
                return `
                  <div class="flex items-end gap-2 max-w-[85%] sm:max-w-[70%] self-end flex-row-reverse">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 border" style="background:${uColor};border-color:${uColor};">${userIcon}</div>
                    <div class="rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm text-white whitespace-pre-line border" style="background:${uColor}33;border-color:${uColor}66;">${esc(m.text)}</div>
                  </div>`;
              }).join('')}
            </div>

            <div class="shrink-0 bg-zinc-900 border-t border-zinc-800 px-3 sm:px-6 py-3">
              <div class="flex items-stretch gap-2.5">
                <div class="flex-1 flex flex-col gap-2 min-w-0">
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <div class="relative sm:col-span-5">
                      <button type="button" onclick="state.criterioGroupMenuOpen=!state.criterioGroupMenuOpen;render()" style="background:${curColor};color:${curTextColor};border-color:${curColor};" class="w-full rounded-xl px-3 py-2 text-xs font-semibold border flex items-center justify-between gap-2 text-left">
                        <span class="truncate">${esc(stripCriterioNum(curGroup.title))}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 shrink-0"><path d="m6 9 6 6 6-6"/></svg>
                      </button>
                      ${state.criterioGroupMenuOpen ? `
                        <div class="absolute bottom-full left-0 right-0 mb-2 bg-zinc-900 border border-zinc-700 rounded-2xl p-2 shadow-2xl flex flex-col gap-1.5 z-50 max-h-72 overflow-y-auto">
                          ${CRITERIOBOT_GROUPS.map(g => {
                            const bg = CRITERIOBOT_COLORS[g.id];
                            const tc = getCriterioTextColor(g.id);
                            return `<button type="button" onclick="state.criterioGroupId=${g.id};state.criterioQuestionIdx=0;state.criterioSearch='';state.criterioGroupMenuOpen=false;render()" style="background:${bg};color:${tc};" class="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition ${g.id===curGroup.id?'ring-2 ring-white':''}">${esc(stripCriterioNum(g.title))}</button>`;
                          }).join('')}
                        </div>
                      ` : ''}
                    </div>
                    <div class="relative sm:col-span-7">
                      <button type="button" onclick="state.criterioQuestionMenuOpen=!state.criterioQuestionMenuOpen;state.criterioGroupMenuOpen=false;render()" class="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white flex items-center justify-between gap-2 text-left focus:border-fuchsia-400 focus:outline-none">
                        <span id="criterioQuestionLabel" class="truncate">${esc(filteredQuestions[curIdx] ? filteredQuestions[curIdx].q : 'Nenhuma pergunta encontrada')}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 shrink-0 text-zinc-400"><path d="m6 9 6 6 6-6"/></svg>
                      </button>
                      ${state.criterioQuestionMenuOpen ? `
                        <div id="criterioQuestionMenuList" class="absolute bottom-full left-0 right-0 mb-2 bg-zinc-900 border border-zinc-700 rounded-2xl p-2 shadow-2xl flex flex-col gap-1.5 z-50 max-h-72 overflow-y-auto">
                          ${filteredQuestions.length
                            ? filteredQuestions.map((it, idx) => {
                                const optBg = CRITERIOBOT_COLORS[it.groupId] || '#27272a';
                                const optTc = getCriterioTextColor(it.groupId);
                                return `<button type="button" onclick="state.criterioQuestionIdx=${idx};state.criterioQuestionMenuOpen=false;render()" style="background:${optBg};color:${optTc};" class="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold hover:opacity-90 transition ${idx===curIdx?'ring-2 ring-white':''}">${esc(it.q)}</button>`;
                              }).join('')
                            : `<div class="px-3 py-2 text-xs text-zinc-400">Nenhuma pergunta encontrada</div>`}
                        </div>
                      ` : ''}
                    </div>
                  </div>
                  <div class="relative">
                  <div id="criterioSuggestions" class="hidden absolute bottom-full left-0 right-0 mb-2 bg-zinc-900 border border-zinc-700 rounded-2xl p-2 shadow-2xl flex flex-col gap-1.5 z-50 max-h-60 overflow-y-auto"></div>
                  <input type="text" value="${esc(state.criterioSearch || '')}" oninput="updateCriterioSearch(this.value)" placeholder="Pesquisar pergunta por palavras em comum..." class="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:border-fuchsia-400 focus:outline-none" />
                </div>
                </div>
                <button type="button" onclick="sendCriterioQuestion()" aria-label="Enviar" title="Enviar" class="w-20 sm:w-20 shrink-0 rounded-xl text-white flex items-center justify-center transition hover:opacity-90" style="background:#dc40ff;">${CRITERIOBOT_SEND_ICON}</button>
              </div>
            </div>
            ${renderBotFeedbackModals()}
          </div>`;

      } else if (state.modal === 'comments') {

        const composerCat = state.commentComposerCategory || 'filmes';

        const q = (state.commentComposerSearch || '').trim().toLowerCase();

        const filteredComposerItems = state.items

          .filter(it => it.category === composerCat)

          .filter(it => !q || (it.title || '').toLowerCase().includes(q) || (it.originalTitle || '').toLowerCase().includes(q))

          .sort((a, b) => String(a.title || '').localeCompare(String(b.title || ''), 'pt-BR', { sensitivity: 'base' }));

        const selectedId = filteredComposerItems.some(it => it.id === state.commentItemId)

          ? state.commentItemId

          : (filteredComposerItems[0]?.id || '');



        let historyList = Object.entries(state.comments).flatMap(([itemId, arr]) => {

          const it = state.items.find(x => x.id === itemId);

          return (arr || []).map(c => ({

            ...c,

            itemId,

            itemTitle: it ? it.title : 'Item',

            category: it ? it.category : '',

            ts: c.createdTs || parseBRDateTime(c.createdAt),

          }));

        });

        if (state.commentViewMode === 'comments') {

          historyList = historyList.filter(c => String(c.text || '').trim().length > 0);

        }

        if (state.commentFilterReaction) {

          historyList = historyList.filter(c => {

            const rid = c.reactionId || 'sem_reacao';

            if (state.commentFilterReaction === 'surpreendente') return rid === 'surpreendente' || rid === 'justo';

            return rid === state.commentFilterReaction;

          });

        }

        if (state.commentFilterType) {

          historyList = historyList.filter(c => c.type === state.commentFilterType);

        }

        if (state.commentFilterCategory) {

          historyList = historyList.filter(c => c.category === state.commentFilterCategory);

        }

        if (state.commentFilterAuthor) {

          const fa = state.commentFilterAuthor.toLowerCase();

          historyList = historyList.filter(c => {

            const aid = String(c.authorId || '').toLowerCase();

            const aname = String(c.author || '').toLowerCase();

            if (fa === 'admin') return aid === 'admin' || aname.includes('admin');

            return aid === fa || aname.includes(fa);

          });

        }



        if (state.commentSortOrder === 'relevance') {
  historyList.sort((a, b) => {
    const diff = getCommentScore(b) - getCommentScore(a);
    return diff !== 0 ? diff : ((b.ts || 0) - (a.ts || 0));
  });
} else if (state.commentSortOrder === 'relevance_asc') {
  historyList.sort((a, b) => {
    const diff = getCommentScore(a) - getCommentScore(b);
    return diff !== 0 ? diff : ((a.ts || 0) - (b.ts || 0));
  });
} else if (state.commentSortOrder === 'liked_desc') {

          historyList.sort((a, b) => {

            const ra = REACTION_LIKED_ORDER[a.reactionId || 'sem_reacao'] || 99;

            const rb = REACTION_LIKED_ORDER[b.reactionId || 'sem_reacao'] || 99;

            return ra !== rb ? (ra - rb) : (b.ts - a.ts);

          });

        } else if (state.commentSortOrder === 'liked_asc') {

          historyList.sort((a, b) => {

            const ra = REACTION_LIKED_ORDER[a.reactionId || 'sem_reacao'] || 99;

            const rb = REACTION_LIKED_ORDER[b.reactionId || 'sem_reacao'] || 99;

            return ra !== rb ? (rb - ra) : (b.ts - a.ts);

          });

        } else {

          historyList.sort((a, b) => state.commentSortOrder === 'asc' ? (a.ts - b.ts) : (b.ts - a.ts));

        }



        const activeReaction = state.commentReactionSelected ? getReactionObj(state.commentReactionId) : NO_REACTION;

        const hasActiveFilter = !!(state.commentFilterReaction || state.commentFilterType || state.commentFilterCategory || state.commentFilterAuthor);



        modalHtml = `

          <div class="fixed inset-0 z-50 flex flex-col" style="background: linear-gradient(rgba(9,9,11,0.72), rgba(9,9,11,0.82)), url('https://images7.alphacoders.com/109/1093614.jpg') center / cover no-repeat;">

            <div class="shrink-0 bg-zinc-950 border-b border-zinc-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2">

              <h3 class="font-bold text-amber-300 text-sm sm:text-base truncate min-w-0">
                <span class="sm:hidden">Comentários</span>
                <span class="hidden sm:inline">Histórico de Comentários</span>
              </h3>

              <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <select onchange="state.commentViewMode=this.value;render()" aria-label="Modo de visualização"
                  class="bg-zinc-900 border border-zinc-700 rounded-xl px-1.5 sm:px-2.5 py-1.5 text-[11px] sm:text-xs text-zinc-200 max-w-[82px] sm:max-w-none truncate focus:border-amber-400 focus:outline-none">
                  <option value="both" ${state.commentViewMode==='both'?'selected':''}>Tudo</option>
                  <option value="comments" ${state.commentViewMode==='comments'?'selected':''}>Apenas Comentários</option>
                  <option value="reactions" ${state.commentViewMode==='reactions'?'selected':''}>Apenas Reações</option>
                </select>

                <button type="button" onclick="state.commentFilterOpen=!state.commentFilterOpen;render()" title="Filtrar comentários" aria-label="Filtrar comentários"
                  class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-xl border text-xs transition shrink-0 ${hasActiveFilter ? 'bg-amber-400 text-zinc-950 border-amber-300 font-bold' : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-amber-400/60'}">
                  ${FILTER_ICON}<span class="hidden sm:inline">Filtrar</span>
                </button>

                <div class="relative inline-flex items-center justify-center bg-zinc-900 border border-zinc-700 rounded-xl p-2 sm:px-2.5 sm:py-1.5 text-xs text-zinc-200 shrink-0" title="Ordenar comentários">
                  ${SORT_ICON}
                  <select onchange="state.commentSortOrder=this.value;render()" aria-label="Ordenar comentários"
                    class="absolute inset-0 opacity-0 sm:static sm:opacity-100 bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer sm:ml-1.5">
                    <option value="relevance" class="bg-zinc-900" ${state.commentSortOrder==='relevance'?'selected':''}>Mais relevantes</option>
                    <option value="relevance_asc" class="bg-zinc-900" ${state.commentSortOrder==='relevance_asc'?'selected':''}>Menos relevantes</option>
                    <option value="desc" class="bg-zinc-900" ${state.commentSortOrder==='desc'?'selected':''}>Mais recentes</option>
                    <option value="asc" class="bg-zinc-900" ${state.commentSortOrder==='asc'?'selected':''}>Mais antigos</option>
                    <option value="liked_desc" class="bg-zinc-900" ${state.commentSortOrder==='liked_desc'?'selected':''}>Mais gostado → Menos</option>
                    <option value="liked_asc" class="bg-zinc-900" ${state.commentSortOrder==='liked_asc'?'selected':''}>Menos gostado → Mais</option>
                  </select>
                </div>

                <button onclick="state.modal=null;state.commentComposerOpen=false;state.commentEmojiPickerOpen=false;state.commentFilterOpen=false;state.editingComment=null;render()" aria-label="Fechar"
                  class="text-zinc-400 hover:text-white p-1 shrink-0">${CLOSE_ICON}</button>
              </div>
            </div>


            ${state.commentFilterOpen ? `

              <div class="shrink-0 bg-zinc-950 border-b border-zinc-800 px-4 sm:px-6 py-3 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">

                <select onchange="state.commentFilterReaction=this.value;render()" class="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:border-amber-400 focus:outline-none">

                  <option value="">Emoji: Todos</option>

                  <option value="sem_reacao" ${state.commentFilterReaction==='sem_reacao'?'selected':''}>Sem Reação</option>

                  ${REACTIONS.map(r => `<option value="${r.id}" ${state.commentFilterReaction===r.id?'selected':''}>${esc(r.label)}</option>`).join('')}

                </select>

                <select onchange="state.commentFilterType=this.value;render()" class="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:border-amber-400 focus:outline-none">

                  <option value="">Justificativa: Todas</option>

                  ${COMMENT_TYPES.map(ct => `<option value="${esc(ct)}" ${state.commentFilterType===ct?'selected':''}>${esc(ct)}</option>`).join('')}

                </select>

                <select onchange="state.commentFilterCategory=this.value;render()" class="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:border-amber-400 focus:outline-none">

                  <option value="">Categoria: Todas</option>

                  ${SUB_TABS.map(st => `<option value="${st.id}" ${state.commentFilterCategory===st.id?'selected':''}>${esc(st.label)}</option>`).join('')}

                </select>

                <select onchange="state.commentFilterAuthor=this.value;render()" class="bg-zinc-900 border border-zinc-700 rounded-xl px-3 py-2 text-white focus:border-amber-400 focus:outline-none">

                  <option value="">Comentarista: Todos</option>

                  <option value="admin" ${state.commentFilterAuthor==='admin'?'selected':''}>Admin</option>

                  ${VOTERS.map(v => `<option value="${v.id}" ${state.commentFilterAuthor===v.id?'selected':''}>${esc(v.name)}</option>`).join('')}

                </select>

                <button type="button" onclick="state.commentFilterReaction='';state.commentFilterType='';state.commentFilterCategory='';state.commentFilterAuthor='';render()" class="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-semibold">Limpar filtros</button>

              </div>` : ''}



            <div class="flex-1 overflow-y-auto px-4 sm:px-6 py-4 ${state.commentViewMode === 'reactions' ? 'flex flex-wrap-reverse content-start gap-2.5' : 'flex flex-col-reverse gap-2.5'}">

              ${historyList.filter(c => !c.parentId).map(renderThreadCard).join('') || '<p class="text-xs text-zinc-500 text-center py-6 w-full">Nenhum comentário encontrado.</p>'}

            </div>



            ${state.editingComment ? `

              <div class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">

                <form onsubmit="saveEditedComment(event)" data-reply="${!!state.editingComment.isReply}" class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-5 space-y-3">

                  <div class="flex justify-between items-center">

                    <h4 class="font-bold text-amber-300 text-sm">Editar Comentário</h4>

                    <button type="button" onclick="state.editingComment=null;render()" aria-label="Fechar" class="text-zinc-400 hover:text-white">${CLOSE_ICON}</button>

                  </div>

                  <div class="space-y-1.5">

                    <div class="flex items-center justify-between text-[11px] text-zinc-400">

                      <span>Reação (opcional)</span>

                      <span class="font-semibold text-zinc-200">${state.editingComment.reactionId && state.editingComment.reactionId !== 'sem_reacao' ? esc(getReactionObj(state.editingComment.reactionId).label) : 'Nenhuma selecionada'}</span>

                    </div>

                    <div class="flex flex-wrap gap-1.5">

                      ${REACTIONS.map(r => {

                        const isSel = state.editingComment.reactionId === r.id;

                        return `<button type="button" onclick="state.editingComment.reactionId=${isSel ? "'sem_reacao'" : `'${r.id}'`};render()" title="${esc(r.label)}" style="background:${r.bg};" class="w-11 h-11 text-2xl rounded-full flex items-center justify-center border-2 ${isSel ? 'border-white scale-110' : 'border-zinc-950 opacity-90 hover:opacity-100'} transition">${r.svg}</button>`;

                      }).join('')}

                    </div>

                  </div>

                  <select name="editType" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none">

                    ${COMMENT_TYPES.map(ct => `<option value="${esc(ct)}" ${state.editingComment.type===ct?'selected':''}>${esc(ct)}</option>`).join('')}

                  </select>

                  <textarea name="editText" rows="3" placeholder="Deixe vazio para virar reação" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none">${esc(state.editingComment.text)}</textarea>

                  <button type="submit" class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-yellow-300 text-zinc-950 font-bold text-sm">Salvar alterações</button>

                </form>

              </div>` : ''}



            <div class="shrink-0 bg-zinc-950 border-t border-zinc-800 px-3 sm:px-6 py-2.5">

              <form onsubmit="submitComment(event)" class="flex items-end gap-2">

                <div class="flex-1 bg-zinc-900 border ${state.commentComposerOpen ? 'border-amber-400' : 'border-zinc-700'} rounded-2xl overflow-hidden transition-all">

                  ${state.commentComposerOpen ? `

                    <div class="p-3 border-b border-zinc-800 space-y-2 bg-zinc-950/70">

                      <div class="flex items-center justify-between gap-2">

                        <span class="text-[11px] font-bold text-amber-300">Novo comentário</span>

                        <button type="button" onclick="state.commentComposerOpen=false;state.commentEmojiPickerOpen=false;render()" aria-label="Recolher" class="text-zinc-400 hover:text-white">${CLOSE_ICON}</button>

                      </div>

                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">

                        <select onchange="state.commentComposerCategory=this.value;state.commentItemId=null;render()" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none">

                          ${SUB_TABS.map(st => `<option value="${st.id}" ${composerCat===st.id?'selected':''}>Categoria: ${esc(st.label)}</option>`).join('')}

                        </select>

                        <input id="commentSearchInput" type="text" value="${esc(state.commentComposerSearch)}" oninput="state.commentComposerSearch=this.value;render()" placeholder="Pesquisar item..." class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none" />

                      </div>

                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">

                        <select name="itemId" onchange="state.commentItemId=this.value;render()" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none">

                          ${filteredComposerItems.map(it => `<option value="${esc(it.id)}" ${it.id===selectedId?'selected':''}>${esc(it.title)}</option>`).join('') || '<option value="">Nenhum item encontrado</option>'}

                        </select>

                        <select onchange="state.commentType=this.value" class="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none">

                          ${COMMENT_TYPES.map(ct => `<option value="${esc(ct)}" ${state.commentType===ct?'selected':''}>${esc(ct)}</option>`).join('')}

                        </select>

                      </div>

                    </div>` : ''}

                  <div class="flex items-center gap-2 px-3 py-2">

                    <button type="button" onclick="state.commentComposerOpen=!state.commentComposerOpen;state.commentEmojiPickerOpen=state.commentComposerOpen;render()" title="Novo comentário" aria-label="Novo comentário" class="p-1.5 rounded-xl transition shrink-0 ${state.commentComposerOpen ? 'bg-amber-400 text-zinc-950' : 'text-amber-300 hover:bg-zinc-800'}">

                      ${COMMENT_PLUS_ICON}

                    </button>

                    <input id="commentTextInput" name="commentText" type="text" onfocus="state.commentComposerOpen=true;state.commentEmojiPickerOpen=true;render()" placeholder="Escreva aqui seu comentário" class="flex-1 bg-transparent text-sm text-white placeholder-zinc-400 focus:outline-none" />

                    ${state.commentComposerOpen ? `<button type="submit" class="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-yellow-300 text-zinc-950 font-bold text-xs shrink-0">Publicar</button>` : ''}

                  </div>

                </div>

                <div class="relative shrink-0">

                  ${state.commentEmojiPickerOpen ? `

                    <div class="absolute bottom-full right-0 mb-2 max-h-[65vh] overflow-y-auto no-scrollbar flex flex-col-reverse items-center gap-1.5 z-20 p-1">

                      ${REACTIONS.map(r => `

                        <button type="button" onclick="selectEmojiFromComposer('${r.id}')" title="${esc(r.label)}" aria-label="${esc(r.label)}" style="background:${r.bg};" class="w-12 h-12 text-2xl shrink-0 rounded-full flex items-center justify-center border-2 ${state.commentReactionSelected && state.commentReactionId===r.id?'border-white scale-110':'border-zinc-950 hover:scale-105'} shadow-lg transition">

                          ${r.svg}

                        </button>`).join('')}

                    </div>` : ''}

                  <button type="button" onclick="state.commentEmojiPickerOpen=!state.commentEmojiPickerOpen;render()" title="${state.commentReactionSelected ? 'Trocar reação' : 'Escolher reação'}" aria-label="${state.commentReactionSelected ? 'Trocar reação' : 'Escolher reação'}" style="${state.commentReactionSelected ? `background:${activeReaction.bg};border-color:#ffffff;` : ''}" class="w-12 h-12 rounded-2xl border text-2xl flex items-center justify-center shrink-0 transition ${state.commentReactionSelected ? 'text-white' : (state.commentEmojiPickerOpen ? 'bg-amber-400 border-amber-300 text-zinc-950' : 'bg-zinc-900 border-zinc-700 text-amber-300 hover:bg-zinc-800')}">

                    ${state.commentReactionSelected ? activeReaction.svg : EMOJI_PLUS_ICON}

                  </button>

                </div>

              </form>

            </div>

          </div>`;

      } else if ((state.modal === 'add' || state.modal === 'edit') && isAdmin) {

        const cur = (state.modal === 'edit' && state.editingId) ? (state.items.find(x => x.id === state.editingId) || {}) : {};

        const awardsPreview = state.awardEntries.map(formatAwardEntry).join(' - ');

        const previewAward = evalAwards(awardsPreview, state.subTab);

        modalHtml = `<div class="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"><form onsubmit="submitItemForm(event)" class="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md p-5 space-y-2.5 max-h-[90vh] overflow-y-auto">

          <div class="flex justify-between items-center mb-1"><h3 class="font-bold text-amber-300">${state.modal==='edit'?'Editar em ':'Novo em '}${subObj.label}</h3><button type="button" onclick="state.modal=null;state.editingId=null;state.awardEntries=[];render()" aria-label="Fechar" class="text-zinc-400 hover:text-white">${CLOSE_ICON}</button></div>

          <input name="title" required value="${esc(cur.title||'')}" placeholder="Título *" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

          ${state.subTab === 'cancoes' ? `

            <input name="originalSongTitle" value="${esc(cur.originalSongTitle||'')}" placeholder="Nome original da música (ex: What Is This Feeling?)" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />` : ''}

          <input name="originalTitle" value="${esc(cur.originalTitle||'')}" placeholder="${state.subTab==='filmes'?'Título Original':'Filme de Origem'}" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

          <select name="indicatedBy" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none">

            <option value="Jarbas" ${cur.indicatedBy==='Jarbas'?'selected':''}>Indicado: Jarbas</option>

            <option value="Pablo" ${cur.indicatedBy==='Pablo'?'selected':''}>Indicado: Pablo</option>

            <option value="Miguel" ${cur.indicatedBy==='Miguel'?'selected':''}>Indicado: Miguel</option>

          </select>

          ${state.subTab === 'cancoes' ? `

            <input name="youtubeUrl" value="${esc(cur.youtubeUrl||'')}" placeholder="Link do YouTube (fica oculto, gera o player)" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            <input name="artist" value="${esc(cur.artist||'')}" placeholder="Cantor(a) / Intérprete" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            <input name="composer" value="${esc(cur.composer||'')}" placeholder="Compositor(a)" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />` : `

            <input name="imageUrl" value="${esc(cur.imageUrl||'')}" placeholder="${state.subTab==='filmes'?'URL do Pôster/Capa do filme':'URL da Foto de perfil (quadrada)'}" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />`}

          ${state.subTab === 'filmes' ? `

            <div class="grid grid-cols-2 gap-2">

              <input name="releaseDate" value="${esc(cur.releaseDate||'')}" placeholder="Estreia (ex: 29/08/2003)" class="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

              <input name="studio" value="${esc(cur.studio||'')}" placeholder="Estúdio" class="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            </div>

            <div class="space-y-1">

              <label class="text-[11px] text-zinc-400 block px-1">Assistido em</label>

              <input name="watchedAt" type="date" value="${esc(toDateInputValue(cur.watchedAt||''))}" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            </div>

            <input name="director" value="${esc(cur.director||'')}" placeholder="Direção" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            <div class="grid grid-cols-2 gap-2">

              <input name="rottenCritics" type="number" min="0" max="100" value="${cur.rottenCritics??cur.rottenTomatoes??''}" placeholder="RT Crítica (0-100)" class="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

              <input name="rottenAudience" type="number" min="0" max="100" value="${cur.rottenAudience??''}" placeholder="RT Público (0-100)" class="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            </div>

            <input name="imdb" type="number" step="0.1" min="0" max="100" value="${cur.imdb!==null&&cur.imdb!==undefined?cur.imdb:''}" placeholder="IMDb (0-10 → convertido p/ 0-100)" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            <p class="text-[11px] text-zinc-400 px-1">Escalas: RT em 0–100 (média entre crítica e público); IMDb em 0–10 convertido automaticamente para 0–100.</p>` : (state.subTab !== 'cancoes' ? `

            <input name="actor" value="${esc(cur.actor||'')}" placeholder="Ator / Atriz" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />

            <input name="dubber" value="${esc(cur.dubber||'')}" placeholder="Dublador(a)" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:border-amber-400 focus:outline-none" />` : '')}



          <div class="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2.5">

            <div class="flex items-center justify-between">

              <span class="text-xs font-semibold text-amber-300">Premiações</span>

              <span class="text-[11px] text-zinc-400">Pts: <strong>${previewAward.pts}</strong></span>

            </div>

            <div class="grid grid-cols-12 gap-1.5">

              <input type="number" min="1" max="20" value="${state.awardDraft.mult}" onchange="state.awardDraft.mult=Math.max(1,Number(this.value||1));render()" title="Multiplicador" class="col-span-3 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-white text-center focus:border-amber-400 focus:outline-none" />

              <select onchange="state.awardDraft.mention=this.value;render()" class="col-span-4 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none">

                ${AWARD_MENTIONS.map(m => `<option value="${m.id}" ${state.awardDraft.mention===m.id?'selected':''}>${m.label}</option>`).join('')}

              </select>

              <select onchange="state.awardDraft.ceremony=this.value;render()" class="col-span-5 bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1.5 text-xs text-white focus:border-amber-400 focus:outline-none">

                ${AWARD_CEREMONIES.map(c => `<option value="${c.id}" ${state.awardDraft.ceremony===c.id?'selected':''}>${c.label}</option>`).join('')}

              </select>

            </div>

            <button type="button" onclick="addAwardEntry()" class="w-full py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 text-xs font-semibold border border-amber-400/30">+ Adicionar prêmio</button>

            ${state.awardEntries.length ? `

              <div class="flex flex-wrap gap-1.5 pt-1">

                ${state.awardEntries.map((en, idx) => `

                  <span class="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-[11px] text-zinc-200">

                    ${esc(formatAwardEntry(en))}

                    <button type="button" onclick="removeAwardEntry(${idx})" aria-label="Remover prêmio" class="text-rose-400 hover:text-rose-300 ml-0.5">${CLOSE_ICON}</button>

                  </span>`).join('')}

              </div>

              <div class="pt-1">

                <span class="inline-block px-2.5 py-1 rounded-lg text-xs font-semibold" style="${previewAward.style}">${esc(awardsPreview)}</span>

              </div>` : ''}

            <input type="hidden" name="awards" value="${esc(awardsPreview)}" />

          </div>



          <button type="submit" class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-yellow-300 text-zinc-950 font-bold text-sm">${state.modal==='edit'?'Salvar Alterações':'Salvar na Miscelânea'}</button>

        </form></div>`;

      }



      root.innerHTML = `
        <header class="sticky top-0 z-30 bg-zinc-950 border-b border-zinc-800">
          <div class="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <div class="w-8 h-8 sm:w-9 sm:h-9 shrink-0 rounded-xl bg-amber-400 text-zinc-950 flex items-center justify-center text-lg shadow">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clapperboard preview-icon"><path d="m12.296 3.464 3.02 3.956"/><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m6.18 5.276 3.1 3.899"/></svg>
              </div>
              <div class="min-w-0">
                <h1 class="font-bold text-sm sm:text-base leading-tight text-amber-300 truncate">Clube do Filme - Fantasy Edition</h1>
              </div>
            </div>

            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button onclick="openNotesModal()" title="Anotações" aria-label="Anotações" style="background:#fffeb3; color:#18181b;" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 shrink-0 lucide lucide-clipboard-pen preview-icon"><path d="M16 4h2a2 2 0 0 1 2 2v2"/><path d="M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/><path d="M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>
            <span class="hidden sm:inline">Anotações</span>
            </button>

              <button onclick="openTutorial()" title="Tutorial" aria-label="Tutorial" style="background:#69bbff; color:#0a1929;" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs font-semibold hover:opacity-90 transition">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 shrink-0 lucide lucide-playing-cards-fan preview-icon"><path d="M12.65 7.65a2 2 0 0 1 2.629-1.046l5.51 2.374a2 2 0 0 1 1.046 2.628l-3.957 9.184a2 2 0 0 1-2.628 1.046l-5.51-2.374a2 2 0 0 1-1.046-2.628z"/><path d="M18 7.777V4a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v10a2 2 0 0 0 1.137 1.805"/><path d="m8 4.389-4.364.809a2 2 0 0 0-1.602 2.33l1.822 9.833a2 2 0 0 0 2.331 1.602l2.542-.47"/></svg>
                <span class="hidden sm:inline">Tutorial</span>
              </button>

              <button data-tour="btn-robot" onclick="openCriterioBot()" title="Rob Bot" aria-label="Rob Bot" style="background:#dc40ff;" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-white font-semibold hover:opacity-90 transition">
                ${CRITERIOBOT_ICON}<span class="hidden sm:inline">Rob Bot</span>
              </button>

              <button data-tour="btn-comments" onclick="openComments(null, false)" title="Comentários" aria-label="Comentários" style="background:#0092e0;" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-white font-semibold hover:opacity-90 transition">
                ${COMMENT_ICON}<span class="hidden sm:inline">Comentários</span>
              </button>

              <button data-tour="btn-stats" onclick="openAdminStats()" title="Estatísticas" aria-label="Estatísticas" style="background:#ff0000;" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-white font-semibold hover:opacity-90 transition">
                ${STATS_ICON}<span class="hidden sm:inline">Estatísticas</span>
              </button>

              ${isAdmin ? `
                <button onclick="state.modal='locks';render()" title="Bloqueios" aria-label="Bloqueios" style="background:#525259;" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-white font-semibold hover:opacity-90 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
                  <span class="hidden sm:inline">Bloqueios</span>
                </button>

                <button onclick="state.exportTarget=null;state.aiSummary='';state.modal='export';render()" title="Canva" aria-label="Canva" style="background:#C8A2C8;" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-white font-semibold hover:opacity-90 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>
                  <span class="hidden sm:inline">Canva</span>
                </button>
              ` : ''}

              <button onclick="doLogout()" style="background:${uColor};" class="inline-flex items-center justify-center gap-1.5 p-2 sm:px-2.5 sm:py-1.5 rounded-lg text-xs text-white font-semibold hover:opacity-90 transition" title="Sair (${esc(u.name)})" aria-label="Sair">
                ${getVoterIcon(u.id)}
                <span class="hidden sm:inline">${esc(u.name)}</span>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="hidden sm:inline w-3.5 h-3.5 shrink-0"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11"/></svg>
              </button>
            </div>
          </div>

          <div data-tour="categories" class="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
            ${SUB_TABS.map(st => {
              const active = state.subTab === st.id;
              const style = active
                ? `background:${st.activeBg};border-color:${st.activeBorder};color:#ffffff;`
                : '';
              return `<button onclick="state.subTab='${st.id}';render()" title="${esc(st.label)}" style="${style}" class="flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl border transition ${active ? 'font-semibold shadow-sm' : 'bg-zinc-900 border-transparent text-zinc-400 hover:text-zinc-200'}">${st.icon}<span class="text-[10px] sm:text-xs leading-none truncate w-full text-center">${st.short}</span></button>`;
            }).join('')}
          </div>

        </header>

        <main class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">${body}</main>

        ${modalHtml}

        ${state.toast ? `<div class="fixed top-20 right-4 z-[60] bg-amber-400 text-zinc-950 text-xs font-bold px-3 py-2 rounded-lg shadow-lg inline-flex items-center gap-1.5">${TOAST_ICON}<span>${state.toast}</span></div>` : ''}

        <nav data-tour="tabs" class="fixed bottom-0 inset-x-0 z-30 bg-zinc-950 border-t border-zinc-800">

          <div class="w-full max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 grid grid-cols-6 text-[10px] sm:text-xs font-medium">

            ${[

              ['miscelanea','<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-component preview-icon"><path d="M15.536 11.293a1 1 0 0 0 0 1.414l2.376 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"/><path d="M2.297 11.293a1 1 0 0 0 0 1.414l2.377 2.377a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414L6.088 8.916a1 1 0 0 0-1.414 0z"/><path d="M8.916 17.912a1 1 0 0 0 0 1.415l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.376a1 1 0 0 0 0-1.415l-2.377-2.376a1 1 0 0 0-1.414 0z"/><path d="M8.916 4.674a1 1 0 0 0 0 1.414l2.377 2.376a1 1 0 0 0 1.414 0l2.377-2.377a1 1 0 0 0 0-1.414l-2.377-2.377a1 1 0 0 0-1.414 0z"/></svg>','Miscelânea'],

              ['avaliacao','<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-star preview-icon"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"/></svg>','Avaliação'],

              ['classificacao','<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trophy preview-icon"><path d="M10 14.66V17a1 1 0 0 1-1 1 2 2 0 0 0-2 2v2"/><path d="M14 14.66V17a1 1 0 0 0 1 1 2 2 0 0 1 2 2v2"/><path d="M17.916 10H19.5A2.5 2.5 0 0 0 22 7.5V5a1 1 0 0 0-1-1h-3"/><path d="M4 22h16"/><path d="M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/><path d="M6.084 10H4.5A2.5 2.5 0 0 1 2 7.5V5a1 1 0 0 1 1-1h3"/></svg>','Classif.'],

              ['ranking_pessoal','<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-podium preview-icon"><path d="M12 6V2h-1"/><path d="M9 15a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1"/><path d="M9 21V11a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10"/></svg>','Top 5'],

              ['classificacao_pessoal','<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-award preview-icon"><path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/></svg>','Ranking'],

              ['premiacoes','<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-crown preview-icon"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/></svg>','Premiações']

            ].map(([id,ic,lb]) => `

              <button onclick="state.tab='${id}';render()" class="py-2.5 flex flex-col items-center gap-0.5 ${state.tab===id?'text-amber-300 font-bold':'text-zinc-500'}"><span class="text-base">${ic}</span><span>${lb}</span></button>`).join('')}

          </div>

        </nav>`;


        if (state.modal === 'tutorial') {
    requestAnimationFrame(positionTutorialOverlay);
  }


      if (activeId) {

        const el = document.getElementById(activeId);

        if (el) {

          el.focus();

          if (selStart !== null && selEnd !== null && typeof el.setSelectionRange === 'function') {

            el.setSelectionRange(selStart, selEnd);

          }

        }

      }

    }
