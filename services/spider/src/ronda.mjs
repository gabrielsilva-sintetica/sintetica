// Uma ronda do Spider: lê o dossiê de logs, confere as sondas e a máquina, junta os achados, pede os logs que faltam,
// entrega os avisos e alertas ao ciclo da painel-api (`spider_achar` → `spider_casos`) e grava o histórico
// (`saude_registrar` com origem `spider-vps`). Nada aqui conserta estado preso: isso é do ciclo da painel-api
// (`spider_ciclo`, a cada 15 min, por código). A ronda é a camada que enxerga o que o estado não mostra: os logs.
import { achadosDasSondas, achadosDosRecursos, recursosDaMaquina, rodarChecagens, sondarTudo } from './sondas.mjs';
import { analisarDossie, resumir } from './analise.mjs';
import { achadosDeCapacidade, folgaDaMaquina } from './capacidade.mjs';
import { escolherPedidos, pedirLogs } from './pedidos.mjs';
import { enriquecer } from './auditor.mjs';
import { log } from './util.mjs';

/**
 * Bots centrais do Grok do grupo que não está ativo (a conta dele ficou sem crédito e o Atlas trocou para o outro grupo,
 * `painel.conta_ativa_ler`): o silêncio é o esperado. O achado vira informação, sem pedido de log e sem caso; antes disso o
 * Spider mandava pedido de log a cada ronda e eles se acumulavam na fila do bot parado (visto em 03/11).
 */
export function semGrupoInativo(achados, dossie, grupoAtivo) {
  if (!grupoAtivo || !dossie?.agentes) return achados;
  const inativos = new Set(dossie.agentes
    .filter((a) => a.tipo === 'grok_bot' && a.camada === 'diretor' && (a.slug.endsWith('-b') ? 'secundaria' : 'principal') !== grupoAtivo)
    .map((a) => a.slug));
  return achados.map((a) => (inativos.has(a.alvo) && a.gravidade !== 'info'
    ? { ...a, gravidade: 'info', conserto: 'nenhum', detalhe: `${a.detalhe} (grupo da conta sem crédito, fora do ar até a conta voltar: o grupo ativo é o ${grupoAtivo})` }
    : a));
}

/** O caso no painel guarda só o detalhe: causa provável e correção proposta vão junto no texto. */
export const paraOCaso = (a) => ({ check: a.check, gravidade: a.gravidade, alvo: a.alvo, conserto: a.conserto,
  detalhe: [a.detalhe, a.causa && `Causa provável: ${a.causa}.`, a.correcao && `Correção proposta: ${a.correcao}.`].filter(Boolean).join(' ') });

export async function executarRonda({ cfg, rpc, checagens = [], fetchImpl = fetch, agora = Date.now(), sondas = null, extras = [] }) {
  const inicio = Date.now();
  // 1. logs dos agentes (se a migration ainda não está no banco, a ronda segue com sondas e máquina)
  let dossie = null;
  let erroDossie = null;
  try {
    dossie = await rpc('spider_logs', { p: { horas: cfg.janelaHoras } });
  } catch (e) {
    erroDossie = e.status === 404 || e.codigo === 'PGRST202' ? 'a função painel.spider_logs não existe no banco: falta aplicar a migration 20261030340000' : String(e?.message ?? e);
    log('erro', 'dossiê de logs indisponível', { erro: erroDossie });
  }

  // 2. sondas dos serviços e recursos da máquina
  const resultadosDasSondas = sondas ?? (await sondarTudo(cfg, fetchImpl));
  const maquina = recursosDaMaquina(cfg);

  // 2b. sem folga na VPS: olha as VMs do Colab para sugerir o destino das tarefas pesadas
  let compute = null;
  if (folgaDaMaquina(maquina, cfg).lotada) {
    try { compute = await rpc('list_compute', { p: { kind: 'vms' } }); } catch (e) { log('erro', 'não leu as VMs do Colab', { erro: String(e?.message ?? e) }); }
  }

  // 3. achados (os do grupo de bots que não está ativo viram informação)
  let grupoAtivo = null;
  try { grupoAtivo = (await rpc('conta_ativa_ler', { p: { camada: 'diretor', provider: 'grok' } }))?.[0]?.grupo_ativo ?? null; } catch { /* sem a função: segue como antes */ }
  const achados = semGrupoInativo([
    ...(dossie ? analisarDossie(dossie, cfg, agora) : []),
    ...achadosDasSondas(resultadosDasSondas),
    ...achadosDosRecursos(maquina, cfg),
    ...achadosDeCapacidade(maquina, cfg, compute),
    ...(await rodarChecagens(checagens, { cfg, rpc, dossie, sondas: resultadosDasSondas, maquina, repo: cfg.repo })),
    ...extras, // do auditor (prompts, custo, caça a bugs, propostas de conserto): a ronda os renova nos casos a cada 5 min
  ].map(enriquecer), dossie, grupoAtivo);
  if (!dossie) achados.push({ check: 'spider_sem_logs', gravidade: 'aviso', alvo: 'spider', conserto: 'nenhum', detalhe: `O Spider não conseguiu ler os logs: ${erroDossie}` });

  // 4. pedir os logs que faltam
  const pedidos = dossie ? await pedirLogs(escolherPedidos(achados, dossie, cfg, agora), rpc, cfg) : [];

  // 5. entregar avisos e alertas ao ciclo (casos) e guardar o histórico
  let casos = null;
  const resumo = resumir(achados);
  if (!cfg.seco) {
    try {
      const entregar = achados.filter((a) => (a.gravidade === 'alerta' || a.gravidade === 'aviso') && a.check !== 'spider_sem_logs');
      if (entregar.length) casos = (await rpc('spider_achar', { p: { achados: entregar.map(paraOCaso) } }))?.casos ?? null;
    } catch (e) {
      log('erro', 'não entregou os achados aos casos', { erro: String(e?.message ?? e) });
    }
    try {
      await rpc('saude_registrar', { p: { origem: 'spider-vps', resumo: { ...resumo, maquina, sondas: resultadosDasSondas.map((s) => ({ nome: s.nome, ok: s.ok, ms: s.ms })), pedidos: pedidos.length, duracao_ms: Date.now() - inicio }, achados } });
    } catch (e) {
      log('erro', 'não gravou o histórico da ronda', { erro: String(e?.message ?? e) });
    }
  }

  return { em: new Date(agora).toISOString(), seco: cfg.seco, resumo, achados, pedidos, casos, sondas: resultadosDasSondas, maquina, dossie, erroDossie, duracaoMs: Date.now() - inicio };
}
