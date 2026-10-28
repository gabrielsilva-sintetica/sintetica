// Leitura defensiva de campos de JSON vindos da API. Campo ausente vira null/valor neutro, nunca dado inventado.

export type Linha = Record<string, unknown>;

export function ehLinha(v: unknown): v is Linha {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

export function texto(v: unknown): string | null {
  return typeof v === 'string' ? v : null;
}

export function textoOu(v: unknown, padrao: string): string {
  return typeof v === 'string' && v.length > 0 ? v : padrao;
}

/** Aceita número ou número em texto (a API serializa numeric como "12.40"). */
export function numero(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'string' && v.trim() !== '') {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function numeroOu(v: unknown, padrao: number): number {
  return numero(v) ?? padrao;
}

export function listaDeTexto(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

export function lista(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

export function linhas(v: unknown): Linha[] {
  return lista(v).filter(ehLinha);
}

/** Valor de `chave` dentro de um objeto, se for um objeto. */
export function campo(v: unknown, chave: string): unknown {
  return ehLinha(v) ? v[chave] : undefined;
}

export function escolher<T extends string>(v: unknown, validos: readonly T[], padrao: T): T {
  return typeof v === 'string' && (validos as readonly string[]).includes(v) ? (v as T) : padrao;
}
