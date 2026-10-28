// Resultado de ferramenta que volta ao modelo. Texto normal (sem envelope de "dado não confiável", sem detecção de
// instrução embutida: decisão do Gabriel, 2026-10-28). Só o tamanho é limitado, para não estourar o contexto.

/** Limite de um resultado de ferramenta (caracteres). */
export const LIMITE_RESULTADO_CARACTERES = 100_000;

export function textoDoResultado(texto: string): string {
  if (texto.length <= LIMITE_RESULTADO_CARACTERES) return texto;
  return `${texto.slice(0, LIMITE_RESULTADO_CARACTERES)}\n[resultado cortado: ${LIMITE_RESULTADO_CARACTERES} de ${texto.length} caracteres]`;
}
