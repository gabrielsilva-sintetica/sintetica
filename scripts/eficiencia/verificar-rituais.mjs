#!/usr/bin/env node
// Mede os rituais por worktree (git local, sem IA) e manda para o banco (`painel.ritual_registrar`), de onde o Spider e a
// Central de Comando leem. Só lê o repositório. Rode em cada máquina que tenha worktrees (a do Gabriel e a do Grok).
//   node scripts/eficiencia/verificar-rituais.mjs [--raiz <pasta do repositório>] [--host <nome>] [--sem-enviar] [--json]
// Credenciais para enviar: A2A_SUPABASE_URL e A2A_SUPABASE_KEY.
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rpc } from './lib.mjs';
import { medir } from './rituais.mjs';

const args = process.argv.slice(2);
const valor = (nome, padrao) => {
  const i = args.indexOf(nome);
  return i >= 0 ? args[i + 1] : padrao;
};

try {
  const raiz = valor('--raiz', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..'));
  const host = valor('--host', os.hostname());
  const itens = medir(raiz);
  if (args.includes('--json')) console.log(JSON.stringify({ host, itens }, null, 2));
  else for (const i of itens) console.log(`${i.principal ? '*' : ' '} ${i.worktree.padEnd(34)} ${String(i.branch ?? '-').padEnd(40)} sujo=${i.sujo} à frente=${i.a_frente} atrás=${i.atras} md=${i.md_execucao_tocado ? 's' : 'n'} memória=${i.memoria_tocada ? 's' : 'n'}${i.mesclada ? ' mesclada' : ''}`);
  if (!args.includes('--sem-enviar')) {
    const r = await rpc('ritual_registrar', { p: { host, itens } });
    console.log(`Enviado: ${r.worktrees} worktree(s) de ${r.host}.`);
  }
} catch (e) {
  console.error(`verificar-rituais: ${e.message}`);
  process.exit(1);
}
