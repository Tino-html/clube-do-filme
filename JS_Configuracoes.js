
    const GEMINI_CANVA_PROMPT = 'Crie um Canva mostrando o top 5, de trás pra frente, de cada uma das categorias de cada uma das premiações, mostrando todas as informações (exceto assistido em). A ordem das categorias é sempre Antagonista >> Cadjuvante Masculino >> Coadjuvante Feminino >> Canção >> Protagonista Masculino >> Protagonista Feminina >> Filme. A ordem das premiações é: O Grande Prêmio da Crítica >> Meus Prêmios Freak >> Lobo-Guará de Ouro. Primeiro se esgotam todas as categorias de uma premiação antes de se avanças para as demais (se possível, é melhor até criar três canvas, um para cad apremiação). A música de cada premiação deve correponder ao seu estilo (Premio da Critica - musica de premiação tradicional; Freak - musica de premiação teen, mais moderna; Lobo-Guará - musica de premiação prestigiada). As cores tematicas se adaptam aos nomes que compoem a premiação (filmes personagens e canções) e também as cores da premiação (roxo - critica; laranja - freak; dourado - lobo guara).';



    const TOP5_POINTS = [25, 18, 15, 12, 10];



    const INDICATED_COLORS = {

      Jarbas: 'background:#00c407;color:#111111;',

      Pablo: 'background:#ffae00;color:#111111;',

      Miguel: 'background:#007fbf;color:#ffffff;',

    };



    const AWARD_MENTIONS = [

      { id: 'vencedor', label: 'Vencedor' },

      { id: 'indicado', label: 'Indicado' },

      { id: 'shortlist', label: 'Shortlist' },

    ];



    const AWARD_CEREMONIES = [

      { id: 'oscar', label: 'Oscar' },

      { id: 'grammy', label: 'Grammy' },

      { id: 'globo de ouro', label: 'Globo de Ouro' },

      { id: 'bafta', label: 'BAFTA' },

      { id: 'festival de cannes', label: 'Festival de Cannes' },

      { id: 'festival de veneza', label: 'Festival de Veneza' },

      { id: 'festival de berlim', label: 'Festival de Berlim' },

      { id: 'sag/actor awards', label: 'SAG/Actor Awards' },

      { id: 'critics choice awards', label: 'Critics Choice Awards' },

      { id: 'prêmio framboesa de ouro', label: 'Prêmio Framboesa de Ouro' },

    ];



    const COMMENT_TYPES = [

      'Justificativa da nota',

      'Motivo do Top 5',

      'Crítica sobre a indicação',

      'Observações gerais',

    ];



    function getMemberColor(nameOrId) {

      const key = String(nameOrId || '').toLowerCase();

      if (key.includes('admin')) return MEMBER_COLORS.admin;

      if (key.includes('jarbas')) return MEMBER_COLORS.jarbas;

      if (key.includes('pablo')) return MEMBER_COLORS.pablo;

      if (key.includes('miguel')) return MEMBER_COLORS.miguel;

      return '#a1a1aa';

    }



    function getVoterIcon(nameOrId) {

      const key = String(nameOrId || '').toLowerCase();

      if (key === 'admin') return ADMIN_ICON;

      const v = VOTERS.find(x => x.id === key || x.name.toLowerCase() === key);

      return v ? v.icon : '';

    }



    const STUDIO_COLORS = {

      'Walt Disney Pictures': 'background:#0047cc;color:#ffffff;',

      'Universal Pictures': 'background:#0055aa;color:#ffffff;',

      'Warner Bros. Pictures': 'background:#0f4c81;color:#ffffff;',

      '20th Century Fox': 'background:#c9972c;color:#111111;',

      'Netflix': 'background:#cc0000;color:#ffffff;',

      'Paramount Pictures': 'background:#0064b7;color:#ffffff;',

      'Lionsgate': 'background:#e35a17;color:#ffffff;',

      'Focus Features': 'background:#3a3d42;color:#ffffff;',

    };



    const AWARD_TIERS = [

      { rank: 1,  pts: 5,   bg: '#e6b800', color: '#111111' },

      { rank: 2,  pts: 5,   bg: '#d4af37', color: '#111111' },

      { rank: 3,  pts: 3,   bg: '#c0c0c0', color: '#111111' },

      { rank: 4,  pts: 3,   bg: '#d9a441', color: '#111111' },

      { rank: 5,  pts: 3,   bg: '#c9972c', color: '#111111' },

      { rank: 6,  pts: -3,  bg: '#7b1fa2', color: '#ffffff' },

      { rank: 7,  pts: 1,   bg: '#b8c0c8', color: '#111111' },

      { rank: 8,  pts: 1,   bg: '#a8b0b8', color: '#111111' },

      { rank: 9,  pts: 1,   bg: '#cd7f32', color: '#ffffff' },

      { rank: 10, pts: -1,  bg: '#ba68c8', color: '#111111' },

      { rank: 11, pts: 0.5, bg: '#9c5a2b', color: '#ffffff' },

      { rank: 12, pts: 0.5, bg: '#b06d3b', color: '#ffffff' },

      { rank: 13, pts: 0.5, bg: '#854c24', color: '#ffffff' },

    ];



    const OTHER_CEREMONY_KEYS = [

      'critics', 'bafta', 'globo de ouro', 'golden globe',

      'sag/actor', 'sag', 'actor awards',

      'veneza', 'venice', 'berlim', 'berlin', 'cannes'

    ];



    function matchAwardRule(part, category = 'filmes') {

      const p = String(part || '').toLowerCase().trim();

      if (!p) return null;



      const isSongCat = category === 'cancoes';

      const isWin = /\b(vencedor|vencer|venceu|ganhou|winner)\b/.test(p);

      const isShortlist = /\bshortlist\b/.test(p);

      const isNom = /\b(indicado|indicacao|indicação|nominee|nominated)\b/.test(p) || (!isWin && !isShortlist);



      const isOscar = /\boscar\b/.test(p);

      const isGrammy = /\bgrammy\b/.test(p);

      const isBafta = /\bbafta\b/.test(p);

      const isFestivalTri = /\b(cannes|veneza|venice|berlim|berlin)\b/.test(p);

      const isRazzie = /\b(framboesa|razzie)\b/.test(p);

      const isOtherCeremony = OTHER_CEREMONY_KEYS.some(k => p.includes(k));



      if (isShortlist) {

        if (isOscar) return AWARD_TIERS[8];

        if (isGrammy) return AWARD_TIERS[10];

        if (isBafta) return AWARD_TIERS[11];

        if (isFestivalTri) return AWARD_TIERS[12];

        return { rank: 14, pts: 0.5, bg: '#a16236', color: '#ffffff' };

      }



      if (isOscar && isWin) return AWARD_TIERS[0];

      if (isGrammy && isWin && isSongCat) return AWARD_TIERS[1];

      if (isOscar && isNom) return AWARD_TIERS[2];

      if (isOtherCeremony && isWin) return AWARD_TIERS[3];

      if (isGrammy && isWin && !isSongCat) return AWARD_TIERS[4];

      if (isRazzie && isWin) return AWARD_TIERS[5];

      if (isOtherCeremony && isNom) return AWARD_TIERS[6];

      if (isGrammy && isNom && !isSongCat) return AWARD_TIERS[7];

      if (isRazzie && isNom) return AWARD_TIERS[9];



      return null;

    }



    const SCORE_SCALE = [

      { discard: '#0d0712', voter: '#1a1024', avg: '#351f47', final: '#4b2c66' },

      { discard: '#1f0813', voter: '#331223', avg: '#591e3c', final: '#75234d' },

      { discard: '#26080f', voter: '#471220', avg: '#7a1c36', final: '#9c2044' },

      { discard: '#2e090c', voter: '#59161b', avg: '#8f242c', final: '#b32b34' },

      { discard: '#2e1005', voter: '#5c240f', avg: '#8f3817', final: '#b5451b' },

      { discard: '#331a03', voter: '#63350a', avg: '#9c5412', final: '#bf6815' },

      { discard: '#292203', voter: '#54460b', avg: '#857014', final: '#a68c1a' },

      { discard: '#16240a', voter: '#2c4716', avg: '#487324', final: '#5a8f2e' },

      { discard: '#052414', voter: '#0d472b', avg: '#177547', final: '#1e945a' },

      { discard: '#051f26', voter: '#0d3f4d', avg: '#14667d', final: '#19809c' },

      { discard: '#040e29', voter: '#0b2259', avg: '#12388f', final: '#1847b5' },

    ];
