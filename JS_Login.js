
    function showLogin(errorMsg = '') {

      const root = document.getElementById('app');

      if (!root) return;

      root.className = 'min-h-screen flex items-center justify-center p-6 text-zinc-400';

      root.innerHTML = `

        <form onsubmit="doLogin(event)" class="w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4 shadow-2xl">

          <div class="text-center space-y-1">

            <div class="w-12 h-12 rounded-2xl bg-amber-400 text-zinc-950 flex items-center justify-center text-2xl mx-auto shadow"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clapperboard preview-icon"><path d="m12.296 3.464 3.02 3.956"/><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m6.18 5.276 3.1 3.899"/></svg></div>

            <h1 class="text-xl font-bold text-amber-300">Clube do Filme - Fantasy Edition</h1>

            <p class="text-xs text-zinc-400">Entre com seu e-mail e PIN</p>

          </div>

          ${errorMsg ? `<div class="text-xs text-rose-300 bg-rose-950 border border-rose-500/30 rounded-lg px-3 py-2 text-center">${esc(errorMsg)}</div>` : ''}

          <div class="space-y-2.5">

            <input name="email" type="email" required value="${esc(state.auth.email)}" placeholder="Seu e-mail"

              class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400" />

            <input name="pin" type="password" inputmode="numeric" required placeholder="Seu PIN (4 dígitos)"

              class="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400" />

          </div>

          <button type="submit" class="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-yellow-300 font-bold text-sm text-zinc-950 transition">Entrar</button>

        </form>`;

    }



    function doLogin(e) {

      e.preventDefault();

      const email = e.target.email.value.trim().toLowerCase();

      const pin = e.target.pin.value.trim();

      state.auth.email = email;

      document.getElementById('app').innerHTML = `<div class="text-center space-y-2"><div class="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto"></div><p class="text-xs text-zinc-400">Entrando...</p></div>`;

      google.script.run

        .withSuccessHandler(data => {

          if (!data || !data.authorized) {

            showLogin(data?.message || 'E-mail ou PIN inválidos.');

            return;

          }

          state.auth.token = data.token;

          state.user = data.user;

          state.locks = data.locks || {};

          state.capabilities = data.capabilities || {};

          state.items = data.items || [];

          state.rankings = data.rankings || {};

          state.comments = data.comments || {};

          state.lastModified = data.lastModified || {};

          state.activityLog = data.activityLog || [];

          state.voteHistory = data.voteHistory || [];

          state.archivedItems = data.archivedItems || [];

          render();

        })

        .withFailureHandler(err => showLogin('Erro: ' + (err.message || err)))

        .login(email, pin);

    }



    showLogin();
