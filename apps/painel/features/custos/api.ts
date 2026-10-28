// Custos: GET usage?from=&to=&group=day|layer|model. Aceita a resposta agrupada ({total, groups}) e a antiga só com total.

import { apiRequest } from '../../lib/http';
import { type Linha, ehLinha, escolher, lista, numeroOu, texto, textoOu } from '../../lib/valores';
import type { CostDashboardData, UsageGroup, UsageGroupBy, UsageResponse, UsageTotals } from './types';

export const PERIODOS_EM_DIAS = [7, 30, 90] as const;

export const TOTAL_ZERO: UsageTotals = {
  cost_usd: 0,
  input_tokens: 0,
  output_tokens: 0,
  cache_write_tokens: 0,
  cache_read_tokens: 0,
  calls: 0,
};

/** AAAA-MM-DD no fuso de São Paulo (a API agrupa o dia nesse fuso). */
export function dataEmSaoPaulo(d: Date): string {
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}

export function intervaloDoPeriodo(dias: number, agora: Date = new Date()): { from: string; to: string } {
  const to = dataEmSaoPaulo(agora);
  const inicio = new Date(agora.getTime() - (dias - 1) * 24 * 60 * 60 * 1000);
  return { from: dataEmSaoPaulo(inicio), to };
}

export function mapearTotais(v: unknown): UsageTotals {
  const t: Linha = ehLinha(v) ? v : {};
  return {
    cost_usd: numeroOu(t.cost_usd ?? t.total_cost_usd, 0),
    input_tokens: numeroOu(t.input_tokens, 0),
    output_tokens: numeroOu(t.output_tokens, 0),
    cache_write_tokens: numeroOu(t.cache_write_tokens, 0),
    cache_read_tokens: numeroOu(t.cache_read_tokens, 0),
    calls: numeroOu(t.calls, 0),
  };
}

export function mapearUso(bruto: unknown): UsageResponse {
  const d: Linha = ehLinha(bruto) ? bruto : {};
  // Formato novo: { total: {...}, groups: [...] }. Formato antigo: totais soltos na raiz.
  const total = mapearTotais(ehLinha(d.total) ? d.total : d);
  const groups = Array.isArray(d.groups)
    ? lista(d.groups)
        .filter(ehLinha)
        .map((g): UsageGroup => ({ key: textoOu(g.key, '(sem nome)'), ...mapearTotais(g) }))
    : null;
  return {
    from: texto(d.from),
    to: texto(d.to),
    group: d.group === null || d.group === undefined ? null : escolher<UsageGroupBy>(d.group, ['day', 'layer', 'model'], 'day'),
    total,
    groups,
  };
}

export async function buscarUso(group: UsageGroupBy, dias: number, signal?: AbortSignal): Promise<UsageResponse> {
  const { from, to } = intervaloDoPeriodo(dias);
  const r = await apiRequest<unknown>(`usage?from=${from}&to=${to}&group=${group}`, { signal });
  return mapearUso(r);
}

export async function buscarCustos(dias: number, signal?: AbortSignal): Promise<CostDashboardData> {
  const [porDia, porCamada, porModelo] = await Promise.all([
    buscarUso('day', dias, signal),
    buscarUso('layer', dias, signal),
    buscarUso('model', dias, signal),
  ]);
  return montarCustos(porDia, porCamada, porModelo, dias);
}

export function montarCustos(porDia: UsageResponse, porCamada: UsageResponse, porModelo: UsageResponse, dias: number, agora: Date = new Date()): CostDashboardData {
  const by_day = (porDia.groups ?? []).slice().sort((a, b) => a.key.localeCompare(b.key));
  const hojeChave = dataEmSaoPaulo(agora);
  const hoje = by_day.find((g) => g.key === hojeChave);
  return {
    periodo: { ...intervaloDoPeriodo(dias, agora), dias },
    total: porDia.total,
    hoje: hoje ? { ...hoje } : { ...TOTAL_ZERO },
    by_day,
    by_layer: (porCamada.groups ?? []).slice().sort((a, b) => b.cost_usd - a.cost_usd),
    by_model: (porModelo.groups ?? []).slice().sort((a, b) => b.cost_usd - a.cost_usd),
    agrupamentos: { day: porDia.groups !== null, layer: porCamada.groups !== null, model: porModelo.groups !== null },
  };
}

/** Parte dos tokens de entrada que veio do cache (0 a 100). Sem tokens, 0. */
export function percentualDeCache(t: UsageTotals): number {
  const entrada = t.input_tokens + t.cache_read_tokens + t.cache_write_tokens;
  return entrada === 0 ? 0 : (t.cache_read_tokens / entrada) * 100;
}
