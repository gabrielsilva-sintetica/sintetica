// Cache de prompt do Vega e do Distilla (as duas "APIs" do painel, na mesma conta do Claude).
// 1) marcador de histórico: o último bloco da conversa vira ponto de cache (leitura incremental das voltas);
// 2) renovador: enquanto houver uso, a BASE (ferramentas + system) é renovada antes de expirar com uma chamada mínima,
//    que custa só a leitura do cache (~1/40 de regravar a BASE com TTL de 1 h). Para depois de `janela` sem uso real.
import type Anthropic from "@anthropic-ai/sdk";
import { controleDeCache, custoUsd, normalizarUso } from "./camadas.ts";
import type { ClaudePort } from "./claude.ts";
import type { Logger } from "./log.ts";

/** Marca o último bloco da última mensagem como ponto de cache. Não altera o array recebido. */
export function comMarcadorDeCache(mensagens: Anthropic.MessageParam[], ttl: "5m" | "1h"): Anthropic.MessageParam[] {
  const ultima = mensagens[mensagens.length - 1];
  if (!ultima) return mensagens;
  const blocos: Anthropic.ContentBlockParam[] = typeof ultima.content === "string" ? [{ type: "text", text: ultima.content }] : [...ultima.content];
  const i = blocos.length - 1;
  const alvo = blocos[i];
  if (!alvo || alvo.type === "thinking" || alvo.type === "redacted_thinking") return mensagens;
  blocos[i] = { ...alvo, cache_control: controleDeCache(ttl) } as Anthropic.ContentBlockParam;
  return [...mensagens.slice(0, -1), { role: ultima.role, content: blocos }];
}

/** O que precisa ser idêntico à chamada real para a renovação cair no mesmo cache: modelo, ferramentas e system. */
export interface PrefixoDeCache {
  model: string;
  system: Anthropic.TextBlockParam[];
  tools?: Anthropic.ToolUnion[] | undefined;
}

interface Entrada {
  prefixo: PrefixoDeCache;
  ultimoUso: number;
  timer: ReturnType<typeof setTimeout> | null;
}

export interface OpcoesDoRenovador {
  claude: ClaudePort;
  log: Logger;
  /** Renova quando faltar pouco para o TTL de 1 h vencer. */
  intervaloMs?: number;
  /** Para de renovar depois deste tempo sem uso real (o cache então expira sozinho). */
  janelaMs?: number;
  agora?: () => number;
  agendar?: (fn: () => void, ms: number) => ReturnType<typeof setTimeout>;
  cancelar?: (t: ReturnType<typeof setTimeout>) => void;
}

export const INTERVALO_DE_RENOVACAO_MS = 50 * 60 * 1000;
export const JANELA_DE_USO_MS = 3 * 60 * 60 * 1000;

export class RenovadorDeCache {
  readonly #o: Required<Omit<OpcoesDoRenovador, "claude" | "log">> & Pick<OpcoesDoRenovador, "claude" | "log">;
  readonly #entradas = new Map<string, Entrada>();
  /** Renovações feitas (para teste e log). */
  renovacoes = 0;

  constructor(o: OpcoesDoRenovador) {
    this.#o = {
      intervaloMs: INTERVALO_DE_RENOVACAO_MS,
      janelaMs: JANELA_DE_USO_MS,
      agora: () => Date.now(),
      agendar: (fn, ms) => {
        const t = setTimeout(fn, ms);
        t.unref?.();
        return t;
      },
      cancelar: (t) => clearTimeout(t),
      ...o,
    };
  }

  /** Uma chamada real usou este prefixo agora: guarda e (re)agenda a renovação. */
  usar(chave: string, prefixo: PrefixoDeCache): void {
    const e = this.#entradas.get(chave);
    if (e?.timer) this.#o.cancelar(e.timer);
    const nova: Entrada = { prefixo, ultimoUso: this.#o.agora(), timer: null };
    this.#entradas.set(chave, nova);
    this.#agendar(chave, nova);
  }

  parar(): void {
    for (const e of this.#entradas.values()) if (e.timer) this.#o.cancelar(e.timer);
    this.#entradas.clear();
  }

  #agendar(chave: string, e: Entrada): void {
    e.timer = this.#o.agendar(() => void this.#renovar(chave, e), this.#o.intervaloMs);
  }

  async #renovar(chave: string, e: Entrada): Promise<void> {
    e.timer = null;
    if (this.#entradas.get(chave) !== e) return;
    if (this.#o.agora() - e.ultimoUso > this.#o.janelaMs) {
      this.#entradas.delete(chave);
      this.#o.log.info("cache_deixado_expirar", { chave });
      return;
    }
    try {
      const r = await this.#o.claude.complete({
        model: e.prefixo.model,
        max_tokens: 8,
        system: e.prefixo.system,
        ...(e.prefixo.tools ? { tools: e.prefixo.tools } : {}),
        messages: [{ role: "user", content: "." }],
      });
      this.renovacoes++;
      const uso = normalizarUso(r.message.usage);
      this.#o.log.info("cache_renovado", {
        chave,
        cache_lido: uso.cache_read_input_tokens,
        cache_gravado: uso.cache_creation_input_tokens,
        custo_usd: Math.round(custoUsd(e.prefixo.model, r.message.usage, "1h") * 1e6) / 1e6,
      });
    } catch (err) {
      this.#o.log.warn("cache_renovacao_falhou", { chave, tipo: err instanceof Error ? err.name : "desconhecido" });
    }
    if (this.#entradas.get(chave) === e) this.#agendar(chave, e);
  }
}
