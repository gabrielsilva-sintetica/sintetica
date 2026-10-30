#!/usr/bin/env node
// Varredura de saúde, sem IA: lê `painel.saude_varredura` (SQL), lista os achados e, com --consertar, aplica sozinha só
// os consertos por código (agente preso, rotina travada, execução parada). O que pede decisão fica como aviso para
// o Spider (ou o Grok Machine, ou uma pessoa) tratar. A IA só entra quando ela acha problema.
//   node scripts/eficiencia/varredura-de-saude.mjs [--consertar] [--gravar] [--json] [--quieto]
// Saída: 0 sem alerta nem aviso, 1 com aviso, 2 com alerta. `--quieto` só escreve quando há aviso ou alerta.
// Credenciais: A2A_SUPABASE_URL e A2A_SUPABASE_KEY.
import { acoesDeConserto, rpc, varreduraEmMarkdown } from './lib.mjs';

const args = process.argv.slice(2);
const tem = (f) => args.includes(f);

try {
  let v = await rpc('saude_varredura');
  const feitos = [];
  if (tem('--consertar')) {
    for (const acao of acoesDeConserto(v.achados)) feitos.push(await rpc('saude_consertar', { p: { acao } }));
    if (feitos.length) v = await rpc('saude_varredura'); // o que sobrou depois dos consertos
  }
  if (tem('--gravar')) await rpc('saude_registrar', { p: { origem: 'varredura', resumo: v.resumo, achados: v.achados } });
  const res = v.resumo ?? {};
  const codigo = res.alerta > 0 ? 2 : res.aviso > 0 ? 1 : 0;
  if (!(tem('--quieto') && codigo === 0)) {
    console.log(tem('--json') ? JSON.stringify({ ...v, consertos: feitos }, null, 2) : varreduraEmMarkdown(v));
    if (feitos.length && !tem('--json')) console.log(`\nConsertos aplicados: ${feitos.map((f) => `${f.acao} (${f.alteradas})`).join(', ')}`);
  }
  process.exit(codigo);
} catch (e) {
  console.error(`varredura-de-saude: ${e.message}`);
  process.exit(3);
}
