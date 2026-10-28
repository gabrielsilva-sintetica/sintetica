// Estado por conversa (thread). O histórico é guardado por inteiro e só cresce (append-only): blocos de pensamento
// e de ferramenta voltam à API exatamente como vieram, o que mantém o cache de prompt e a validade do pensamento preservado.
// Em memória por enquanto; se a máquina reiniciar, a conversa recomeça a partir do texto visível (`history` do pedido).
import type Anthropic from "@anthropic-ai/sdk";

export interface PendenteDoTurno {
  /** tool_use do assistente que criou a pending_action. */
  toolUseId: string;
  actionId: string;
  toolName: string;
  /** Todos os tool_use ids da mensagem do assistente, na ordem original. */
  ordem: string[];
  /** Resultados já prontos dos outros tool_use da mesma mensagem (leituras, erros). */
  resultados: Anthropic.ToolResultBlockParam[];
}

export interface EstadoDaConversa {
  mensagens: Anthropic.MessageParam[];
  gastoUsd: number;
  pendente: PendenteDoTurno | null;
  ocupado: boolean;
  atualizadoEm: number;
}

export interface ItemDeHistorico {
  role: "user" | "assistant";
  text: string;
}

/** Reconstrói mensagens só com o texto visível (partida a frio). Alterna papéis e começa por `user`. */
export function semearHistorico(itens: readonly ItemDeHistorico[] | undefined): Anthropic.MessageParam[] {
  const saida: { role: "user" | "assistant"; text: string }[] = [];
  for (const it of itens ?? []) {
    if (!it.text.trim()) continue;
    const ultimo = saida[saida.length - 1];
    if (!ultimo) {
      if (it.role === "user") saida.push({ role: "user", text: it.text });
    } else if (ultimo.role === it.role) {
      ultimo.text += `\n\n${it.text}`;
    } else {
      saida.push({ role: it.role, text: it.text });
    }
  }
  return saida.map((m) => ({ role: m.role, content: m.text }));
}

export class ArmazemDeConversas {
  readonly #mapa = new Map<string, EstadoDaConversa>();
  readonly #max: number;
  readonly #ttlMs: number;
  readonly #agora: () => number;

  constructor(opts: { maxConversas?: number; ttlMs?: number; agora?: () => number } = {}) {
    this.#max = opts.maxConversas ?? 500;
    this.#ttlMs = opts.ttlMs ?? 6 * 60 * 60 * 1000;
    this.#agora = opts.agora ?? Date.now;
  }

  obter(id: string): EstadoDaConversa | undefined {
    this.#varrer();
    return this.#mapa.get(id);
  }

  criar(id: string, historico?: readonly ItemDeHistorico[]): EstadoDaConversa {
    this.#varrer();
    const e: EstadoDaConversa = {
      mensagens: semearHistorico(historico),
      gastoUsd: 0,
      pendente: null,
      ocupado: false,
      atualizadoEm: this.#agora(),
    };
    this.#mapa.set(id, e);
    return e;
  }

  tocar(e: EstadoDaConversa): void {
    e.atualizadoEm = this.#agora();
  }

  #varrer(): void {
    const agora = this.#agora();
    for (const [id, e] of this.#mapa) if (!e.ocupado && agora - e.atualizadoEm > this.#ttlMs) this.#mapa.delete(id);
    while (this.#mapa.size > this.#max) {
      const primeiro = this.#mapa.keys().next();
      if (primeiro.done) break;
      this.#mapa.delete(primeiro.value);
    }
  }
}
