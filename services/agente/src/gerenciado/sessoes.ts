// Uma sessão da Claude Platform por conversa do painel e por agente gerenciado. O par fica num arquivo da pasta de
// estado (mesma do cache do Vega) para sobreviver ao reinício do serviço; a sessão também leva `painel_thread` na
// metadata, para achar no Console.
import { readFileSync, writeFileSync } from "node:fs";

export interface SessaoDaConversa {
  sessionId: string;
  criadaEm: string;
  /** Quanto já foi gravado em painel.llm_usage por esta sessão (para a conciliação com o custo de tabela dela). */
  registradoUsd: number;
  /** Segundos ativos da sessão já cobrados como tempo de sessão. */
  segundosCobrados: number;
  /** Custo de tabela já gravado por fio de agente do time (Distilla, Spider, Edwin no time do VEGA), em US$. */
  porFio?: Record<string, number>;
}

export class ArmazemDeSessoes {
  readonly #mapa = new Map<string, SessaoDaConversa>();
  readonly #arquivo: string | undefined;

  constructor(arquivo?: string) {
    this.#arquivo = arquivo;
    if (!arquivo) return;
    try {
      const j = JSON.parse(readFileSync(arquivo, "utf8")) as Record<string, SessaoDaConversa>;
      for (const [k, v] of Object.entries(j)) if (v && typeof v.sessionId === "string") this.#mapa.set(k, v);
    } catch {
      /* sem arquivo ainda */
    }
  }

  static chave(agente: string, threadId: string): string {
    return `${agente}:${threadId}`;
  }

  obter(chave: string): SessaoDaConversa | undefined {
    return this.#mapa.get(chave);
  }

  gravar(chave: string, s: SessaoDaConversa): void {
    this.#mapa.set(chave, s);
    while (this.#mapa.size > 2000) {
      const primeiro = this.#mapa.keys().next();
      if (primeiro.done) break;
      this.#mapa.delete(primeiro.value);
    }
    if (!this.#arquivo) return;
    try {
      writeFileSync(this.#arquivo, JSON.stringify(Object.fromEntries(this.#mapa)));
    } catch {
      /* segue só em memória */
    }
  }

  esquecer(chave: string): void {
    this.#mapa.delete(chave);
  }
}
