// Rotinas do Atlas, em código (sem modelo): a cada poucos minutos confere as contas e troca quando uma camada perde a conta
// ativa; uma vez por dia, ao fim do dia (America/Sao_Paulo), roda a limpeza das tarefas finalizadas e confere a auditoria.
// Também atende `/rotinas/*` no servidor do Atlas (bearer do MCP) para ver o estado, rodar na hora e testar.
import type http from "node:http";
import type { Banco } from "./banco.ts";
import { adicionarConta, PedidoDeConta, type DepsDeConta } from "./contas.ts";
import { auditar, estadoDoRegistro, listarRegistros } from "./registro-de-tarefas.ts";
import { verificarRetorno } from "./retorno-do-grupo.ts";
import { verificarContas, type DepsDaTroca, type OpcoesDaTroca } from "./troca-de-contas.ts";

const HORA_DA_LIMPEZA = 23; // a partir das 23h de São Paulo, uma vez por dia

export const horaEmSaoPaulo = (d: Date): number => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", hour12: false }).format(d)) % 24;

export interface ResultadoDaLimpeza {
  estado: "feita" | "nada_a_limpar" | "ja_feita_hoje" | "fora_do_horario";
  excluidas: number;
  projetos: string[];
  auditoria_confere: boolean | null;
}

/** Dia (AAAA-MM-DD, São Paulo) da última limpeza feita por este processo: a rotina roda de 5 em 5 minutos e limpa uma vez por dia. */
let diaDaUltimaLimpeza = "";
export const reiniciarLimpeza = () => {
  diaDaUltimaLimpeza = "";
};
const diaEmSaoPaulo = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(d);

/**
 * Limpeza diária: `painel.atlas_limpar_finalizadas()` apaga as finalizadas e grava a auditoria (`limpeza_diaria`); aqui se
 * confere que a contagem devolvida bate com as finalizadas de antes e que nenhuma sobrou. `forcar` ignora horário e dia.
 */
export async function limpezaDiaria(banco: Banco, agora: () => Date = () => new Date(), forcar = false): Promise<ResultadoDaLimpeza> {
  if (!forcar && horaEmSaoPaulo(agora()) < HORA_DA_LIMPEZA) return { estado: "fora_do_horario", excluidas: 0, projetos: [], auditoria_confere: null };
  const dia = diaEmSaoPaulo(agora());
  if (!forcar && diaDaUltimaLimpeza === dia) return { estado: "ja_feita_hoje", excluidas: 0, projetos: [], auditoria_confere: null };
  const antes = await listarRegistros(banco, { estado: "finalizada" });
  const r = await banco.rpc<{ registros: number; projetos: string[] }>("atlas_limpar_finalizadas", {});
  const sobrou = await listarRegistros(banco, { estado: "finalizada" });
  const confere = r.registros === antes.length && sobrou.length === 0;
  const projetos = r.projetos ?? [];
  if (!forcar) diaDaUltimaLimpeza = dia;
  if (!confere) await auditar(banco, { acao: "limpeza_divergente", alvo: "atlas_limpar_finalizadas", registros: antes.length, projetos, detalhes: { devolvidas: r.registros, finalizadas_antes: antes.length, finalizadas_depois: sobrou.length } }, agora);
  return { estado: r.registros ? "feita" : "nada_a_limpar", excluidas: r.registros, projetos, auditoria_confere: confere };
}

export interface OpcoesDasRotinas extends DepsDaTroca, OpcoesDaTroca {
  log: { info(m: string, c?: Record<string, unknown>): void; error(m: string, c?: Record<string, unknown>): void };
  intervaloDeContasMs?: number;
}

/** Liga os temporizadores; devolve a função que os desliga. */
export function iniciarRotinas(o: OpcoesDasRotinas): () => void {
  let emCurso = false;
  const ciclo = async () => {
    if (emCurso) return;
    emCurso = true;
    try {
      const v = await verificarContas(o, o);
      if (v.trocas.some((t) => t.estado === "trocada") || v.sem_destino.length) o.log.info("atlas_troca_de_contas", { trocas: v.trocas.map((t) => `${t.plano.camada}:${t.plano.de}->${t.plano.para}:${t.estado}`), sem_destino: v.sem_destino.length });
      // grupo de Grok Bots que estava sem créditos e já passou da data de renovação: atualiza os bots, pede os webhooks e avisa o Gabriel
      try {
        const rg = await verificarRetorno(o);
        for (const x of rg) if (x.acoes.length || x.notificacoes.length) o.log.info("atlas_retorno_do_grupo", { conta: x.conta, grupo: x.grupo, etapa: x.etapa, acoes: x.acoes, notificacoes: x.notificacoes });
      } catch (e) {
        o.log.error("atlas_retorno_do_grupo_falhou", { motivo: e instanceof Error ? e.message.slice(0, 200) : "desconhecido" });
      }
      const l = await limpezaDiaria(o.banco, o.agora);
      if (l.estado === "feita" || l.auditoria_confere === false) o.log.info("atlas_limpeza_diaria", { ...l });
    } catch (e) {
      o.log.error("atlas_rotina_falhou", { motivo: e instanceof Error ? e.message.slice(0, 200) : "desconhecido" });
    } finally {
      emCurso = false;
    }
  };
  const t = setInterval(() => void ciclo(), o.intervaloDeContasMs ?? 5 * 60_000);
  t.unref();
  setTimeout(() => void ciclo(), 20_000).unref();
  return () => clearInterval(t);
}

/** `/rotinas/estado` (GET), `/rotinas/verificar`, `/rotinas/retorno`, `/rotinas/contas/adicionar` (corpo = pedido de conta, sem segredo) e `/rotinas/limpeza` (POST; `?forcar=1` ignora o horário ou a data; `retorno` aceita `?seco=1&conta=`). Devolve true se atendeu. */
export async function atenderRotinas(o: OpcoesDasRotinas & { token: string; contas?: Omit<DepsDeConta, "banco"> }, req: http.IncomingMessage, res: http.ServerResponse): Promise<boolean> {
  const url = new URL(req.url ?? "/", "http://atlas");
  if (!url.pathname.startsWith("/rotinas/")) return false;
  const json = (c: number, v: unknown) => {
    res.writeHead(c, { "Content-Type": "application/json" });
    res.end(JSON.stringify(v));
  };
  if (req.headers.authorization !== `Bearer ${o.token}`) {
    json(401, { erro: "token" });
    return true;
  }
  try {
    if (url.pathname === "/rotinas/estado" && req.method === "GET") json(200, await estadoDoRegistro(o.banco));
    else if (url.pathname === "/rotinas/verificar" && req.method === "POST") json(200, await verificarContas(o, o));
    else if (url.pathname === "/rotinas/retorno" && req.method === "POST") {
      // ?seco=1 só monta as mensagens; ?forcar=1 ignora a data de renovação; ?conta=grok-1 restringe a uma conta
      const seco = url.searchParams.get("seco") === "1";
      json(200, await verificarRetorno({ ...o, seco }, { conta: url.searchParams.get("conta") ?? undefined, forcarAgora: url.searchParams.get("forcar") === "1" }));
    } else if (url.pathname === "/rotinas/contas/adicionar" && req.method === "POST") {
      // a painel-api chama depois de gravar o segredo no cofre; o corpo nunca leva o segredo
      let corpo = "";
      for await (const parte of req) corpo += String(parte);
      const p = PedidoDeConta.safeParse(JSON.parse(corpo || "{}"));
      if (!p.success) json(400, { erro: p.error.issues.map((i) => `${i.path.join(".") || "(raiz)"}: ${i.message}`).join("; ") });
      else json(200, await adicionarConta({ banco: o.banco, ...(o.contas ?? {}) }, p.data));
    } else if (url.pathname === "/rotinas/limpeza" && req.method === "POST") json(200, await limpezaDiaria(o.banco, o.agora, url.searchParams.get("forcar") === "1"));
    else json(404, { erro: "rota" });
  } catch (e) {
    json(500, { erro: e instanceof Error ? e.message.slice(0, 300) : "falhou" });
  }
  return true;
}
