// Frases de brincadeira (nossas, nunca do jogo) e o orçamento de piada do contrato 10, seção 3.

import type { Momento, Severidade } from './tipos';

export const FALAS: Record<Momento, readonly string[]> = {
  concluido: ['Garra limpa.', 'Limpo. Nem arranhou.', 'Feito com três lâminas.'],
  onda: ['Sem um arranhão.'],
  erro_recuperavel: ['A garra caiu.', 'A garra escorregou.'],
  garra_volta: ['Peguei a garra de volta.'],
  fila_vazia: ['Fui escalar a grade.'],
  custo_baixo: ['Bonito, eu sei.'],
  nome: ['No Japão eu seria o Balrog. Longa história.'],
  rolling: ['Rolling Crystal Flash.'],
  barcelona: ['Flying Barcelona Attack.'],
};

export const INTERVALO_MINIMO_MS = 10 * 60 * 1000;

export interface ContextoDaFala {
  severidade?: Severidade;
  sensivel?: boolean; // decisão sobre dinheiro, segredo, infraestrutura viva ou produção
  mascarado?: boolean;
}

export interface OrcamentoDePiada {
  // Uma mensagem vai sair: devolve a frase de brincadeira se o orçamento deixar (e registra), ou null.
  falar(momento: Momento, contexto?: ContextoDaFala): string | null;
  // Uma mensagem saiu sem brincadeira (quebra a sequência).
  registrarMensagemSemPiada(): void;
}

export function criarOrcamentoDePiada(
  agora: () => number = Date.now,
  intervaloMs: number = INTERVALO_MINIMO_MS,
): OrcamentoDePiada {
  let ultimaPiadaEm = Number.NEGATIVE_INFINITY;
  let ultimaMensagemFoiPiada = false;
  const giro: Partial<Record<Momento, number>> = {};

  return {
    falar(momento, contexto = {}) {
      const bloqueada =
        contexto.mascarado === true ||
        contexto.sensivel === true ||
        contexto.severidade === 'critical' ||
        ultimaMensagemFoiPiada ||
        agora() - ultimaPiadaEm < intervaloMs;
      if (bloqueada) {
        ultimaMensagemFoiPiada = false;
        return null;
      }
      const opcoes = FALAS[momento];
      const indice = giro[momento] ?? 0;
      giro[momento] = (indice + 1) % opcoes.length;
      ultimaPiadaEm = agora();
      ultimaMensagemFoiPiada = true;
      return opcoes[indice];
    },
    registrarMensagemSemPiada() {
      ultimaMensagemFoiPiada = false;
    },
  };
}

// Comandos secretos são pedido do próprio Gabriel: não gastam o orçamento, mas respeitam a máscara.
export function falaDeSegredo(momento: 'rolling' | 'barcelona', mascarado: boolean): string | null {
  return mascarado ? null : FALAS[momento][0];
}
