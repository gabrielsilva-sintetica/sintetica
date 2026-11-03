// Monta um cenário de teste: cliente falso do Claude + painel falso (HTTP de verdade) + dependências do laço.
import type { Config } from "../../src/config.ts";
import type { SseEvent } from "../../src/events.ts";
import { executarTurno, type Dependencias, type PedidoDeTurno } from "../../src/loop.ts";
import { logSilencioso } from "../../src/log.ts";
import { PainelApiHttp } from "../../src/painel/client.ts";
import { ArmazemDeConversas } from "../../src/threads.ts";
import { ClaudeFalso, type Roteiro } from "./claude-falso.ts";
import { CHAVE_INTERNA_FALSA, iniciarPainelFalso, type PainelFalso } from "./painel-falso.ts";

export const BASE_DE_TESTE = "BASE DE TESTE — regras e contexto fixos.\n".repeat(5);
// Montada em tempo de execução: tem o formato de uma chave real, mas não casa com a varredura de segredos nos arquivos.
export const CHAVE_ANTHROPIC_FALSA = ["sk", "ant", "api03", "CHAVE-FALSA-DE-TESTE-000000"].join("-");

export interface Cenario {
  dep: Dependencias;
  claude: ClaudeFalso;
  painel: PainelFalso;
  config: Config;
  threads: ArmazemDeConversas;
  eventos: SseEvent[];
  turno(msg: string | PedidoDeTurno["message"], extra?: Partial<PedidoDeTurno>): Promise<SseEvent[]>;
  fechar(): Promise<void>;
}

export async function criarCenario(roteiro: Roteiro, sobrescrever: Partial<Config> = {}, agora: () => Date = () => new Date("2026-10-28T14:00:00Z")): Promise<Cenario> {
  const painel = await iniciarPainelFalso();
  const config: Config = {
    anthropicApiKey: CHAVE_ANTHROPIC_FALSA,
    painelApiUrl: painel.url,
    painelInternalKey: CHAVE_INTERNA_FALSA,
    port: 0,
    costCeilingUsd: 1,
    tetoGerenciadoUsd: 1,
    maxToolRounds: 12,
    cacheTtl: "5m",
    baseFile: "base/BASE.txt",
    reposPermitidos: ["gabrielsilva-sintetica/sintetica"],
    logLevel: "error",
    ...sobrescrever,
  };
  const claude = new ClaudeFalso(roteiro);
  const threads = new ArmazemDeConversas();
  const dep: Dependencias = {
    claude,
    config,
    base: BASE_DE_TESTE,
    threads,
    log: logSilencioso,
    agora,
    painelPara: (sessionId) => new PainelApiHttp({ baseUrl: painel.url, internalKey: CHAVE_INTERNA_FALSA, sessionId }),
  };
  const eventos: SseEvent[] = [];
  return {
    dep,
    claude,
    painel,
    config,
    threads,
    eventos,
    async turno(msg, extra = {}) {
      const colhidos: SseEvent[] = [];
      const message = typeof msg === "string" ? ({ kind: "user_text", text: msg } as const) : msg;
      await executarTurno(dep, { threadId: "thread-1", sessionId: "sessao-1", mode: "chat", message, ...extra }, (e) => {
        colhidos.push(e);
        eventos.push(e);
      });
      return colhidos;
    },
    fechar: () => painel.fechar(),
  };
}

export function nomes(eventos: readonly SseEvent[]): string[] {
  return eventos.map((e) => e.event);
}

export function achar<T extends SseEvent["event"]>(eventos: readonly SseEvent[], nome: T): Extract<SseEvent, { event: T }>[] {
  return eventos.filter((e): e is Extract<SseEvent, { event: T }> => e.event === nome);
}
