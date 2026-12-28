/* ======================= MÓDULO: ANOTAÇÕES (COMPLETO) ======================= */
const NOTES_ICON_CLIPBOARD = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clipboard-pen preview-icon"><path d="M16 4h2a2 2 0 0 1 2 2v2"/><path d="M21.34 15.664a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/><path d="M8 22H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>`;
const NOTES_ICON_X = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x preview-icon"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
const NOTES_ICON_PLUS = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus preview-icon"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`;
const NOTES_ICON_TRASH = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash preview-icon"><path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`;
const NOTES_ICON_BACK = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-left preview-icon"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>`;
const NOTES_ICON_MORE = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-ellipsis-vertical preview-icon"><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></svg>`;
const NOTES_ICON_LOCK = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
const NOTES_ICON_CHEVRON = `<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`;

const NOTE_TYPES = [
  { id: 'blank', label: 'Nota em Branco', color: '#ffffff', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>` },
  { id: 'criteria_cat', label: 'Critérios por Categoria', color: '#87ff95', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v16"/><path d="m16 12 2 2 4-4"/><path d="M22 6V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2h4.001A2 2 0 0 0 22 17v-1.344"/></svg>` },
  { id: 'criteria_all', label: 'Critérios Gerais', color: '#6fff59', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="m9 9.5 2 2 4-4"/></svg>` },
  { id: 'sheet_cat', label: 'Ficha por Categoria', color: '#ffe796', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v16"/><path d="M16 13h2"/><path d="M16 9h2"/><path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"/><path d="M6 13h2"/><path d="M6 9h2"/></svg>` },
  { id: 'sheet_all', label: 'Ficha Geral', color: '#ffb657', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/><path d="M8 11h8"/><path d="M8 7h6"/></svg>` }
];

const NOTE_CAT_META = [
  { key: 'filme', label: 'Filme', get icon() { return notesCatIcon('filmes'); }, aliases: ['filme','movie','film'] },
  { key: 'protagonista_masc', label: 'Protagonista Masculino', get icon() { return notesCatIcon('prot_masc'); }, aliases: ['protagonista_masc','prot_masc','protagonista masculino','prot. masc.'] },
  { key: 'protagonista_fem', label: 'Protagonista Feminina', get icon() { return notesCatIcon('prot_fem'); }, aliases: ['protagonista_fem','prot_fem','protagonista feminina','prot. fem.'] },
  { key: 'coadjuvante_masc', label: 'Coadjuvante Masculino', get icon() { return notesCatIcon('coad_masc'); }, aliases: ['coadjuvante_masc','coad_masc','coadjuvante masculino','coad. masc.'] },
  { key: 'coadjuvante_fem', label: 'Coadjuvante Feminina', get icon() { return notesCatIcon('coad_fem'); }, aliases: ['coadjuvante_fem','coad_fem','coadjuvante feminina','coad. fem.'] },
  { key: 'antagonista', label: 'Antagonista', get icon() { return notesCatIcon('antagonistas'); }, aliases: ['antagonista','antag','antag.'] },
  { key: 'cancao', label: 'Canção', get icon() { return notesCatIcon('cancoes'); }, aliases: ['cancao','canção','cancoes','canções','song','musica','música'] }
];

const NOTE_META_MAP = Object.fromEntries(NOTE_TYPES.map(t => [t.id, t]));
const NOTE_CAT_MAP = Object.fromEntries(NOTE_CAT_META.map(c => [c.key, c]));

const DEFAULT_CRITERIA_LIB = {
  filme: {
    gerais: [
      ['Impacto Emocional','Capacidade de gerar empatia, tensão, catarse ou reflexão no público.'],
      ['Originalidade e Criatividade','Inovação na proposta, fugindo de fórmulas repetitivas ou clichês fáceis.'],
      ['Coerência Interna','Fidelidade às regras, à lógica e ao tom estabelecidos pela própria obra.'],
      ['Relevância Temática','Força da mensagem, subtexto ou diálogo com questões humanas e culturais.'],
      ['Engajamento e Imersão','Capacidade de prender a atenção do início ao fim sem perder fôlego.'],
      ['Memorabilidade','Presença de cenas, falas ou imagens que permanecem após os créditos.'],
      ['Coragem Artística','Disposição para assumir riscos estéticos ou narrativos em vez do caminho seguro.'],
      ['Unidade de Visão','Sensação de que todos os departamentos trabalham a favor da mesma ideia central.'],
      ['Resolução e Desfecho','Pertinência e satisfação dramática do final em relação ao que foi construído.'],
      ['Longevidade','Potencial de continuar relevante e interessante em revisitas futuras.']
    ],
    tecnicos: [
      ['Estrutura de Roteiro','Equilíbrio entre atos, progressão de conflitos, pontos de virada e economia narrativa.'],
      ['Direção de Cena (Mise-en-scène)','Organização espacial de atores, objetos e câmera para contar a história visualmente.'],
      ['Montagem e Edição','Precisão nos cortes, continuidade, transições e controle de ritmo temporal.'],
      ['Fotografia e Iluminação','Uso técnico de luz, sombra, paleta de cores, contraste e profundidade de campo.'],
      ['Enquadramento e Movimento de Câmera','Composição dos planos e justificativa narrativa para travellings, zooms ou câmera fixa.'],
      ['Direção de Arte e Cenografia','Qualidade, escala e verossimilhança dos cenários, locações e objetos de cena.'],
      ['Figurino e Maquiagem','Caracterização física coerente com a época, classe social e arco psicológico.'],
      ['Desenho de Som','Construção de camadas sonoras, ambiência, foley e uso dramático do silêncio.'],
      ['Mixagem e Qualidade de Áudio','Clareza dos diálogos e equilíbrio entre vozes, efeitos e trilha sonora.'],
      ['Efeitos Visuais (VFX/SFX)','Integração orgânica de efeitos práticos ou digitais sem quebra de imersão.']
    ]
  },
  protagonista_masc: {
    gerais: [
      ['Arco de Transformação','Evolução perceptível do personagem ao longo da jornada.'],
      ['Sustentação Dramática','Capacidade de "carregar" o filme e manter o interesse do público.'],
      ['Carisma e Presença','Magnetismo em cena que prende o olhar mesmo em momentos de quietude.'],
      ['Empatia e Humanidade','Facilidade de gerar conexão com o público, mesmo com defeitos morais.'],
      ['Nuance Emocional','Equilíbrio entre força, vulnerabilidade e contradições internas.'],
      ['Verossimilhança','Sensação de autenticidade e verdade psicológica na composição do papel.'],
      ['Química com o Elenco','Troca genuína e naturalidade nas relações com pares, aliados e rivais.'],
      ['Adequação ao Gênero','Sintonia com a proposta do filme (drama, comédia, suspense, ação).'],
      ['Memorabilidade','Criação de trejeitos, falas ou cenas icônicas associadas ao personagem.'],
      ['Entrega nos Clímax','Força e credibilidade nos momentos de maior virada emocional ou física.']
    ],
    tecnicos: [
      ['Dicção e Projeção Vocal','Clareza na articulação das palavras sem perder naturalidade.'],
      ['Controle de Subtexto','Habilidade de comunicar o oposto ou além do que está escrito no roteiro.'],
      ['Microexpressões Faciais','Uso preciso do olhar e da musculatura facial para planos fechados (close-ups).'],
      ['Expressão Corporal e Postura','Alinhamento físico coerente com a idade, origem e estado mental do personagem.'],
      ['Timing Dramático/Cômico','Precisão milimétrica em pausas, respirações e tempo de resposta.'],
      ['Escuta Ativa','Capacidade de reagir com verdade às falas e ações dos colegas de cena.'],
      ['Continuidade de Atuação','Manutenção da consistência de voz, sotaque e energia entre cortes e cenas gravadas fora de ordem.'],
      ['Domínio de Marcação','Precisão espacial em relação à câmera, foco e iluminação sem parecer mecânico.'],
      ['Modulação Vocal','Variação intencional de timbre, volume e ritmo conforme a tensão da cena.'],
      ['Execução Física','Domínio técnico em coreografias, cenas de ação, dança ou esforço físico exigido pelo papel.']
    ]
  },
  protagonista_fem: {
    gerais: [
      ['Agência e Complexidade','Construção de uma personagem com motivações próprias, ativas e multifacetadas.'],
      ['Arco de Transformação','Evolução emocional, ética ou prática clara do início ao fim da obra.'],
      ['Sustentação do Ponto de Vista','Capacidade de conduzir o espectador pelo eixo central da narrativa.'],
      ['Presença e Magnetismo','Domínio de tela que sustenta tanto cenas íntimas quanto grandes sequências.'],
      ['Equilíbrio Emocional','Humanização da personagem sem cair em estereótipos de perfeição ou fragilidade excessiva.'],
      ['Profundidade e Subtexto','Riqueza de camadas internas que se revelam aos poucos durante o filme.'],
      ['Química Relacional','Verossimilhança e resposta orgânica nas interações com o restante do elenco.'],
      ['Coragem na Entrega','Disposição para expor vulnerabilidades, raiva ou ambiguidades sem vaidade.'],
      ['Coerência Tonal','Sintonia exata com o universo e o estilo estético do filme.'],
      ['Impacto Duradouro','Capacidade de marcar o imaginário do público após o término da sessão.']
    ],
    tecnicos: [
      ['Sutileza Facial e Olhar','Controle técnico das emoções diante de lentes fechadas, evitando exageros teatrais.'],
      ['Articulação e Ritmo Vocal','Clareza, cadência e respiração bem controladas em diálogos e monólogos.'],
      ['Prosódia e Sotaque','Precisão e naturalidade na manutenção de acentos, dialetos ou cadências específicas.'],
      ['Fisicalidade e Gestual','Uso intencional das mãos, ombros, caminhar e postura para traduzir a psicologia da personagem.'],
      ['Escuta e Reação','Qualidade técnica nas reações em silêncio durante a fala de outros atores.'],
      ['Timing de Cena','Controle exato de pausas, silêncios e transições emocionais dentro do plano.'],
      ['Consistência de Continuidade','Fidelidade emocional e física entre diferentes tomadas (takes) e ângulos.'],
      ['Adaptação à Lente e Luz','Consciência corporal para posicionar-se corretamente nas marcas técnicas da direção de fotografia.'],
      ['Economia de Gestos','Capacidade de transmitir grandes conflitos com o mínimo de movimento necessário.'],
      ['Domínio de Ação/Movimento','Precisão técnica em cenas de exigência física, musical ou coreografada.']
    ]
  },
  coadjuvante_masc: {
    gerais: [
      ['Impacto Proporcional','Capacidade de deixar uma marca forte com tempo de tela reduzido.'],
      ['Função Dramática','Clareza no papel que desempenha ao impulsionar, desafiar ou espelhar o protagonista.'],
      ['Individualidade','Sensação de que o personagem tem vida própria antes e depois de aparecer na tela.'],
      ['Ausência de Excesso','Noção de equilíbrio para somar à história sem roubar o foco desnecessariamente.'],
      ['Contraste de Energia','Oferta de uma dinâmica emocional distinta da dos protagonistas.'],
      ['Química de Suporte','Habilidade de elevar e dar ritmo às cenas dos colegas principais.'],
      ['Versatilidade Tonal','Capacidade de transitar entre leveza, tensão ou emoção quando exigido.'],
      ['Credibilidade Imediata','Poder de convencer rapidamente o público sobre quem é o personagem logo na primeira cena.'],
      ['Integração ao Universo','Pertencimento orgânico ao ambiente social ou fantástico da narrativa.'],
      ['Memorabilidade Pontual','Deixar pelo menos um momento ou diálogo marcante na memória do espectador.']
    ],
    tecnicos: [
      ['Economia de Meios','Transmitir história prévia (backstory) com poucos gestos, olhares e falas.'],
      ['Timing de Entrada e Saída','Precisão rítmica ao entrar e sair da cena sem quebrar o fluxo narrativo.'],
      ['Escuta de Apoio','Manter atenção plena e reações coerentes para dar base ao texto do protagonista.'],
      ['Caracterização Vocal','Criação de timbre, cadência ou dicção próprios que diferenciem o personagem.'],
      ['Composição Física','Postura, tiques sutis ou ritmo corporal bem definidos e mantidos com regularidade.'],
      ['Precisão em Cenas Curtas','Capacidade de atingir a nota emocional exata sem tempo para "aquecer" na cena.'],
      ['Controle de Escala','Adequar o tamanho da atuação à distância da câmera (plano geral vs. close).'],
      ['Naturalidade na Exposição','Entregar informações de roteiro (explicações) de forma fluida e sem soar artificial.'],
      ['Continuidade entre Aparições','Retomar exatamente a mesma energia e estado físico após longos intervalos sem aparecer.'],
      ['Sincronia de Grupo','Habilidade de trabalhar em cenas de diálogo cruzado ou ritmo rápido em conjunto.']
    ]
  },
  coadjuvante_fem: {
    gerais: [
      ['Tridimensionalidade Rápida','Construir uma personagem rica e humana em poucas sequências.'],
      ['Apoio Temático','Contribuir diretamente para aprofundar o conflito central do filme.'],
      ['Autonomia Dramática','Evitar que a personagem soe apenas como um acessório ou gatilho para o arco alheio.'],
      ['Equilíbrio de Cena','Somar força à narrativa sem desviar o eixo do filme de forma gratuita.'],
      ['Precisão Emocional','Entregar a emoção exata que a cena pede, sem subatuar nem exagerar.'],
      ['Química Relacional','Verossimilhança nos vínculos afetivos, familiares, profissionais ou de conflito.'],
      ['Presença Residual','Capacidade de fazer sua ausência ser sentida nas cenas em que não está.'],
      ['Autenticidade','Fuga de arquétipos gastos e clichês de personagens secundários.'],
      ['Harmonia de Elenco','Sintonia de tom e estilo com o restante dos atores.'],
      ['Força de Impacto','Deixar uma impressão emocional ou narrativa clara ao fim da jornada.']
    ],
    tecnicos: [
      ['Escuta e Reação em Segundo Plano','Qualidade na composição mesmo quando não é o foco principal do diálogo.'],
      ['Microexpressões Precisas','Transmissão rápida de intenções e segredos em cortes curtos.'],
      ['Modulação Vocal e Dicção','Clareza e variação tonal adequadas ao perfil e à cena.'],
      ['Economia Corporal','Uso cirúrgico de postura e gestos para sugerir passado e personalidade.'],
      ['Timing Dramático ou Cômico','Domínio exato do tempo de pausa e resposta em falas decisivas.'],
      ['Ajuste de Intensidade','Calibragem precisa da emoção entre planos abertos e planos fechados.'],
      ['Naturalidade na Fala','Capacidade de fazer diálogos funcionais ou expositivos soarem espontâneos.'],
      ['Consistência Técnica','Manutenção de sotaque, postura e energia ao longo de aparições espaçadas.'],
      ['Consciência Espacial','Posicionamento preciso no quadro para favorecer a composição coletiva da cena.'],
      ['Agilidade de Transição','Rapidez em mudar de registro emocional dentro de uma única sequência curta.']
    ]
  },
  antagonista: {
    gerais: [
      ['Motivação Crível','Razões internas sólidas e compreensíveis para suas ações, evitando o "mal gratuito".'],
      ['Peso Dramático e Ameaça','Capacidade real de gerar tensão, risco e obstáculo legítimo ao protagonista.'],
      ['Carisma ou Fascínio','Presença magnética que desperta interesse mesmo quando o público reprova suas atitudes.'],
      ['Espelhamento Temático','Forma como o personagem reflete o lado oposto ou a falha potencial do protagonista.'],
      ['Inteligência e Competência','Ser um oponente à altura, exigindo esforço genuíno para ser confrontado.'],
      ['Nuance Moral','Ambiguidade ou traços de humanidade que impedem uma caricatura rasa.'],
      ['Imprevisibilidade','Capacidade de surpreender o espectador mantendo coerência com sua própria lógica.'],
      ['Escalabilidade do Conflito','Crescimento progressivo da pressão que exerce ao longo do filme.'],
      ['Consistência Ideológica','Clareza e firmeza na visão de mundo que defende.'],
      ['Impacto Cultural/Memorabilidade','Força suficiente para permanecer na memória como um grande oponente.']
    ],
    tecnicos: [
      ['Controle de Tensão Vocal','Uso técnico de volume baixo, pausas longas ou variações bruscas para impor respeito.'],
      ['Dominância Espacial (Blocking)','Forma como ocupa o cenário, se aproxima ou invade o espaço dos demais atores.'],
      ['Firmeza e Direção do Olhar','Uso calculado da fixação visual para intimidar ou manipular em câmera.'],
      ['Economia de Movimento','Contenção física que amplia a sensação de perigo e autocontrole.'],
      ['Timing de Revelação','Precisão na hora de deixar cair a máscara ou revelar uma segunda intenção.'],
      ['Subtexto Ameaçador','Capacidade de fazer frases comuns ou educadas soarem hostis pela entonação.'],
      ['Construção de Contraste','Uso técnico de mudanças abruptas de ritmo (da calma à explosão, ou vice-versa).'],
      ['Postura e Autoridade Corporal','Alinhamento físico que sustenta poder sem depender apenas de gritos ou gestos amplos.'],
      ['Sincronia com Direção/Fotografia','Uso consciente de sombras, contraluz ou ângulos que reforçam a caracterização.'],
      ['Precisão em Cenas de Confronto','Controle rítmico e técnico nos duelos verbais ou físicos com o protagonista.']
    ]
  },
  cancao: {
    gerais: [
      ['Conexão com a Narrativa','Pertinência da letra e do clima em relação à história ou à cena em que toca.'],
      ['Ressonância Emocional','Capacidade de intensificar sentimentos como alegria, dor, esperança ou tensão.'],
      ['Originalidade Artística','Identidade própria, fugindo de fórmulas genéricas ou imitações óbvias.'],
      ['Força Poética da Letra','Qualidade literária, imagens fortes e clareza na mensagem transmitida.'],
      ['Memorabilidade','Facilidade com que a melodia ou o refrão permanecem na mente de forma orgânica.'],
      ['Impacto na Atmosfera','Poder de definir ou transformar completamente o tom da sequência audiovisual.'],
      ['Autenticidade de Entrega','Sensação de verdade e entrega na interpretação vocal.'],
      ['Coerência Estética','Adequação do gênero musical à época, ao cenário e à proposta do filme.'],
      ['Força do Clímax','Construção crescente que recompensa o ouvinte emocionalmente.'],
      ['Autonomia Fora da Tela','Capacidade de emocionar e fazer sentido quando ouvida isoladamente, sem as imagens.']
    ],
    tecnicos: [
      ['Estrutura Musical','Construção sólida de introdução, verso, pré-refrão, refrão, ponte e encerramento.'],
      ['Melodia e Harmonia','Qualidade das progressões de acordes, condução de vozes e riqueza harmônica.'],
      ['Métrica e Prosódia','Encaixe natural das sílabas e acentuações da letra sobre o ritmo e a melodia.'],
      ['Arranjo e Orquestração','Escolha de timbres, texturas e camadas instrumentais adequadas à dinâmica da faixa.'],
      ['Dinâmica de Intensidade','Controle técnico de volume e densidade sonora (suavidade vs. impacto).'],
      ['Afinação e Técnica Vocal','Controle de respiração, extensão, timbre e precisão interpretativa do cantor.'],
      ['Rima e Escrita Lírica','Qualidade técnica das rimas (internas/externas), ritmo das frases e ausência de preenchimentos forçados.'],
      ['Sincronia Audiovisual','Encaixe preciso dos cortes de edição e batidas dramáticas da cena com o andamento da música.'],
      ['Produção e Mixagem','Clareza, espacialidade (estéreo) e equilíbrio entre voz principal, coros e instrumentos.'],
      ['Masterização e Fidelidade Sonora','Consistência de volume, graves/agudos equilibrados e limpeza acústica para cinema e streaming.']
    ]
  }
};

const MONO_COLORS_24 = [
  ['Branco','#FFFFFF'],['Cinza','#808080'],['Preto','#000000'],['Marrom','#964B00'],
  ['Grená','#800020'],['Vermelho','#FF0000'],['Laranja','#FFA500'],['Amarelo','#FFFF00'],
  ['Oliva','#808000'],['Verde escuro','#006400'],['Verde claro','#90EE90'],['Aqua','#00FFFF'],
  ['Turquesa','#40E0D0'],['Azul marinho','#000080'],['Índigo','#4B0082'],['Azul claro','#ADD8E6'],
  ['Roxo','#800080'],['Magenta','#FF00FF'],['Rosa','#FFC0CB'],['Lilás','#C8A2C8'],
  ['Bege','#F5F5DC'],['Salmão','#FA8072'],['Pêssego','#FFDAB9'],['Dourado','#FFD700']
];

const TONAL_ONLY_KEYS = ['azul','verde','amarelo','laranja','vermelho','roxo','pb','ciano','rosa','magenta','dourado','colorido'];
const SPECIAL_ONLY_KEYS = ['arcoiris','pasteis','punk','fantasy','wicked','hp','piratas','narnia'];

const TONAL_PALETTES = {
  azul: { label: 'Azul', c10: ['#F0F8FF','#D0E8FF','#A3D2FF','#70B8FF','#3B9EFF','#0080FF','#0062CC','#004799','#002E66','#001733'], c20: ['#F5FAFF','#E3F2FF','#CCE6FF','#B3D9FF','#99CCFF','#80BFFF','#66B2FF','#4DA6FF','#3399FF','#1A8CFF','#0080FF','#0073E6','#0066CC','#0059B3','#004C99','#004080','#003366','#00264D','#001933','#000D1A'] },
  verde: { label: 'Verde', c10: ['#F0FFF4','#C6F6D5','#9AE6B4','#68D391','#48BB78','#2F855A','#276749','#1C4532','#122E21','#081710'], c20: ['#F2FFF6','#DCFCE7','#C2F8D5','#A7F3C2','#8BEDA9','#6EE792','#52DF7B','#38D366','#22C55E','#1CB053','#169B48','#12863E','#0E7234','#0B5E2B','#084B22','#063A1A','#042B13','#031E0D','#021308','#010A04'] },
  amarelo: { label: 'Amarelo', c10: ['#FFFFF0','#FEF9C3','#FEF08A','#FDE047','#FACC15','#EAB308','#CA8A04','#A16207','#713F12','#422006'], c20: ['#FFFFF5','#FFFDE0','#FFFAC2','#FFF69E','#FFF176','#FFEC4D','#FFE624','#FFD900','#F2C900','#E5B800','#D6A600','#C49300','#B08100','#9C6F00','#875D00','#704C00','#593B00','#422B00','#2E1D00','#1A1000'] },
  laranja: { label: 'Laranja', c10: ['#FFF7ED','#FFEDD5','#FED7AA','#FDBA74','#FB923C','#F97316','#EA580C','#C2410C','#9A3412','#431407'], c20: ['#FFF9F2','#FFF0DE','#FFE4C4','#FFD5A6','#FFC585','#FFB361','#FFA03D','#FF8C1A','#F97800','#E86B00','#D65E00','#C25100','#AD4500','#963A00','#803000','#692600','#521D00','#3D1500','#290D00','#170700'] },
  vermelho: { label: 'Vermelho', c10: ['#FFF5F5','#FED7D7','#FEB2B2','#FC8181','#F56565','#E53E3E','#C53030','#9B2C2C','#742A2A','#3B0A0A'], c20: ['#FFF5F5','#FFE3E3','#FFCCCC','#FFB3B3','#FF9999','#FF8080','#FF6666','#FF4D4D','#FF3333','#FF1A1A','#F20000','#D90000','#BF0000','#A60000','#8C0000','#730000','#590000','#400000','#260000','#140000'] },
  roxo: { label: 'Roxo', c10: ['#FAF5FF','#E9D8FD','#D6BCFA','#B794F4','#9F7AEA','#805AD5','#6B46C1','#553C9A','#44337A','#1E1035'], c20: ['#FBF7FF','#F2E6FF','#E5CCFF','#D6B3FF','#C699FF','#B580FF','#A366FF','#914DFF','#7F33FF','#6D1AFF','#5C00E6','#5200CC','#4700B3','#3D0099','#330080','#290066','#1F004D','#170038','#0F0024','#080014'] },
  pb: { label: 'P&B (Escala de Cinza)', c10: ['#FFFFFF','#E3E3E3','#C6C6C6','#AAAAAA','#8E8E8E','#717171','#555555','#393939','#1C1C1C','#000000'], c20: ['#FFFFFF','#F2F2F2','#E4E4E4','#D7D7D7','#C9C9C9','#BCBCBC','#AFAFAF','#A1A1A1','#949494','#878787','#787878','#6B6B6B','#5E5E5E','#505050','#434343','#363636','#282828','#1B1B1B','#0D0D0D','#000000'] },
  ciano: { label: 'Ciano', c10: ['#F0FFFF','#C4F8F8','#8CEEEE','#4DE0E0','#00D1D1','#00B3B3','#008F8F','#006B6B','#004747','#002424'], c20: ['#F2FFFF','#DBFFFF','#C2FFFF','#A6FFFF','#8AFFFF','#6BFFFF','#4DFFFF','#29FFFF','#00F5F5','#00DFDF','#00C7C7','#00B0B0','#009999','#008282','#006B6B','#005454','#003D3D','#002929','#001717','#000A0A'] },
  rosa: { label: 'Rosa', c10: ['#FFF5F7','#FED7E2','#FBB6CE','#F687B3','#ED64A6','#D53F8C','#B83280','#97266D','#702459','#3B0D2B'], c20: ['#FFF5F8','#FFE3EC','#FFCCE0','#FFB3D1','#FF99C2','#FF80B3','#FF66A3','#FF4D94','#F53685','#E02475','#CC1866','#B51258','#9E0E4B','#870A3F','#700733','#590528','#45031E','#330216','#21010E','#120007'] },
  magenta: { label: 'Magenta', c10: ['#FFF0FF','#FFC7FF','#FF94FF','#FF5CFF','#FF1FFF','#E600E6','#B800B8','#8A008A','#5C005C','#2E002E'], c20: ['#FFF5FF','#FFE0FF','#FFC7FF','#FFADFF','#FF94FF','#FF7AFF','#FF61FF','#FF47FF','#FF2EFF','#FF14FF','#F200F2','#D900D9','#BF00BF','#A600A6','#8C008C','#730073','#590059','#400040','#290029','#140014'] },
  dourado: { label: 'Dourado', c10: ['#FFFDF5','#FAF0CA','#F4DF95','#ECCB5E','#E2B429','#C99A14','#A67C00','#805E00','#594100','#332400'], c20: ['#FFFEF7','#FCF7E1','#F8EEC7','#F4E4AB','#EFD98D','#E9CD6E','#E2C04F','#DBB232','#D4A319','#C4930E','#B38408','#A17504','#8F6602','#7D5800','#6B4B00','#593D00','#473000','#362400','#241700','#140C00'] },
  colorido: { label: 'Colorido (Espectro)', c10: ['#FF2A5F','#FF6B35','#FFB800','#D4E600','#38D966','#00C9B7','#0099FF','#4D5BFF','#8F3BFF','#E024B8'], c20: ['#FF2442','#FF4D29','#FF771A','#FFA20D','#FFCC00','#E2E600','#A8E619','#66DE33','#26D15C','#00C48C','#00B8B8','#009EE0','#007BFF','#2954FF','#5933FF','#851FFF','#B01AFF','#D91AD9','#F21DA6','#FF2173'] },
  arcoiris: { label: 'Arco-íris', c10: ['#FF0000','#FF7F00','#FFFF00','#7FFF00','#00FF00','#00FFFF','#0000FF','#4B0082','#8F00FF','#FF00FF'], c20: ['#FF0000','#FF4000','#FF8000','#FFBF00','#FFFF00','#BFFF00','#80FF00','#40FF00','#00FF00','#00FF40','#00FF80','#00FFBF','#00FFFF','#00BFFF','#0080FF','#0040FF','#0000FF','#4B0082','#8F00FF','#FF00FF'] },
  pasteis: { label: 'Tons Pastéis', c10: ['#FFB3BA','#FFDFBA','#FFFFBA','#E2F0CB','#BAFFC9','#B5EAD7','#BAE1FF','#C7CEEA','#E0BBE4','#FFDFD3'], c20: ['#FFADAD','#FFC6B8','#FFD6A5','#FFE8B5','#FDFFB6','#E4FFBE','#CAFFBF','#B3F5D1','#9BF6FF','#A0E4FF','#A0C4FF','#B0B8FF','#BDB2FF','#D4B8FF','#FFC6FF','#FFB8E6','#FFC8DD','#FFAFCC','#FDE2E4','#FFF1E6'] },
  punk: { label: 'Punk', c10: ['#0A0A0A','#2B2B2B','#C0C0C0','#F5F5F5','#D90429','#FF0055','#FF1493','#FFE600','#39FF14','#7B2CBF'], c20: ['#050505','#1C1917','#333333','#71717A','#D4D4D8','#FAFAFA','#660708','#E50914','#FF0033','#FF007F','#FF1E90','#FF5400','#FAFF00','#39FF14','#4B5320','#00F5D4','#00BBF9','#3A0CA3','#7209B7','#B5179E'] },
  fantasy: { label: 'Fantasy (Alta Fantasia)', c10: ['#141124','#2B2D6E','#6A359C','#B388EB','#2EC4B6','#1B5E20','#D4AF37','#E07A5F','#9B1B30','#F4ECD8'], c20: ['#0F0E17','#1B1A33','#1E3A8A','#3B82F6','#93C5FD','#38BDF8','#2DD4BF','#065F46','#15803D','#84CC16','#EAB308','#B45309','#C2410C','#DC2626','#881337','#C026D3','#7E22CE','#C084FC','#CBD5E1','#FEF9C3'] },
  wicked: { label: 'Wicked', c10: ['#006B3C','#00A86B','#50C878','#121212','#4A154B','#FF69B4','#FFB7D5','#E0218A','#D4AF37','#FFF8FA'], c20: ['#013220','#006B3C','#009B77','#00A86B','#2ECC71','#88D8B0','#A8E6CF','#0D0D0D','#2C2C34','#3B0A45','#6A0DAD','#C8A2C8','#D81B60','#FF4081','#FF77B4','#FFA6C9','#FFD1E3','#E5B80B','#F3E5AB','#FFFFFF'] },
  hp: { label: 'Harry Potter', c10: ['#740001','#D3A625','#1A472A','#AAAAAA','#0E1A40','#946B2D','#ECB939','#372E29','#F5E6C4','#1C1D21'], c20: ['#740001','#AE0001','#D3A625','#EEBA30','#1A472A','#2A623D','#5D5D5D','#AAAAAA','#0E1A40','#222F5B','#946B2D','#B87333','#ECB939','#F0C75E','#372E29','#5C4033','#A2D2FF','#4A154B','#F3E5AB','#121212'] },
  piratas: { label: 'Piratas do Caribe', c10: ['#0D1117','#0F2C3E','#1F6E7A','#48A9A6','#4A321F','#7C4D2B','#D4AF37','#8B1E24','#D8C3A5','#A8B5B2'], c20: ['#0B0E11','#091E2C','#13384C','#1B4D5C','#267378','#3FA3A0','#88C9C3','#5A666B','#9FB1B3','#362214','#59371E','#82532F','#B5946B','#DFC9A6','#C99E28','#8C6239','#7A161B','#A6262C','#2D4030','#EDE6D6'] },
  narnia: { label: 'As Crônicas de Nárnia', c10: ['#F8FAFC','#A5D8FF','#3B6E8C','#CBD5E1','#D99B26','#B86B14','#8E1B20','#1E4D2B','#4E342E','#16213E'], c20: ['#FFFFFF','#E0F2FE','#BAE6FD','#7DD3FC','#2B5B78','#172A45','#CBD5E1','#64748B','#3E2723','#5D4037','#143D23','#235D3A','#4C9A2A','#F4C430','#D48C1C','#A85D0E','#991B1B','#6B1115','#FEF3C7','#0F172A'] }
};

function notesCatIcon(tabId) {
  const tab = SUB_TABS.find(t => t.id === tabId);
  return tab ? tab.icon : '';
}

function notesGetContrastColor(hex) {
  const h = String(hex || '#ffffff').replace('#','');
  if (h.length !== 6) return '#18181b';
  const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
  return ((0.299*r + 0.587*g + 0.114*b) / 255) > 0.58 ? '#18181b' : '#f8fafc';
}

/* ===== Grupo Artes ===== */
const ART_PALETTES = `
Cinema|Sépia de Nitrato|0D0D0D 262626 595959 A6A6A6 EAE6DF D4B483 8C6239 2C3E50 4A1C1C 3D4C3A|050505 141414 2B2B2B 454545 6B6B6B 8F8F8F BFBFBF E3DED4 F4F1EA E6C99C C9A063 9E733B 6E4B23 1B263B 364F6B 607D8B 3B1515 6E2C2C 2E3B2C 5C6E58
Cinema|Ouro Technicolor|121212 333333 C9A227 F2D16B 8C1C13 C0392B 1E3F66 3B7A57 F5E6CA 6E473B|0A0A0C 1C1F26 373E4C 5B6270 A8A9AD F7F1E1 E8D2A6 D4AF37 B58900 7A5C12 5E0B15 9E1B32 D63447 E7717D 0F2C59 2E5A88 1B4332 2D6A4F D9A066 5C3A21
Cinema|Concreto & Vague|1E2124 4F545C 9BA2A8 D8CFC4 C14436 2B5B84 D9A441 B5653B 7C8C58 E8E4D9|111315 2A2E33 4A4F55 737A82 A7AEB5 CFD4D8 EFECE6 DFD3C3 B8A390 8C6F56 A62C2B D1493B E88D67 1C3F60 34699A 7AA2C4 C8963E E3C16F 5D6B3E 8F9E6E
Cinema|Mostarda 70mm|1A1512 4A3222 8F5B34 C97A3D D9B24C 5B633C A32424 1E3D59 4F6D7A E8DEC8|0E0C0A 261E19 3E2E23 5C4033 825634 B86B35 E08E45 F2C14E D4B45A 8C7A3B 3D4529 5F6B42 7E8F5B 7A1717 B82929 12263A 224870 4B7B9D 9E9589 F0E6D2
Cinema|Neon VHS|0B0E17 1B2A4A 00F0FF FF007F 9B2BFF FF7A00 FFE600 00FF66 0F3D2E E0E6ED|05070D 10172A 1E2F52 0099CC 00E5FF 80F2FF 7A004B CC0066 FF3399 4B0082 8A2BE2 C77DFF FF5500 FF9900 FFD500 00331F 008040 00FF66 99FFCC F2F4F8
Cinema|Teal & Orange|070B10 122633 1F5666 3E92A3 E67E22 F39C12 2C3E50 7F8C8D D35400 EDF2F4|04070B 0B131B 14232E 1B3B4B 225769 2E7D8F 56B4C4 9ED8E1 EDF2F4 B8C4CC 7A868E 4A545C F8C471 F5A623 E67E22 D35400 9A3412 5E2129 3B28CC 10B981
Teatro|Mármore & Terracota|1E1916 4A3528 A0522D D97F54 E6D5B8 F4EFE6 2C4A5E 7D8C58 C9A227 6E6A65|14100E 2E221B 4A3528 734229 A0522D C46A3E E09165 F2B896 D8C7A8 EBE0CC F7F4ED B5AFA4 878077 59544E 1D3547 2E5673 5C87A1 5A693C 8C9E63 C9A227
Teatro|Vitral & Pergaminho|1A1614 3B2820 7A1C1C 1B3B6F 26532B C89B3C E8D8B5 6B4E71 8C6239 D9C5A0|0F0D0C 241D1A 3D2F28 5E4638 8C6B53 B59472 D6C1A3 EBE0CA 521111 7A1C1C A82A2A 102547 1B3B6F 2E5A9C 19381D 26532B 4A7C59 4F3557 7A5185 C89B3C
Teatro|Carvalho & Veludo|1C120C 422817 704224 8C1D18 C44536 1D4E3E 284B63 D4AF37 F2E8CF 736B60|120B07 291910 422817 5C3820 7A4C2C A36B43 C9956B 5E120F 8C1D18 BA2D25 D95B52 133328 1D4E3E 367862 1A3142 284B63 4A7491 B58D1B D4AF37 F2E8CF
Teatro|Cera & Carmesim|140B0E 3D0C11 78121E B8293D D9A74A F5D98E 1E2E42 523A28 EFE6D5 8C7A6B|0A0507 1F080C 3D0C11 5E0F19 851523 B8293D D65A6D 8F6824 B8862D D9A74A F0C66B FCE8B3 121E2B 1E2E42 365173 402C1E 694933 9C8775 D4C7B8 F5EFE6
Teatro|Gás & Mogno|0E0B0A 291A16 522B20 804E38 C98A4B F2C57C 2C3639 4F5D5E 8C2D2D DDD2C0|080605 17110F 291A16 3D241D 593326 784634 9E6346 C28359 DEAB68 F2C57C FCE3A4 1D2426 2C3639 435052 616F70 591C1C 8C2D2D A37E6B C7BAA5 EAE1D3
Teatro|Concreto & Holofote|0B0C0E 23262B 545961 9DA3AB ECEEF0 E63946 00B4D8 FFB703 2A9D8F 7209B7|050507 121417 23262B 3B4047 545961 787E87 9DA3AB C7CCD1 ECEEF0 A81B25 E63946 FF6B77 0077B6 00B4D8 90E0EF FB8500 FFB703 2A9D8F 560BAD 7209B7
Música|Pergaminho Gregoriano|1A1714 3D3229 6E5844 A68B6A D9C7A7 EFE8D8 4A2525 2A3B4C 5C664D B8860B|0E0C0A 1F1B17 362C24 4F4034 6E5844 8F7358 B09474 CCBA9A E3D5BC F4EFE4 3B1A1A 5E2B2B 8A453F 1E2B38 2F4559 536E82 434D38 627053 996E18 C99A2E
Música|Alaúde & Terracota|241712 543123 8C4B32 C2764F E6B88A F5E9D6 1F4A42 3B6E8C 8F2D3A C9A227|140D0A 2B1B15 47291E 693B2A 8C4B32 AD6240 CE8259 E3A978 F0CFA8 FAF2E3 163630 25594F 4B8579 24475E 3B6E8C 6D9BB5 6B1E28 9E3342 B08819 D9B443
Música|Cravo & Dourado|0D0A09 2E1E17 593524 8F1D21 C49B35 F2D37E 1B364A 3A5A40 E8DEC8 6E5E52|070505 1A110D 2E1E17 472B1E 633B27 875338 5E1114 8F1D21 BA3236 D96868 96731F C49B35 E0BA53 F5DB8E 102230 1B364A 345975 29422E 47694D F2EBDC
Música|Marfim & Porcelana|1C2229 434D59 8A95A1 CFD6DC F7F9FA C9B28B 9C7A54 7DA1B8 B88B8F E6D7B9|11151A 262D36 3F4854 5D6875 7F8A96 A5AFB8 C9D0D6 E6EAED F7F9FA F2EBDC E3D2B1 C9B28B AB8F63 876A44 5E8096 7DA1B8 ADC7D6 9C6D71 C29599 DEBCBF
Música|Nocturno & Carmim|0B0912 211A30 3E2B4F 6B1D2F A82840 D49A45 1A3A4A 4A6B78 C9C0B5 EFEAE1|050408 120E1C 211A30 342545 4E3766 70528C 47111E 6B1D2F 94253B C43B52 E07787 996B25 C48F3B E0B45C 0F242E 1A3A4A 2F596E 577A87 B5ABA0 F2EDE4
Música|Vinil & Sintetizador|0A0B10 1A1D29 333A4F FF2A85 00F0FF 7000FF FFB800 00E676 E6E8F0 FF5252|050608 10121A 1C202E 2D3347 4A526B 8F99B3 E6E8F0 9E0044 FF2A85 FF75B0 00919E 00F0FF 80F7FF 4700A3 7000FF A966FF FF8C00 FFB800 00B35C 00E676
Literatura|Papiro & Bronze|1E1712 4A3728 8C6A4A C9A679 E8D7BD F5EFE6 2B4C5E 8F3D2E 6E7854 B8933B|120D0A 291F18 423226 5E4735 7D5F46 9E7B5C BD9B78 D6BE9F E8D7BD F7F1E6 1D3542 2B4C5E 4A7287 6E2B1F 994333 C46952 525C3E 7A875E 9C7A2A CCAA4B
Literatura|Tinta & Cera|141110 362925 6B4E45 9E2A2B C49A3D 1B3B5A 2D523E D9CBB8 F0E8DC 5C4A61|0A0808 1C1716 302622 4A3A34 6B534B 8F7368 B59F94 D4C5B9 E8DED2 F5EFE6 6E1819 9E2A2B C74A4B 967223 C49A3D E3C168 142B42 244A70 213D2E 5C4A61
Literatura|Pena & Mármore|171618 3D383B 736B6E B0A7A4 EAE4DF 8C232C C9A243 264653 4A665A 6E4B3A|0E0D0F 211E20 383336 524C4F 70686B 8F8687 B0A7A4 CCC4C0 E3DCD7 F5F0EC 5E141B 8C232C BA454E 9E7C2B C9A243 E6C973 1B333D 2F5563 4A665A 6E4B3A
Literatura|Névoa & Rosa Seca|12161C 2E3745 5C6B7D 9EABB8 E3E7EB 8C3B4A C47B86 3A5448 C9A96E 59454E|0A0D12 1A2029 2B3542 3F4D5E 57677A 738396 94A2B3 B5C0CC D4DCE3 EFF2F5 612530 8C3B4A B05B69 CF8A95 293D34 3F5E50 618071 A6874E C9A96E 59454E
Literatura|Chumbo & Gabinete|0F1112 26292B 4A4E52 7B8085 B5B9BD E6E2DA 5E3A2E 8C624A 3E4A59 735C4F|08090A 17191A 26292B 383C40 4D5257 646A70 7D848A 99A0A6 B8BDC2 DCD9D0 EFECE4 3B231B 5E3A2E 825342 A6755D 2B3540 435263 5C6F82 665146 8F7768
Literatura|Papel & Pixel|111317 2B303A 646E7D B4BCC7 F4F5F7 E63946 2A9D8F E9C46A 457B9D F4A261|08090C 161920 262B35 3C4352 586173 7A8496 A1AAB8 C8CFD9 E6E9EE F7F8FA B81F2C E63946 FF7580 1D7369 2A9D8F 5CC4B7 D4A53B E9C46A 457B9D F4A261
Arquitetura|Calcário & Areia|241E19 544638 8C765C BFAA8B E3D4B8 F5EFE4 3B5F75 A65E3E 7D8563 D9C398|14100D 2B231D 45392F 615041 7F6A55 9E866D BAA285 D4C0A3 E8D9C0 F7F2E8 263F4F 3B5F75 5D879E 80452B A65E3E C9815D 5D6648 828C68 BFA67A DEC9A0
Arquitetura|Pedra & Rosácea|121317 2E3138 575B66 8A8E99 C7CAD1 1D3557 781A2C 3A5A40 D4A017 6B4C7A|0A0B0E 181A20 2A2D36 40444F 585D69 737885 9196A3 B0B5C0 CFD3DB EAECEF 102038 1D3557 355C8C 52101C 781A2C A62C43 263D2B 3A5A40 D4A017 6B4C7A
Arquitetura|Cúpula & Ocre|1F1712 4A3426 855A3C C48A47 E8C170 F5EBD6 2C5E63 8C2D25 6B685E A8A294|120D0A 291E17 423024 5E4432 7D5B42 9E7352 BF8E60 D9AF77 EBD0A4 FAF3E3 1D4045 2C5E63 4A878D 611C16 8C2D25 B8473D 524F47 757166 9C978B C4BFB3
Arquitetura|Ferro & Vidro|0D1114 232B30 414E57 687882 9BB0BD D9E4EB 3B4D45 7A5642 A67C52 F0F4F7|07090B 14191D 232B30 344047 475661 5D6F7D 768A99 93A7B5 B4C6D1 D9E4EB F0F4F7 26332D 3B4D45 587065 54392B 7A5642 A1765D 8C653E B5895C D9B38C
Arquitetura|Concreto Bauhaus|121212 3B3B3B 7A7A7A BDBDBD F2F0EB D62828 003049 F7B801 4F6367 8F8A7E|0A0A0A 1F1F1F 363636 4F4F4F 6B6B6B 878787 A6A6A6 C4C4C4 DEDCD5 F5F3ED 9E1A1A D62828 EB5E5E 001D2E 003049 1B5E80 D49A00 F7B801 4F6367 8F8A7E
Arquitetura|Titânio & Vidro Verde|0A0E12 1D262E 394854 657987 A8BAC7 EBF1F5 2A9D8F E07A5F 81B29A 4A5568|05070A 11171D 1F2933 31404D 465A69 5F7687 7C94A6 9EB4C4 C3D4E0 EBF1F5 1B6B61 2A9D8F 56C2B5 B85A40 E07A5F F2A48E 5C8A74 81B29A 364152 64748B
Dança|Terra & Ocre|1F140E 4A2B1D 80442B BA643E E39A68 F5DFC6 2E4A36 6E7840 9E2B25 D9A74A|120B08 291911 42271B 5E3624 7D472E 9E5A3A BF7049 DB8B5E EDB287 F7E3CC 1E3324 2E4A36 4A7055 525C2E 7D8A48 751C18 9E2B25 CC4B43 B08431 DEBA6F
Dança|Tule & Seda|241D26 4F4252 8F7C94 C9B8CC F7F2F5 E8C4C8 B8D0D9 D9C398 6E5D70 A88B8F|141017 2B232E 45394A 615266 806E85 A18FA6 C2B3C7 DDD3E0 F2ECF2 FAF7F9 CFA3A8 E8C4C8 F7DEE0 94B3BF B8D0D9 D9E8ED BD9F6A D9C398 5C4C5E 8F7377
Dança|Respiração & Argila|1A1715 3D3530 695A50 998475 C9B8AA EAE3DC 4D594B 8C5340 3B4D59 B58E6B|0E0C0B 211D1A 362F2A 4D433B 66584E 807063 9C8A7C B8A79A D4C7BC EDE7E1 364035 4D594B 6B7A69 66392B 8C5340 B3745E 28353D 3B4D59 597180 B58E6B
Dança|Cinza & Palco|0D0E10 24262B 474B54 757A85 B0B4BD E6E8EC 8C2D2D 2D4C6E 5C5346 D4A359|060708 15171A 24262B 353840 484D57 5E6470 777E8C 949BA8 B5BBC7 D8DCE3 F0F2F5 611C1C 8C2D2D BA4A4A 1E354D 2D4C6E 4A729E 453E34 706555 D4A359
Dança|Asfalto & Energia|0B0C0E 1E2126 3E444E 7D8591 ECEFF4 FF3B30 00D2FF FFD60A 9D4EDD 30D158|050608 121417 21242B 343A45 4D5563 6B7485 8E97A8 B5BCC9 DCE0E8 F5F7FA B81D13 FF3B30 FF7870 0090B8 00D2FF 70E8FF E0B400 FFD60A 9D4EDD 30D158
`.trim().split('\n').map((l, i) => {
  const [group, label, a, b] = l.trim().split('|');
  const hex = s => s.split(' ').map(h => '#' + h);
  TONAL_PALETTES['art' + i] = { label, c10: hex(a), c20: hex(b) };
  return { key: 'art' + i, group, label };
});
function notesArtOptions(current) {
  return [...new Set(ART_PALETTES.map(p => p.group))].map(g => `<optgroup label="${g}">${ART_PALETTES.filter(p => p.group === g).map(p => `<option value="${p.key}" ${current === p.key ? 'selected' : ''}>${p.label}</option>`).join('')}</optgroup>`).join('');
}

function notesRowBg(styleCfg, rowIdx, totalRows) {
  const s = styleCfg || { mode: 'intercalado', mono: '#FFFFFF', c1: '#F8FAFC', c2: '#E2E8F0', palette: 'pasteis' };
  if (s.mode === 'mono') return s.mono || '#FFFFFF';
  if (s.mode === 'tonal' || s.mode === 'especial' || s.mode === 'artes') {
    const p = TONAL_PALETTES[s.palette] || TONAL_PALETTES.pasteis;
    const arr = totalRows > 10 ? p.c20 : p.c10;
    return arr[rowIdx % arr.length];
  }
  return (rowIdx % 2 === 0) ? (s.c1 || '#F8FAFC') : (s.c2 || '#E2E8F0');
}

function notesMatchCat(item, catKey) {
  const meta = NOTE_CAT_MAP[catKey];
  if (!meta || !item) return false;
  const raw = String(item.category || item.cat || item.categoryId || item.tipo || '').trim().toLowerCase();
  if (!raw) return catKey === 'filme';
  return meta.aliases.some(a => raw === a || raw.includes(a));
}

function notesNorm(v) {
  return String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
}

// Em personagens e canções, o app guarda o "Filme de Origem" no campo originalTitle
function notesItemBelongsToFilm(item, filmTitle) {
  const origin = notesNorm(item && item.originalTitle);
  if (!origin || !filmTitle) return false;
  const film = (state.items || []).find(it => notesMatchCat(it, 'filme') && notesNorm(it.title) === notesNorm(filmTitle));
  return origin === notesNorm(filmTitle) || (!!film && origin === notesNorm(film.originalTitle));
}

function notesGetSlotKey(catKey, itemId) {
  return itemId ? `${catKey}::${itemId}` : catKey;
}

function notesGetStyleForKey(note, key) {
  if (!note.payload.styleByCat) note.payload.styleByCat = {};
  return note.payload.styleByCat[key] || note.payload.style || { mode: 'intercalado', mono: '#FFFFFF', c1: '#F8FAFC', c2: '#E2E8F0', palette: 'pasteis' };
}

function notesGetProfileForKey(note, key) {
  if (!note.payload.profileByCat) note.payload.profileByCat = {};
  return note.payload.profileByCat[key] || note.payload.profile || 'comentarista';
}

function notesBuildCriteriaRows(catKey, profile) {
  const lib = DEFAULT_CRITERIA_LIB[catKey] || DEFAULT_CRITERIA_LIB.filme;
  if (profile === 'critico') {
    return [
      ...lib.gerais.map(([name, desc], i) => ({ id: `g${i+1}`, group: 'GERAIS', num: i+1, name, desc, weight: 5, score: '' })),
      ...lib.tecnicos.map(([name, desc], i) => ({ id: `t${i+1}`, group: 'ESP', num: i+11, name, desc, weight: 5, score: '' }))
    ];
  }
  return lib.gerais.map(([name, desc], i) => ({ id: `g${i+1}`, group: 'GERAIS', num: i+1, name, desc, weight: 10, score: '' }));
}

function notesEmptySheet() {
  return { summary: '', tags: ['', '', ''], conviction: '', pros: '', cons: '', comparison: '', quote: '', timestamps: [['',''],['',''],['','']] };
}

const NOTES_COLOR_GROUPS = [["Vermelhos e Rosas", [["Vermelho", "FF0000"], ["Vermelho Escuro", "8B0000"], ["Carmesim", "DC143C"], ["Escarlate", "FF2400"], ["Vinho", "800020"], ["Bordô", "5E2129"], ["Rubi", "E0115F"], ["Salmão", "FA8072"], ["Coral", "FF7F50"], ["Rosa", "FFC0CB"], ["Rosa Claro", "FFB6C1"], ["Rosa Choque", "FF69B4"], ["Rosa Escuro", "FF1493"], ["Magenta", "FF00FF"], ["Fúcsia", "FF0090"], ["Pêssego", "FFDAB9"], ["Vermelho Tomate", "FF6347"], ["Vermelho Tijolo", "B22222"], ["Vermelho Cereja", "DE3163"], ["Vermelho Sangue", "660000"], ["Vermelho Ferrari", "FF2800"], ["Vermelho Carmim", "960018"], ["Vermelho Indiano", "CD5C5C"], ["Terracota", "E2725B"], ["Ferrugem Suave", "B7410E"], ["Salmão Claro", "FFA07A"], ["Salmão Escuro", "E9967A"], ["Coral Claro", "F08080"], ["Rosa Antigo", "DCAE96"], ["Rosa Queimado", "C08081"], ["Rosa Bebê", "F4C2C2"], ["Rosa Pastel", "FFD1DC"], ["Rosa Néon", "FF10F0"], ["Rosa Framboesa", "E30B5D"], ["Rosa Goiaba", "F19CBB"], ["Rosa Flamingo", "FC8EAC"]]], ["Laranjas e Amarelos", [["Laranja", "FFA500"], ["Laranja Escuro", "FF8C00"], ["Laranja Queimado", "CC5500"], ["Tangerina", "F28500"], ["Âmbar", "FFBF00"], ["Damasco", "FBCEB1"], ["Amarelo", "FFFF00"], ["Amarelo Claro", "FFFFE0"], ["Amarelo Canário", "FFEF00"], ["Dourado", "FFD700"], ["Mostarda", "FFDB58"], ["Ocre", "CC7722"], ["Creme", "FFFDD0"], ["Champagne", "F7E7CE"], ["Laranja Cenoura", "ED9121"], ["Laranja Abóbora", "FF7518"], ["Laranja Coral", "FF6F00"], ["Laranja Cobre", "DA8A67"], ["Laranja Mel", "EB9605"], ["Laranja Néon", "FF5F1F"], ["Calêndula", "EAA221"], ["Açafrão", "F4C430"], ["Manga", "FF8243"], ["Melão", "FDBCB4"], ["Amarelo Limão", "FFF44F"], ["Amarelo Gema", "FFCC00"], ["Amarelo Banana", "FFE135"], ["Amarelo Pastel", "FDFD96"], ["Amarelo Milho", "FBEC5D"], ["Amarelo Manteiga", "FFFACD"], ["Amarelo Palha", "E4D96F"], ["Amarelo Queimado", "E1A95F"], ["Amarelo Nápoles", "FADA5E"], ["Ouro Velho", "CFB53B"], ["Baunilha", "F3E5AB"], ["Amêndoa", "EFDECD"]]], ["Verdes", [["Verde", "008000"], ["Verde Claro", "90EE90"], ["Verde Limão", "32CD32"], ["Lima", "00FF00"], ["Verde Esmeralda", "50C878"], ["Verde Menta", "98FF98"], ["Verde Água", "00FA9A"], ["Verde Jade", "00A86B"], ["Verde Floresta", "228B22"], ["Verde Musgo", "8A9A5B"], ["Verde Oliva", "808000"], ["Verde Militar", "4B5320"], ["Verde Escuro", "006400"], ["Verde Petróleo", "005F6A"], ["Pistache", "93C572"], ["Sálvia", "BCB88A"], ["Verde Bandeira", "009C3B"], ["Verde Folha", "3B7A57"], ["Verde Pinheiro", "01796F"], ["Verde Grama", "7CFC00"], ["Verde Maçã", "8DB600"], ["Verde Abacate", "568203"], ["Verde Aspargo", "87A96B"], ["Verde Chá", "D0F0C0"], ["Verde Pastel", "77DD77"], ["Verde Neon", "39FF14"], ["Verde Trevo", "009E60"], ["Verde Malaquita", "0BDA51"], ["Verde Mar", "2E8B57"], ["Verde Eucalipto", "44D7A8"], ["Verde Louro", "A9BA9D"], ["Verde Samambaia", "4F7942"], ["Verde Garrafa", "006A4E"], ["Verde Caçador", "355E3B"], ["Verde Alecrim", "4E5B31"], ["Verde Cipreste", "545A2C"]]], ["Azuis e Cianos", [["Azul", "0000FF"], ["Azul Claro", "ADD8E6"], ["Azul Celeste", "87CEEB"], ["Azul Bebê", "89CFF0"], ["Ciano", "00FFFF"], ["Turquesa", "40E0D0"], ["Água-Marinha", "7FFFD4"], ["Azul Piscina", "00BFFF"], ["Azul Royal", "4169E1"], ["Azul Cobalto", "0047AB"], ["Azul Safira", "0F52BA"], ["Azul Aço", "4682B4"], ["Azul Marinho", "000080"], ["Azul Meia-Noite", "191970"], ["Índigo", "4B0082"], ["Azul Ardósia", "6A5ACD"], ["Azul Elétrico", "7DF9FF"], ["Azul Tiffany", "0ABAB5"], ["Azul Turquesa Escuro", "00CED1"], ["Azul Petróleo", "008080"], ["Azul Pavão", "005F73"], ["Azul Cerúleo", "007BA7"], ["Azul Dodger", "1E90FF"], ["Azul Centáurea", "6495ED"], ["Azul Denim", "1560BD"], ["Azul Jeans", "5DADEC"], ["Azul Horizonte", "6699CC"], ["Azul Pastel", "AEC6CF"], ["Azul Gelo", "B0E0E6"], ["Azul Céu Claro", "87CEFA"], ["Azul Ciano Escuro", "008B8B"], ["Azul Oceano", "0077BE"], ["Azul Oxford", "002147"], ["Azul Noite", "0C090A"], ["Azul Cadete", "5F9EA0"], ["Azul Pervinca", "CCCCFF"]]], ["Roxos e Violetas", [["Roxo", "800080"], ["Violeta", "EE82EE"], ["Lavanda", "E6E6FA"], ["Lilás", "C8A2C8"], ["Orquídea", "DA70D6"], ["Ametista", "9966CC"], ["Ameixa", "DDA0DD"], ["Berinjela", "614051"], ["Roxo Escuro", "4B006E"], ["Roxo Real", "7851A9"], ["Roxo Elétrico", "BF00FF"], ["Roxo Néon", "9457EB"], ["Roxo Uva", "6F2DA8"], ["Roxo Amora", "4D0F28"], ["Roxo Vinho", "5B0A91"], ["Violeta Escuro", "9400D3"], ["Violeta Azul", "8A2BE2"], ["Violeta Médio", "C71585"], ["Violeta Pastel", "CB99C9"], ["Lavanda Escura", "734F96"], ["Lavanda Azul", "967BB6"], ["Lilás Claro", "DCD0FF"], ["Lilás Suave", "D8BFD8"], ["Lilás Escuro", "9370DB"], ["Orquídea Escura", "9932CC"], ["Orquídea Média", "BA55D3"], ["Orquídea Pálida", "F984EF"], ["Íris", "5A4FCF"], ["Malva", "E0B0FF"], ["Malva Escura", "915F6D"], ["Jacarandá", "8F00FF"], ["Figo", "5C3A41"], ["Passas", "483248"], ["Roxo Sombra", "301934"], ["Púrpura", "9B26B6"], ["Púrpura Antiga", "702963"]]], ["Neutros, Marrons e Metálicos", [["Branco", "FFFFFF"], ["Branco Gelo", "F0F8FF"], ["Marfim", "FFFFF0"], ["Bege", "F5F5DC"], ["Areia", "C2B280"], ["Cáqui", "F0E68C"], ["Caramelo", "C68E17"], ["Marrom", "8B4513"], ["Chocolate", "D2691E"], ["Preto", "000000"], ["Off-White", "FAF9F6"], ["Branco Neve", "FFFAFA"], ["Cinza Claro", "D3D3D3"], ["Prata", "C0C0C0"], ["Cinza", "808080"], ["Cinza Chumbo", "708090"], ["Cinza Escuro", "505050"], ["Grafite", "383838"], ["Carvão", "36454F"], ["Ônix", "353839"], ["Preto Fosco", "28282B"], ["Pérola", "EAE0C8"], ["Linho", "FAF0E6"], ["Aveia", "D9CFC1"], ["Taupe", "483C32"], ["Camurça", "C19A6B"], ["Canela", "A0522D"], ["Castanho", "954535"], ["Café", "6F4E37"], ["Expresso", "3C280D"], ["Mogno", "420C09"], ["Sépias", "704214"], ["Bronze", "CD7F32"], ["Cobre", "B87333"], ["Latão", "B5A642"], ["Ouro Rosé", "B76E79"]]]];

const NOTES_ICON_GROUPS = [
  ['Triângulos e formas', /^(triangul|piramide|prisma|tetraedro|cone|delta|lambda|triforce|malha|circulo|quadrado|hexagono|estrela-de)/],
  ['Setas', /seta|curva|girar|mover|repetir|aleatorio|ejetar|avancar|voltar|retroceder|reproduzir|pausar/],
  ['Pessoas e comunicação', /usuario|sorriso|triste|neutro|aperto|cerebro|bebe|email|mensagem|telefone|ligacao|enviar|sino|compartilhar|arroba|megafone|curtir|coracao|olho/],
  ['Arquivos e escrita', /arquivo|pasta|livro|lapis|editar|salvar|copiar|prancheta|clipe|caneta|pena|pincel|negrito|italico|sublinhado|alinhar|justificar|aspas|jornal|biblioteca|album/],
  ['Mídia e música', /video|microfone|camera|imagem|volume|mudo|musica|fone|radio|filme|disco|alto-falante|tv|transmitir/],
  ['Natureza e clima', /sol|lua|nuvem|vento|raio|chama|gota|neve|onda|folha|flor|arvore|pinheiro|montanha|gato|cachorro|peixe|passaro|osso|melancia|termometro/],
  ['Tecnologia', /notebook|monitor|celular|tablet|wifi|bluetooth|bateria|processador|servidor|banco-de|codigo|terminal|git|robo|binario|satelite|radar|qr|rss/]
];

function notesLookColor(n, meta) { return (n && n.payload && n.payload.color) || meta.color; }
function notesLookStyle(n, meta) {
  const c = notesLookColor(n, meta);
  return `background:${c};color:${notesGetContrastColor(c)}`;
}
function notesLookIcon(n, meta) {
  const key = n && n.payload && n.payload.icon;
  return (key && typeof NOTE_ICON_LIB !== 'undefined' && NOTE_ICON_LIB[key]) || meta.icon;
}

function notesPopup(html) {
  notesClosePopup();
  const el = document.createElement('div');
  el.id = 'notes-popup';
  el.className = 'fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-4';
  el.innerHTML = `<div class="w-full max-w-lg max-h-[85vh] flex flex-col gap-3 bg-zinc-900 border border-zinc-700 rounded-2xl p-4 text-zinc-100">${html}</div>`;
  document.body.appendChild(el);
  return el;
}
function notesClosePopup() {
  const el = document.getElementById('notes-popup');
  if (el) el.remove();
}

const notesPopupHead = t => `<div class="flex justify-between items-center font-bold"><span>${t}</span><button onclick="notesClosePopup()">${NOTES_ICON_X}</button></div>`;

function notesPicked(typeId, catKey, id) {
  notesClosePopup();
  const n = notesStateInit().active;
  if (!n) return notesCreate(typeId, catKey, id);
  if (typeId === 'criteria_all' || typeId === 'sheet_all') n.filmOrigin = state.items.find(x => x.id === id).title;
  else n.itemId = id;
  notesScheduleAutoSave();
  renderNotesOverlay();
}

function notesPickFilm(typeId) {
  const films = (state.items || []).filter(it => notesMatchCat(it, 'filme')).sort((a, b) => String(a.title).localeCompare(String(b.title), 'pt-BR'));
  notesPopup(`${notesPopupHead('Escolha o filme')}
    <div class="overflow-y-auto space-y-1">${films.map(it => `<button onclick="notesPicked('${typeId}','filme','${it.id}')" class="w-full text-left px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm">${esc(it.title)}</button>`).join('') || '<p class="text-sm text-zinc-500">Nenhum filme cadastrado.</p>'}</div>`);
}

function notesPickItem(typeId, catKey) {
  const items = (state.items || []).filter(it => notesMatchCat(it, catKey))
    .sort((a, b) => String(a.title).localeCompare(String(b.title), 'pt-BR'));
  notesPopup(`${notesPopupHead('Escolha a categoria e o item')}
    <div class="flex flex-wrap gap-2">${NOTE_CAT_META.map(c => `<button title="${c.label}" onclick="notesPickItem('${typeId}','${c.key}')" class="w-10 h-10 rounded-full flex items-center justify-center ${c.key === catKey ? 'bg-amber-300 text-zinc-950' : 'bg-zinc-800'}">${c.icon}</button>`).join('')}</div>
    <div class="text-xs text-zinc-400">${NOTE_CAT_MAP[catKey].label}</div>
    <div class="overflow-y-auto space-y-1">${items.map(it => `<button onclick="notesPicked('${typeId}','${catKey}','${it.id}')" class="w-full text-left px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-sm">${esc(it.title)}${it.originalTitle ? `<span class="block text-[11px] text-zinc-400">${esc(it.originalTitle)}</span>` : ''}</button>`).join('') || '<p class="text-sm text-zinc-500">Nenhum item nesta categoria.</p>'}</div>`);
}

function notesSetLook(key, value) {
  const ns = notesStateInit();
  if (!ns.active || notesIsReadOnly()) return;
  const ed = document.getElementById('note-blank-editor');
  if (ed) ns.active.payload.html = ed.innerHTML;
  ns.active.payload[key] = value;
  notesClosePopup();
  renderNotesOverlay();
  notesScheduleAutoSave();
}

function notesIconGrid(query) {
  const q = notesNorm(query).replace(/-/g, ' ');
  const groups = {};
  Object.keys(NOTE_ICON_LIB).filter(k => k.replace(/-/g, ' ').includes(q)).forEach(k => {
    const g = NOTE_EMOJI_KEYS.has(k) ? 'Emojis e reações' : (NOTES_ICON_GROUPS.find(x => x[1].test(k)) || ['Objetos, lugares e interface'])[0];
    (groups[g] = groups[g] || []).push(k);
  });
  return Object.keys(groups).map(g => `<div class="text-[11px] font-bold uppercase text-zinc-500 pt-2 pb-1">${g}</div>
    <div class="flex flex-wrap gap-1.5">${groups[g].map(k => `<button title="${k.replace(/-/g, ' ')}" onclick="notesSetLook('icon','${k}')" class="w-10 h-10 rounded-lg bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center">${NOTE_ICON_LIB[k]}</button>`).join('')}</div>`).join('') || '<p class="text-sm text-zinc-500">Nenhum ícone encontrado.</p>';
}

function notesOpenLook(tab = 'icons') {
  if (notesIsReadOnly()) return;
  const tabBtn = (k, label) => `<button onclick="notesOpenLook('${k}')" class="flex-1 py-2 rounded-lg text-sm font-bold ${tab === k ? 'bg-amber-300 text-zinc-950' : 'bg-zinc-800'}">${label}</button>`;
  const body = tab === 'icons'
    ? `<input placeholder="Pesquisar ícone pelo nome..." oninput="document.getElementById('notes-icon-grid').innerHTML=notesIconGrid(this.value)" class="bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-2 text-sm">
       <div id="notes-icon-grid" class="overflow-y-auto">${notesIconGrid('')}</div>`
    : `<div class="overflow-y-auto">${NOTES_COLOR_GROUPS.map(([g, list]) => `<div class="text-[11px] font-bold uppercase text-zinc-500 pt-2 pb-1">${g}</div>
       <div class="grid grid-cols-12 gap-1.5">${list.map(([name, h]) => { return `<button title="${name}" onclick="notesSetLook('color','#${h}')" class="w-full aspect-square rounded-full border border-white/30" style="background:#${h}"></button>`; }).join('')}</div>`).join('')}</div>`;
  notesPopup(`${notesPopupHead('Ícone e cor')}<div class="flex gap-2">${tabBtn('icons', 'Ícones')}${tabBtn('colors', 'Cores')}</div>${body}`);
}

function notesUpdateTotal(slotKey) {
  const rows = notesStateInit().active.payload.criteriaByCat[slotKey] || [];
  const total = rows.reduce((s, r) => s + (parseFloat(r.score) || 0), 0);
  const el = document.getElementById('note-total');
  if (el) el.textContent = `Total: ${total.toFixed(1).replace(/\.0$/, '')} / 100`;
}

function notesStateInit() {
  if (!state.notes) {
    state.notes = {
      list: [], loaded: false, loading: false, search: '', sort: 'newest', voterFilter: 'ALL',
      trashMode: false, fabOpen: false, selectMode: false, selectedIds: [], active: null,
      activeCatTab: 'filme', activeSubItemId: '', expandedDesc: {}, menuOpen: false, subModal: null,
      lockPopup: '', saveStatus: '', saveTimer: null, pressTimer: null, styleDraftMode: 'intercalado'
    };
  }
  return state.notes;
}

function notesAuthObj() {
  return state.auth || { user: state.user, pin: state.pin, token: state.token };
}

function openNotesModal() {
  const ns = notesStateInit();
  state.modal = 'notes';
  ns.fabOpen = false; ns.menuOpen = false; ns.subModal = null; ns.lockPopup = '';
  if (!ns.loaded && !ns.loading) {
    ns.loading = true;
    google.script.run
      .withSuccessHandler(res => { ns.loading = false; ns.loaded = true; ns.list = (res && res.notes) ? res.notes : []; if (state.modal === 'notes') renderNotesOverlay(); })
      .withFailureHandler(err => { ns.loading = false; toast('Erro ao carregar anotações: ' + (err.message || err)); if (state.modal === 'notes') renderNotesOverlay(); })
      .apiGetNotes(notesAuthObj());
  }
  render(); renderNotesOverlay();
}

function closeNotesModal() {
  const ns = notesStateInit();
  clearTimeout(ns.saveTimer);
  ns.active = null; ns.subModal = null; ns.menuOpen = false; ns.lockPopup = ''; state.modal = null;
  const el = document.getElementById('notes-overlay');
  if (el) el.remove();
  render();
}

function notesBackToList() {
  const ns = notesStateInit();
  clearTimeout(ns.saveTimer);
  ns.active = null; ns.subModal = null; ns.menuOpen = false; ns.lockPopup = '';
  renderNotesOverlay();
}

function notesCreate(typeId, pickedCat, itemId) {
  const ns = notesStateInit();
  if ((typeId === 'criteria_cat' || typeId === 'sheet_cat') && !itemId) { ns.fabOpen = false; renderNotesOverlay(); notesPickItem(typeId, 'filme'); return; }
  if ((typeId === 'criteria_all' || typeId === 'sheet_all') && !itemId) { ns.fabOpen = false; renderNotesOverlay(); notesPickFilm(typeId); return; }
  const catSel = pickedCat || 'filme';
  ns.fabOpen = false;
  const isAll = (typeId === 'criteria_all' || typeId === 'sheet_all');
  const isSheet = (typeId === 'sheet_cat' || typeId === 'sheet_all');
  const payload = {
    html: '',
    style: { mode: 'intercalado', mono: '#FFFFFF', c1: '#F8FAFC', c2: '#E2E8F0', palette: 'pasteis' },
    styleByCat: {},
    profileByCat: {},
    criteriaByCat: {},
    sheetByCat: {}
  };
  if (isAll) {
    NOTE_CAT_META.forEach(c => {
      payload.profileByCat[c.key] = 'comentarista';
      payload.criteriaByCat[c.key] = notesBuildCriteriaRows(c.key, 'comentarista');
      if (isSheet) payload.sheetByCat[c.key] = notesEmptySheet();
    });
  } else {
    payload.profileByCat[catSel] = 'comentarista';
    payload.criteriaByCat[catSel] = notesBuildCriteriaRows(catSel, 'comentarista');
    if (isSheet) payload.sheetByCat[catSel] = notesEmptySheet();
  }
  ns.active = { id: null, owner: state.user.name, type: typeId, title: typeId === 'blank' ? '' : (isAll ? 'Avaliação dos concorrentes por ' : 'Avaliação de ') + ((state.items.find(x => x.id === itemId) || {}).title || ''), categoryId: catSel, itemId: isAll ? '' : (itemId || ''), filmOrigin: isAll ? ((state.items.find(x => x.id === itemId) || {}).title || '') : '', payload, updatedAt: new Date().toISOString() };
  ns.activeCatTab = catSel; ns.activeSubItemId = ''; ns.expandedDesc = {}; ns.saveStatus = 'Não salvo';
  renderNotesOverlay();
}

function notesOpenEdit(id) {
  const ns = notesStateInit();
  if (ns.longPressed) { ns.longPressed = false; return; }
  const found = ns.list.find(n => n.id === id);
  if (!found) return;
  if (ns.selectMode) { notesToggleSelect(id); return; }
  ns.active = JSON.parse(JSON.stringify(found));
  if (!ns.active.payload) ns.active.payload = {};
  if (!ns.active.payload.criteriaByCat) ns.active.payload.criteriaByCat = {};
  if (!ns.active.payload.sheetByCat) ns.active.payload.sheetByCat = {};
  if (!ns.active.payload.profileByCat) ns.active.payload.profileByCat = {};
  if (!ns.active.payload.styleByCat) ns.active.payload.styleByCat = {};
  ns.activeCatTab = ns.active.categoryId || 'filme';
  ns.activeSubItemId = '';
  ns.expandedDesc = {}; ns.menuOpen = false; ns.subModal = null; ns.lockPopup = ''; ns.saveStatus = 'Salvo';
  renderNotesOverlay();
}

function notesIsReadOnly() {
  const ns = notesStateInit();
  if (!ns.active || ns.active.deletedAt) return true;
  return (state.user.role === 'admin' && ns.active.owner !== state.user.name);
}

function notesScheduleAutoSave() {
  const ns = notesStateInit();
  if (notesIsReadOnly()) return;
  ns.saveStatus = 'Aguardando salvamento...';
  const stEl = document.getElementById('note-save-status');
  if (stEl) stEl.textContent = ns.saveStatus;
  clearTimeout(ns.saveTimer);
  ns.saveTimer = setTimeout(() => notesSaveNow(), 2000);
}

function notesSaveNow() {
  const ns = notesStateInit();
  if (!ns.active || notesIsReadOnly()) return;
  clearTimeout(ns.saveTimer);
  if (ns.active.type === 'blank') {
    const ed = document.getElementById('note-blank-editor');
    if (ed) ns.active.payload.html = ed.innerHTML;
  }
  if (!ns.active.id) ns.active.id = nxUid();
  ns.saveStatus = 'Salvando...';
  const stEl = document.getElementById('note-save-status');
  if (stEl) stEl.textContent = ns.saveStatus;
  google.script.run
    .withSuccessHandler(res => {
      if (ns.active && res && res.id && ns.active.id === res.id) { ns.active.id = res.id; ns.active.updatedAt = res.updatedAt; }
      if (res && res.notes) ns.list = res.notes;
      ns.saveStatus = 'Salvo';
      const s2 = document.getElementById('note-save-status');
      if (s2) s2.textContent = 'Salvo';
    })
    .withFailureHandler(err => {
      const msg = (err && err.message) ? err.message : String(err);
      ns.saveStatus = 'Erro ao salvar';
      const s2 = document.getElementById('note-save-status');
      if (s2) s2.textContent = 'Erro ao salvar';
      toast('Erro ao salvar: ' + msg);
      console.error('[Anotações] apiSaveNote:', err);
    })
    .apiSaveNote(notesAuthObj(), ns.active);
}

function notesToggleSelect(id) {
  const ns = notesStateInit();
  const idx = ns.selectedIds.indexOf(id);
  if (idx >= 0) ns.selectedIds.splice(idx, 1); else ns.selectedIds.push(id);
  if (ns.selectedIds.length === 0) ns.selectMode = false;
  renderNotesOverlay();
}

function notesStartPress(id) {
  const ns = notesStateInit();
  clearTimeout(ns.pressTimer);
  ns.longPressed = false;
  ns.pressTimer = setTimeout(() => { ns.longPressed = true; ns.selectMode = true; if (!ns.selectedIds.includes(id)) ns.selectedIds.push(id); renderNotesOverlay(); }, 550);
}
function notesCancelPress() { clearTimeout(notesStateInit().pressTimer); }

function notesTrashAction(ids) {
  const ns = notesStateInit(); if (!ids.length) return;
  google.script.run.withSuccessHandler(res => { ns.list = (res && res.notes) || []; ns.selectedIds = []; ns.selectMode = false; renderNotesOverlay(); }).apiTrashNotes(notesAuthObj(), ids);
}
function notesRestoreAction(ids) {
  const ns = notesStateInit(); if (!ids.length) return;
  google.script.run.withSuccessHandler(res => { ns.list = (res && res.notes) || []; ns.selectedIds = []; ns.selectMode = false; renderNotesOverlay(); }).apiRestoreNotes(notesAuthObj(), ids);
}
function notesDeleteForeverAction(ids, confirmed) {
  const ns = notesStateInit(); if (!ids.length) return;
  if (!confirmed) {
    const list = [...ids];
    const box = notesPopup(`
      <h3 class="font-bold text-base text-white">Apagar definitivamente?</h3>
      <p class="text-sm text-zinc-400">Você vai remover ${list.length} anotação(ões) da lixeira. Essa ação não pode ser desfeita.</p>
      <div class="flex justify-end gap-2">
        <button data-no class="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-200 text-sm">Cancelar</button>
        <button data-yes class="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-bold">Apagar para sempre</button>
      </div>`);
    box.querySelector('[data-no]').onclick = notesClosePopup;
    box.querySelector('[data-yes]').onclick = () => { notesClosePopup(); notesDeleteForeverAction(list, true); };
    return;
  }
  google.script.run.withSuccessHandler(res => { ns.list = (res && res.notes) || []; ns.selectedIds = []; ns.selectMode = false; renderNotesOverlay(); }).apiDeleteNotesForever(notesAuthObj(), ids);
}

function notesCurrentCatKey() {
  const ns = notesStateInit();
  if (!ns.active) return 'filme';
  return (ns.active.type === 'criteria_all' || ns.active.type === 'sheet_all') ? (ns.activeCatTab || 'filme') : (ns.active.categoryId || 'filme');
}

function notesCurrentSlotKey() {
  const ns = notesStateInit();
  const catKey = notesCurrentCatKey();
  const isAll = ns.active && (ns.active.type === 'criteria_all' || ns.active.type === 'sheet_all');
  if (isAll && ns.activeSubItemId) return notesGetSlotKey(catKey, ns.activeSubItemId);
  return catKey;
}

function notesHasAnyScore(slotKey) {
  const ns = notesStateInit();
  const rows = (ns.active && ns.active.payload && ns.active.payload.criteriaByCat && ns.active.payload.criteriaByCat[slotKey]) || [];
  return rows.some(r => r.score !== '' && r.score !== null && r.score !== undefined);
}

function notesSetProfile(profile) {
  const ns = notesStateInit();
  if (notesIsReadOnly()) return;
  const catKey = notesCurrentCatKey();
  const slotKey = notesCurrentSlotKey();
  const current = notesGetProfileForKey(ns.active, slotKey);
  if (profile === current) return;
  if (notesHasAnyScore(slotKey)) {
    ns.lockPopup = 'Só é possível alterar o tipo de avaliação e o número de critérios se não houver notas atribuídas nesta avaliação.';
    renderNotesOverlay();
    return;
  }
  if (!ns.active.payload.profileByCat) ns.active.payload.profileByCat = {};
  ns.active.payload.profileByCat[slotKey] = profile;
  ns.active.payload.criteriaByCat[slotKey] = notesBuildCriteriaRows(catKey, profile);
  notesScheduleAutoSave();
  renderNotesOverlay();
}

function notesToggleDesc(id) {
  const ns = notesStateInit();
  ns.expandedDesc[id] = !ns.expandedDesc[id];
  const dEl = document.getElementById('note-desc-' + id);
  const bEl = document.getElementById('note-chev-' + id);
  if (dEl) dEl.classList.toggle('hidden', !ns.expandedDesc[id]);
  if (bEl) bEl.style.transform = ns.expandedDesc[id] ? 'rotate(180deg)' : 'rotate(0deg)';
}

let notesRange = null;
document.addEventListener('selectionchange', () => {
  const ed = document.getElementById('note-blank-editor');
  const sel = window.getSelection();
  if (ed && sel.rangeCount && ed.contains(sel.anchorNode)) notesRange = sel.getRangeAt(0).cloneRange();
});

function notesFmt(cmd, val = null) {
  const ed = document.getElementById('note-blank-editor');
  if (!ed || notesIsReadOnly()) return;
  ed.focus();
  if (notesRange && ed.contains(notesRange.commonAncestorContainer)) {
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(notesRange);
  }
  document.execCommand('styleWithCSS', false, cmd === 'foreColor' || cmd === 'hiliteColor');
  document.execCommand(cmd, false, val);
  notesStateInit().active.payload.html = ed.innerHTML;
  notesScheduleAutoSave();
}

function notesAddTimestamp(slotKey) {
  const ns = notesStateInit();
  if (notesIsReadOnly()) return;
  const s = ns.active.payload.sheetByCat[slotKey];
  if (!s) return;
  if (!Array.isArray(s.timestamps)) s.timestamps = [['',''],['',''],['','']];
  if (s.timestamps.length >= 10) return;
  s.timestamps.push(['', '']);
  notesScheduleAutoSave();
  renderNotesOverlay();
}

function renderNotesMirrorCard(item) {
  if (!item) return '';
  const isSong = item.category === 'cancoes';
  return `
    <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-3 sm:p-4">
      <div class="flex ${isSong ? 'flex-col sm:flex-row' : ''} items-start gap-2.5 sm:gap-3.5">
        ${isSong ? `<div class="w-full sm:w-64 shrink-0">${renderMedia(item, 'full')}</div>` : renderMedia(item)}
        <div class="flex-1 min-w-0 space-y-1.5 sm:space-y-2">
          <div>
            <h3 class="font-bold text-sm sm:text-base text-white truncate">${esc(item.title)}</h3>
            ${isSong && item.originalSongTitle ? `<p class="text-[11px] sm:text-xs text-zinc-300 italic truncate">${esc(item.originalSongTitle)}</p>` : ''}
            ${item.originalTitle ? `<p class="text-[11px] sm:text-xs text-zinc-400 truncate">${esc(item.originalTitle)}</p>` : ''}
          </div>
          ${renderMetaBadges(item)}
        </div>
      </div>
    </div>`;
}

function renderNotesOverlay() {
  const ns = notesStateInit();
  let root = document.getElementById('notes-overlay');
  if (!root) {
    root = document.createElement('div');
    root.id = 'notes-overlay';
    root.className = 'fixed inset-0 z-[70] bg-zinc-950/95 backdrop-blur-sm flex flex-col overflow-hidden';
    document.body.appendChild(root);
  }
  const scroller = root.querySelector('[data-notes-scroll]');
  const prevTop = scroller ? scroller.scrollTop : 0;
  root.innerHTML = ns.active ? renderNotesEditorHtml() : renderNotesListHtml();
  const nextScroller = root.querySelector('[data-notes-scroll]');
  if (nextScroller && prevTop) nextScroller.scrollTop = prevTop;
}

const NOTES_VIEWS = [
  ['list1', 'Lista (1 coluna)', 'grid-cols-1'],
  ['list2', 'Lista (2 colunas)', 'grid-cols-1 md:grid-cols-2'],
  ['list3', 'Lista (3 colunas)', 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3'],
  ['iconS', 'Ícones pequenos', 'grid-cols-4 md:grid-cols-6 xl:grid-cols-10'],
  ['iconM', 'Ícones médios', 'grid-cols-3 md:grid-cols-4 xl:grid-cols-7'],
  ['iconL', 'Ícones grandes', 'grid-cols-2 md:grid-cols-3 xl:grid-cols-5']
];

function notesPref(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, value);
  } catch (e) {}
  return null;
}

function notesSet(key, value) {
  const ns = notesStateInit();
  ns[key] = value;
  if (key === 'view') notesPref('notesView', value);
  if (key === 'sideOpen') notesPref('notesSide', value ? '1' : '0');
  if (key === 'groupFilter' || key === 'typeFilter' || key === 'catFilter' || key === 'trashMode') { ns.selectMode = false; ns.selectedIds = []; }
  renderNotesOverlay();
}

function notesTopTrash() {
  const ns = notesStateInit();
  if (!ns.selectedIds.length) { ns.selectMode = !ns.selectMode; renderNotesOverlay(); return; }
  if (ns.trashMode) notesDeleteForeverAction(ns.selectedIds);
  else notesTrashAction(ns.selectedIds);
}

const notesLine = (body, size = 16) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="shrink-0">${body}</svg>`;
const notesP = d => `<path d="${d}"/>`;
const SIDE_ICONS = {
  down: notesP('m6 9 6 6 6-6'), up: notesP('m18 15-6-6-6 6'),
  panel: '<rect width="18" height="18" x="3" y="3" rx="2"/>' + notesP('M15 3v18') + notesP('m10 15-3-3 3-3'),
  view: notesP('M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0') + '<circle cx="12" cy="12" r="3"/>',
  type: notesP('M10 8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 16 14v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z') + notesP('M10 8v5a1 1 0 0 0 1 1h5') + notesP('M8 4a2 2 0 0 1 2-2h6a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 22 8v6a2 2 0 0 1-2 2') + notesP('M16 2v5a1 1 0 0 0 1 1h5'),
  only: notesP('M13.054 18.946a11 11 0 0 1-2.11 0M13.054 5.054a11 11 0 0 0-2.11-.001M17.072 6.274a11 11 0 0 1 1.753 1.173M18.825 16.552a11 11 0 0 1-1.753 1.174M2.514 13.303a11 11 0 0 1-.452-.954 1 1 0 0 1 0-.697 11 11 0 0 1 .45-.955M21.485 10.697a11 11 0 0 1 .453.955 1 1 0 0 1 0 .697 11 11 0 0 1-.453.954M5.173 7.448a11 11 0 0 1 1.753-1.174M6.926 17.726a11 11 0 0 1-1.753-1.174') + '<circle cx="12" cy="12" r="3"/>'
};

function notesToggleSection(key) {
  const ns = notesStateInit();
  ns.openSec[key] = !ns.openSec[key];
  renderNotesOverlay();
}

function notesSelectAll() {
  const ns = notesStateInit();
  ns.selectedIds = [...(ns.visibleIds || [])];
  renderNotesOverlay();
}

function renderNotesSidebar(ns) {
  const open = ns.sideOpen;
  if (!ns.openSec) ns.openSec = {};
  const opt = (on, action, label) => `<button onclick="${action}" class="w-full text-left px-2 py-1.5 rounded-lg text-xs flex items-center gap-2 ${on ? 'bg-zinc-800 text-amber-300 font-bold' : 'text-zinc-300 hover:bg-zinc-800'}">${label}</button>`;
  const dot = on => on ? '◉' : '○';
  const section = (key, title, body) => `
    <button onclick="notesToggleSection('${key}')" aria-expanded="${!!ns.openSec[key]}" class="w-full flex items-center gap-2 px-2 py-2 mt-1 rounded-lg text-xs font-bold text-zinc-200 hover:bg-zinc-800">
      ${notesLine(SIDE_ICONS[key])}<span class="flex-1 text-left">${title}</span>${notesLine(ns.openSec[key] ? SIDE_ICONS.up : SIDE_ICONS.down)}
    </button>
    ${ns.openSec[key] ? `<div class="pl-3">${body}</div>` : ''}`;
  const radios = (list, current, key) => list.map(([v, label]) => opt(current === v, `notesSet('${key}','${v}')`, `<span>${dot(current === v)}</span>${label}`)).join('');
  return `
    <aside class="${open ? 'w-56' : 'w-12'} shrink-0 border-r border-zinc-800 bg-zinc-900/60 overflow-y-auto p-2">
      <button onclick="notesSet('sideOpen', ${!open})" title="${open ? 'Recolher' : 'Expandir'}" class="w-8 h-8 rounded-lg text-zinc-300 hover:bg-zinc-800 flex items-center justify-center" style="${open ? '' : 'transform:scaleX(-1)'}">${notesLine(SIDE_ICONS.panel, 18)}</button>
      ${open ? `
        ${nxSidebar(ns)}
        ${section('view', 'Visualizar', radios(NOTES_VIEWS.map(v => [v[0], v[1]]), ns.view, 'view'))}
        ${section('type', 'Tipo de nota', radios([['ALL', 'Todos'], ...NOTE_TYPES.map(t => [t.id, t.label])], ns.typeFilter || 'ALL', 'typeFilter'))}
        ${section('only', 'Mostrar apenas', radios([['ALL', 'Todos'], ...NOTE_CAT_META.map(c => [c.key, c.label])], ns.catFilter, 'catFilter'))}
        <div class="mt-3 pt-2 border-t border-zinc-800">
          ${opt(ns.trashMode, `notesSet('trashMode', ${!ns.trashMode})`, `${NOTES_ICON_TRASH}${ns.trashMode ? 'Voltar às notas' : 'Lixeira'}`)}
        </div>` : ''}
    </aside>`;
}

function renderNotesListHtml() {
  const ns = notesStateInit();
  const isAdmin = state.user.role === 'admin';
  if (!ns.view) ns.view = notesPref('notesView') || 'list1';
  if (!ns.catFilter) ns.catFilter = 'ALL';
  if (!ns.typeFilter) ns.typeFilter = 'ALL';
  if (ns.sideOpen === undefined) ns.sideOpen = notesPref('notesSide') !== '0' && window.innerWidth >= 640;
  const view = NOTES_VIEWS.find(v => v[0] === ns.view) || NOTES_VIEWS[0];
  const isIcon = ns.view.indexOf('icon') === 0;
  const iconZoom = { iconS: 1.4, iconM: 2.2, iconL: 3.4 }[ns.view] || 1;
  const voters = [...new Set(ns.list.map(n => n.owner).filter(Boolean))];
  let items = ns.list.filter(n => ns.trashMode ? !!n.deletedAt : !n.deletedAt);
  if (isAdmin && ns.voterFilter !== 'ALL') items = items.filter(n => [].concat(ns.voterFilter).includes(n.owner));
  if (ns.catFilter !== 'ALL') items = items.filter(n => n.type === 'criteria_all' || n.type === 'sheet_all' || (n.type !== 'blank' && n.categoryId === ns.catFilter));
  if (ns.groupFilter && !ns.trashMode) items = items.filter(n => nxInGroup(ns.groupFilter, n.id));
  if (ns.typeFilter !== 'ALL') items = items.filter(n => n.type === ns.typeFilter);
  const q = String(ns.search || '').trim().toLowerCase();
  if (q) items = items.filter(n => String(n.title || (NOTE_META_MAP[n.type]||{}).label || '').toLowerCase().includes(q));
  if (ns.sort === 'alpha_asc') items.sort((a,b) => (a.title||'').localeCompare(b.title||'','pt-BR'));
  else if (ns.sort === 'alpha_desc') items.sort((a,b) => (b.title||'').localeCompare(a.title||'','pt-BR'));
  else if (ns.sort === 'oldest') items.sort((a,b) => new Date(a.createdAt) - new Date(b.createdAt));
  else items.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));

  ns.visibleIds = items.map(i => i.id);
  return `
    <div class="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900">
      <div class="flex items-center gap-2 font-bold text-zinc-100">
        <span class="p-1.5 rounded-lg text-zinc-950" style="background:#fffeb3">${NOTES_ICON_CLIPBOARD}</span>
        <span>${ns.trashMode ? 'Lixeira (7 dias)' : 'Anotações'}</span>
      </div>
      <button onclick="closeNotesModal()" class="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800" title="Fechar">${NOTES_ICON_X}</button>
    </div>

    <div class="px-4 py-3 border-b border-zinc-800 flex flex-wrap items-center gap-2 bg-zinc-900/60">
      <input type="text" placeholder="Pesquisar pelo título..." value="${esc(ns.search)}"
        oninput="notesStateInit().search=this.value;renderNotesOverlay()"
        class="flex-1 min-w-[180px] bg-zinc-950 border border-zinc-700 rounded-xl px-3 py-1.5 text-sm text-zinc-100 focus:outline-none focus:border-amber-300">
      ${nxHeader(ns, isAdmin, voters)}
    </div>

    ${ns.selectMode ? `
      <div class="px-4 py-2 bg-zinc-800/90 border-b border-zinc-700 flex items-center justify-between text-xs text-zinc-100">
        <span>${ns.selectedIds.length} selecionada(s)</span>
        <div class="flex items-center gap-2">
          ${!ns.trashMode ? `<button onclick="nxAddSelected()" class="px-2.5 py-1 rounded-lg bg-amber-300 text-zinc-950 font-semibold">Adicionar a grupo</button>` : ''}
          <button onclick="notesSelectAll()" class="px-2.5 py-1 rounded-lg bg-zinc-700 hover:bg-zinc-600">Selecionar tudo</button>
          ${ns.trashMode ? `
            <button onclick="notesRestoreAction(notesStateInit().selectedIds)" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold">Restaurar</button>
            <button onclick="notesDeleteForeverAction(notesStateInit().selectedIds)" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 font-semibold">Apagar def.</button>
          ` : `<button onclick="notesTrashAction(notesStateInit().selectedIds)" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 font-semibold">Apagar</button>`}
          <button onclick="notesStateInit().selectMode=false;notesStateInit().selectedIds=[];renderNotesOverlay()" class="px-2 py-1 rounded-lg text-zinc-300">Cancelar</button>
        </div>
      </div>` : ''}

    <div class="flex-1 flex min-h-0">
    ${renderNotesSidebar(ns)}
    <div data-notes-scroll class="flex-1 min-w-0 overflow-y-auto p-4 pb-28 grid ${view[2]} gap-2.5 content-start">
      ${ns.loading ? `<div class="col-span-full text-center text-zinc-400 py-10">Carregando anotações...</div>` :
        items.length === 0 ? `<div class="col-span-full text-center text-zinc-500 py-12">${ns.trashMode ? 'Lixeira vazia.' : (ns.groupFilter ? 'Não há anotações neste grupo.' : 'Nenhuma anotação por aqui. Clique no + abaixo para criar.')}</div>` :
        items.map(n => {
          const meta = NOTE_META_MAP[n.type] || NOTE_TYPES[0];
          const sel = ns.selectedIds.includes(n.id);
          return `
            <div onpointerdown="notesStartPress('${n.id}')" onpointerup="notesCancelPress()" onpointerleave="notesCancelPress()"
              onclick="notesOpenEdit('${n.id}')" style="${notesLookStyle(n, meta)}"
              class="rounded-2xl ${isIcon ? 'p-3 flex-col text-center' : 'px-4 py-3 justify-between'} shadow flex items-center gap-3 cursor-pointer min-w-0 border-2 ${sel?'border-zinc-950 ring-2 ring-amber-300':'border-black/10'}">
              <div class="flex ${isIcon ? 'flex-col w-full' : ''} items-center gap-3 min-w-0">
                ${ns.selectMode ? `<input type="checkbox" ${sel?'checked':''} onclick="event.stopPropagation();notesToggleSelect('${n.id}')" class="w-4 h-4 accent-zinc-950">` : ''}
                <span class="shrink-0" style="zoom:${iconZoom}">${notesLookIcon(n, meta)}</span>
                <div class="min-w-0 max-w-full">
                  <div class="font-bold text-sm truncate">${esc(n.title || meta.label)}</div>
                  <div class="text-[11px] opacity-75 ${isIcon ? 'hidden' : ''}">${esc(meta.label)}${isAdmin ? ' · ' + esc(n.owner) : ''} · ${n.updatedAt ? new Date(n.updatedAt).toLocaleString('pt-BR') : ''}</div>
                  <div>${nxTags(n)}</div>
                </div>
              </div>
              <div class="${isIcon && !ns.trashMode ? 'hidden' : 'flex'} items-center gap-1 shrink-0" onclick="event.stopPropagation()" onpointerdown="event.stopPropagation()">
                ${ns.trashMode ? `
                  <button onclick="notesRestoreAction(['${n.id}'])" class="px-2 py-1 rounded-lg bg-black/10 hover:bg-black/20 text-xs font-bold">Restaurar</button>
                  <button onclick="notesDeleteForeverAction(['${n.id}'])" class="px-2 py-1 rounded-lg bg-red-600/90 text-white text-xs font-bold">Apagar</button>
                ` : `<button onclick="nxDuplicate('${n.id}')" class="p-1.5 rounded-lg hover:bg-black/10" title="Duplicar">${NX_COPY}</button>
                <button onclick="notesTrashAction(['${n.id}'])" class="p-1.5 rounded-lg hover:bg-black/10" title="Mover para lixeira">${NOTES_ICON_TRASH}</button>`}
              </div>
            </div>`;
        }).join('')}
    </div>
    </div>

    ${!ns.trashMode ? `
      <div class="fixed bottom-5 right-5 flex flex-col items-end gap-2.5 z-[75]">
        ${ns.fabOpen && ns.groupFilter ? `<button onclick="nxAddNotes()" class="px-4 py-3 rounded-full shadow-xl bg-zinc-100 text-zinc-900 text-xs font-bold">Adicionar notas ao grupo</button>` : ''}
        ${ns.fabOpen ? NOTE_TYPES.map(t => `
          <button onclick="notesCreate('${t.id}')" style="background:${t.color};color:#18181b"
            class="flex items-center gap-2 pl-3 pr-2 py-2 rounded-full shadow-xl border border-black/10 text-xs font-bold hover:scale-105 transition">
            <span>${t.label}</span>
            <span class="w-8 h-8 rounded-full flex items-center justify-center bg-black/5">${t.icon}</span>
          </button>`).join('') : ''}
        <button onclick="notesStateInit().fabOpen=!notesStateInit().fabOpen;renderNotesOverlay()"
          style="background:${ns.fabOpen?'#ff6b70':'#fffeb3'};color:#18181b"
          class="w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition">
          ${ns.fabOpen ? NOTES_ICON_X : NOTES_ICON_PLUS}
        </button>
      </div>` : ''}
  `;
}

function renderNotesRowBubble(r, idx, totalRows, styleCfg, ro, slotKey, catKey, ns) {
  const bg = notesRowBg(styleCfg, idx, totalRows);
  const fg = notesGetContrastColor(bg);
  const open = !!ns.expandedDesc[r.id];
  return `
    <div style="background:${bg};color:${fg}" class="rounded-2xl px-3.5 py-2.5 shadow-md flex flex-col gap-1.5">
      <div class="flex items-center gap-3">
        <span class="w-6 text-center font-black text-xs shrink-0">${r.num}</span>
        <div class="flex-1 min-w-0 font-semibold text-xs sm:text-sm">${esc(r.name)}</div>
        <button type="button" onclick="notesToggleDesc('${r.id}')"
          class="p-1 opacity-75 hover:opacity-100 shrink-0 transition-transform" title="Ver descrição">
          <span id="note-chev-${r.id}" class="inline-flex transition-transform" style="transform:${open?'rotate(180deg)':'rotate(0deg)'}">${NOTES_ICON_CHEVRON}</span>
        </button>
        <span class="w-8 text-center font-bold text-xs opacity-80 shrink-0">${r.weight}</span>
        <input type="number" step="0.5" min="0" max="${r.weight}" value="${r.score}" ${ro?'disabled':''}
          oninput="let v=parseFloat(this.value);if(v>${r.weight}){v=${r.weight};this.value=v;}if(v<0){v=0;this.value=0;}notesStateInit().active.payload.criteriaByCat['${slotKey}'][${idx}].score=(this.value===''?'':v);notesUpdateTotal('${slotKey}');notesScheduleAutoSave()"
          class="w-16 text-center rounded-xl px-1.5 py-1 bg-white/85 text-zinc-950 font-bold border border-black/15 shrink-0">
      </div>
      <div id="note-desc-${r.id}" class="pl-9 pr-2 text-[11px] opacity-85 ${open?'':'hidden'}">${esc(r.desc)}</div>
    </div>`;
}

function renderNotesEditorHtml() {
  const ns = notesStateInit();
  const n = ns.active;
  const meta = NOTE_META_MAP[n.type] || NOTE_TYPES[0];
  const ro = notesIsReadOnly();
  const isBlank = n.type === 'blank';
  const isAll = n.type === 'criteria_all' || n.type === 'sheet_all';
  const isSheet = n.type === 'sheet_cat' || n.type === 'sheet_all';
  const catKey = notesCurrentCatKey();
  const allItems = (state.items || []);
  const filteredItems = allItems.filter(it => notesMatchCat(it, catKey));
  const allFilms = allItems.filter(it => notesMatchCat(it, 'filme'));

  let subItems = [];
  let selectedItem = null;
  if (isAll && n.filmOrigin) {
    if (catKey === 'filme') {
      subItems = allFilms.filter(f => String(f.title).trim().toLowerCase() === String(n.filmOrigin).trim().toLowerCase());
    } else {
      subItems = filteredItems.filter(it => notesItemBelongsToFilm(it, n.filmOrigin));
    }
    if (subItems.length > 0) {
      if (!subItems.some(it => it.id === ns.activeSubItemId)) ns.activeSubItemId = subItems[0].id;
      selectedItem = subItems.find(it => it.id === ns.activeSubItemId) || subItems[0];
    } else {
      ns.activeSubItemId = '';
    }
  } else if (!isAll && n.itemId) {
    selectedItem = allItems.find(it => it.id === n.itemId) || null;
  }

  const slotKey = (isAll && selectedItem) ? notesGetSlotKey(catKey, selectedItem.id) : catKey;
  const profile = notesGetProfileForKey(n, slotKey);
  if (!n.payload.criteriaByCat[slotKey]) n.payload.criteriaByCat[slotKey] = notesBuildCriteriaRows(catKey, profile);
  const rows = n.payload.criteriaByCat[slotKey];
  if (isSheet && !n.payload.sheetByCat[slotKey]) n.payload.sheetByCat[slotKey] = notesEmptySheet();
  const sheet = isSheet ? n.payload.sheetByCat[slotKey] : null;
  if (sheet && (!Array.isArray(sheet.timestamps) || sheet.timestamps.length < 3)) {
    while (!Array.isArray(sheet.timestamps)) sheet.timestamps = [];
    while (sheet.timestamps.length < 3) sheet.timestamps.push(['','']);
  }
  const styleCfg = notesGetStyleForKey(n, slotKey);
  const totalScore = rows.reduce((s, r) => s + (parseFloat(r.score) || 0), 0);
  const hasScore = notesHasAnyScore(slotKey);

  return `
    <div class="flex flex-col h-full bg-zinc-950 text-zinc-100">
      <div class="flex items-center gap-2 px-3 py-2.5 border-b border-zinc-800 bg-zinc-900">
        <button onclick="notesBackToList()" class="p-2 rounded-lg text-zinc-300 hover:bg-zinc-800" title="Voltar">${NOTES_ICON_BACK}</button>
        <span class="p-1.5 rounded-lg text-zinc-950 shrink-0" style="${notesLookStyle(n, meta)};cursor:pointer" onclick="notesOpenLook()" title="Alterar ícone e cor">${notesLookIcon(n, meta)}</span>
        <input type="text" placeholder="Digite o título aqui..." value="${esc(n.title)}" ${ro?'disabled':''}
          oninput="notesStateInit().active.title=this.value;notesScheduleAutoSave()"
          class="flex-1 bg-transparent font-bold text-sm sm:text-base focus:outline-none text-white min-w-0">
        <div class="hidden sm:flex flex-col items-end text-[10px] text-zinc-400 shrink-0 mr-1">
          <span>${n.updatedAt ? 'Mod.: ' + new Date(n.updatedAt).toLocaleString('pt-BR') : ''}</span>
          <span id="note-save-status" class="text-amber-300">${esc(ns.saveStatus || 'Salvo')}</span>
        </div>
        ${!ro ? `${n.type !== 'blank' ? `<button onclick="notesExportMenu()" class="px-3 py-2 rounded-xl bg-zinc-800 text-zinc-200 text-xs font-bold">Exportar</button>` : ''}
        <button onclick="notesSaveNow()" class="px-3 py-1.5 rounded-lg text-xs font-bold text-zinc-950 shrink-0" style="background:#fffeb3">Salvar</button>` : ''}
        <button onclick="notesBackToList()" class="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800" title="Fechar nota">${NOTES_ICON_X}</button>
      </div>

      ${isBlank ? `
        ${notesToolbar(ro)}
        <style>
          #note-blank-editor ul { list-style: disc; padding-left: 1.5rem; }
          #note-blank-editor ol { list-style: decimal; padding-left: 1.5rem; }
          #note-blank-editor blockquote { margin-left: 2rem !important; }
        </style>
        ${notesPageHtml(n, ro)}
      ` : `
        <div data-notes-scroll class="flex-1 overflow-y-auto p-4 max-w-5xl w-full mx-auto space-y-4">
          ${isAll ? `
            <div class="space-y-2.5">
              ${n.filmOrigin ? `<div class="text-sm font-bold text-zinc-200">${esc(n.filmOrigin)}</div>` : (!ro ? `<button onclick="notesPickFilm('${n.type}')" class="px-3 py-2 rounded-xl bg-zinc-800 text-xs font-bold">Escolher filme</button>` : '')}
              <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
                ${NOTE_CAT_META.map(c => `
                  <button onclick="notesStateInit().activeCatTab='${c.key}';notesStateInit().activeSubItemId='';renderNotesOverlay()"
                    title="${c.label}" aria-label="${c.label}" class="w-10 h-10 shrink-0 rounded-full flex items-center justify-center transition ${catKey===c.key?'bg-amber-300 text-zinc-950':'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}">
                    ${c.icon}
                  </button>`).join('')}
              </div>
              ${subItems.length > 1 ? `
                <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
                  ${subItems.map(it => `
                    <button onclick="notesStateInit().activeSubItemId='${it.id}';renderNotesOverlay()"
                      class="px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap border ${selectedItem && selectedItem.id===it.id?'bg-zinc-100 text-zinc-950 border-white':'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'}">
                      ${esc(it.title)}
                    </button>`).join('')}
                </div>` : ''}
            </div>` : `
            ${!n.itemId && !ro ? `<button onclick="notesPickItem('${n.type}','${catKey}')" class="px-3 py-2 rounded-xl bg-zinc-800 text-xs font-bold">Escolher item</button>` : ''}`}

          ${selectedItem ? renderNotesMirrorCard(selectedItem) : ''}

          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex flex-wrap gap-2">
              <button onclick="notesSetProfile('comentarista')" class="px-3 py-1.5 rounded-xl text-xs font-bold border-2 flex items-center gap-1.5 ${profile==='comentarista'?'text-zinc-950 border-white':'bg-zinc-900 text-zinc-300 border-zinc-700'}" style="${profile==='comentarista'?'background:#ffa200':''}">
                <i class="fi fi-rr-messages"></i> Comentarista (10×10)
                ${(hasScore && profile !== 'comentarista') ? `<span class="opacity-80">${NOTES_ICON_LOCK}</span>` : ''}
              </button>
              <button onclick="notesSetProfile('critico')" class="px-3 py-1.5 rounded-xl text-xs font-bold border-2 flex items-center gap-1.5 ${profile==='critico'?'text-white border-white':'bg-zinc-900 text-zinc-300 border-zinc-700'}" style="${profile==='critico'?'background:#dd00ff':''}">
                <i class="fi fi-rc-glasses"></i> Crítico (20×5)
                ${(hasScore && profile !== 'critico') ? `<span class="opacity-80">${NOTES_ICON_LOCK}</span>` : ''}
              </button>
            </div>
            <div class="flex items-center gap-2 relative">
              <span class="px-3 py-1 rounded-xl bg-zinc-800 text-xs font-bold" id="note-total">Total: ${totalScore.toFixed(1).replace(/\.0$/,'')} / 100</span>
              ${!ro ? `<button onclick="notesStateInit().menuOpen=!notesStateInit().menuOpen;renderNotesOverlay()" class="p-2 rounded-xl bg-zinc-800 hover:bg-zinc-700" title="Opções">${NOTES_ICON_MORE}</button>` : ''}
              ${ns.menuOpen ? `
                <div class="absolute right-0 top-10 w-56 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl p-1.5 z-30 text-xs">
                  <button onclick="notesStateInit().menuOpen=false;notesStateInit().subModal='weights';renderNotesOverlay()" class="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-800">Alterar peso dos critérios</button>
                  <button onclick="notesStateInit().menuOpen=false;notesStateInit().subModal='edit_crit';renderNotesOverlay()" class="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-800">Alterar critérios</button>
                  <button onclick="notesStateInit().menuOpen=false;notesStateInit().styleDraftMode='${styleCfg.mode||'intercalado'}';notesStateInit().subModal='style';renderNotesOverlay()" class="w-full text-left px-3 py-2 rounded-lg hover:bg-zinc-800">Alterar estilo da tabela</button>
                </div>` : ''}
            </div>
          </div>

          ${isSheet ? `
            <div class="bg-white text-zinc-900 rounded-2xl p-4 space-y-4 shadow">
              <div class="border-l-4 border-blue-700 pl-2 font-bold text-sm">1. IMPRESSÕES IMEDIATAS & VEREDITO RÁPIDO</div>
              <input type="text" placeholder="Resumo em uma frase / veredito imediato" value="${esc(sheet.summary)}" ${ro?'disabled':''}
                oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].summary=this.value;notesScheduleAutoSave()" class="w-full border border-zinc-300 rounded-lg px-3 py-2 text-xs">
              <div class="grid sm:grid-cols-2 gap-3">
                <div class="flex gap-2">
                  ${[0,1,2].map(idx => `<input type="text" placeholder="Tag ${idx+1}" value="${esc((sheet.tags||[])[idx]||'')}" ${ro?'disabled':''}
                    oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].tags[${idx}]=this.value;notesScheduleAutoSave()" class="w-full border-b border-zinc-400 px-1 py-1 text-xs focus:outline-none">`).join('')}
                </div>
                <div class="flex items-center gap-4 text-xs">
                  ${['Certeza','Dúvida','Rever'].map(opt => `<label class="flex items-center gap-1 cursor-pointer"><input type="radio" name="conv_${slotKey}" ${sheet.conviction===opt?'checked':''} ${ro?'disabled':''} onchange="notesStateInit().active.payload.sheetByCat['${slotKey}'].conviction='${opt}';notesScheduleAutoSave()"> ${opt}</label>`).join('')}
                </div>
              </div>
              <div class="border-l-4 border-blue-700 pl-2 font-bold text-sm">2. DESTAQUES RÁPIDOS & COMPARAÇÃO</div>
              <div class="grid sm:grid-cols-2 gap-2">
                <textarea placeholder="Prós (o que realmente sobressaiu)" ${ro?'disabled':''} oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].pros=this.value;notesScheduleAutoSave()" class="border border-zinc-300 rounded-lg p-2 text-xs h-20">${esc(sheet.pros)}</textarea>
                <textarea placeholder="Contras (o que realmente incomodou)" ${ro?'disabled':''} oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].cons=this.value;notesScheduleAutoSave()" class="border border-zinc-300 rounded-lg p-2 text-xs h-20">${esc(sheet.cons)}</textarea>
                <textarea placeholder="Comparação direta / referência" ${ro?'disabled':''} oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].comparison=this.value;notesScheduleAutoSave()" class="border border-zinc-300 rounded-lg p-2 text-xs h-16">${esc(sheet.comparison)}</textarea>
                <textarea placeholder="Frase, diálogo ou verso marcante" ${ro?'disabled':''} oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].quote=this.value;notesScheduleAutoSave()" class="border border-zinc-300 rounded-lg p-2 text-xs h-16">${esc(sheet.quote)}</textarea>
              </div>
              <div class="border-l-4 border-blue-700 pl-2 font-bold text-sm">3. MINUTAGEM DE CENAS-CHAVE (TIMESTAMPS)</div>
              <div class="space-y-1.5">
                ${(sheet.timestamps || [['',''],['',''],['','']]).map((ts, idx) => `
                  <div class="grid grid-cols-[90px_1fr] gap-2">
                    <input type="text" placeholder="00:00" value="${esc(ts[0]||'')}" ${ro?'disabled':''} oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].timestamps[${idx}][0]=this.value;notesScheduleAutoSave()" class="border border-zinc-300 rounded-lg px-2 py-1 text-xs">
                    <input type="text" placeholder="Descrição da cena / justificativa..." value="${esc(ts[1]||'')}" ${ro?'disabled':''} oninput="notesStateInit().active.payload.sheetByCat['${slotKey}'].timestamps[${idx}][1]=this.value;notesScheduleAutoSave()" class="border border-zinc-300 rounded-lg px-2 py-1 text-xs">
                  </div>`).join('')}
                ${(!ro && sheet.timestamps.length < 10) ? `
                  <button type="button" onclick="notesAddTimestamp('${slotKey}')" class="mt-1 px-3 py-1.5 rounded-lg bg-zinc-900 text-zinc-100 text-xs font-semibold hover:bg-zinc-800">
                    + Adicionar minutagem (${sheet.timestamps.length}/10)
                  </button>` : ''}
              </div>
            </div>` : ''}

          ${profile === 'critico' ? `
            <div class="space-y-4">
              <div class="flex items-stretch gap-2.5">
                <div class="w-8 rounded-2xl bg-zinc-800/90 border border-zinc-700 flex items-center justify-center shrink-0">
                  <span class="text-[11px] font-black tracking-[0.25em] text-zinc-200 uppercase" style="writing-mode:vertical-rl;transform:rotate(180deg)">GERAIS</span>
                </div>
                <div class="flex-1 space-y-2">
                  ${rows.slice(0, 10).map((r, i) => renderNotesRowBubble(r, i, rows.length, styleCfg, ro, slotKey, catKey, ns)).join('')}
                </div>
              </div>
              <div class="flex items-stretch gap-2.5">
                <div class="w-8 rounded-2xl bg-zinc-800/90 border border-zinc-700 flex items-center justify-center shrink-0">
                  <span class="text-[11px] font-black tracking-[0.25em] text-zinc-200 uppercase" style="writing-mode:vertical-rl;transform:rotate(180deg)">TÉCNICOS</span>
                </div>
                <div class="flex-1 space-y-2">
                  ${rows.slice(10, 20).map((r, i) => renderNotesRowBubble(r, i + 10, rows.length, styleCfg, ro, slotKey, catKey, ns)).join('')}
                </div>
              </div>
            </div>
          ` : `
            <div class="space-y-2">
              ${rows.map((r, idx) => renderNotesRowBubble(r, idx, rows.length, styleCfg, ro, slotKey, catKey, ns)).join('')}
            </div>
          `}
        </div>
      `}
      ${ns.subModal ? renderNotesSubModalHtml(slotKey, catKey, rows, isAll) : ''}
      ${ns.lockPopup ? `
        <div class="fixed inset-0 z-[90] bg-black/75 flex items-center justify-center p-4">
          <div class="bg-zinc-900 border border-red-500/60 rounded-2xl max-w-sm w-full p-5 space-y-3 text-center shadow-2xl">
            <div class="mx-auto w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">${NOTES_ICON_LOCK}</div>
            <div class="font-bold text-sm text-white">Alteração bloqueada</div>
            <p class="text-xs text-zinc-300 leading-relaxed">${esc(ns.lockPopup)}</p>
            <button onclick="notesStateInit().lockPopup='';renderNotesOverlay()" class="w-full py-2 rounded-xl bg-zinc-100 text-zinc-950 font-bold text-xs">Entendi</button>
          </div>
        </div>` : ''}
    </div>`;
}

function renderNotesSubModalHtml(slotKey, catKey, rows, isAll) {
  const ns = notesStateInit();
  const s = notesGetStyleForKey(ns.active, slotKey);
  if (ns.subModal === 'style') {
    const dm = ns.styleDraftMode || s.mode || 'intercalado';
    const palList = dm === 'especial' ? SPECIAL_ONLY_KEYS : TONAL_ONLY_KEYS;
    return `
      <div class="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4">
        <div class="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-md w-full p-4 space-y-3 text-xs">
          <div class="font-bold text-sm flex justify-between items-center"><span>Estilo da Tabela</span><button onclick="notesStateInit().subModal=null;renderNotesOverlay()">${NOTES_ICON_X}</button></div>
          <select id="ns-mode" onchange="notesStateInit().styleDraftMode=this.value;renderNotesOverlay()" class="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2">
            <option value="mono" ${dm==='mono'?'selected':''}>Monocromático (1 cor)</option>
            <option value="intercalado" ${dm==='intercalado'?'selected':''}>Intercalado (2 cores)</option>
            <option value="tonal" ${dm==='tonal'?'selected':''}>Paletas Tonalizadas</option>
            <option value="especial" ${dm==='especial'?'selected':''}>Paletas Especiais</option>
            <option value="artes" ${dm==='artes'?'selected':''}>Paletas Artes</option>
          </select>
          ${dm === 'mono' ? `
            <label class="block">Cor única<select id="ns-c1" class="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5">${MONO_COLORS_24.map(([nm,hx])=>`<option value="${hx}" ${s.mono===hx?'selected':''}>${nm}</option>`).join('')}</select></label>
          ` : dm === 'intercalado' ? `
            <div class="grid grid-cols-2 gap-2">
              <label>Cor 1 (ímpar)<select id="ns-c1" class="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5">${MONO_COLORS_24.map(([nm,hx])=>`<option value="${hx}" ${s.c1===hx?'selected':''}>${nm}</option>`).join('')}</select></label>
              <label>Cor 2 (par)<select id="ns-c2" class="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5">${MONO_COLORS_24.map(([nm,hx])=>`<option value="${hx}" ${s.c2===hx?'selected':''}>${nm}</option>`).join('')}</select></label>
            </div>
          ` : `
            <label class="block">${dm==='artes'?'Paleta Artes':dm==='especial'?'Paleta Especial':'Paleta Tonalizada'}
              <select id="ns-pal" class="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5">
                ${dm==='artes' ? notesArtOptions(s.palette) : palList.map(k => `<option value="${k}" ${s.palette===k?'selected':''}>${TONAL_PALETTES[k].label}</option>`).join('')}
              </select>
            </label>
          `}
          ${isAll ? `
            <label class="block pt-1">Aplicar em:
              <select id="ns-scope" class="w-full mt-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5">
                <option value="cat">Apenas nesta categoria</option>
                <option value="all">Na nota inteira (todas as categorias)</option>
              </select>
            </label>` : ''}
          <button onclick="const m=document.getElementById('ns-mode').value;const c1=(document.getElementById('ns-c1')||{}).value||'${s.c1}';const c2=(document.getElementById('ns-c2')||{}).value||'${s.c2}';const p=(document.getElementById('ns-pal')||{}).value||'${s.palette}';const sc=(document.getElementById('ns-scope')||{}).value||'cat';const cfg={mode:m,mono:c1,c1:c1,c2:c2,palette:p};const act=notesStateInit().active;if(!act.payload.styleByCat)act.payload.styleByCat={};if(sc==='all'){act.payload.style=cfg;Object.keys(act.payload.styleByCat).forEach(k=>act.payload.styleByCat[k]=cfg);NOTE_CAT_META.forEach(c=>act.payload.styleByCat[c.key]=cfg);}else{act.payload.styleByCat['${slotKey}']=cfg;}notesStateInit().subModal=null;notesScheduleAutoSave();renderNotesOverlay()"
            class="w-full py-2 rounded-xl font-bold text-zinc-950" style="background:#fffeb3">Aplicar estilo</button>
        </div>
      </div>`;
  }
  if (ns.subModal === 'weights') {
    return `
      <div class="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4">
        <div class="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-md w-full max-h-[85vh] flex flex-col p-4 space-y-2 text-xs">
          <div class="font-bold text-sm flex justify-between items-center"><span>Alterar peso (Soma = 100)</span><button onclick="notesStateInit().subModal=null;renderNotesOverlay()">${NOTES_ICON_X}</button></div>
          <div class="overflow-y-auto space-y-1.5 pr-1">
            ${rows.map((r,i)=>`<div class="flex items-center justify-between gap-2"><span class="truncate">${r.num}. ${esc(r.name)}</span><input id="nw-${i}" type="number" min="1" max="100" value="${r.weight}" class="w-16 text-center bg-zinc-950 border border-zinc-700 rounded px-2 py-1"></div>`).join('')}
          </div>
          <button onclick="const rs=notesStateInit().active.payload.criteriaByCat['${slotKey}'];const vals=rs.map((_,i)=>parseFloat(document.getElementById('nw-'+i).value)||0);const sum=vals.reduce((a,b)=>a+b,0);if(Math.abs(sum-100)>0.01){toast('A soma dos pesos deve ser exatamente 100 (atual: '+sum+').');return;}rs.forEach((r,i)=>{const oldW=r.weight||1;const newW=vals[i];if(r.score!==''&&r.score!==null){r.score=Math.round(((parseFloat(r.score)/oldW)*newW)*10)/10;}r.weight=newW;});notesStateInit().subModal=null;notesScheduleAutoSave();renderNotesOverlay()" class="w-full py-2 rounded-xl font-bold text-zinc-950" style="background:#fffeb3">Salvar novos pesos</button>
        </div>
      </div>`;
  }
  return `
    <div class="fixed inset-0 z-[80] bg-black/75 flex items-center justify-center p-4">
      <div class="bg-zinc-900 border border-zinc-700 rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col p-4 space-y-2 text-xs">
        <div class="font-bold text-sm flex justify-between items-center"><span>Alterar critérios</span><button onclick="notesStateInit().subModal=null;renderNotesOverlay()">${NOTES_ICON_X}</button></div>
        <div class="overflow-y-auto space-y-2 pr-1">
          ${rows.map((r,i)=>`<div class="p-2 rounded-lg bg-zinc-950 space-y-1"><input id="ncn-${i}" value="${esc(r.name)}" class="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1 font-semibold"><textarea id="ncd-${i}" class="w-full bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-[11px] h-12">${esc(r.desc)}</textarea></div>`).join('')}
        </div>
        <button onclick="const rs=notesStateInit().active.payload.criteriaByCat['${slotKey}'];rs.forEach((r,i)=>{r.name=document.getElementById('ncn-'+i).value.trim()||r.name;r.desc=document.getElementById('ncd-'+i).value.trim();});notesStateInit().subModal=null;notesScheduleAutoSave();renderNotesOverlay()" class="w-full py-2 rounded-xl font-bold text-zinc-950" style="background:#fffeb3">Salvar critérios</button>
      </div>
    </div>`;
}