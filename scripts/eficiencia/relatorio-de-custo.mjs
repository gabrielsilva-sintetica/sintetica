#!/usr/bin/env node
// Relatório de custo e cache do Vega, sem IA: uma chamada de banco e uma tabela. Rode todo dia (cron ou tarefa agendada).
//   node scripts/eficiencia/relatorio-de-custo.mjs [--dias 7] [--json] [--saida relatorio.md]
// Lê `painel.eficiencia_relatorio` (SQL sobre `llm_usage`). Credenciais: A2A_SUPABASE_URL e A2A_SUPABASE_KEY.
import { writeFileSync } from 'node:fs';
import { relatorioEmMarkdown, rpc } from './lib.mjs';

const args = process.argv.slice(2);
const valor = (nome, padrao) => {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : padrao;
};

try {
  const dias = Number(valor('--dias', '7'));
  const r = await rpc('eficiencia_relatorio', { p_dias: dias });
  const saida = args.includes('--json') ? JSON.stringify(r, null, 2) : relatorioEmMarkdown(r);
  const arquivo = valor('--saida', null);
  if (arquivo) writeFileSync(arquivo, saida + '\n', 'utf8');
  else console.log(saida);
} catch (e) {
  console.error(`relatorio-de-custo: ${e.message}`);
  process.exit(1);
}
