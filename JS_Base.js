
    function formatDateBR(val) {

      if (!val) return '';

      const s = String(val).trim();

      const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);

      if (m) return `${m[3]}/${m[2]}/${m[1]}`;

      return s;

    }



    function toDateInputValue(val) {

      if (!val) return '';

      const s = String(val).trim();

      if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

      const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);

      if (m) return `${m[3]}-${m[2]}-${m[1]}`;

      return '';

    }



    function parseBRDateTime(str) {

      if (!str) return 0;

      const m = String(str).match(/^(\d{2})\/(\d{2})\/(\d{4}),?\s*(\d{2}):(\d{2})(?::(\d{2}))?/);

      if (m) {

        return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4]), Number(m[5]), Number(m[6] || 0)).getTime();

      }

      const t = Date.parse(str);

      return Number.isNaN(t) ? 0 : t;

    }



    function scoreStyle(score, level = 'voter') {

      if (score === null || score === undefined || score === '' || isNaN(score)) {

        return 'background:#1f1f23;color:#71717a;border-color:#3f3f46;';

      }

      const n = Number(score);

      if (n >= 150) return 'background:#ffdd00;color:#111111;border-color:#e6c200;';

      if (n >= 125) return 'background:#e0e0e0;color:#111111;border-color:#bdbdbd;';

      if (n >= 111) return 'background:#c47228;color:#ffffff;border-color:#a35b1b;';

      if (n >= 100) return 'background:#255bb5;color:#ffffff;border-color:#1d4891;';

      const t = SCORE_SCALE[Math.floor(Math.max(0, Math.min(99.999, n)) / 10)];

      return 'background:' + t[level] + ';color:#ffffff;border-color:' + t.final + ';';

    }



    function scoreBarHex(score) {

      if (score === null || score === undefined || score === '' || isNaN(score)) return '#3f3f46';

      const n = Number(score);

      if (n >= 100) return '#255bb5';

      return SCORE_SCALE[Math.floor(Math.max(0, Math.min(99.999, n)) / 10)].final;

    }



    function rottenStyle(score) {

      if (score === null || score === undefined || score === '' || isNaN(score)) return 'background:#27272a;color:#a1a1aa;';

      return Number(score) >= 60 ? 'background:#e62400;color:#ffffff;' : 'background:#00a82d;color:#ffffff;';

    }



    function imdbStyle(score) {

      if (score === null || score === undefined || score === '' || isNaN(score)) return 'background:#27272a;color:#a1a1aa;';

      const n = normalizeImdb100(score);

      if (n >= 61) return 'background:#56b51e;color:#ffffff;';

      if (n >= 40) return 'background:#f5c518;color:#111111;';

      return 'background:#e50914;color:#ffffff;';

    }



    function normalizeImdb100(val) {

      if (val === null || val === undefined || val === '' || isNaN(Number(val))) return null;

      const n = Number(val);

      return n <= 10 ? n * 10 : n;

    }



    function getRottenComposite(item) {

      const critics = (item.rottenCritics !== null && item.rottenCritics !== undefined && item.rottenCritics !== '') ? Number(item.rottenCritics) : null;

      const audience = (item.rottenAudience !== null && item.rottenAudience !== undefined && item.rottenAudience !== '') ? Number(item.rottenAudience) : null;

      if (critics !== null && audience !== null) return (critics + audience) / 2;

      if (critics !== null) return critics;

      if (audience !== null) return audience;

      if (item.rottenTomatoes !== null && item.rottenTomatoes !== undefined && item.rottenTomatoes !== '') return Number(item.rottenTomatoes);

      return null;

    }



    function podiumCardClass(idx) {

      if (idx === 0) return 'bg-gradient-to-br from-yellow-500/20 via-amber-500/10 to-zinc-900 border-yellow-400/60';

      if (idx === 1) return 'bg-gradient-to-br from-slate-300/15 to-zinc-900 border-slate-300/40';

      if (idx === 2) return 'bg-gradient-to-br from-amber-700/20 to-zinc-900 border-amber-600/40';

      return 'bg-zinc-900 border-zinc-800';

    }



    function podiumStripeClass(idx) {

      if (idx === 0) return 'bg-yellow-400 text-zinc-950 border-yellow-500/50';

      if (idx === 1) return 'bg-slate-200 text-zinc-950 border-slate-400/50';

      if (idx === 2) return 'bg-amber-600 text-white border-amber-700/60';

      return 'bg-zinc-800 text-zinc-200 border-zinc-700';

    }



    function renderRankStripe(idx) {

      return '<div class="w-full sm:w-14 md:w-16 py-2 sm:py-0 self-stretch flex items-center justify-center font-extrabold text-sm border-b sm:border-b-0 sm:border-r shrink-0 select-none ' + podiumStripeClass(idx) + '">' + (idx + 1) + 'º</div>';

    }



    function renderTrophyBanner(title, subtitle, imgUrl, solidBgHex, borderHex) {

      const hex = String(solidBgHex || '').toLowerCase();

      const isLightSolid = hex === '#c59733' || hex === '#ffb01c';

      const isMagentaSolid = hex === '#a4079f';

      const img = imgUrl

        ? '<img src="' + esc(imgUrl) + '" alt="' + esc(title) + '" class="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded-xl shrink-0" />'

        : '<div class="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-dashed border-amber-400/50 bg-zinc-950 flex items-center justify-center shrink-0">' + TROPHY_PLACEHOLDER_ICON + '</div>';

      const labelCls = isLightSolid ? 'text-zinc-950/80' : (isMagentaSolid ? 'text-fuchsia-100' : 'text-amber-300');

      const titleCls = isLightSolid ? 'text-zinc-950' : 'text-white';

      const subCls = isLightSolid ? 'text-zinc-900' : (isMagentaSolid ? 'text-fuchsia-50/90' : 'text-zinc-100');

      return '<div class="border rounded-2xl p-4 flex items-center gap-4" style="background:' + solidBgHex + ';border-color:' + borderHex + ';">' +

        img +

        '<div class="min-w-0">' +

          '<p class="text-[11px] uppercase tracking-wider font-bold ' + labelCls + '">Premiação Oficial</p>' +

          '<h2 class="text-lg sm:text-xl font-extrabold ' + titleCls + ' leading-tight">' + esc(title) + '</h2>' +

          '<p class="text-xs ' + subCls + ' mt-0.5">' + esc(subtitle) + '</p>' +

        '</div>' +

      '</div>';

    }



    function saveStatusBadge(statusObj) {

      if (!statusObj || !statusObj.state) return '';

      if (statusObj.state === 'saving') {

        return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40 shrink-0">Salvando...</span>';

      }

      if (statusObj.state === 'saved') {

        return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 shrink-0">Salvo</span>';

      }

      return '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-400/40 shrink-0">Erro ao salvar</span>';

    }



    function extractYoutubeId(url = '') {

      if (!url) return '';

      const s = String(url).trim();

      const patterns = [

        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,

        /^([a-zA-Z0-9_-]{11})$/

      ];

      for (let i = 0; i < patterns.length; i++) {

        const m = s.match(patterns[i]);

        if (m && m[1]) return m[1];

      }

      return '';

    }



    function isSongMinimized(id) {

      return !state.expandedPlayers[id];

    }



    function togglePlayerSize(id) {

      state.expandedPlayers[id] = !state.expandedPlayers[id];

      render();

    }



    function toggleAwards(id) {

      state.expandedAwards[id] = !state.expandedAwards[id];

      render();

    }



    function renderMedia(it, mode = 'full') {

      if (it.category === 'cancoes') {

        const ytId = extractYoutubeId(it.youtubeUrl || '');

        if (!ytId) return '';

        const embedUrl = 'https://www.youtube-nocookie.com/embed/' + esc(ytId) + '?rel=0&modestbranding=1&playsinline=1';

        const isMin = isSongMinimized(it.id);

        if (mode === 'compact' || (mode === 'full' && isMin)) {

          return '<div class="w-full sm:w-52 aspect-video rounded-xl overflow-hidden border border-zinc-800 bg-black shadow-md shrink-0">' +

            '<iframe class="w-full h-full" src="' + embedUrl + '" ' +

            'title="' + esc(it.title) + '" frameborder="0" ' +

            'referrerpolicy="strict-origin-when-cross-origin" ' +

            'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +

            'allowfullscreen></iframe>' +

          '</div>';

        }

        return '<div class="w-full aspect-video rounded-xl overflow-hidden border border-zinc-800 bg-black shadow-md my-2">' +

          '<iframe class="w-full h-full" src="' + embedUrl + '" ' +

          'title="' + esc(it.title) + '" frameborder="0" ' +

          'referrerpolicy="strict-origin-when-cross-origin" ' +

          'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +

          'allowfullscreen></iframe>' +

        '</div>';

      }

      const isCompact = mode === 'compact';

      if (!it.imageUrl) {

        const boxCls = it.category === 'filmes'

          ? (isCompact ? 'w-16 sm:w-20 aspect-[2/3] rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0' : 'w-20 aspect-[2/3] rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0')

          : (isCompact ? 'w-20 sm:w-24 aspect-square rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0' : 'w-24 sm:w-28 aspect-square rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 shrink-0');

        return '<div class="' + boxCls + '">' + (it.category === 'filmes' ? FILM_PLACEHOLDER_ICON : PERSON_PLACEHOLDER_ICON) + '</div>';

      }

      const imgCls = it.category === 'filmes'

        ? (isCompact ? 'w-16 sm:w-20 aspect-[2/3] object-cover object-top rounded-lg border border-zinc-700 shrink-0 bg-zinc-900' : 'w-20 aspect-[2/3] object-cover object-top rounded-lg border border-zinc-700 shrink-0 bg-zinc-900')

        : (isCompact ? 'w-20 sm:w-24 aspect-square object-cover object-top rounded-xl border border-zinc-700 shrink-0 bg-zinc-900' : 'w-24 sm:w-28 aspect-square object-cover object-top rounded-xl border border-zinc-700 shrink-0 bg-zinc-900');

      return '<img src="' + esc(it.imageUrl) + '" alt="' + esc(it.title) + '" class="' + imgCls + '" onerror="this.style.display=\'none\'" />';

    }



    function formatAwardEntry(entry) {

      const mult = Math.max(1, Number(entry.mult || 1));

      const mentionObj = AWARD_MENTIONS.find(m => m.id === entry.mention) || { label: 'Indicado' };

      const ceremonyObj = AWARD_CEREMONIES.find(c => c.id === entry.ceremony) || { label: 'Oscar' };

      const prep = entry.mention === 'shortlist' ? 'do' : 'ao';

      return `${mult}x ${mentionObj.label} ${prep} ${ceremonyObj.label}`;

    }



    function formatAwardsDisplay(text = '') {

      if (!text || !text.trim()) return '';

      const entries = parseAwardsToEntries(text);

      return entries.length ? entries.map(formatAwardEntry).join(' - ') : text;

    }



    function renderMetaBadges(it) {

      const aw = evalAwards(it.awards, it.category), agg = calcAggregated(it);

      const aggShift = it.category === 'filmes' ? agg : agg + 50;

      const awardsDisplay = formatAwardsDisplay(it.awards);

      const isAwardsOpen = !!state.expandedAwards[it.id];

      const rtComp = getRottenComposite(it);

      const imdbNorm = normalizeImdb100(it.imdb);

      const commentsCount = (state.comments[it.id] || []).length;

      const rtLabel = (it.rottenCritics !== null && it.rottenCritics !== undefined && it.rottenCritics !== '') || (it.rottenAudience !== null && it.rottenAudience !== undefined && it.rottenAudience !== '')

        ? `RT: ${rtComp !== null ? Math.round(rtComp * 10) / 10 : '--'}% (C:${it.rottenCritics ?? '--'} / P:${it.rottenAudience ?? '--'})`

        : (rtComp !== null ? `RT: ${rtComp}%` : '');

      return '<div class="flex flex-wrap gap-1.5 text-xs font-medium">' +

        '<span class="px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5" style="' + (INDICATED_COLORS[it.indicatedBy] || 'background:#27272a;color:#e4e4e7;') + '">' + getVoterIcon(it.indicatedBy) + 'Indicado: ' + esc(it.indicatedBy || '-') + '</span>' +

        (it.studio ? '<span class="px-2.5 py-1 rounded-lg" style="' + (STUDIO_COLORS[it.studio] || 'background:#27272a;color:#e4e4e7;') + '">' + esc(it.studio) + '</span>' : '') +

        (it.releaseDate ? '<span class="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 inline-flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="M8 2v3"/><path d="M16 2v3"/><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M8 13h.01"/><path d="M12 13h.01"/><path d="M16 13h.01"/><path d="M8 17h.01"/><path d="M12 17h.01"/><path d="M16 17h.01"/></svg>' + esc(it.releaseDate) + '</span>' : '') +

        (it.category === 'filmes' && it.watchedAt ? '<span class="px-2.5 py-1 rounded-lg bg-zinc-800 text-amber-200 inline-flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>Assistido em: ' + esc(formatDateBR(it.watchedAt)) + '</span>' : '') +

        (it.director ? '<span class="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 inline-flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></svg>' + esc(it.director) + '</span>' : '') +

        (it.actor ? '<span class="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200">Ator: ' + esc(it.actor) + '</span>' : '') +

        (it.dubber ? '<span class="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200">Dublador: ' + esc(it.dubber) + '</span>' : '') +

        (it.artist ? '<span class="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 inline-flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="m11 7.601-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12"/><path d="M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2s-2.775-3.369-1.5-4.5"/><circle cx="16" cy="7" r="5"/></svg>' + esc(it.artist) + '</span>' : '') +

        (it.composer ? '<span class="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-200 inline-flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-3.5 h-3.5 shrink-0"><path d="M2 10v3"/><path d="M6 6v11"/><path d="M10 3v18"/><path d="M14 8v7"/><path d="M18 5v13"/><path d="M22 10v3"/></svg>' + esc(it.composer) + '</span>' : '') +

      '</div>' +

      '<div class="flex flex-wrap items-center gap-1.5 text-xs font-semibold pt-1">' +

        (it.category === 'filmes' && rtLabel ? '<span class="px-2.5 py-1 rounded-lg" style="' + rottenStyle(rtComp) + '">' + esc(rtLabel) + '</span>' : '') +

        (it.category === 'filmes' && imdbNorm !== null ? '<span class="px-2.5 py-1 rounded-lg" style="' + imdbStyle(imdbNorm) + '">IMDb: ' + it.imdb + ' (' + imdbNorm + '/100)</span>' : '') +

        (awardsDisplay ? '<button type="button" onclick="toggleAwards(\'' + esc(it.id) + '\')" title="' + (isAwardsOpen ? 'Ocultar premiações' : 'Ver premiações') + '" aria-label="' + (isAwardsOpen ? 'Ocultar premiações' : 'Ver premiações') + '" class="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg cursor-pointer transition hover:opacity-90 text-left" style="' + aw.style + '">' + SQUARE_STAR_ICON + (isAwardsOpen ? '<span>' + esc(awardsDisplay) + '</span>' : '') + '</button>' : '') +

        '<span class="px-2.5 py-1 rounded-lg border" style="' + scoreStyle(aggShift, 'final') + '">Pontuação: ' + (Math.round(agg * 100) / 100) + '</span>' +

        '<button data-tour="card-comments" type="button" onclick="openQuickComment(\'' + esc(it.id) + '\')" class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-200 border border-zinc-700 cursor-pointer">' + COMMENT_ICON + '<span>' + commentsCount + '</span></button>' +

      '</div>';

    }



    function evalAwards(text = '', category = 'filmes') {

      if (!text || !text.trim()) return { pts: 0, style: 'background:#27272a;color:#a1a1aa;', hasWinner: false };

      const parts = text.split(/\s*-\s*|[\n;]+/).map(p => p.trim()).filter(Boolean);

      let pts = 0, best = null, hasWinner = false;

      parts.forEach(p => {

        const m = p.match(/^(\d+)\s*x\s*/i);

        const mult = m ? Math.max(1, Number(m[1])) : 1;

        const rule = matchAwardRule(p, category);

        if (rule) {

          pts += rule.pts * mult;

          if (!best || rule.rank < best.rank) best = rule;

          if (/\b(vencedor|vencer|venceu|ganhou|winner)\b/i.test(p)) hasWinner = true;

        }

      });

      return {

        pts,

        hasWinner,

        style: best ? ('background:' + best.bg + ';color:' + best.color + ';') : 'background:#27272a;color:#a1a1aa;'

      };

    }



    function parseAwardsToEntries(text = '') {

      if (!text || !text.trim()) return [];

      return text.split(/\s*-\s*/).map(part => part.trim()).filter(Boolean).map(part => {

        const lower = part.toLowerCase();

        const mMatch = lower.match(/^(\d+)\s*x\s*/);

        const mult = mMatch ? Math.max(1, Number(mMatch[1])) : 1;

        let mention = 'indicado';

        if (lower.includes('vencedor')) mention = 'vencedor';

        else if (lower.includes('shortlist')) mention = 'shortlist';

        const cer = AWARD_CEREMONIES.find(c => lower.includes(c.id));

        return { mult, mention, ceremony: cer ? cer.id : 'oscar' };

      });

    }



    function calcAggregated(item) {

      const aw = evalAwards(item.awards, item.category);

      if (item.category === 'filmes') {

        const rt = getRottenComposite(item);

        const im = normalizeImdb100(item.imdb);

        if (rt !== null && im !== null) return (rt + im) / 2 + aw.pts;

        if (rt !== null) return rt + aw.pts;

        if (im !== null) return im + aw.pts;

      }

      return aw.pts;

    }



    function calcMetrics(item) {

      const vals = Object.values(item.votes || {}).filter(v => v !== null && v !== undefined && v !== '').map(Number);

      const agg = calcAggregated(item);

      if (!vals.length) return { discarded: null, simple: null, trunc: null, finalRaw: null, finalRounded: null, agg };

      const simple = vals.reduce((a, b) => a + b, 0) / vals.length;

      let discarded = null, trunc = simple;

      if (vals.length >= 2) {

        const s = [...vals].sort((a, b) => a - b);

        discarded = s[0];

        trunc = s.slice(1).reduce((a, b) => a + b, 0) / (s.length - 1);

      }

      const rawAvg = (simple + trunc) / 2;

      return {

        discarded,

        simple,

        trunc,

        finalRaw: rawAvg,

        finalRounded: Math.round(rawAvg),

        agg

      };

    }



    let state = {

      user: null,

      auth: { token: '', email: '' },

      locks: {},

      capabilities: { canSeeGeneralRanking: false, canSeeCrossRanking: false, canSeeOthers: false, canSeeAwards: false },

      items: [],

      rankings: {},

      comments: {},

      expandedThreads: {},

      reactingToCommentId: null,

      replyingToCommentId: null,

      commentItemId: null,

      commentComposerCategory: 'filmes',

      commentComposerSearch: '',

      commentType: COMMENT_TYPES[0],

      commentReactionId: 'sem_reacao',

      commentReactionSelected: false,

      commentComposerOpen: false,

      commentEmojiPickerOpen: false,

      commentFilterOpen: false,

      commentViewMode: 'both',

      commentFilterReaction: '',

      commentFilterType: '',

      commentFilterCategory: '',

      commentFilterAuthor: '',

      commentSortOrder: 'desc',

      editingComment: null,

      exportTarget: null,

      aiSummary: '',

      aiLoading: false,

      statsTab: 'participantes',

      statsCatTab: 'filmes',

      comparisonTab: 'avaliacao',

      comparisonCatTab: 'filmes',

      lastModified: {},

      activityLog: [],

      voteHistory: [],

      archivedItems: [],

      saveStatus: {},

      tab: 'miscelanea',

      subTab: 'filmes',

      awardTab: 'lobo',

      sortBy: 'default',

      search: '',

      toast: '',

      modal: null,

      editingId: null,

      awardDraft: { mult: 1, mention: 'indicado', ceremony: 'oscar' },

      awardEntries: [],

      expandedPlayers: {},

      expandedAwards: {},
      criterioMessages: [{ sender: 'bot', text: 'Olá, eu sou o Rob Bot! Como posso te ajudar?' }],
      criterioGroupId: 0,
      criterioQuestionIdx: 0,
      criterioSearch: '',
      criterioGroupMenuOpen: false,
      criterioQuestionMenuOpen: false,
      sortMenuOpen: false

    };



    function esc(s) {

      return String(s ?? '')

        .replace(/&/g, String.fromCharCode(38) + 'amp;')

        .replace(/</g, String.fromCharCode(38) + 'lt;')

        .replace(/>/g, String.fromCharCode(38) + 'gt;')

        .replace(/"/g, String.fromCharCode(38) + 'quot;')

        .replace(/'/g, String.fromCharCode(38) + '#39;');

    }



    function toast(msg) { state.toast = msg; render(); setTimeout(() => { state.toast = ''; render(); }, 2500); }



    function touchLastModified(voterId, labelPrefix = 'Última modificação') {

      if (!voterId) return;

      state.lastModified[voterId] = `${labelPrefix}: ${new Date().toLocaleString('pt-BR')}`;

    }