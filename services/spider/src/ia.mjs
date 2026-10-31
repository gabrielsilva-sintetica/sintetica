// A IA ligada ao Spider: o agente de API Claude da própria plataforma (o Vega vestido). A aplicação não tem modelo nem
// system próprios: ela abre uma conversa "Spider: ..." na painel-api (`POST /v1/interno/spider/conversa`, chave interna),
// que usa a mesma BASE e as mesmas ferramentas do Vega (cache quente: cerca de US$ 0,05 a 0,15 por conversa), esforço
// médio. A persona e os dados vão na mensagem. Achados que repetem seguem o outro caminho: `painel.spider_achar` → casos
// → o ciclo da painel-api (spider.rs) abre a conversa quando o caso volta.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cortar, emBrasilia } from './util.mjs';

const PROMPT = fileURLToPath(new URL('../prompts/revisao-diaria.md', import.meta.url));
const TETO_DADOS = 45_000;

/** Já passou da hora da revisão (Brasília) e ainda não houve revisão hoje? */
export function deveRevisar(estado, cfg, agora = Date.now()) {
  if (!cfg.ia) return false;
  const { dia, hora } = emBrasilia(agora);
  return hora >= cfg.revisaoHora && estado.ultimaRevisaoDia !== dia;
}

/** Monta o pedido da revisão: o prompt com os dados em JSON, cortado para caber. */
export function montarPedido(dados, cfg, ler = (p) => readFileSync(p, 'utf8')) {
  const json = cortar(JSON.stringify(dados), TETO_DADOS);
  return ler(PROMPT).replaceAll('{horas}', String(dados.janela?.horas ?? 24)).replace('{dados}', json);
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

/** A revisão diária inteira: junta o dossiê de 24 h, a saúde e o custo e abre a conversa. */
export async function revisaoDiaria({ rpc, cfg, achadosRecentes = [], fetchImpl = fetch }) {
  const [logs, saude, custo] = await Promise.all([
    rpc('spider_logs', { p: { horas: 24 } }),
    rpc('saude_varredura', {}).catch(() => null),
    rpc('eficiencia_relatorio', { p_dias: 1 }).catch(() => null),
  ]);
  const dados = { janela: logs?.janela, achados_da_aplicacao: achadosRecentes.slice(0, 40), saude: saude?.resumo ?? null, custo: custo?.total ?? null, logs };
  const pedido = montarPedido(dados, cfg);
  const { dia } = emBrasilia();
  if (cfg.seco) return { seco: true, tamanho: pedido.length, pedido };
  const thread = await abrirConversa({
    titulo: `Spider: revisão diária de eficiência e fluxo (${dia.slice(8)}/${dia.slice(5, 7)})`,
    descricao: 'Revisão diária do Spider (aplicação na VPS): eficiência, fluxo em paralelo, regras sem origem, processos e debugging por máquina interna.',
    pedido,
  }, cfg, fetchImpl);
  return { thread, tamanho: pedido.length };
}
