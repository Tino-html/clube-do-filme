
function getBotFeedbackType(id) {
  return BOT_FEEDBACK_TYPES.find(t => t.id === id) || BOT_FEEDBACK_TYPES[6];
}

function getLastBotQuestion() {
  const msgs = state.criterioMessages || [];
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i] && msgs[i].sender === 'user' && msgs[i].text) return String(msgs[i].text);
  }
  return '';
}

function openBotFeedbackModal() {
  if (state.user && state.user.role === 'admin') {
    state.botFeedbackInboxOpen = true;
    loadBotFeedbacksAdmin();
    render();
  } else {
    state.botFeedbackModalOpen = true;
    state.botFeedbackSelectedType = null;
    state.botFeedbackText = '';
    render();
  }
}

function loadBotFeedbacksAdmin() {
  google.script.run
    .withSuccessHandler(res => {
      if (res && Array.isArray(res.feedbacks)) {
        state.botFeedbacks = res.feedbacks;
        render();
      }
    })
    .withFailureHandler(err => toast('Erro ao carregar feedbacks: ' + (err?.message || err)))
    .getBotFeedbacks(state.auth.token, '');
}

function sendBotFeedback() {
  const type = state.botFeedbackSelectedType;
  const text = String(state.botFeedbackText || '').trim();
  if (!type) return toast('Selecione um tipo de feedback.');
  if (!text) return toast('Escreva sua mensagem antes de enviar.');
  if (text.length > 250) return toast('Máximo de 250 caracteres.');

  const lastQuestion = getLastBotQuestion();
  state.botFeedbackModalOpen = false;
  state.botFeedbackSelectedType = null;
  state.botFeedbackText = '';
  render();

  google.script.run
    .withSuccessHandler(() => {
      toast('Feedback enviado para o Admin!');
    })
    .withFailureHandler(err => {
      toast('Erro ao enviar feedback: ' + (err?.message || err));
    })
    .saveBotFeedback(state.auth.token, '', { type, text, lastQuestion });
}

function toggleFeedbackRead(id) {
  google.script.run
    .withSuccessHandler(res => {
      if (res && Array.isArray(res.feedbacks)) {
        state.botFeedbacks = res.feedbacks;
        render();
      }
    })
    .withFailureHandler(err => toast('Erro: ' + (err?.message || err)))
    .toggleBotFeedbackRead(state.auth.token, '', id);
}

function removeBotFeedback(id) {
  google.script.run
    .withSuccessHandler(res => {
      if (res && Array.isArray(res.feedbacks)) {
        state.botFeedbacks = res.feedbacks;
        toast('Feedback excluído.');
        render();
      }
    })
    .withFailureHandler(err => toast('Erro ao excluir: ' + (err?.message || err)))
    .deleteBotFeedback(state.auth.token, '', id);
}

function renderBotFeedbackModals() {
  const isAdmin = state.user && state.user.role === 'admin';

  // Pop-up de ENVIO (para os 3 votantes)
  if (!isAdmin && state.botFeedbackModalOpen) {
    const sel = state.botFeedbackSelectedType;
    const txt = String(state.botFeedbackText || '');
    const len = txt.length;
    const countColor = len >= 240 ? 'text-rose-400' : (len >= 200 ? 'text-amber-400' : 'text-zinc-400');

    return `
      <div onclick="if(event.target===this){state.botFeedbackModalOpen=false;render()}"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
        <div class="w-full max-w-lg rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl p-5">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-base font-bold text-white">Enviar Feedback sobre o Rob Bot</h3>
            <button type="button" title="Fechar"
              onclick="state.botFeedbackModalOpen=false;render()"
              class="w-7 h-7 rounded-full flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer">
              ✕
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
            ${BOT_FEEDBACK_TYPES.map((t, idx) => `
              <button type="button"
                onclick="state.botFeedbackSelectedType='${t.id}';render()"
                class="flex items-center ${idx === 0 ? 'sm:col-span-2 justify-center' : ''} h-14 gap-2.5 px-3 rounded-xl text-left text-xs font-semibold text-white transition-all cursor-pointer border ${sel === t.id ? 'border-white ring-2 ring-white/50 scale-[1.01]' : 'border-white/10 hover:brightness-110'}"
                style="background:${t.color}">
                <span class="shrink-0">${t.svg}</span>
                <span class="leading-tight">${esc(t.label)}</span>
              </button>
            `).join('')}
          </div>

          ${sel ? `
            <div class="space-y-2 pt-2 border-t border-zinc-800">
              <div class="flex items-center justify-between text-xs">
                <span class="text-zinc-300 font-medium">Conte os detalhes:</span>
                <span id="fb-char-count" class="font-mono ${countColor}">${len}/250</span>
              </div>
              <textarea id="fb-textarea" maxlength="250" rows="3"
                placeholder="Escreva aqui (até 250 caracteres)..."
                oninput="state.botFeedbackText=this.value;const el=document.getElementById('fb-char-count');if(el){el.textContent=this.value.length+'/250';el.className='font-mono '+(this.value.length>=240?'text-rose-400':this.value.length>=200?'text-amber-400':'text-zinc-400')}"
                class="w-full rounded-xl bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400 resize-none">${esc(txt)}</textarea>
              <button type="button" onclick="sendBotFeedback()"
                class="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold cursor-pointer transition-colors">
                Enviar feedback
              </button>
            </div>
          ` : `<p class="text-xs text-zinc-400 text-center py-2">Escolha uma categoria acima para liberar o campo de mensagem.</p>`}
        </div>
      </div>
    `;
  }

  // Painel de RECEBIMENTO (para a Admin)
  if (isAdmin && state.botFeedbackInboxOpen) {
    const all = Array.isArray(state.botFeedbacks) ? state.botFeedbacks : [];
    const fType = state.botFeedbackFilterType || 'all';
    const fAuthor = state.botFeedbackFilterAuthor || 'all';
    const fRead = state.botFeedbackFilterRead || 'unread'; // padrão: não lidos

    const filtered = all.filter(x => {
      if (fType !== 'all' && x.type !== fType) return false;
      if (fAuthor !== 'all' && String(x.authorId) !== fAuthor) return false;
      if (fRead === 'unread' && x.read) return false;
      if (fRead === 'read' && !x.read) return false;
      return true;
    });

    return `
      <div onclick="if(event.target===this){state.botFeedbackInboxOpen=false;render()}"
        class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
        <div class="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl p-5">
          <div class="flex items-center justify-between mb-3">
            <h3 class="text-base font-bold text-white">Feedbacks do Rob Bot (${filtered.length})</h3>
            <button type="button" title="Fechar"
              onclick="state.botFeedbackInboxOpen=false;render()"
              class="w-7 h-7 rounded-full flex items-center justify-center bg-zinc-800 hover:bg-zinc-700 text-zinc-300 cursor-pointer">
              ✕
            </button>
          </div>

          <div class="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-zinc-800">
            <select onchange="state.botFeedbackFilterRead=this.value;render()"
              class="bg-zinc-950 border border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs text-zinc-200">
              <option value="unread" ${fRead === 'unread' ? 'selected' : ''}>Não lidos</option>
              <option value="read" ${fRead === 'read' ? 'selected' : ''}>Lidos</option>
              <option value="all" ${fRead === 'all' ? 'selected' : ''}>Todos</option>
            </select>
            <select onchange="state.botFeedbackFilterType=this.value;render()"
              class="bg-zinc-950 border border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs text-zinc-200">
              <option value="all" ${fType === 'all' ? 'selected' : ''}>Todos os tipos</option>
              ${BOT_FEEDBACK_TYPES.map(t => `<option value="${t.id}" ${fType === t.id ? 'selected' : ''}>${esc(t.label)}</option>`).join('')}
            </select>
            <select onchange="state.botFeedbackFilterAuthor=this.value;render()"
              class="bg-zinc-950 border border-zinc-700 rounded-xl px-2.5 py-1.5 text-xs text-zinc-200">
              <option value="all" ${fAuthor === 'all' ? 'selected' : ''}>Todos os votantes</option>
              <option value="miguel" ${fAuthor === 'miguel' ? 'selected' : ''}>Miguel</option>
              <option value="jarbas" ${fAuthor === 'jarbas' ? 'selected' : ''}>Jarbas</option>
              <option value="pablo" ${fAuthor === 'pablo' ? 'selected' : ''}>Pablo</option>
            </select>
          </div>

          <div class="flex-1 overflow-y-auto space-y-2.5 pr-1">
            ${filtered.length ? filtered.map(f => {
              const t = getBotFeedbackType(f.type);
              return `
                <div class="rounded-xl border border-zinc-800 bg-zinc-950 p-3 flex flex-col gap-2 ${f.read ? 'opacity-65' : ''}">
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold text-white" style="background:${t.color}">
                        ${t.svg}<span>${esc(t.label)}</span>
                      </span>
                      <span class="text-xs font-semibold text-zinc-200">${esc(f.authorName)}</span>
                      <span class="text-[11px] text-zinc-500">${esc(f.createdAt)}</span>
                      ${!f.read ? `<span class="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[10px] font-bold">NOVO</span>` : ''}
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button type="button" onclick="toggleFeedbackRead('${esc(f.id)}')"
                        class="px-2 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-[11px] text-zinc-200 cursor-pointer">
                        ${f.read ? 'Marcar não lido' : 'Marcar lido'}
                      </button>
                      <button type="button" title="Excluir" onclick="removeBotFeedback('${esc(f.id)}')"
                        class="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-800 text-rose-300 cursor-pointer">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ACTION_SVG.trash}</svg>
                      </button>
                    </div>
                  </div>
                  <p class="text-sm text-zinc-100 whitespace-pre-line">${esc(f.text)}</p>
                  ${f.lastQuestion ? `<div class="text-[11px] text-zinc-400 bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5">Última pergunta ao bot: <em class="text-zinc-200">"${esc(f.lastQuestion)}"</em></div>` : ''}
                </div>
              `;
            }).join('') : `<p class="text-sm text-zinc-400 text-center py-8">Nenhum feedback encontrado com esses filtros.</p>`}
          </div>
        </div>
      </div>
    `;
  }

  return '';
}

    function formatBotReply(rawAnswer) {
      const intro = BOT_INTROS[Math.floor(Math.random() * BOT_INTROS.length)];
      const outro = BOT_OUTROS[Math.floor(Math.random() * BOT_OUTROS.length)];
      return (
        '<div class="bot-reply">' +
          '<div class="text-white/90">' + intro + '</div>' +
          '<div class="font-bold text-white my-1">' + rawAnswer + '</div>' +
          '<div class="text-white/90">' + outro + '</div>' +
        '</div>'
      );
    }

    function getCriterioTextColor(groupId) {
      return (groupId === 4 || groupId === 10 || groupId === 11) ? '#09090b' : '#ffffff';
    }

    const CRITERIOBOT_GROUPS = [
      {
        id: 0,
        title: '0. Principais dúvidas',
        questions: [
          { q: "O que é cada aba na parte de baixo do app?", a: "Miscelânea mostra os concorrentes e seus dados; Avaliação é onde você dá notas de 0 a 100; Classif. é a classificação geral (Lobo-Guará); Top 5 é o seu ranking pessoal; Ranking soma os Top 5 (Meus Prêmios Freak); Premiações reúne os resultados das três premiações." },
          { q: "Como dou uma nota a um concorrente?", a: "Abra a aba Avaliação, escolha a categoria no topo e use a barra deslizante ou o campo de 0 a 100. A nota pode ser alterada depois." },
          { q: "Por que não consigo ver as notas dos colegas ou um resultado?", a: "O Admin pode bloquear as notas e médias dos colegas, a Classificação Geral, o Ranking e as Premiações. Enquanto houver bloqueio, só o Admin vê essas informações." },
          { q: "Quem pode adicionar, editar ou arquivar um concorrente?", a: "Somente o Admin. Se encontrar um erro, avise o Admin." },
          { q: "Onde eu faço minhas anotações?", a: "No botão Anotações, no topo do app. Depois toque no botão + e escolha o modelo." },
          { q: "A nota que dou numa anotação conta para a premiação?", a: "Não. As anotações servem para você pensar e comparar. A nota oficial é a registrada na aba Avaliação." },
          { q: "Como revejo o tutorial do app?", a: "Toque no botão Tutorial, no topo." },
          { q: 'Posso dar uma reação sem escrever comentário (ou comentar sem reagir)?', a: 'Sim! A reação e o comentário são totalmente independentes. Você pode registrar só a reação deixando o texto vazio, ou escrever um comentário/justificativa sem selecionar nenhuma reação.' },
          { q: 'Como funciona o cálculo da média final?', a: 'A nota final é 100% baseada nas avaliações do clube: média entre a média simples e a média sem a menor nota. Em caso de empate, o desempate é feito pela pontuação agregada (nota da crítica + premiações externas).' },
          { q: 'Como funciona o desempate no Meus Prêmios Freak?', a: 'Em caso de empate na pontuação do Top 5 (25/18/15/12/10 pts), o desempate é feito pela soma dos pontos das reações nos comentários daquele concorrente.' },
          { q: 'Como funciona o desempate no Grande Prêmio da Crítica?', a: 'Em caso de empate na pontuação agregada (crítica + premiações externas), o desempate é feito pela posição no Prêmio Lobo-Guará de Ouro.' }
        ]
      },
      { id: 1, title: '1. Sobre o funcionamento geral', questions: [
          { q: "Como ordeno a lista de concorrentes?", a: "Use o botão de setas ao lado da busca: padrão da aba, A a Z, Z a A, maior nota ou menor nota." },
          { q: "Como minimizo o player de uma canção?", a: "Na Miscelânea, use o botão no canto do card da canção para minimizar ou expandir o player." },
          { q: "O que aparece em Estatísticas?", a: "Todos veem os dados dos participantes e as estatísticas gerais. O Admin vê também comparação, atividades, histórico de notas, arquivados e a opção de backup." },
        { q: '1. O que é o Clube do Filme – Fantasy Edition?', a: 'É um projeto de avaliação e premiação cinematográfica coletiva, no qual os participantes analisam filmes, personagens e canções, atribuindo notas e escolhendo seus favoritos em diferentes categorias.' },
        { q: '2. Qual é o objetivo do projeto?', a: 'Construir uma avaliação coletiva dos concorrentes, combinando as avaliações individuais dos participantes, o reconhecimento de premiações externas e diferentes sistemas de classificação e premiação.' },
        { q: '3. Quem participa do projeto?', a: 'Os participantes cadastrados no aplicativo são Jarbas, Pablo e Miguel. Há também uma conta administrativa, responsável pelo gerenciamento do sistema.' },
        { q: '4. Quais são as categorias avaliadas?', a: 'São sete categorias: Filme, Protagonista Masculino, Protagonista Feminina, Coadjuvante Masculino, Coadjuvante Feminina, Antagonista e Canção.' },
        { q: '5. Quais são as premiações internas?', a: 'São três: Grande Prêmio da Crítica, Meus Prêmios Freak e Lobo-Guará de Ouro.' },
        { q: '6. Como funciona a avaliação individual?', a: 'Cada participante atribui uma nota de 0 a 100 a cada concorrente, conforme sua apreciação individual.' },
        { q: '7. A avaliação é subjetiva?', a: 'Sim. A nota representa a percepção individual do participante, embora deva ser fundamentada na experiência com a obra e nos critérios pertinentes à categoria.' },
        { q: '8. É possível discordar da avaliação dos outros participantes?', a: 'Sim. A divergência de opiniões é inerente à proposta do projeto. Cada participante tem autonomia para atribuir suas próprias notas.' },
        { q: '9. As avaliações são anônimas?', a: 'As notas individuais não são disponibilizadas aos demais participantes. Cada pessoa pode visualizar suas próprias notas, enquanto o administrador possui acesso a todas.' },
        { q: '10. Existe uma data definida para o encerramento das avaliações?', a: 'Não há prazo previamente estabelecido para avaliar ou alterar notas. As avaliações podem ser realizadas a qualquer momento.' },
        { q: '11. Existe uma data definida para a revelação dos resultados?', a: 'Não. A data de divulgação dos resultados ainda não foi estabelecida.' },
        { q: '12. O aplicativo permite acompanhar o andamento das avaliações?', a: 'Sim. O aplicativo dispõe de mecanismos de acompanhamento, comentários, avaliações e informações relacionadas aos concorrentes, respeitadas as restrições de acesso e de sigilo estabelecidas.' }
      ]},
      { id: 2, title: '2. Sobre elegibilidade e escolha dos concorrentes', questions: [
        { q: '13. Quais filmes podem concorrer?', a: 'A lista de filmes já foi previamente definida e é fechada. Não devem ser acrescentados novos filmes pelo Rob Bot ou pelos participantes.' },
        { q: '14. Filmes de qualquer época podem concorrer?', a: 'Sim. Não existe restrição temporal de elegibilidade. A lista de filmes, entretanto, permanece limitada às produções previamente selecionadas.' },
        { q: '15. Como são avaliados personagens que aparecem em mais de um filme?', a: 'O personagem é avaliado como um todo, considerando sua trajetória e participação nas diferentes produções em que aparece. Não são realizadas avaliações separadas para cada filme. Cada personagem concorre uma única vez.' },
        { q: '16. Como serão escolhidos os personagens concorrentes?', a: 'Os personagens serão selecionados às vésperas da votação, observando os limites quantitativos de cada categoria e os critérios de relevância.' },
        { q: '17. Existe limite de protagonistas masculinos por filme?', a: 'Sim. Cada filme poderá ter, no máximo, dois protagonistas masculinos.' },
        { q: '18. Existe limite de protagonistas femininas por filme?', a: 'Sim. Cada filme poderá ter, no máximo, duas protagonistas femininas.' },
        { q: '19. Existe limite de coadjuvantes masculinos por filme?', a: 'Sim. Cada filme poderá ter, no máximo, três coadjuvantes masculinos.' },
        { q: '20. Existe limite de coadjuvantes femininas por filme?', a: 'Sim. Cada filme poderá ter, no máximo, três coadjuvantes femininas.' },
        { q: '21. Existe limite de antagonistas por filme?', a: 'Sim. Cada filme poderá ter, no máximo, três antagonistas.' },
        { q: '22. Existe limite de canções por filme?', a: 'Não. Não há limite quantitativo de canções que podem concorrer por filme.' },
        { q: '23. Quais são os critérios para definir um protagonista?', a: 'A relevância é determinante. Para ser considerado protagonista, o personagem deve conduzir a trama ou possuir ampla relevância para seu desenvolvimento.' },
        { q: '24. Um personagem com pouco tempo de tela pode ser protagonista?', a: 'O tempo de tela, isoladamente, não é determinante. O que importa é sua importância efetiva para a condução ou desenvolvimento da trama.' },
        { q: 'Se um personagem aparece em vários filmes de uma franquia, ele ocupa vaga no limite de qual filme?', a: 'Ele conta no limite do primeiro filme em que aparece. Como franquias costumam repetir os mesmos protagonistas e antagonistas ao longo das continuações, essa regra evita que eles esgotem as vagas de indicação dos filmes seguintes.' }
      ]},
      { id: 3, title: '3. Sobre personagens e canções', questions: [
          { q: "O que acontece se dois concorrentes forem cadastrados com o mesmo nome?", a: "Na mesma categoria, o novo recebe um número no final, como (2), para os nomes não ficarem iguais." },
        { q: '25. Um personagem pode concorrer em mais de uma categoria?', a: 'A classificação deve observar sua função narrativa. A escolha entre protagonista, coadjuvante e antagonista deve considerar a relevância e o papel efetivamente desempenhado pelo personagem.' },
        { q: '26. Um personagem pode ser considerado protagonista mesmo sem ser o personagem principal absoluto?', a: 'Sim, desde que conduza a trama ou possua relevância suficientemente ampla para seu desenvolvimento.' },
        { q: '27. Como distinguir protagonista de coadjuvante?', a: 'O protagonista possui papel central na condução ou no desenvolvimento da narrativa. O coadjuvante, embora relevante, não ocupa essa posição central.' },
        { q: '28. Como identificar um antagonista?', a: 'É aquele que exerce oposição relevante ao protagonista ou aos objetivos centrais da narrativa. Não é necessário que seja necessariamente um vilão tradicional.' },
        { q: '29. Um personagem pode ser antagonista sem ser o vilão principal?', a: 'Sim. A categoria considera a função de oposição desempenhada na narrativa, não apenas a classificação moral do personagem.' },
        { q: '30. Como funciona a avaliação de personagens presentes em franquias?', a: 'A avaliação considera o personagem em sua totalidade, abrangendo suas diferentes aparições e sua trajetória ao longo das produções. Não se deve fragmentar a avaliação por filme.' },
        { q: '31. Quais canções podem concorrer?', a: 'Podem concorrer as canções que integrem efetivamente a trilha sonora do filme ou que sejam utilizadas nos créditos ou pós-créditos.' },
        { q: '32. Uma música utilizada apenas na divulgação do filme pode concorrer?', a: 'Não. O simples uso promocional ou a associação externa à produção não é suficiente para tornar uma canção elegível.' },
        { q: '33. Uma música que não aparece durante o filme, mas toca nos créditos, pode concorrer?', a: 'Sim. As canções utilizadas nos créditos ou pós-créditos também são elegíveis.' },
        { q: '34. Uma música composta anteriormente ao filme pode concorrer?', a: 'Sim, desde que efetivamente integre a trilha sonora ou os créditos/pós-créditos da produção.' },
        { q: '35. Uma música pode concorrer mesmo que não tenha sido composta especificamente para o filme?', a: 'Sim. O requisito é sua efetiva integração à produção, não necessariamente sua composição original para ela.' },
        { q: '36. Uma versão cover pode concorrer?', a: 'Sim, desde que a versão em questão integre efetivamente a trilha sonora ou os créditos/pós-créditos do filme.'},
        { q: 'A mesma regra de "concorrer uma única vez" vale para canções que tocam em mais de um filme?', a: 'Sim. Se a mesma canção aparecer na trilha sonora de mais de um filme da lista, ela concorre uma única vez, vinculada preferencialmente ao primeiro filme em que foi apresentada.' }
      ]},
      { id: 4, title: '4. Sobre assistir aos filmes e participar das avaliações', questions: [
        { q: '37. É obrigatório assistir aos filmes?', a: 'Sim. O participante deve assistir ao filme para avaliá-lo ou apresentar uma justificativa para não o ter assistido.' },
        { q: '38. É possível avaliar um filme sem tê-lo assistido?', a: 'Sim, desde que o participante apresente uma justificativa e ela seja aceita pelos demais votantes. Em caso de empate na decisão sobre a aceitação, o administrador terá a palavra final.' },
        { q: '39. Quem decide se uma justificativa para não assistir ao filme é válida?', a: 'Os demais participantes decidem se aceitam a justificativa. Caso haja empate, o administrador decide.' },
        { q: '40. Uma justificativa apresentada automaticamente garante o direito de avaliar?', a: 'Não. A justificativa precisa ser aceita pelos demais votantes, observada a possibilidade de desempate pelo administrador.' },
        { q: '41. É permitido deixar uma nota em branco?', a: 'Não. Não é permitido deixar notas em branco.' },
        { q: '42. A nota zero é válida?', a: 'Sim. A nota zero é perfeitamente válida e representa uma avaliação legítima.' },
        { q: '43. É possível alterar uma nota depois de registrá-la?', a: 'Sim. Não existe prazo para alterar as avaliações. O participante pode modificar sua nota a qualquer momento.' },
        { q: '44. Por que não existe prazo para alterar as notas?', a: 'Porque alguns personagens aparecem em diferentes produções e podem ser avaliados considerando uma trajetória mais ampla. Além disso, o sistema permite revisões individuais ao longo do tempo.' },
        { q: '45. Todos os participantes devem avaliar todos os concorrentes?', a: 'Sim. A regra geral é que todos os concorrentes recebam avaliações de todos os participantes.' },
        { q: '46. O que acontece se um participante se recusar a votar?', a: 'Caso alguém se recuse a votar, sua nota será atribuída automaticamente ao final das votações, utilizando a média dos participantes que efetivamente participaram e votaram.' },
        { q: '47. Quando é atribuída a nota automática?', a: 'Ao final das votações, depois que as avaliações dos participantes que efetivamente votaram estiverem disponíveis.' },
        { q: '48. A nota automática é zero?', a: 'Não. A nota automática corresponde à média dos participantes que participaram e votaram, e não a uma nota zero.' }
      ]},
      { id: 5, title: '5. Sobre o cálculo das notas e as classificações', questions: [
        { q: '49. Como é calculada a média das avaliações?', a: 'O sistema considera duas médias: a média aritmética simples de todas as notas e uma segunda média que desconsidera a menor nota, desde que existam pelo menos duas avaliações.' },
        { q: '50. Como é obtida a nota final?', a: 'A nota final corresponde à média entre a média simples e a média que desconsidera a menor nota, observadas as condições de cálculo.' },
        { q: '51. Por que existe uma média que desconsidera a menor nota?', a: 'Para reduzir o impacto de uma avaliação excepcionalmente discrepante sobre o resultado coletivo, sem simplesmente excluir a nota do cálculo geral.' },
        { q: '52. A menor nota é sempre desconsiderada?', a: 'Não. A exclusão ocorre apenas no cálculo da segunda média e depende da existência de pelo menos duas avaliações.' },
        { q: '53. O que acontece quando existe apenas uma avaliação?', a: 'Não há uma segunda nota que possa ser desconsiderada. Portanto, o cálculo deve utilizar a avaliação disponível, sem tratá-la como inexistente ou como zero.' },
        { q: '54. Uma nota ainda não registrada equivale a zero?', a: 'Não. A ausência de avaliação não deve ser confundida com uma nota zero.' },
        { q: '55. As notas são arredondadas?', a: 'A nota apresentada pode ser arredondada para fins de exibição, mas a classificação utiliza o valor real calculado, sem arredondamento prévio.' },
        { q: '56. Por que a classificação utiliza o valor não arredondado?', a: 'Para evitar que concorrentes com resultados ligeiramente diferentes sejam considerados empatados apenas por causa do arredondamento visual.' },
        { q: '57. É possível que dois concorrentes apareçam com a mesma nota exibida, mas tenham posições diferentes?', a: 'Sim. Isso pode acontecer porque a classificação considera os valores internos não arredondados.' },
        { q: '58. Como são tratados os concorrentes com notas iguais?', a: 'Os critérios específicos de desempate dependem da premiação. O Lobo-Guará de Ouro e o Grande Prêmio da Crítica possuem regras próprias.' },
        { q: '59. A avaliação de terceiros integra normalmente a nota final?', a: 'Não. As notas de terceiros não são incorporadas ordinariamente ao cálculo da nota individual. São utilizadas essencialmente como critério de desempate, conforme a regra aplicável.' },
        { q: '60. O administrador pode modificar a nota final de um concorrente?', a: 'Não. O administrador não pode alterar as notas atribuídas pelos participantes.' },
        { q: 'É possível dar notas decimais (ex.: 87,5) ou apenas números inteiros de 0 a 100?', a: 'A avaliação aceita notas de 0 a 100 conforme o campo do aplicativo (podendo incluir decimais se o seletor permitir). Independentemente do formato visual arredondado, o sistema usa sempre o valor exato na classificação.' },
        { q: 'Como funciona o cálculo da média final na prática? Pode dar um exemplo?', a: 'Suponha três notas: 60, 80 e 100.\n1. Média simples (todas as notas): (60 + 80 + 100) / 3 = 80.\n2. Segunda média (desconsiderando a menor nota, 60): (80 + 100) / 2 = 90.\n3. Nota final: média entre as duas → (80 + 90) / 2 = 85.\nSe houver apenas duas avaliações (ex.: 60 e 100), a média simples é 80, a média sem a menor é 100 e a nota final é 90.' }
      ]},
      { id: 6, title: '6. Sobre o Grande Prêmio da Crítica', questions: [
        { q: '61. O que é o Grande Prêmio da Crítica?', a: 'É uma das premiações internas do projeto, destinada a reconhecer os concorrentes com melhor desempenho a partir de indicadores externos e pontuações de premiações.' },
        { q: '62. Como funciona o Grande Prêmio da Crítica na categoria Filme?', a: 'A pontuação dos filmes considera indicadores do Rotten Tomatoes e do IMDb, além dos pontos obtidos em premiações externas.' },
        { q: '63. Como é calculada a pontuação do Rotten Tomatoes?', a: 'Quando estão disponíveis os indicadores de crítica e público, é utilizada a média entre ambos. Se apenas um deles estiver disponível, utiliza-se o indicador existente.' },
        { q: '64. Como é calculada a pontuação do IMDb?', a: 'A nota do IMDb, originalmente apresentada em escala de 0 a 10, é convertida para a escala de 0 a 100.' },
        { q: '65. Como são combinados os indicadores do Rotten Tomatoes e do IMDb?', a: 'São calculados a partir dos indicadores disponíveis, utilizando-se a média entre eles.' },
        { q: '66. O que acontece se um dos indicadores não estiver disponível?', a: 'O sistema utiliza os indicadores existentes, sem atribuir automaticamente nota zero ao dado ausente.' },
        { q: '67. As premiações externas também influenciam a pontuação dos filmes?', a: 'Sim. Os pontos obtidos em premiações externas são somados aos indicadores utilizados no cálculo.' },
        { q: '68. Como funciona o Grande Prêmio da Crítica nas categorias de personagens?', a: 'A pontuação considera as premiações externas pertinentes à atuação daquele personagem, observando os critérios de pontuação previamente estabelecidos.' },
        { q: '69. Como funciona o Grande Prêmio da Crítica na categoria Canção?', a: 'São consideradas as premiações externas concedidas à própria canção, e não simplesmente à trilha sonora ou ao filme.' },
        { q: '70. Quais premiações externas são consideradas?', a: 'O sistema contempla Oscar, Grammy, Globo de Ouro, BAFTA, Cannes, Veneza, Berlim, SAG/Actor Awards, Critics Choice Awards e Framboesa de Ouro.' },
        { q: '71. Todas as categorias dessas premiações são consideradas para os filmes?', a: 'Não. Para filmes, são consideradas as categorias pertinentes, excetuando-se as categorias de canção — entendidas como prêmios para canção, não soundtrack — e as categorias de atuação.' },
        { q: '72. Quais categorias externas são consideradas para personagens?', a: 'São consideradas as categorias de atuação, desde que o reconhecimento seja referente àquele personagem.' },
        { q: '73. Quais categorias externas são consideradas para canções?', a: 'São consideradas as categorias que premiam a própria canção.' },
        { q: '74. Como são consideradas as premiações musicais do Grammy?', a: 'As premiações musicais do Grammy são consideradas para filmes com peso equivalente ao de outras premiações, como o BAFTA, e para canções com peso equivalente ao Oscar.' },
        { q: '75. Como funciona a pontuação do Oscar?', a: 'A vitória no Oscar vale 5 pontos, a indicação vale 3 pontos e a presença na shortlist vale 1 ponto.' },
        { q: 'Qual é a data de corte usada para consultar as notas do IMDb e do Rotten Tomatoes?', a: 'As notas são consultadas no momento do cadastro/atualização administrativa do concorrente pelo administrador, já que esses indicadores mudam ao longo do tempo. Em caso de revisão programada antes da revelação dos resultados, o administrador pode atualizar todos os filmes de forma padronizada.' },
        { q: '77. Como funcionam as demais premiações principais?', a: 'Nas demais premiações principais, a vitória vale 3 pontos e a indicação vale 1 ponto.' },
        { q: '78. Como funcionam as shortlists das demais premiações?', a: 'As shortlists contempladas pelo sistema valem 0,5 ponto.' },
        { q: '79. Como funciona a pontuação da Framboesa de Ouro?', a: 'A vitória gera 3 pontos negativos, enquanto a indicação gera 1 ponto negativo.' },
        { q: '80. Os pontos de diferentes premiações podem ser acumulados?', a: 'Sim. Os pontos são cumulativos. Um mesmo concorrente pode somar pontuações provenientes de diferentes premiações e reconhecimentos.' },
        { q: '81. Um concorrente pode receber pontos por múltiplas vitórias na mesma premiação?', a: 'Sim. O sistema permite registrar múltiplas ocorrências, desde que correspondam a reconhecimentos efetivamente distintos.' },
        { q: '82. O que acontece quando uma premiação altera o nome de uma categoria?', a: 'As categorias que mudarem de nome ou formato serão adaptadas ao sistema de pontuação, preservando-se, tanto quanto possível, a correspondência entre o reconhecimento antigo e o novo.' },
        { q: '83. E quando uma categoria é dividida ou fundida?', a: 'O enquadramento deverá ser adaptado à nova estrutura, respeitando a natureza do reconhecimento e a equivalência com a categoria anteriormente existente.' },
        { q: '84. É possível contestar a pontuação externa?', a: 'A pontuação externa poderá ser revista quando houver erro em sua soma ou lançamento. Não se admite alteração arbitrária quando os dados e cálculos estiverem corretos.' },
        { q: '85. O que acontece se for identificado um erro em uma premiação externa?', a: 'O participante deverá informar o administrador, que poderá corrigir os dados ou a soma correspondente.' },
        { q: '86. Como funciona o desempate no Grande Prêmio da Crítica?', a: 'Em caso de empate, será considerada a melhor posição do concorrente no Lobo-Guará de Ouro.' }
      ]},
      { id: 7, title: '7. Sobre o Lobo-Guará de Ouro', questions: [
        { q: '87. O que é o Lobo-Guará de Ouro?', a: 'É uma das três premiações internas do projeto e tem como fundamento a avaliação dos próprios participantes.' },
        { q: '88. Como é calculada a classificação do Lobo-Guará?', a: 'A classificação utiliza a nota final calculada a partir das avaliações individuais, conforme a metodologia de médias do aplicativo.' },
        { q: '89. O Lobo-Guará utiliza notas arredondadas?', a: 'Não. A classificação considera o valor final não arredondado.' },
        { q: '90. Quantos concorrentes compõem o Top 5 do Lobo-Guará?', a: 'A premiação apresenta os cinco concorrentes mais bem classificados em cada categoria.' },
        { q: '91. Como funciona o desempate no Lobo-Guará?', a: 'O desempate utiliza a nota agregada (pontuação) do concorrente, obtida pela soma da nota da crítica com os pontos das premiações externas.' },
        { q: '92. As premiações externas substituem as notas dos participantes no Lobo-Guará?', a: 'Não. A classificação principal decorre das avaliações individuais. Os indicadores externos são utilizados como critérios de desempate.' },
        { q: '93. Um concorrente com muitas premiações externas pode vencer o Lobo-Guará mesmo com notas inferiores?', a: 'Não por causa das premiações externas isoladamente. Elas funcionam como critério de desempate, não como substituição da nota coletiva.' },
        { q: '94. O Lobo-Guará considera a avaliação de todos os participantes?', a: 'Sim. A classificação é construída a partir das avaliações individuais dos participantes, observadas as regras para justificativas aceitas e recusas de votação.' },
        { q: '95. O que acontece se dois concorrentes permanecerem empatados após o primeiro critério de desempate?', a: 'O critério oficial de desempate é a nota agregada/pontuação (nota da crítica + premiações externas). Caso o empate persista mesmo após esse critério, a decisão cabe ao administrador ou a um critério complementar definido em conjunto pelos participantes.' }
      ]},
      { id: 8, title: '8. Sobre o Meus Prêmios Freak', questions: [
        { q: '96. O que é o Meus Prêmios Freak?', a: 'É uma premiação interna que permite aos participantes escolher seus cinco concorrentes favoritos em cada categoria.' },
        { q: '97. Como funciona o Top 5 individual?', a: 'Cada participante organiza uma lista com até cinco concorrentes, atribuindo a cada posição uma pontuação específica.' },
        { q: '98. Qual é a pontuação do Top 5?', a: 'A pontuação é distribuída da seguinte forma:\n1º lugar: 25 pts\n2º lugar: 18 pts\n3º lugar: 15 pts\n4º lugar: 12 pts\n5º lugar: 10 pts' },
        { q: '99. Como é calculado o resultado coletivo?', a: 'São somados os pontos atribuídos por todos os participantes aos respectivos concorrentes.' },
        { q: '100. É obrigatório preencher as cinco posições?', a: 'Não. As posições podem ficar vazias e as vagas não preenchidas simplesmente não geram pontuação.' },
        { q: '101. Uma posição vazia recebe pontos?', a: 'Não. Uma posição não preenchida não atribui pontos a nenhum concorrente.' },
        { q: '102. O que acontece quando um concorrente aparece no Top 5 de mais de um participante?', a: 'Os pontos recebidos em cada lista são somados, compondo sua pontuação coletiva.' },
        { q: '103. Como serão utilizadas as reações nos comentários?', a: 'O Meus Prêmios Freak também terá um sistema de pontuação vinculado às reações feitas nos comentários. As reações poderão contribuir para o reconhecimento dos concorrentes.' },
        { q: '104. Quais são as reações disponíveis?', a: 'As 25 opções de reação disponíveis são:\n• Positivas: Obra-prima, Amei, Emocionante, Gostei Muito, Apaixonante, Gostei, Hilário, Divertido, Surpreendente, Curioso e Assustador.\n• Neutras: Meh e Sem Reação.\n• Negativas: Triste, O que foi isso?, Não faz sentido, Entediante, Cansativo, Decepcionante, Vergonha Alheia, Desgostei, Estressante, Nojento, Odiei e Merda.' },
        { q: 'Posso dar uma reação sem escrever comentário (ou comentar sem reagir)?', a: 'Sim! A reação e o comentário são totalmente independentes. Você pode registrar só a reação deixando o texto vazio, ou escrever um comentário/justificativa sem selecionar nenhuma reação — e também pode alterar qualquer um dos dois depois.' },
        { q: '105. Todas as reações possuem a mesma pontuação?', a: 'Não. Cada reação possui uma pontuação própria no Meus Prêmios Freak:\n• Obra-prima: +10 pts\n• Amei: +10 pts\n• Emocionante: +7 pts\n• Gostei Muito: +7 pts\n• Apaixonante: +5 pts\n• Gostei: +5 pts\n• Hilário: +3 pts\n• Divertido: +3 pts\n• Surpreendente: +3 pts\n• Curioso: +1 pt\n• Assustador: +1 pt\n• Meh: 0 pt\n• Sem Reação: 0 pt\n• Triste: -1 pt\n• O que foi isso?: -1 pt\n• Não faz sentido: -1 pt\n• Entediante: -3 pts\n• Cansativo: -3 pts\n• Decepcionante: -3 pts\n• Vergonha Alheia: -5 pts\n• Desgostei: -5 pts\n• Estressante: -5 pts\n• Nojento: -7 pts\n• Odiei: -10 pts\n• Merda: -10 pts' },
        { q: 'Como funciona o desempate no Meus Prêmios Freak?', a: 'Em caso de empate na pontuação do Top 5 (25/18/15/12/10 pts), o desempate é feito pela soma dos pontos das reações registradas nos comentários daquele concorrente:\n• Obra-prima, Amei: +10 | Emocionante, Gostei Muito: +7 | Apaixonante, Gostei: +5\n• Hilário, Divertido, Surpreendente: +3 | Curioso, Assustador: +1\n• Meh, Sem Reação: 0\n• Triste, O que foi isso?, Não faz sentido: -1\n• Entediante, Cansativo, Decepcionante: -3\n• Vergonha Alheia, Desgostei, Estressante: -5 | Nojento: -7 | Odiei, Merda: -10.' },
        { q: '106. Os comentários também podem influenciar a premiação?', a: 'Sim. As reações vinculadas aos comentários integram o sistema de pontuação do Meus Prêmios Freak.' },
        { q: '107. O Meus Prêmios Freak utiliza as notas individuais de 0 a 100?', a: 'Seu mecanismo próprio é o Top 5 e a pontuação vinculada às reações nos comentários. Não se deve confundir esse sistema com o cálculo de notas do Lobo-Guará.' },
        { q: 'Posso colocar o mesmo concorrente em mais de uma posição no meu Top 5?', a: 'Não. Cada posição do Top 5 (1º ao 5º lugar) deve ser ocupada por um concorrente diferente.' },
        { q: 'Se eu mudar minha reação em um comentário, os pontos do Meus Prêmios Freak atualizam automaticamente?', a: 'Sim. Ao editar ou alterar uma reação salva, o cálculo da pontuação do concorrente é atualizado automaticamente.' },
        { q: 'Minhas reações em comentários de outros participantes contam da mesma forma que as minhas?', a: 'Sim. Todas as reações válidas registradas nos comentários integram o sistema de pontuação, independentemente de quem publicou o comentário.' }
      ]},
      { id: 9, title: '9. Sobre comentários, acesso e administração', questions: [
          { q: "Como filtro os comentários?", a: "Em Comentários dá para escolher entre tudo, só comentários ou só reações, filtrar por emoji, justificativa, categoria e autor, e mudar a ordem." },
          { q: "É possível recuperar um concorrente arquivado?", a: "Sim. O Admin pode restaurá-lo em Estatísticas, na área Arquivados." },
          { q: "É possível exportar os resultados do clube?", a: "O Admin pode exportar classificação, ranking e premiações em CSV ou Excel pelo botão Canva, ou copiar um resumo formatado." },
          { q: "Como envio uma sugestão ou aviso de erro sobre o Rob Bot?", a: "Na tela do Rob Bot, toque no botão com o ponto de interrogação para enviar um feedback." },
        { q: '108. Quais tipos de comentários podem ser registrados?', a: 'O aplicativo contempla quatro tipos: justificativa da nota, motivo da escolha no Top 5, crítica sobre a indicação e observações gerais.' },
        { q: '109. Para que serve a justificativa da nota?', a: 'Para que o participante explique os motivos que fundamentaram sua avaliação individual.' },
        { q: '110. Para que serve o motivo do Top 5?', a: 'Para que o participante explique por que escolheu determinado concorrente entre seus cinco favoritos.' },
        { q: '111. O que é uma crítica sobre a indicação?', a: 'É um comentário destinado a discutir a própria presença do concorrente na categoria, podendo abordar sua pertinência ou adequação.' },
        { q: '112. O que são as observações gerais?', a: 'São comentários livres que permitem registrar considerações sobre os filmes, personagens, canções e demais aspectos do projeto.' },
        { q: '113. Como funciona o acesso ao aplicativo?', a: 'O acesso ocorre por meio de contas cadastradas, com autenticação por e-mail e PIN de quatro dígitos.' },
        { q: '114. Quem pode visualizar todas as notas?', a: 'Somente o administrador pode visualizar as notas de todos os participantes. Cada participante pode visualizar suas próprias avaliações.' },
        { q: '115. O administrador pode alterar as notas dos participantes?', a: 'Não. O administrador pode corrigir informações e dados cadastrais, mas não pode modificar as notas atribuídas pelos participantes.' },
        { q: '116. O que o administrador pode fazer?', a: 'O administrador pode gerenciar cadastros, corrigir dados, administrar os controles do aplicativo, consultar informações administrativas e gerenciar funcionalidades de estatísticas e exportações conforme suas permissões.' },
        { q: '117. O que fazer quando uma informação do aplicativo estiver incorreta?', a: 'O participante deve comunicar o erro ao administrador, que poderá verificar e corrigir os dados.' },
        { q: '118. Os participantes podem alterar diretamente informações incorretas dos concorrentes?', a: 'A correção dos dados é atribuição administrativa. Portanto, os participantes devem comunicar os erros ao administrador.' },
        { q: '119. O aplicativo possui mecanismos de bloqueio de informações?', a: 'Sim. Existem controles destinados a restringir a visualização de notas de outros participantes, médias, classificações e resultados até o momento adequado de divulgação.' },
        { q: '120. Por que existem esses bloqueios?', a: 'Para preservar o sigilo das avaliações, evitar influência indevida entre participantes e impedir que resultados sejam conhecidos antes da liberação autorizada.' },
        { q: 'Quando o administrador desbloqueia os resultados, o que exatamente fica visível para todos?', a: 'Os bloqueios são independentes e controlados pelo administrador. Quando liberados, passam a exibir as médias, classificações, pódios e resultados autorizados — mantendo as notas individuais dos demais participantes protegidas conforme a configuração de privacidade vigente.' },
        { q: 'O administrador pode dar voto de minerva em caso de empate?', a: 'Sim. Quando há empate em decisões coletivas do clube (como aceitar ou não uma justificativa para não assistir a um filme) ou quando um empate persiste após os critérios oficiais, o administrador tem a palavra final.' },
        { q: 'O que acontece se eu esquecer meu PIN de 4 dígitos?', a: 'Basta entrar em contato com o administrador para verificar ou redefinir o seu PIN de acesso.' }
      ]},
      { id: 10, title: '10. Lista oficial de filmes e orientações complementares', questions: [
        { q: '121. Quais filmes integram oficialmente o projeto?', a: 'Harry Potter:\n1. Harry Potter e a Pedra Filosofal\n2. Harry Potter e o Prisioneiro de Azkaban\n3. Harry Potter e o Cálice de Fogo\n4. Harry Potter e a Ordem da Fênix\n5. Harry Potter e o Enigma do Príncipe\n6. Harry Potter e as Relíquias da Morte – Parte 1\n7. Harry Potter e as Relíquias da Morte – Parte 2\n8. Harry Potter e a Câmara Secreta\n\nWicked:\n9. Wicked Pt.1\n10. Wicked Pt. 2\n\nPiratas do Caribe:\n11. Piratas do Caribe: A Maldição do Pérola Negra\n12. Piratas do Caribe: O Baú da Morte\n13. Piratas do Caribe: No Fim do Mundo\n14. Piratas do Caribe: Navegando em Águas Misteriosas\n15. Piratas do Caribe: A Vingança de Salazar\n\nAbracadabra:\n16. Abracadabra\n17. Abracadabra 2\n18. Abracadabra 3\n\nAs Crônicas de Nárnia:\n19. As Crônicas de Nárnia: O Leão, a Feiticeira e o Guarda-Roupa\n20. As Crônicas de Nárnia: Príncipe Caspian\n21. As Crônicas de Nárnia: A Viagem do Peregrino da Alvorada\n\nOutras produções:\n22. O Lar das Crianças Peculiares\n23. Escola do Bem e do Mal\n24. Odisseia\n25. As Crônicas de Spiderwick\n26. Ponte para Terabítia\n27. Sete Minutos Depois da Meia-Noite\n28. O Aprendiz de Feiticeiro\n29. O Expresso Polar\n30. A Garota da Capa Vermelha' },
        { q: '122. O Rob Bot pode acrescentar filmes à lista?', a: 'Não. A relação é fechada e não deve ser modificada pelo bot. O Rob Bot pode apenas informar quais filmes fazem parte do projeto.' },
        { q: '123. O Rob Bot pode escolher os personagens e as canções concorrentes?', a: 'Não. A seleção será realizada às vésperas da votação pelos responsáveis pelo projeto. O bot deve apenas explicar os critérios de elegibilidade e os limites de concorrentes.' },
        { q: '124. Como o Rob Bot deve responder a uma pergunta que não esteja prevista no regulamento?', a: 'Deve explicar que não há uma regra expressamente estabelecida para aquela situação e, quando pertinente, recomendar que o participante consulte o administrador. Não deve inventar critérios ou apresentar interpretações próprias como se fossem regras oficiais.' },
        { q: '125. O Rob Bot pode modificar uma avaliação ou uma informação do aplicativo?', a: 'Não. Sua função é orientar e esclarecer dúvidas. As operações administrativas devem permanecer restritas às funcionalidades e permissões próprias do aplicativo.' },
        { q: '126. O que fazer quando houver divergência sobre a interpretação de uma regra?', a: 'A questão deve ser encaminhada ao administrador, que poderá esclarecer a aplicação do regulamento, observadas as regras específicas de decisão coletiva já estabelecidas.' }
      ]},
      { id: 11, title: '11. Sobre as Anotações', questions: [
          { q: "Quais modelos de anotação existem?", a: "Nota em Branco, Critérios por Categoria, Critérios Gerais, Ficha por Categoria e Ficha Geral." },
          { q: "Qual a diferença entre os modelos por categoria e os gerais?", a: "No modelo por categoria você escolhe um item antes de criar. No geral você escolhe um filme e avalia os concorrentes ligados a ele em todas as categorias." },
          { q: "Qual a diferença entre Critérios e Ficha?", a: "Critérios traz a tabela de notas por critério. A Ficha traz a tabela e também campos de impressões, prós, contras, comparação e momentos marcantes." },
          { q: "Qual a diferença entre Comentarista e Crítico?", a: "Comentarista tem 10 critérios gerais valendo até 10 cada. Crítico tem 20 critérios (10 gerais e 10 técnicos) valendo até 5 cada. Os pesos podem ser ajustados, desde que somem 100." },
          { q: "Posso trocar um critério por outro?", a: "Sim. Pelo menu da tabela você pode alterar os nomes e descrições dos critérios. Na comparação, um critério trocado ganha uma linha própria." },
          { q: "As anotações são salvas automaticamente?", a: "Sim, cerca de 2 segundos depois da última alteração. Há também o botão Salvar. Antes de fechar, confira se aparece Salvo." },
          { q: "Quem pode ver minhas anotações?", a: "Você e o Admin. O Admin vê as anotações de todos e pode apagá-las, mas não edita as dos outros." },
          { q: "Como apago e recupero uma anotação?", a: "Use a lixeira no card ou selecione várias pelo botão vermelho. Elas vão para a Lixeira, na barra lateral, onde ficam por 7 dias e podem ser restauradas." },
          { q: "Como organizo minhas anotações?", a: "Use a busca e a ordenação no topo. A barra lateral muda a visualização (listas ou ícones) e filtra por tipo de nota e categoria." },
          { q: "Como mudo o ícone e a cor de uma anotação?", a: "Abra a anotação e toque no ícone ao lado do título. Há uma aba de ícones, com busca, e outra de cores." },
          { q: "Como funciona o botão Comparar?", a: "Em Anotações, toque em Comparar, escolha a categoria, quantos itens (2 a 5) e quais. Só aparecem itens com notas salvas em alguma anotação." },
          { q: "Como a comparação trata notas de 10 e de 5 pontos?", a: "Cada nota vira o percentual do máximo possível. Assim, 4 de 5 e 8 de 10 são ambos 80%." },
          { q: "O que significam as cores e o N/A na comparação?", a: "Cada coluna tem uma cor. A célula é pintada com a cor de quem foi melhor; o tom claro indica que só aquele item foi avaliado no critério. N/A significa que não há nota. Empate entre todos fica sem cor." },
          { q: "Posso comparar itens de categorias diferentes?", a: "Não, porque os critérios mudam de uma categoria para outra." },
          { q: "O que posso fazer na Nota em Branco?", a: "Formatar o texto, criar listas e listas de tarefas, inserir planilhas, links, comentários, cards e imagens dos concorrentes e outros blocos. O botão Página muda fundo, fonte, linhas, colunas, margens e formato." },
          { q: "Como mesclo células de uma planilha na nota?", a: "Arraste sobre as células para selecioná-las, clique com o botão direito e escolha Mesclar. No mesmo menu há estilo, cabeçalho, nota de célula e exclusão de linhas e colunas." },
          { q: "Como mudo a posição de uma imagem na nota?", a: "Clique com o botão direito na imagem. Dá para deixar em linha, à esquerda, à direita, centralizada, em frente ou atrás do texto e mudar o tamanho." },
          { q: "Como exporto uma anotação?", a: "Nas fichas e critérios use o botão Exportar. Na Nota em Branco, abra Página e escolha PDF ou DOCX." },
          { q: "A barra de ferramentas ocupa muito espaço no celular. O que faço?", a: "Na Nota em Branco, use o botão Ampliar ou Reduzir para mostrar ou esconder as ferramentas." },
      ]}
    ];
