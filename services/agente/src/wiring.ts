// Liga as peças reais (cliente HTTP da painel-api, armazém de conversas) e devolve o servidor pronto.
import type http from "node:http";
import type { ClaudePort } from "./claude.ts";
import type { Config } from "./config.ts";
import type { Logger } from "./log.ts";
import { ArmazemDeConversas } from "./threads.ts";
import { PainelApiHttp } from "./painel/client.ts";
import { criarServidor } from "./server.ts";
import type { Conhecimento } from "./distilla/base.ts";
import type { RenovadorDeCache } from "./cache.ts";
import type { MemoriaPort } from "./memoria.ts";
import type { DependenciasGerenciadas } from "./gerenciado/turno.ts";

export function montarServidor(o: {
  config: Config;
  base: string;
  claude: ClaudePort;
  claudeDistilla?: ClaudePort | undefined;
  log: Logger;
  distilla?: { base: string; conhecimento: Conhecimento } | undefined;
  renovador?: RenovadorDeCache | undefined;
  renovadorDistilla?: RenovadorDeCache | undefined;
  memoria?: MemoriaPort | undefined;
  gerenciado?: DependenciasGerenciadas | undefined;
}): http.Server {
  return criarServidor({
    claude: o.claude,
    claudeDistilla: o.claudeDistilla,
    config: o.config,
    base: o.base,
    log: o.log,
    threads: new ArmazemDeConversas(),
    agora: () => new Date(),
    distilla: o.distilla,
    renovador: o.renovador,
    renovadorDistilla: o.renovadorDistilla,
    memoria: o.memoria,
    gerenciado: o.gerenciado,
    painelPara: (sessionId) => new PainelApiHttp({ baseUrl: o.config.painelApiUrl, internalKey: o.config.painelInternalKey, sessionId }),
  });
}
