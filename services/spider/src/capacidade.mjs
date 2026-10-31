// Capacidade das máquinas: o Spider observa a eficiência do uso das máquinas para nunca estourá-las e delega as tarefas
// pesadas (gerar aplicativo e executável, empacotar, testes longos, mídia) para onde há folga.
// Pedido do Gabriel (31/10/2026): "a VPS vai gastar o processamento para gerar aplicativos e executáveis, para não
// sobrecarregar a máquina local nem as demais máquinas; atrelar VMs do Colab onde for útil; ensina pra Spider que ela deve
// observar a eficiência disso para nunca estourar o uso das máquinas e delegar essas tarefas onde precisam ser delegadas".
// Os limiares são padrões de ritmo (variáveis SPIDER_CARGA_DELEGAR e SPIDER_MEMORIA_DELEGAR), não travas.

/** Tarefas pesadas conhecidas e onde cada uma deve rodar, em ordem de preferência. `script` é relativo a services/spider. */
export const TAREFAS_PESADAS = [
  { tipo: 'build-app-windows', onde: ['vps', 'colab'], script: 'deploy/construir-app.sh', porque: 'instalador do programa de Windows (Electron + Wine); a máquina do Gabriel não constrói' },
  { tipo: 'build-app-android', onde: ['vps', 'colab'], script: null, porque: 'APK do app Android (Gradle); o chat do Android reaproveita este fluxo' },
  { tipo: 'teste-pesado', onde: ['vps', 'colab'], script: null, porque: 'suíte completa, e2e e varreduras longas' },
  { tipo: 'geracao-de-midia', onde: ['colab', 'grok'], script: null, porque: 'imagem, vídeo e áudio: Workers do navegador, Grok Machine e GPU do Colab' },
];

/** A máquina tem folga? Devolve o quanto falta para o limiar de delegar. */
export function folgaDaMaquina(m, cfg) {
  const cargaMax = cfg.cargaDelegar ?? 1.5;
  const memoriaMax = cfg.memoriaDelegar ?? 85;
  const motivos = [];
  if (m.cargaPorNucleo >= cargaMax) motivos.push(`carga de ${m.cargaPorNucleo} por núcleo (limiar ${cargaMax})`);
  if (m.memoriaPct >= memoriaMax) motivos.push(`memória em ${m.memoriaPct}% (limiar ${memoriaMax}%)`);
  if (m.discoPct != null && m.discoPct >= (cfg.discoPct ?? 90)) motivos.push(`disco em ${m.discoPct}%`);
  return { lotada: motivos.length > 0, motivos };
}

/** VMs do Colab livres (online ou ociosas) numa resposta de `list_compute`. */
export function colabsLivres(compute) {
  const vms = Array.isArray(compute?.vms) ? compute.vms : [];
  return vms.filter((v) => v.kind === 'colab' && ['idle', 'online'].includes(v.status) && !v.retired_at);
}

/**
 * Onde rodar uma tarefa pesada agora. Segue a ordem de `onde` da tarefa: a VPS se ela tem folga, depois uma VM do Colab livre.
 * Sem destino com folga, `adiar` (e o motivo). Nunca escolhe a máquina do Gabriel.
 */
export function escolherDestino(tipo, { maquina, compute = null }, cfg = {}) {
  const tarefa = TAREFAS_PESADAS.find((t) => t.tipo === tipo);
  if (!tarefa) return { destino: 'desconhecida', motivo: `tarefa pesada desconhecida: ${tipo}` };
  const folga = folgaDaMaquina(maquina, cfg);
  const colabs = colabsLivres(compute);
  for (const onde of tarefa.onde) {
    if (onde === 'vps' && !folga.lotada) return { destino: 'vps', motivo: 'a VPS tem folga', tarefa };
    if (onde === 'colab' && colabs.length) return { destino: `colab:${colabs[0].slug}`, motivo: folga.lotada ? `VPS sem folga (${folga.motivos.join('; ')}); VM do Colab livre` : 'VM do Colab livre', tarefa };
  }
  return { destino: 'adiar', motivo: folga.lotada ? `VPS sem folga (${folga.motivos.join('; ')}) e nenhuma VM do Colab livre` : 'nenhum destino disponível para a tarefa', tarefa };
}

/** Achados da ronda: VPS sem folga vira aviso com o destino sugerido para o que for pesado. */
export function achadosDeCapacidade(maquina, cfg, compute = null) {
  const folga = folgaDaMaquina(maquina, cfg);
  if (!folga.lotada) return [];
  const colabs = colabsLivres(compute);
  const sugestao = colabs.length
    ? `delegar as tarefas pesadas (build de app, testes, mídia) para a VM do Colab ${colabs[0].slug}`
    : 'adiar as tarefas pesadas (build de app, testes, mídia) e abrir uma VM do Colab para elas';
  return [{ check: 'capacidade_delegar', gravidade: 'aviso', alvo: maquina.host, conserto: 'nenhum', detalhe: `${maquina.host} sem folga: ${folga.motivos.join('; ')}. Sugestão: ${sugestao}.` }];
}

/** Texto do pedido ao Grok para rodar uma tarefa pesada na VM do Colab (o Colab é sempre operado pelo Grok: LEIA_PRIMEIRO_COLAB.md). */
export function pedidoAoColab(tarefa, motivo, ref = 'main') {
  const comando = tarefa.script ? `bash services/spider/${tarefa.script} --colab` : `(tarefa ${tarefa.tipo}: script a definir por quem pediu)`;
  return [
    `Spider: tarefa pesada "${tarefa.tipo}" delegada à VM do Colab (${motivo}).`,
    `Por quê fora da VPS e do computador do Gabriel: ${tarefa.porque}.`,
    `Rodar na VM, com o repositório gabrielsilva-sintetica/sintetica em ${ref}: ${comando}`,
    'Siga agentes/colab/LEIA_PRIMEIRO_COLAB.md (job com nome próprio, log no ramo logs/colab, trazer o resultado e parar a sessão ao terminar) e registre com a2a colab job upsert.',
  ].join('\n');
}

/** Entrega a tarefa à VM do Colab escolhida por `escolherDestino` (destino `colab:<slug>`), pelo Grok que opera a VM. */
export async function delegarAoColab(rpc, decisao, ref = 'main') {
  const slug = String(decisao.destino).replace(/^colab:/, '');
  return rpc('talk_to_agent', { p: { agent: slug, intent: 'machine_job', author: 'spider', text: pedidoAoColab(decisao.tarefa, decisao.motivo, ref), context: { origem: 'spider', tarefa: decisao.tarefa.tipo, destino: decisao.destino } } });
}
