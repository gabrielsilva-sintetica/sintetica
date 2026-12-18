// A IA ligada ao Spider: o agente de API Claude da própria plataforma (o Vega vestido). A aplicação não tem modelo nem
// system próprios: ela abre uma conversa "Spider: ..." na painel-api (`POST /v1/interno/spider/conversa`, chave interna),
// que usa a mesma BASE e as mesmas ferramentas do Vega (cache quente: cerca de US$ 0,05 a 0,15 por conversa), esforço
// médio. A persona e os dados vão na mensagem. Achados que repetem seguem o outro caminho: `painel.spider_achar` → casos
// → o ciclo da painel-api (spider.rs) abre a conversa quando o caso volta.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cortar, emBrasilia } from './util.mjs';
import { comAviso, textoDoAviso } from './aviso.mjs';
import { execucaoDeClaude, registrarExecucao } from './execucoes.mjs';
import { acordar, lerAgente } from './gerenciado.mjs';

const PROMPT = fileURLToPath(new URL('../prompts/revisao-diaria.md', import.meta.url));
// a mensagem do agente aceita até 20.000 caracteres: o prompt (~3 mil) + os dados cabem em 15 mil
const TETO_DADOS = 15_000; // o aviso do método (~1,1 mil) entra no mesmo limite: os dados cedem o espaço dele
const LIMITE_DA_MENSAGEM = 19_900;

/** Já passou da hora da revisão (Brasília) e ainda não houve revisão hoje? */
export function deveRevisar(estado, cfg, agora = Date.now()) {
  if (!cfg.ia) return false;
  const { dia, hora } = emBrasilia(agora);
  return hora >= cfg.revisaoHora && estado.ultimaRevisaoDia !== dia;
}

/** Encolhe os dados por etapas (mantendo o JSON válido) até caber em `teto` caracteres. */
export function compactar(dados, teto = TETO_DADOS) {
  const d = structuredClone(dados);
  const tamanho = () => JSON.stringify(d).length;
  const etapas = [
    () => { if (d.logs?.mensagens) d.logs.mensagens = d.logs.mensagens.slice(0, 20).map((m) => ({ ...m, texto: cortar(m.texto, 240) })); },
    () => { if (d.logs?.agentes) d.logs.agentes = d.logs.agentes.filter((a) => a.status === 'busy' || a.eventos?.erro || a.eventos?.aviso || a.execucoes?.erro || a.execucoes?.limite || a.pedidos_do_spider_24h); },
    () => { if (d.logs?.mensagens) d.logs.mensagens = d.logs.mensagens.slice(0, 8); d.achados_da_aplicacao = (d.achados_da_aplicacao ?? []).slice(0, 15); },
    () => { for (const k of ['erros_repetidos', 'repetidos', 'filas', 'regras_suspeitas']) if (d.logs?.[k]) d.logs[k] = d.logs[k].slice(0, 8); },
    () => { if (d.logs?.agentes) d.logs.agentes = d.logs.agentes.slice(0, 12); delete d.logs?.mensagens; },
  ];
  for (const etapa of etapas) { if (tamanho() <= teto) break; etapa(); }
  return d;
}

/** Monta o pedido da revisão: o prompt com os dados em JSON compactado para caber. */
export function montarPedido(dados, cfg, ler = (p) => readFileSync(p, 'utf8')) {
  const reserva = textoDoAviso().length ? textoDoAviso().length + 10 : 0;
  const json = cortar(JSON.stringify(compactar(dados, TETO_DADOS - reserva)), TETO_DADOS - reserva);
  // função na troca: um padrão `$&` ou `$'` dentro do JSON não pode ser interpretado como substituição (inflava o pedido acima dos 20.000 caracteres)
  const pedido = ler(PROMPT).replaceAll('{horas}', () => String(dados.janela?.horas ?? 24)).replace('{dados}', () => json);
  const completo = comAviso(pedido);
  return completo.length <= LIMITE_DA_MENSAGEM ? completo : cortar(completo, LIMITE_DA_MENSAGEM);
}

/** Abre a conversa do agente de API Claude. Devolve o id da conversa. */
export async function abrirConversa({ titulo, descricao, pedido }, cfg, fetchImpl = fetch) {
  if (!cfg.chaveInterna) throw new Error('Falta PAINEL_INTERNAL_KEY para abrir a conversa do agente.');
  const r = await fetchImpl(`${cfg.painelApi}/v1/interno/spider/conversa`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.chaveInterna}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ titulo, descricao, pedido }),
    signal: AbortSignal.timeout(120_000),
  });
  const texto = await r.text();
  let corpo;
  try { corpo = JSON.parse(texto); } catch { corpo = { erro: texto }; }
  if (!r.ok) throw new Error(`painel-api respondeu ${r.status}: ${corpo?.error?.message ?? corpo?.erro ?? texto}`.slice(0, 300));
  return corpo.thread_id ?? corpo.data?.thread_id;
}

// US$ por milhão de tokens (a mesma tabela do agente, `services/agente/src/camadas.ts`): entrada, saída, escrita 1 h, leitura de cache.
const PRECOS = {
  'claude-opus-5-5': { e: 4, s: 20, w: 8, r: 0.2 },
  'claude-sonnet-5-5': { e: 2, s: 10, w: 4, r: 0.2 },
  'claude-haiku-5-5': { e: 0.1, s: 0.5, w: 0.2, r: 0.01 },
};

/** Custo em US$ de uma resposta da API pelo uso devolvido (exportada para teste). */
export function custoDaResposta(modelo, uso = {}) {
  const p = PRECOS[modelo] ?? PRECOS['claude-sonnet-5-5'];
  const m = 1_000_000;
  return ((uso.input_tokens ?? 0) * p.e + (uso.output_tokens ?? 0) * p.s + (uso.cache_creation_input_tokens ?? 0) * p.w + (uso.cache_read_input_tokens ?? 0) * p.r) / m;
}

/** A análise do próprio Spider direto na API da conta nova (sem passar pelo Vega). Devolve o texto e o uso. */
export async function analisarPelaApi({ pedido, cfg, fetchImpl = fetch }) {
  const r = await fetchImpl('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': cfg.apiChave, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: cfg.apiModelo, max_tokens: 16000, output_config: { effort: cfg.apiEsforco ?? 'low' }, messages: [{ role: 'user', content: pedido }] }),
    signal: AbortSignal.timeout(180_000),
  });
  const corpo = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`API respondeu ${r.status}: ${corpo?.error?.message ?? 'sem detalhe'}`.slice(0, 300));
  const texto = (corpo.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
  // resposta sem texto (o limite acabou no raciocínio, por exemplo) nunca vira "ok": vira erro e a revisão não é dada como feita
  if (!texto) throw new Error(`a API respondeu sem texto (stop_reason: ${corpo.stop_reason ?? 'desconhecido'})`);
  return { texto, uso: corpo.usage ?? {}, modelo: corpo.model ?? cfg.apiModelo };
}

/** A revisão diária inteira: junta o dossiê de 24 h, a saúde e o custo e abre a conversa. */
export async function revisaoDiaria({ rpc, cfg, achadosRecentes = [], fetchImpl = fetch, estado = {} }) {
  const [logs, saude, custo] = await Promise.all([
    rpc('spider_logs', { p: { horas: 24 } }),
    rpc('saude_varredura', {}).catch(() => null),
    rpc('eficiencia_relatorio', { p_dias: 1 }).catch(() => null),
  ]);
  const dados = { janela: logs?.janela, achados_da_aplicacao: achadosRecentes.slice(0, 40), saude: saude?.resumo ?? null, custo: custo?.total ?? null, logs };
  const pedido = montarPedido(dados, cfg);
  const { dia } = emBrasilia();
  if (cfg.seco) return { seco: true, tamanho: pedido.length, pedido };
  // Spider gerenciado no ar (03/11): a revisão é um turno da sessão do dia dele, com o Atlas para conferir o que o dossiê não diz.
  if (cfg.gerenciado && cfg.apiChave && lerAgente(cfg.gerenciadoEstado)) {
    const t = await acordar({ cfg, rpc, estado, motivo: 'revisao', pedido, fetchImpl });
    return { api: true, gerenciado: true, thread: null, tamanho: pedido.length, custo: t.custo_usd, resposta: t.texto };
  }
  // Com a trava ligada, sem a chave da conta nova a revisão falha alto: não cai na conversa do Vega.
  if (cfg.exigeContaNova && !cfg.apiChave) throw new Error('SPIDER_EXIGE_CONTA_VEGA=1 mas falta ANTHROPIC_API_KEY_SPIDER: a revisão não vai pelo Vega.');
  // Com a chave da conta nova: o Spider analisa direto na API (nunca pelo Vega) e registra a execução com tokens e custo.
  if (cfg.apiChave) {
    const inicio = Date.now();
    const a = await analisarPelaApi({ pedido, cfg, fetchImpl });
    const exec = execucaoDeClaude({
      tipo: 'revisao', achado: 'revisao_diaria', alvo: 'frota', inicio, ms: Date.now() - inicio, resultado: 'ok',
      detalhe: cortar(a.texto, 8000),
      saida: { modelUsage: { [a.modelo]: {} }, usage: a.uso, total_cost_usd: custoDaResposta(a.modelo, a.uso), duration_ms: Date.now() - inicio },
    });
    exec.conta = 'spider'; // llm_usage.conta: a linha leva o custo real da conta nova
    await registrarExecucao(rpc, cfg, exec);
    return { api: true, thread: null, tamanho: pedido.length, custo: exec.custo_equivalente_usd, resposta: a.texto };
  }
  const thread = await abrirConversa({
    titulo: `Spider: revisão diária de eficiência e fluxo (${dia.slice(8)}/${dia.slice(5, 7)})`,
    descricao: 'Revisão diária do Spider (aplicação na VPS): eficiência, fluxo em paralelo, regras sem origem, processos e debugging por máquina interna.',
    pedido,
  }, cfg, fetchImpl);
  return { thread, tamanho: pedido.length };
}
