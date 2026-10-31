// Registro das execuções do Spider no painel (`painel.spider_execucoes`, migration 20261030365000): cada conserto, caça a bugs
// e revisão guarda tipo, duração, modelo, tokens, o equivalente em API (a assinatura não cobra por token) e o resultado, e deixa
// uma linha em `llm_usage` com custo 0. Se o banco ainda não tem a função ou a rede caiu, a execução vai para
// `execucoes-pendentes.jsonl` na pasta do Spider e é reenviada na ronda seguinte: nenhum registro se perde.
import { randomUUID } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { log } from './util.mjs';

const arq = (cfg, nome) => path.join(cfg.pasta, nome);

/** Monta o registro a partir do JSON que `claude -p --output-format json` devolve (ou de campos soltos). */
export function execucaoDeClaude({ tipo, achado, alvo, branch, commit, inicio, saida, resultado, detalhe, ms }) {
  const modelos = saida?.modelUsage ? Object.keys(saida.modelUsage) : [];
  const u = saida?.usage ?? {};
  return {
    id: randomUUID(), tipo, achado, alvo, branch, commit_sha: commit,
    inicio: new Date(inicio ?? Date.now()).toISOString(),
    duracao_ms: Math.round(ms ?? saida?.duration_ms ?? 0),
    modelo: modelos[0] ?? null,
    input_tokens: u.input_tokens ?? 0, output_tokens: u.output_tokens ?? 0,
    cache_write_tokens: u.cache_creation_input_tokens ?? 0, cache_read_tokens: u.cache_read_input_tokens ?? 0,
    custo_equivalente_usd: Number(saida?.total_cost_usd ?? 0),
    resultado, detalhe, sessao: saida?.session_id ?? null,
  };
}

function anexar(cfg, nome, linha) {
  mkdirSync(cfg.pasta, { recursive: true });
  appendFileSync(arq(cfg, nome), JSON.stringify(linha) + '\n');
}

/** Grava a execução no painel; se falhar, guarda na fila local. Devolve true se chegou ao banco. */
export async function registrarExecucao(rpc, cfg, exec) {
  try { anexar(cfg, 'execucoes.jsonl', exec); } catch { /* disco: segue */ }
  if (cfg.seco) return false;
  try {
    await rpc('spider_execucao_registrar', { p: exec });
    return true;
  } catch (e) {
    log('erro', 'não registrou a execução no painel (fica na fila local)', { erro: String(e?.message ?? e), tipo: exec.tipo });
    try { anexar(cfg, 'execucoes-pendentes.jsonl', exec); } catch { /* disco: segue */ }
    return false;
  }
}

/** Reenvia a fila local. A função do banco é idempotente por `id`. */
export async function reenviarPendentes(rpc, cfg) {
  const f = arq(cfg, 'execucoes-pendentes.jsonl');
  if (cfg.seco || !existsSync(f)) return { enviadas: 0, restam: 0 };
  const linhas = readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  const restam = [];
  let enviadas = 0;
  for (const e of linhas) {
    try { await rpc('spider_execucao_registrar', { p: e }); enviadas += 1; } catch { restam.push(e); }
  }
  writeFileSync(f, restam.map((e) => JSON.stringify(e)).join('\n') + (restam.length ? '\n' : ''));
  return { enviadas, restam: restam.length };
}

/** Execuções locais das últimas `horas` (para o resumo e o relatório). */
export function execucoesLocais(cfg, horas = 24, agora = Date.now()) {
  const f = arq(cfg, 'execucoes.jsonl');
  if (!existsSync(f)) return [];
  return readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch { return null; } })
    .filter((e) => e && Date.parse(e.inicio) >= agora - horas * 3600e3);
}
