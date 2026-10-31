// Relatório da ronda em Markdown (vai para o disco da VPS e para o terminal) e estado em disco do daemon.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { emBrasilia } from './util.mjs';

const ICONE = { alerta: 'ALERTA', aviso: 'aviso', info: 'info' };

export function emMarkdown(r) {
  const L = [];
  L.push(`# Ronda do Spider: ${r.em}`);
  L.push('');
  L.push(`- **Achados:** ${r.resumo.alerta} alerta(s), ${r.resumo.aviso} aviso(s), ${r.resumo.info} info. ${r.seco ? '**Modo seco: nada foi gravado, pedido ou aberto.**' : ''}`);
  if (r.maquina) L.push(`- **Máquina (${r.maquina.host}):** memória ${r.maquina.memoriaPct}%, disco ${r.maquina.discoPct ?? '?'}%, carga ${r.maquina.cargaPorNucleo}/núcleo, ligada há ${r.maquina.ativoHoras} h.`);
  L.push(`- **Sondas:** ${r.sondas.map((s) => `${s.nome} ${s.ok ? 'ok' : 'FORA'} (${s.ms} ms)`).join(', ') || 'nenhuma'}.`);
  if (r.dossie) L.push(`- **Logs lidos (${r.dossie.janela?.horas} h):** ${r.dossie.agentes?.length ?? 0} agentes, ${r.dossie.erros_repetidos?.length ?? 0} grupos de erro repetido, ${r.dossie.filas?.length ?? 0} filas, ${r.dossie.mensagens?.length ?? 0} mensagens recentes.`);
  else if (r.erroDossie) L.push(`- **Logs:** não foi possível ler (${r.erroDossie}).`);
  if (r.pedidos.length) L.push(`- **Logs pedidos:** ${r.pedidos.map((p) => `${p.alvo}${p.ok ? '' : ' (falhou: ' + p.erro + ')'}`).join(', ')}.`);
  if (r.casos != null) L.push(`- **Casos entregues ao ciclo da painel-api:** ${r.casos}.`);
  L.push('');
  if (!r.achados.length) L.push('Nenhum achado: a teia está firme.');
  for (const a of r.achados) L.push(`- [${ICONE[a.gravidade]}] \`${a.check}\` ${a.alvo ? `(${a.alvo})` : ''}: ${a.detalhe}${a.conserto && a.conserto !== 'nenhum' ? ` → ${a.conserto}` : ''}${a.causa ? ` Causa provável: ${a.causa}.` : ''}${a.correcao ? ` Correção proposta: ${a.correcao}.` : ''}`);
  L.push('');
  return L.join('\n');
}

export function lerEstado(pasta) {
  try { return JSON.parse(readFileSync(path.join(pasta, 'estado.json'), 'utf8')); } catch { return { rondas: 0 }; }
}

export function gravarEstado(pasta, estado) {
  mkdirSync(pasta, { recursive: true });
  writeFileSync(path.join(pasta, 'estado.json'), JSON.stringify(estado, null, 2));
}

/** Acrescenta a ronda ao relatório do dia (um arquivo por dia, Brasília). */
export function guardarRelatorio(pasta, texto, agora = Date.now()) {
  const dir = path.join(pasta, 'relatorios');
  mkdirSync(dir, { recursive: true });
  const arq = path.join(dir, `${emBrasilia(agora).dia}.md`);
  appendFileSync(arq, (existsSync(arq) ? '\n---\n\n' : '') + texto);
  return arq;
}
