// Preferências do Vega no navegador (máscara, som, ondas já comemoradas). Sempre com try/catch:
// com o armazenamento bloqueado, vale a memória da aba.

export const CHAVE_DAS_PREFERENCIAS = 'painel.vega.v1';

// A brincadeira nasce ligada; a máscara (preferência do usuário) desliga.
export const VEGA_BRINCADEIRA_PADRAO = true;

export interface PreferenciasDoVega {
  mascara: boolean;
  som: boolean;
  ondas: string[];
}

export const PREFERENCIAS_PADRAO: PreferenciasDoVega = { mascara: false, som: false, ondas: [] };

interface Armazenamento {
  getItem(chave: string): string | null;
  setItem(chave: string, valor: string): void;
}

let naMemoria: PreferenciasDoVega = { ...PREFERENCIAS_PADRAO };

function armazenamentoPadrao(): Armazenamento | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function lerPreferencias(armazenamento: Armazenamento | null = armazenamentoPadrao()): PreferenciasDoVega {
  try {
    const bruto = armazenamento?.getItem(CHAVE_DAS_PREFERENCIAS);
    if (!bruto) return { ...naMemoria };
    const lido = JSON.parse(bruto) as Partial<PreferenciasDoVega>;
    return {
      mascara: lido.mascara === true,
      som: lido.som === true,
      ondas: Array.isArray(lido.ondas) ? lido.ondas.filter((o): o is string => typeof o === 'string').slice(-50) : [],
    };
  } catch {
    return { ...naMemoria };
  }
}

export function salvarPreferencias(
  preferencias: PreferenciasDoVega,
  armazenamento: Armazenamento | null = armazenamentoPadrao(),
): void {
  naMemoria = { ...preferencias, ondas: [...preferencias.ondas] };
  try {
    armazenamento?.setItem(CHAVE_DAS_PREFERENCIAS, JSON.stringify(preferencias));
  } catch {
    // armazenamento bloqueado ou cheio: fica a memória da aba
  }
}
