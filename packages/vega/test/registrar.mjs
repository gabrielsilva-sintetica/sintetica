// Os fontes do pacote importam sem extensão (como o Next e o tsc do app esperam). Para o `node --test`
// rodar o TypeScript direto, este gancho tenta `.ts` e `.tsx` quando um import relativo não acha o arquivo.
import { registerHooks } from 'node:module';

registerHooks({
  resolve(especificador, contexto, proximo) {
    try {
      return proximo(especificador, contexto);
    } catch (erro) {
      if (erro?.code !== 'ERR_MODULE_NOT_FOUND' || !/^\.\.?\//.test(especificador)) throw erro;
      for (const extensao of ['.ts', '.tsx']) {
        try {
          return proximo(especificador + extensao, contexto);
        } catch {
          // tenta a próxima
        }
      }
      throw erro;
    }
  },
});
