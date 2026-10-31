// Cache de prompt do Vega e do Distilla (as duas "APIs" do painel, na mesma conta do Claude).
// 1) marcador de histórico: o último bloco da conversa vira ponto de cache (leitura incremental das voltas);
// 2) renovador: enquanto houver uso, a BASE (ferramentas + system) é renovada antes de expirar com uma chamada sem
//    saída (`max_tokens: 0`), que custa só a leitura do cache (~1/40 de regravar a BASE com TTL de 1 h). Para depois de
//    `janela` sem uso real. Aquece exatamente o prefixo da chamada real (as mesmas ferramentas) e guarda o estado num
//    arquivo do volume: depois de um deploy (a máquina reinicia), retoma a renovação se o prefixo continua o mesmo.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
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
  /** última vez que o cache foi lido ou gravado (uso real ou renovação): o TTL de 1 h conta daqui */
  ultimoToque: number;
  timer: ReturnType<typeof setTimeout> | null;
}

/** Impressão digital do prefixo (modelo, system e ferramentas): retomar só quando é o mesmo de antes do reinício. */
export function digitalDoPrefixo(p: PrefixoDeCache): string {
  // Ferramenta adiada não entra no prefixo do cache (medido): criar ou mudar uma delas não impede a retomada.
  const tools = p.tools?.filter((t) => !(t as { defer_loading?: boolean | null }).defer_loading) ?? null;
  return createHash("sha256").update(JSON.stringify([p.model, p.system, tools])).digest("hex").slice(0, 16);
}

type EstadoSalvo = Record<string, { digital: string; ultimoUso: number; ultimoToque: number }>;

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
  /** Arquivo onde o estado das renovações sobrevive ao reinício da máquina (volume do Fly). Sem ele, não guarda. */
  arquivoDeEstado?: string | undefined;
}

export const INTERVALO_DE_RENOVACAO_MS = 50 * 60 * 1000;
/** 6 h: cada renovação custa ~US$ 0,04 (leitura da BASE); regravar a BASE custa ~US$ 1,50. */
export const JANELA_DE_USO_MS = 6 * 60 * 60 * 1000;
/** TTL do cache longo. */
const TTL_MS = 60 * 60 * 1000;

export class RenovadorDeCache {
  readonly #o: Required<Omit<OpcoesDoRenovador, "claude" | "log" | "arquivoDeEstado">> &
    Pick<OpcoesDoRenovador, "claude" | "log" | "arquivoDeEstado">;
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
    const agora = this.#o.agora();
    const nova: Entrada = { prefixo, ultimoUso: agora, ultimoToque: agora, timer: null };
    this.#entradas.set(chave, nova);
    this.#agendar(chave, nova);
    this.#salvar();
  }

  /**
   * Depois de reiniciar (deploy): se o arquivo de estado diz que este mesmo prefixo foi usado dentro da janela e o
   * cache ainda não expirou, volta a renová-lo antes de vencer. Prefixo diferente (a BASE ou as ferramentas mudaram)
   * ou cache já vencido: não faz nada (renovar seria regravar a BASE sem ninguém pedir). Devolve se retomou.
   */
  retomar(chave: string, prefixo: PrefixoDeCache): boolean {
    const salvo = this.#ler()[chave];
    const agora = this.#o.agora();
    if (!salvo || salvo.digital !== digitalDoPrefixo(prefixo)) return false;
    if (agora - salvo.ultimoUso > this.#o.janelaMs || agora - salvo.ultimoToque > TTL_MS - 60_000) return false;
    const e: Entrada = { prefixo, ultimoUso: salvo.ultimoUso, ultimoToque: salvo.ultimoToque, timer: null };
    this.#entradas.set(chave, e);
    const espera = Math.max(30_000, salvo.ultimoToque + this.#o.intervaloMs - agora);
    e.timer = this.#o.agendar(() => void this.#renovar(chave, e), espera);
    this.#o.log.info("cache_retomado", { chave, renova_em_s: Math.round(espera / 1000) });
    return true;
  }

  #ler(): EstadoSalvo {
    if (!this.#o.arquivoDeEstado) return {};
    try {
      return JSON.parse(readFileSync(this.#o.arquivoDeEstado, "utf8")) as EstadoSalvo;
    } catch {
      return {};
    }
  }

  #salvar(): void {
    const arq = this.#o.arquivoDeEstado;
    if (!arq) return;
    const estado: EstadoSalvo = { ...this.#ler() };
    for (const [chave, e] of this.#entradas) estado[chave] = { digital: digitalDoPrefixo(e.prefixo), ultimoUso: e.ultimoUso, ultimoToque: e.ultimoToque };
    try {
      mkdirSync(path.dirname(arq), { recursive: true });
      writeFileSync(arq, JSON.stringify(estado));
    } catch (err) {
      this.#o.log.warn("cache_estado_nao_gravado", { tipo: err instanceof Error ? err.name : "desconhecido" });
    }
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
        // sem saída: só lê (e assim renova) o prefixo em cache
        max_tokens: 0,
        system: e.prefixo.system,
        ...(e.prefixo.tools ? { tools: e.prefixo.tools } : {}),
        messages: [{ role: "user", content: "." }],
      });
      this.renovacoes++;
      e.ultimoToque = this.#o.agora();
      this.#salvar();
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
