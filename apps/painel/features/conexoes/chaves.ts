// Validade das chaves: quantos dias faltam, em que faixa de aviso está e a frase do alerta.
// A data de vencimento é um dia de calendário (America/Sao_Paulo). Valor só-data ("2026-11-27") ou meia-noite UTC
// ("2026-11-27T00:00:00Z", como o Postgres guarda uma data) vale como está; qualquer outro horário vira o dia de São Paulo.

import { dataEmSaoPaulo } from '../custos/api';
import type { ConnectionRecord } from './types';

/** Até quantos dias antes do vencimento o aviso aparece. */
export const DIAS_DE_AVISO = 14;
/** Até quantos dias o aviso fica vermelho (vencida também é vermelho). */
export const DIAS_CRITICOS = 3;

export type NivelDaChave = 'vencida' | 'critico' | 'atencao' | 'ok' | 'sem_expiracao';

export interface StatusDaChave {
  nivel: NivelDaChave;
  /** dias até o vencimento (negativo = já venceu); null quando não há data válida */
  dias: number | null;
  /** AAAA-MM-DD do vencimento */
  data: string | null;
  /** dd/mm */
  dataCurta: string | null;
}

export interface AlertaDeChave {
  slug: string;
  nome: string;
  status: StatusDaChave;
  nivel: 'vencida' | 'critico' | 'atencao';
  mensagem: string;
}

/** Dia (AAAA-MM-DD) do vencimento a partir do valor que a API devolve. */
export function diaDoVencimento(expiresAt: string | null | undefined): string | null {
  if (!expiresAt) return null;
  const valor = expiresAt.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor;
  if (/^\d{4}-\d{2}-\d{2}T00:00:00(\.0+)?(Z|\+00:00)$/.test(valor)) return valor.slice(0, 10);
  const t = new Date(valor);
  if (Number.isNaN(t.getTime())) return null;
  return dataEmSaoPaulo(t);
}

const MS_POR_DIA = 24 * 60 * 60 * 1000;

function diasEntre(hoje: string, alvo: string): number {
  const [ya, ma, da] = hoje.split('-').map(Number);
  const [yb, mb, db] = alvo.split('-').map(Number);
  return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / MS_POR_DIA);
}

export function formatarDiaCurto(dia: string): string {
  const [, m, d] = dia.split('-');
  return `${d}/${m}`;
}

export function statusDaChave(expiresAt: string | null | undefined, agora: Date = new Date()): StatusDaChave {
  const data = diaDoVencimento(expiresAt);
  if (!data) return { nivel: 'sem_expiracao', dias: null, data: null, dataCurta: null };
  const dias = diasEntre(dataEmSaoPaulo(agora), data);
  const nivel: NivelDaChave = dias < 0 ? 'vencida' : dias <= DIAS_CRITICOS ? 'critico' : dias <= DIAS_DE_AVISO ? 'atencao' : 'ok';
  return { nivel, dias, data, dataCurta: formatarDiaCurto(data) };
}

function pluralDeDias(n: number): string {
  return n === 1 ? '1 dia' : `${n} dias`;
}

/** Texto curto do selo: "vence em 9 dias", "vence hoje", "vencida", "sem expiração". */
export function textoDoSelo(s: StatusDaChave): string {
  if (s.dias === null) return 'sem expiração';
  if (s.dias < 0) return 'vencida';
  if (s.dias === 0) return 'vence hoje';
  return `vence em ${pluralDeDias(s.dias)}`;
}

/** Frase do alerta: "A chave do GitHub vence em 9 dias (27/11). Atualize em Conexões." */
export function fraseDoAlerta(nome: string, s: StatusDaChave): string {
  const quando =
    s.dias === null
      ? ''
      : s.dias < 0
        ? `venceu em ${s.dataCurta} (há ${pluralDeDias(-s.dias)})`
        : s.dias === 0
          ? `vence hoje (${s.dataCurta})`
          : `vence em ${pluralDeDias(s.dias)} (${s.dataCurta})`;
  return `A chave do ${nome} ${quando}. Atualize em Conexões.`;
}

/** Conexões com chave vencida ou a até 14 dias do vencimento, da mais urgente para a menos. */
export function calcularAlertas(
  conexoes: (Pick<ConnectionRecord, 'slug' | 'name'> & { expires_at?: string | null })[],
  agora: Date = new Date(),
): AlertaDeChave[] {
  const alertas: AlertaDeChave[] = [];
  for (const c of conexoes) {
    const status = statusDaChave(c.expires_at, agora);
    if (status.nivel !== 'vencida' && status.nivel !== 'critico' && status.nivel !== 'atencao') continue;
    alertas.push({ slug: c.slug, nome: c.name, status, nivel: status.nivel, mensagem: fraseDoAlerta(c.name, status) });
  }
  return alertas.sort((a, b) => (a.status.dias ?? 0) - (b.status.dias ?? 0) || a.nome.localeCompare(b.nome));
}
