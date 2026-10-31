// Auditoria de custo e cache, sem IA: lê o relatório do banco (`painel.eficiencia_relatorio`, sobre `llm_usage`) e devolve
// achados com causa provável e correção proposta. Só aponta e propõe (R10, R13): nenhum teto, nenhuma trava.
// Limiares são padrões de ritmo, todos em argumento. A medição de referência está em `docs/integracoes/custo-da-api-e-vps.md`.
import { cortar } from './util.mjs';

const usd = (n) => `US$ ${Number(n ?? 0).toFixed(2)}`;

export function auditarCusto(rel, { agora = Date.now(), opusPct = 60, caraUsd = 3 } = {}) {
  if (!rel) return [];
  const achados = [];
  const total = rel.total ?? {};
  const ontem = agora - 24 * 3600e3;
  const conversas = rel.conversas ?? [];
  const recentes = conversas.filter((c) => Number.isFinite(Date.parse(c.inicio_iso ?? '')) ? Date.parse(c.inicio_iso) >= ontem : true);

  // conversas que começaram frias: a BASE inteira regravada
  const frias = recentes.filter((c) => c.fria);
  if (frias.length >= 2) {
    const custo = frias.reduce((s, c) => s + Number(c.usd ?? 0), 0);
    const rotinas = frias.filter((c) => /^(Rotina|Spider|Edwin)/.test(c.titulo ?? ''));
    achados.push({
      check: 'custo_conversa_fria', gravidade: 'aviso', alvo: 'llm_usage', conserto: 'nenhum', tipo: 'custo',
      detalhe: `${frias.length} conversa(s) começaram com o cache frio (${usd(custo)}): ${frias.slice(0, 3).map((c) => `"${cortar(c.titulo, 40)}"`).join(', ')}`,
      causa: `${rotinas.length ? `${rotinas.length} delas são conversas automáticas (rotina, Spider, Edwin): se abrem juntas, cada uma paga a regravação porque o cache só aquece depois da primeira resposta. ` : ''}${frias.length - rotinas.length ? 'As demais: algo antes do system mudou (deploy que criou ferramenta, BASE nova, mudança de modelo) ou passou 1 h sem uso e o renovador não segurou' : ''}`.trim(),
      correcao: rotinas.length >= 2
        ? 'abrir a primeira conversa, esperar cerca de 15 s e só então abrir as outras (o agendador das rotinas)'
        : 'conferir a data do último deploy do agente e a lista de ferramentas; se foi deploy, agrupar mudanças de BASE e de ferramenta em lote',
    });
  }

  // custo concentrado em Opus: trabalho de leitura que cabe no Claude Code da VPS (assinatura)
  const modelos = rel.por_modelo ?? [];
  const soma = modelos.reduce((s, m) => s + Number(m.usd ?? 0), 0);
  const opus = modelos.filter((m) => /opus/i.test(m.modelo ?? '')).reduce((s, m) => s + Number(m.usd ?? 0), 0);
  if (soma > 5 && (100 * opus) / soma >= opusPct) {
    achados.push({
      check: 'custo_opus_dominante', gravidade: 'aviso', alvo: 'llm_usage', conserto: 'nenhum', tipo: 'custo',
      detalhe: `${Math.round((100 * opus) / soma)}% do gasto (${usd(opus)} de ${usd(soma)} em ${rel.dias} dias) é Opus`,
      causa: 'planos e polimento de front-end (Distilla) e consultas ao Opus pagas por token',
      correcao: 'o que lê repositório vai para o Claude Code na VPS (assinatura): Distilla e Edwin. O chat do Vega continua na API (Sonnet, cache quente)',
    });
  }

  // dia com cache baixo
  const dias = rel.por_dia ?? [];
  const ult = dias[dias.length - 1];
  if (ult && ult.chamadas >= 10 && Number(ult.cache_lido_pct) < 70) {
    achados.push({
      check: 'cache_baixo_no_dia', gravidade: 'aviso', alvo: ult.dia, conserto: 'nenhum', tipo: 'custo',
      detalhe: `${ult.dia}: só ${ult.cache_lido_pct}% dos tokens de entrada vieram do cache (${ult.chamadas} chamadas, ${ult.frias} fria(s), ${usd(ult.usd)})`,
      causa: 'chamadas frias no dia ou conversas curtas demais para amortizar a regravação',
      correcao: 'ver custo_conversa_fria; conversa nova com a BASE no cache lê ~230 mil tokens e grava menos de 1.000',
    });
  }

  // custo do dia contra a média
  if (dias.length >= 3) {
    const hoje = Number(ult.usd ?? 0);
    const media = dias.slice(0, -1).reduce((s, d) => s + Number(d.usd ?? 0), 0) / (dias.length - 1);
    if (media > 0 && hoje > 2 * media && hoje > 3) {
      achados.push({
        check: 'custo_acima_da_media', gravidade: 'aviso', alvo: ult.dia, conserto: 'nenhum', tipo: 'custo',
        detalhe: `${ult.dia}: ${usd(hoje)}, mais que o dobro da média dos dias anteriores (${usd(media)})`,
        causa: 'conversa cara, fria ou rotina que rodou mais vezes que o normal',
        correcao: 'abrir o relatório por tipo de conversa (`node scripts/eficiencia/relatorio-de-custo.mjs --dias 3`) e ver quem puxou o custo',
      });
    }
  }

  // conversas muito caras
  for (const c of recentes.filter((x) => Number(x.usd) >= caraUsd).slice(0, 3)) {
    achados.push({
      check: 'custo_conversa_cara', gravidade: 'info', alvo: cortar(c.titulo, 50), conserto: 'nenhum', tipo: 'custo',
      detalhe: `"${cortar(c.titulo, 60)}" custou ${usd(c.usd)} em ${c.chamadas} chamada(s)${c.fria ? ' e começou fria' : ''}`,
      causa: c.fria ? 'conversa fria (BASE regravada)' : 'muitas voltas de ferramenta ou leitura volumosa feita pelo próprio Vega',
      correcao: 'leitura volumosa vai para delegar_leitura (Haiku); redigir e montar vai para a frota (L6)',
    });
  }
  return achados;
}

/** Quanto o Spider custou na assinatura (equivalente em API) e quantas execuções fez, a partir da fila local. */
export function resumoDeExecucoes(execucoes) {
  const r = { n: execucoes.length, equivalente_usd: 0, ms: 0, por_resultado: {} };
  for (const e of execucoes) {
    r.equivalente_usd += Number(e.custo_equivalente_usd ?? 0);
    r.ms += Number(e.duracao_ms ?? 0);
    r.por_resultado[e.resultado] = (r.por_resultado[e.resultado] ?? 0) + 1;
  }
  r.equivalente_usd = Number(r.equivalente_usd.toFixed(4));
  return r;
}
