const URL_API = 'COLE_AQUI_O_SEU_LINK_EXEC';

function runner(ok = () => {}, fail = console.error) {
  return new Proxy({}, {
    get: (_, name) => {
      if (name === 'withSuccessHandler') return f => runner(f, fail);
      if (name === 'withFailureHandler') return f => runner(ok, f);
      return (...args) =>
        fetch(URL_API, {
          method: 'POST',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ fn: name, args })
        })
          .then(r => r.text())
          .then(txt => {
            const r = JSON.parse(txt);
            if (!r.ok) throw new Error(r.error || 'Erro no servidor');
            return r.data;
          })
          .then(ok, fail);
    }
  });
}

window.google = { script: { get run() { return runner(); } } };