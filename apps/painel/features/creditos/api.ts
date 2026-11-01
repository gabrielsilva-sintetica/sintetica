// Créditos da API do Claude (só admin e quem tem `acesso_creditos`): GET creditos, POST creditos/recargas,
// DELETE creditos/recargas/{id}, PATCH creditos/config. Rotas em `services/painel-api/src/rotas/creditos.rs`.
// A Anthropic não tem API de saldo nem de compra: o saldo aqui é uma ESTIMATIVA (recargas registradas − gasto do painel).
import { apiRequest } from '../../lib/http';
import { ehLinha, lista, numero, numeroOu, texto, textoOu } from '../../lib/valores';

/** Onde se compra crédito e se liga a recarga automática (cobrança no Console da Anthropic). */
export const LINK_DA_COBRANCA = 'https://platform.claude.com/settings/billing';

export interface Recarga {
  id: string;
  valorUsd: number;
  data: string;
  nota: string | null;
  por: string | null;
}

export interface Parcela {
  nome: string;
  usd: number;
  chamadas: number;
}

export interface Resumo {
  alertaSaldoUsd: number;
  alertaDias: number;
  recargas: Recarga[];
  totalCarregadoUsd: number;
  primeiraRecarga: string | null;
  gastoDesdeUsd: number;
  /** null enquanto nenhuma recarga foi registrada. */
  saldoUsd: number | null;
  mediaDiariaUsd: number;
  diasRestantes: number | null;
  gastoHojeUsd: number;
  gastoMesUsd: number;
  porDia: { dia: string; usd: number }[];
  porFinalidade: Parcela[];
  porModelo: Parcela[];
  /** Conta da API que cobrou (vega, spider, distilla, assinatura, sem_conta). */
  porConta: Parcela[];
}

export type NivelDoAviso = 'sem-recarga' | 'acabando' | 'atencao' | 'ok';

export interface Aviso {
  nivel: NivelDoAviso;
  texto: string;
}

function parcelas(v: unknown): Parcela[] {
  return lista(v).flatMap((p) =>
    ehLinha(p) ? [{ nome: textoOu(p.nome, '—'), usd: numeroOu(p.usd, 0), chamadas: numeroOu(p.chamadas, 0) }] : [],
  );
}

/** Converte a resposta da API (exportada para teste). */
export function mapearResumo(v: unknown): Resumo {
  const o = ehLinha(v) ? v : {};
  const cfg = ehLinha(o.config) ? o.config : {};
  return {
    alertaSaldoUsd: numeroOu(cfg.alerta_saldo_usd, 10),
    alertaDias: numeroOu(cfg.alerta_dias, 3),
    recargas: lista(o.recargas).flatMap((r) =>
      ehLinha(r) && texto(r.id)
        ? [{ id: texto(r.id)!, valorUsd: numeroOu(r.valor_usd, 0), data: textoOu(r.carregado_em, ''), nota: texto(r.nota), por: texto(r.por) }]
        : [],
    ),
    totalCarregadoUsd: numeroOu(o.total_carregado_usd, 0),
    primeiraRecarga: texto(o.primeira_recarga),
    gastoDesdeUsd: numeroOu(o.gasto_desde_primeira_usd, 0),
    saldoUsd: numero(o.saldo_estimado_usd),
    mediaDiariaUsd: numeroOu(o.media_diaria_7d_usd, 0),
    diasRestantes: numero(o.dias_restantes),
    gastoHojeUsd: numeroOu(o.gasto_hoje_usd, 0),
    gastoMesUsd: numeroOu(o.gasto_mes_usd, 0),
    porDia: lista(o.por_dia).flatMap((d) => (ehLinha(d) ? [{ dia: textoOu(d.dia, ''), usd: numeroOu(d.usd, 0) }] : [])),
    porFinalidade: parcelas(o.por_finalidade),
    porModelo: parcelas(o.por_modelo),
    porConta: parcelas(o.por_conta),
  };
}

export function dolares(v: number): string {
  return `US$ ${v.toFixed(2).replace('.', ',')}`;
}

/** O aviso da tela: sem recarga registrada, crédito acabando (saldo ou dias abaixo do limite), atenção ou tudo certo. */
export function avisoDoSaldo(r: Resumo): Aviso {
  if (r.saldoUsd === null) {
    return { nivel: 'sem-recarga', texto: 'Registre a primeira recarga para o painel estimar o saldo e avisar quando o crédito estiver acabando.' };
  }
  if (r.saldoUsd <= 0) {
    return { nivel: 'acabando', texto: 'O crédito estimado acabou. Carregue no Console da Anthropic e registre a recarga aqui.' };
  }
  if (r.saldoUsd <= r.alertaSaldoUsd) {
    return { nivel: 'acabando', texto: `Crédito estimado em ${dolares(r.saldoUsd)}, abaixo do aviso de ${dolares(r.alertaSaldoUsd)}.` };
  }
  if (r.diasRestantes !== null && r.diasRestantes <= r.alertaDias) {
    return { nivel: 'acabando', texto: `No ritmo dos últimos 7 dias, o crédito dura cerca de ${r.diasRestantes.toFixed(1).replace('.', ',')} dia(s).` };
  }
  if (r.diasRestantes !== null && r.diasRestantes <= r.alertaDias * 3) {
    return { nivel: 'atencao', texto: `No ritmo dos últimos 7 dias, o crédito dura cerca de ${r.diasRestantes.toFixed(1).replace('.', ',')} dia(s).` };
  }
  return { nivel: 'ok', texto: 'Crédito estimado em dia.' };
}

export async function lerResumo(signal?: AbortSignal): Promise<Resumo> {
  return mapearResumo(await apiRequest('creditos', { signal }));
}

export async function registrarRecarga(p: { valorUsd: number; data?: string; nota?: string }): Promise<Resumo> {
  return mapearResumo(
    await apiRequest('creditos/recargas', {
      method: 'POST',
      json: { valor_usd: p.valorUsd, carregado_em: p.data || undefined, nota: p.nota || undefined },
    }),
  );
}

export async function apagarRecarga(id: string): Promise<Resumo> {
  return mapearResumo(await apiRequest(`creditos/recargas/${encodeURIComponent(id)}`, { method: 'DELETE' }));
}

export async function ajustarAvisos(p: { saldoUsd?: number; dias?: number }): Promise<Resumo> {
  return mapearResumo(
    await apiRequest('creditos/config', { method: 'PATCH', json: { alerta_saldo_usd: p.saldoUsd, alerta_dias: p.dias } }),
  );
}
