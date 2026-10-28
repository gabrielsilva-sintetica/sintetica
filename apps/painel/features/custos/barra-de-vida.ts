// Barra de vida do custo: o Gabriel liga ou desliga, define o limite (por dia ou para o período mostrado) e a partir
// de que ponto do limite ela aparece. Preferência só deste navegador (como as do Vega), com try/catch: sem
// armazenamento, a tela funciona com o padrão (desligada).

export type EscopoDoLimite = 'dia' | 'periodo';

export interface PreferenciaDaBarra {
  ligada: boolean;
  /** Limite em dólar (como o provedor cobra). 0 = sem limite definido. */
  limiteUsd: number;
  escopo: EscopoDoLimite;
  /** A barra aparece quando o gasto passa desta fração do limite, em %: 0 (sempre), 50, 80 ou 100. */
  aPartirDe: number;
}

export const OPCOES_A_PARTIR_DE = [0, 50, 80, 100] as const;

export const PREFERENCIA_PADRAO: PreferenciaDaBarra = { ligada: false, limiteUsd: 0, escopo: 'dia', aPartirDe: 0 };

const CHAVE = 'sintetica_custos_barra_de_vida';

/** Valida o que veio do armazenamento: qualquer campo estranho volta ao padrão, sem inventar valor. */
export function normalizarPreferencia(bruto: unknown): PreferenciaDaBarra {
  if (!bruto || typeof bruto !== 'object' || Array.isArray(bruto)) return { ...PREFERENCIA_PADRAO };
  const p = bruto as Record<string, unknown>;
  const limite = typeof p.limiteUsd === 'number' && Number.isFinite(p.limiteUsd) && p.limiteUsd > 0 ? p.limiteUsd : 0;
  return {
    ligada: p.ligada === true,
    limiteUsd: limite,
    escopo: p.escopo === 'periodo' ? 'periodo' : 'dia',
    aPartirDe: (OPCOES_A_PARTIR_DE as readonly unknown[]).includes(p.aPartirDe) ? (p.aPartirDe as number) : 0,
  };
}

export function lerPreferencia(): PreferenciaDaBarra {
  try {
    const texto = window.localStorage.getItem(CHAVE);
    return texto ? normalizarPreferencia(JSON.parse(texto)) : { ...PREFERENCIA_PADRAO };
  } catch {
    return { ...PREFERENCIA_PADRAO };
  }
}

export function gravarPreferencia(p: PreferenciaDaBarra): void {
  try {
    window.localStorage.setItem(CHAVE, JSON.stringify(normalizarPreferencia(p)));
  } catch {
    // armazenamento bloqueado: a escolha vale só nesta visita
  }
}

/** O teto da barra para o período mostrado: limite por dia vezes os dias, ou o limite do período. */
export function tetoDoPeriodo(p: PreferenciaDaBarra, dias: number): number {
  return p.escopo === 'dia' ? p.limiteUsd * Math.max(1, dias) : p.limiteUsd;
}

/** A barra aparece se estiver ligada, com limite, e o gasto já tiver passado do ponto escolhido. */
export function deveMostrarBarra(p: PreferenciaDaBarra, gastoUsd: number, dias: number): boolean {
  const teto = tetoDoPeriodo(p, dias);
  if (!p.ligada || teto <= 0) return false;
  return gastoUsd >= (teto * p.aPartirDe) / 100;
}
