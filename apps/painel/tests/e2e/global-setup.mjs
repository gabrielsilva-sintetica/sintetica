// Sobe a pilha real uma vez para todas as especificações e devolve a função que derruba tudo no fim.
// As credenciais e as URLs vão para os testes só pelo ambiente do processo (nunca para arquivo ou saída).
import { subirPilha } from './pilha.mjs';

export default async function globalSetup() {
  const t0 = Date.now();
  const pilha = await subirPilha();
  process.env.PAINEL_E2E_WEB_URL = pilha.urls.web;
  process.env.PAINEL_E2E_API_URL = pilha.urls.api;
  process.env.PAINEL_E2E_CONTROLE_URL = pilha.urls.controle;
  process.env.PAINEL_E2E_CONTAINER = pilha.container;
  process.env.PAINEL_E2E_USUARIO = pilha.usuario;
  process.env.PAINEL_E2E_SENHA = pilha.senha;
  process.env.PAINEL_E2E_CHAVE_INTERNA = pilha.chaveInterna;
  console.log(
    `[e2e] pilha real de pé em ${Math.round((Date.now() - t0) / 1000)} s: web ${pilha.urls.web} · api ${pilha.urls.api} · agente falso ${pilha.urls.agente} · pg ${pilha.portas.pg}`,
  );
  return async () => {
    await pilha.derrubar();
    console.log('[e2e] pilha derrubada.');
  };
}
