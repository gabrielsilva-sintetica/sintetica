#!/usr/bin/env node
// Executor da VPS: `executor-vps rodar` fica no ar reivindicando pedidos da fila do painel e rodando Claude Code.
import { carregarConfig, faltas } from '../src/config.mjs';
import { criarApi } from '../src/api.mjs';
import { criarRelato } from '../src/frota.mjs';
import { log, rodarLaco } from '../src/laco.mjs';
import { gravarEstudo } from '../src/estudo.mjs';

const AJUDA = `Executor da VPS (fila painel -> Claude Code na assinatura).

  executor-vps rodar     fica no ar: EXECUTOR_PARALELO vagas reivindicam pedidos e rodam claude -p
  executor-vps uma       esvazia a fila uma vez e sai
  executor-vps estudo    grava na fila o estudo diário do Spider (dados do dia + agentes/spider/prompts/estudo-diario.md)
  executor-vps status    mostra a configuração em uso (sem valores secretos)
  executor-vps ajuda

Variáveis: PAINEL_API_URL, PAINEL_INTERNAL_KEY, EXECUTOR_PARALELO, EXECUTOR_TIMEOUT_MIN, EXECUTOR_POLL_S, EXECUTOR_BATIMENTO_S,
EXECUTOR_AGENTES, EXECUTOR_REPOS_DIR, EXECUTOR_CLAUDE_BIN, EXECUTOR_FERRAMENTAS, EXECUTOR_CLAUDE_ARGS,
EXECUTOR_MODELO_EDWIN|DISTILLA|SPIDER, EXECUTOR_NOME, A2A_SUPABASE_URL e A2A_SUPABASE_KEY (relato na frota).`;

const cmd = process.argv[2] || 'ajuda';
const cfg = carregarConfig();
if (cmd === 'status') {
  console.log(JSON.stringify({ ...cfg, chave: cfg.chave ? '(definida)' : '(falta)' }, null, 2));
} else if (cmd === 'estudo') {
  console.log(JSON.stringify(await gravarEstudo(cfg)));
} else if (cmd === 'rodar' || cmd === 'uma') {
  const f = faltas(cfg);
  if (f.length) { console.error(`Faltam variáveis: ${f.join(', ')}`); process.exit(2); }
  const parar = { valor: false };
  for (const s of ['SIGINT', 'SIGTERM']) {
    process.on(s, () => {
      log(`${s}: terminando (os pedidos rodando voltam à fila pelo batimento)`);
      parar.valor = true;
      setTimeout(() => process.exit(0), 3000);
    });
  }
  log(`executor no ar: ${cfg.paralelo} vagas, agentes ${cfg.agentes.join(',')}, API ${cfg.apiUrl}`);
  const relato = criarRelato(cfg, fetch, { log });
  log(`relato na frota: ${relato.ligado ? 'ligado' : 'desligado (faltam A2A_SUPABASE_URL e A2A_SUPABASE_KEY)'}`);
  await rodarLaco(cfg, { ...criarApi(cfg), relatar: relato.relatar }, { parar, uma: cmd === 'uma' });
} else {
  console.log(AJUDA);
}
