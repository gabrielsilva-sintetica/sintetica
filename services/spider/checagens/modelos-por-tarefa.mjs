// Orientação `modelos-por-tarefa` (Gabriel, 31/10): "leitura de dados e informações ... sempre Haiku, depois Sonnet para 90%
// das tarefas de execução e Opus apenas naquilo que realmente requer dificuldade". Lê `painel.uso_por_modelo` (24 h) e aponta
// o chat do Vega fora do Haiku (pedido de 01/11: Haiku no dia a dia, esforço mínimo), Opus no chat, Opus lendo dados e o
// Opus pesando demais no gasto do dia.
// Só informa; nenhuma trava (R10, R13). Critério desta checagem (ajustável): Opus acima de 50% do gasto do dia.
export const nome = 'modelos-por-tarefa';

/** Parte pura: uso de 24 h → achados. */
export function avaliar(u) {
  if (!u) return [];
  const achados = [];
  if (Number(u.nao_haiku_no_chat ?? 0) > 0) {
    achados.push({ gravidade: 'aviso', alvo: 'chat_fora_do_haiku', conserto: 'nenhum',
      detalhe: `${u.nao_haiku_no_chat} chamada(s) do chat do Vega fora do Haiku nas últimas ${u.horas ?? 24} h: desde 01/11 o chat é Haiku em esforço mínimo (pedido do Gabriel)`,
      causa: 'deploy antigo ainda no ar (Fly ou VPS) ou camada trocada', correcao: 'conferir LAYERS.manager em services/agente/src/camadas.ts e o deploy do Fly e da VPS' });
  }
  if (Number(u.opus_no_chat ?? 0) > 0) {
    achados.push({ gravidade: 'aviso', alvo: 'opus_no_chat', conserto: 'nenhum',
      detalhe: `${u.opus_no_chat} chamada(s) do chat do Vega em Opus nas últimas ${u.horas ?? 24} h: o chat é Haiku; Opus só pelo estrategista`,
      causa: 'modelo do chat trocado por configuração ou deploy antigo', correcao: 'conferir LAYERS.manager em services/agente/src/camadas.ts e o deploy do Fly e da VPS' });
  }
  if (Number(u.opus_lendo ?? 0) > 0) {
    achados.push({ gravidade: 'aviso', alvo: 'opus_lendo', conserto: 'nenhum',
      detalhe: `${u.opus_lendo} leitura(s) delegada(s) em Opus: leitura é do Haiku`, causa: 'delegação com camada errada', correcao: 'leitura pela camada scout ou worker (Haiku)' });
  }
  if (Number(u.opus_parte_do_custo ?? 0) > 0.5 && Number(u.custo_total_usd ?? 0) >= 2) {
    achados.push({ gravidade: 'info', alvo: 'opus_parte_do_custo', conserto: 'nenhum',
      detalhe: `Opus foi ${Math.round(u.opus_parte_do_custo * 100)}% do gasto de API do dia (US$ ${u.custo_total_usd})`,
      causa: JSON.stringify(u.por_proposito ?? {}).slice(0, 300), correcao: 'ver se o Distilla ou o estrategista leram dados que o Haiku poderia ler' });
  }
  return achados;
}

export async function checar({ rpc }) {
  let u;
  try { u = await rpc('uso_por_modelo', { p: { horas: 24 } }); } catch { return []; }
  return avaliar(u);
}
