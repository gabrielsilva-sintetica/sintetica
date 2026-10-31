#!/usr/bin/env node
// distilla-kit — roda os kits do Distilla de qualquer pasta do monorepo.
//   distilla-kit listar                 kits e scripts
//   distilla-kit <kit>/<script> [args]  roda o script (python -I, bash ou node), a partir da raiz do repositório
// Exemplos: distilla-kit pecas/baixar_link_compartilhado <link> <destino>
//           distilla-kit geracao-de-imagens/imagem_para_web <entrada> <saida>
//           distilla-kit ferramentas/auditoria-botoes-campos apps/painel
import { spawnSync } from 'node:child_process';
import { listarKits, resolver, RAIZ_DO_REPO } from './kits.mjs';

const [alvo, ...resto] = process.argv.slice(2);
if (!alvo || alvo === 'listar' || alvo === '--help') {
  const kits = listarKits();
  console.log(JSON.stringify(Object.fromEntries(Object.entries(kits).map(([k, v]) => [k, v.scripts])), null, 2));
  process.exit(alvo ? 0 : 2);
}
const r = resolver(alvo);
if (!r) {
  console.error(`Não achei o script "${alvo}". Use: distilla-kit listar`);
  process.exit(2);
}
const p = spawnSync(r.comando[0], [...r.comando.slice(1), ...resto], { stdio: 'inherit', cwd: RAIZ_DO_REPO });
process.exit(p.status ?? 1);
