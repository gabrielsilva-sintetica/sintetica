// Rotinas do Atlas, em código (sem modelo): a cada poucos minutos confere as contas e troca quando uma camada perde a conta
// ativa; uma vez por dia, ao fim do dia (America/Sao_Paulo), roda a limpeza das tarefas finalizadas e confere a auditoria.
// Também atende `/rotinas/*` no servidor do Atlas (bearer do MCP) para ver o estado, rodar na hora e testar.
import type http from "node:http";
import type { Banco } from "./banco.ts";
import { auditar, estadoDoRegistro } from "./registro-de-tarefas.ts";
import { verificarContas, type DepsDaTroca, type OpcoesDaTroca } from "./troca-de-contas.ts";

const HORA_DA_LIMPEZA = 23; // a partir das 23h de São Paulo, uma vez por dia

export const horaEmSaoPaulo = (d: Date): number => Number(new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", hour12: false }).format(d)) % 24;

export interface ResultadoDaLimpeza {
  estado: "feita" | "nada_a_limpar" | "ja_feita_hoje" | "fora_do_horario";
  excluidas: number;
  projetos: string[];
  auditoria_confere: boolean | null;
}

/**
 * Limpeza diária: `painel.atlas_limpar_finalizadas()` apaga as finalizadas e grava a auditoria; aqui se confere que a
 * linha de auditoria nasceu com a contagem certa e que nenhuma finalizada sobrou. `forcar` ignora horário e "já feita hoje".
 */
export async function limpezaDiaria(banco: Banco, agora: () => Date = () => new Date(), forcar = false): Promise<ResultadoDaLimpeza> {
  if (!forcar && horaEmSaoPaulo(agora()) < HORA_DA_LIMPEZA) return { estado: "fora_do_horario", excluidas: 0, projetos: [], auditoria_confere: null };
  const desde = new Date(agora().getTime() - 20 * 3600_000).toISOString();
  if (!forcar) {
    const ja = await banco.ler("atlas_auditoria", `acao=eq.limpeza_diaria&quando=gte.${encodeURIComponent(desde)}&select=id&limit=1`);
    if (ja.length) return { estado: "ja_feita_hoje", excluidas: 0, projetos: [], auditoria_confere: null };
  }
  const antes = await banco.ler<{ id: string; projeto: string }>("registro_tarefas", "estado=eq.finalizada&select=id,projeto");
  // as linhas de auditoria novas são as que não existiam antes (não depende de o relógio do Atlas bater com o do banco)
  const auditoriasAntes = new Set((await banco.ler<{ id: string }>("atlas_auditoria", "acao=eq.limpeza_diaria&select=id")).map((a) => a.id));
  await banco.rpc("atlas_limpar_finalizadas", {});
  const sobrou = await banco.ler("registro_tarefas", "estado=eq.finalizada&select=id&limit=1");
  const linha = (await banco.ler<{ id: string; registros: number }>("atlas_auditoria", "acao=eq.limpeza_diaria&select=id,registros")).find((a) => !auditoriasAntes.has(a.id));
  const confere = !!linha && linha.registros === antes.length && sobrou.length === 0;
  const projetos = [...new Set(antes.map((r) => r.projeto))];
  if (!confere) await auditar(banco, { acao: "limpeza_divergente", alvo: "atlas_limpar_finalizadas", registros: antes.length, projetos, detalhes: { auditoria_registros: linha?.registros ?? null, finalizadas_antes: antes.length, finalizadas_depois: sobrou.length } }, agora);
  return { estado: antes.length ? "feita" : "nada_a_limpar", excluidas: antes.length, projetos, auditoria_confere: confere };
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

/** `/rotinas/estado` (GET), `/rotinas/verificar` e `/rotinas/limpeza` (POST; `?forcar=1` ignora o horário). Devolve true se atendeu. */
export async function atenderRotinas(o: OpcoesDasRotinas & { token: string }, req: http.IncomingMessage, res: http.ServerResponse): Promise<boolean> {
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
    else if (url.pathname === "/rotinas/limpeza" && req.method === "POST") json(200, await limpezaDiaria(o.banco, o.agora, url.searchParams.get("forcar") === "1"));
    else json(404, { erro: "rota" });
  } catch (e) {
    json(500, { erro: e instanceof Error ? e.message.slice(0, 300) : "falhou" });
  }
  return true;
}
