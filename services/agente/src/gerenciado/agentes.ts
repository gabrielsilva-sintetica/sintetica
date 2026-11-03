// Agentes gerenciados da Claude Platform (conta do Fernando, `ANTHROPIC_API_KEY_VEGA`) que o chat do painel pode usar no
// lugar do Vega de sempre (ordem do Gabriel, 02/11: "VEGA e Edwin como os agentes em produção no painel, para testar em
// execuções MUITO simples e baratas, mas reais"). Os ids moram em `agentes/camadas-piloto/estado.json` (o chat do piloto
// atualiza); sem o arquivo (Fly), valem os abaixo, de 03/11 (VEGA v6 com Edwin e Spider no time, Edwin v2, Spider v1). Ids não são segredo.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type AgenteDoChat = "vega" | "vega-gerenciado" | "edwin-gerenciado" | "spider-gerenciado";
export const AGENTES_DO_CHAT = ["vega", "vega-gerenciado", "edwin-gerenciado", "spider-gerenciado"] as const;

export interface AgenteGerenciado {
  chave: Exclude<AgenteDoChat, "vega">;
  nome: string;
  agentId: string;
  /** Sem versão, a sessão usa a última do agente. */
  versao?: number | undefined;
  environmentId: string;
  /** Cofres da sessão (credencial do Atlas MCP), quando o agente usa o MCP. */
  vaultIds: string[];
  memoryStoreId?: string | undefined;
  /** Modelo principal do agente (para o custo por chamada; o conselheiro Opus entra pela conciliação da sessão). */
  modelo: string;
}

const PADRAO: Estado = {
  ambiente: "env_01AaMFrNmLx4Vb9SfqpvA2rN",
  ambiente_mcp: "env_015e2axzJnFkGfPCe5aXg4M8",
  cofre_atlas: "vlt_011Cgf5wDQq1LgvMZ1Gc8zhh",
  memoria: "memstore_01B6uAZzyGuYBQPvK3GFaVMG",
  agente: "agent_015AKJPaYcXSVeANUCPDFxoC",
  versao: 6,
  edwin: "agent_019L6wSkvfvH79dvtJ2psdHL",
  edwin_versao: 2,
  memoria_edwin: "memstore_01Nnv2miF3xGyPNfbxain9Sm",
  spider: "agent_01LtDMmvSrJtzmg1h8JRvCmQ",
  spider_versao: 1,
  memoria_spider: "memstore_01HSB9zm8eLA12bbTzXZQZw7",
};

type Estado = Record<string, unknown>;

function lerEstado(arquivo: string | undefined): Estado {
  // caminho dado (variável ou teste) vale sozinho; sem ele, o estado do piloto no repositório
  const candidatos = arquivo
    ? [arquivo]
    : [path.resolve(process.cwd(), "../../agentes/camadas-piloto/estado.json"), path.resolve(process.cwd(), "agentes/camadas-piloto/estado.json")];
  for (const p of candidatos) {
    try {
      if (existsSync(p)) return JSON.parse(readFileSync(p, "utf8")) as Estado;
    } catch {
      /* arquivo ruim: tenta o próximo e, no fim, os ids do VEGA */
    }
  }
  return {};
}

const texto = (e: Estado, ...chaves: string[]): string | undefined => {
  for (const k of chaves) if (typeof e[k] === "string" && (e[k] as string).trim()) return (e[k] as string).trim();
  return undefined;
};
const numero = (e: Estado, ...chaves: string[]): number | undefined => {
  for (const k of chaves) if (typeof e[k] === "number") return e[k] as number;
  return undefined;
};

/** Lê os agentes gerenciados disponíveis (estado do piloto, ou os padrões quando não há arquivo). */
export function carregarAgentesGerenciados(arquivo = process.env["AGENTE_GERENCIADOS_ESTADO"]): Map<AgenteGerenciado["chave"], AgenteGerenciado> {
  const lido = lerEstado(arquivo);
  const e: Estado = Object.keys(lido).length ? lido : PADRAO;
  // Com o Atlas como MCP (VEGA v4+, Edwin), a sessão roda no ambiente que libera o MCP e leva o cofre da credencial.
  const ambienteMcp = texto(e, "ambiente_mcp");
  const ambiente = ambienteMcp ?? texto(e, "ambiente") ?? String(PADRAO["ambiente"]);
  const cofre = texto(e, "cofre_atlas");
  const vaultIds = ambienteMcp && cofre ? [cofre] : [];
  const mapa = new Map<AgenteGerenciado["chave"], AgenteGerenciado>();
  mapa.set("vega-gerenciado", {
    chave: "vega-gerenciado",
    nome: "VEGA gerenciado",
    agentId: texto(e, "agente") ?? String(PADRAO["agente"]),
    versao: numero(e, "versao"),
    environmentId: ambiente,
    vaultIds,
    memoryStoreId: texto(e, "memoria") ?? String(PADRAO["memoria"]),
    modelo: "claude-haiku-5-5",
  });
  const edwin = texto(e, "edwin_agente", "agente_edwin", "edwin");
  if (edwin) {
    mapa.set("edwin-gerenciado", {
      chave: "edwin-gerenciado",
      nome: "Edwin gerenciado",
      agentId: edwin,
      versao: numero(e, "edwin_versao", "versao_edwin"),
      environmentId: texto(e, "edwin_ambiente", "ambiente_edwin") ?? ambiente,
      vaultIds,
      memoryStoreId: texto(e, "edwin_memoria", "memoria_edwin"),
      modelo: "claude-haiku-5-5",
    });
  }
  // Spider gerenciado (03/11): Sonnet 5.5 baixo, conselheiro Opus. Sozinho usa `spider_versao` (com conselheiro); a
  // `spider_versao_time` é a do time do VEGA, sem conselheiro (a plataforma não aceita subagente com conselheiro).
  const spider = texto(e, "spider");
  if (spider) {
    mapa.set("spider-gerenciado", {
      chave: "spider-gerenciado",
      nome: "Spider gerenciado",
      agentId: spider,
      versao: numero(e, "spider_versao"),
      environmentId: ambiente,
      vaultIds,
      memoryStoreId: texto(e, "memoria_spider"),
      modelo: "claude-sonnet-5-5",
    });
  }
  return mapa;
}
