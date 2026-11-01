// Agrupa atualizações que chegam em rajada (um pedaço de texto do Vega a cada poucos milissegundos) em, no máximo, uma
// a cada `intervaloMs`. Sem isso, cada pedaço refazia o estado e redesenhava a conversa inteira (e o markdown da resposta
// toda) dezenas de vezes por segundo: a tela subia, travava e só voltava quando o Vega terminava (Gabriel, 2026-11-01).
// A primeira atualização sai na hora; `descarregar()` entrega o que ficou esperando (use ao fim do turno).

export interface Agrupador {
  /** Pede uma atualização: sai agora, ou no fim da janela se a última foi há pouco. */
  pedir(): void;
  /** Entrega já o que está esperando e cancela o temporizador. */
  descarregar(): void;
}

export function criarAgrupador(
  aplicar: () => void,
  intervaloMs = 100,
  agora: () => number = () => Date.now(),
  agendar: (fn: () => void, ms: number) => unknown = (fn, ms) => setTimeout(fn, ms),
  cancelar: (t: unknown) => void = (t) => clearTimeout(t as ReturnType<typeof setTimeout>),
): Agrupador {
  let ultima = Number.NEGATIVE_INFINITY;
  let espera: unknown = null;
  const disparar = () => {
    espera = null;
    ultima = agora();
    aplicar();
  };
  return {
    pedir() {
      if (espera !== null) return; // já tem uma agendada: ela levará o estado mais recente
      const falta = intervaloMs - (agora() - ultima);
      if (falta <= 0) disparar();
      else espera = agendar(disparar, falta);
    },
    descarregar() {
      if (espera === null) return;
      cancelar(espera);
      disparar();
    },
  };
}
