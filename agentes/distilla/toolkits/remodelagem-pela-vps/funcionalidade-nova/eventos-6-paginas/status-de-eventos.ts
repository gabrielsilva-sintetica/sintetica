/**
 * Status de Eventos (Admin IOCUS): rótulo em português e variáveis CSS de `tokens-status.css`.
 * Reserva: confirmada, pendente, cancelada, no-show. Check-in: aguardando, entrou.
 * Uso: style={{ background: `var(${STATUS_DE_EVENTOS[s].bg})`, color: `var(${STATUS_DE_EVENTOS[s].fg})` }}
 */
export const STATUS_DE_EVENTOS_CHAVES = [
  "confirmada",
  "pendente",
  "cancelada",
  "no-show",
  "aguardando",
  "entrou",
] as const;

export type StatusDeEvento = (typeof STATUS_DE_EVENTOS_CHAVES)[number];

export interface InfoDoStatus {
  /** Rótulo exibido na interface. */
  rotulo: string;
  /** Nome da variável CSS do fundo (use dentro de `var(...)`). */
  bg: `--status-${StatusDeEvento}-bg`;
  /** Nome da variável CSS do texto/ícone sobre o fundo. */
  fg: `--status-${StatusDeEvento}-fg`;
}

export const STATUS_DE_EVENTOS: Record<StatusDeEvento, InfoDoStatus> = {
  confirmada: { rotulo: "Confirmada", bg: "--status-confirmada-bg", fg: "--status-confirmada-fg" },
  pendente: { rotulo: "Pendente", bg: "--status-pendente-bg", fg: "--status-pendente-fg" },
  cancelada: { rotulo: "Cancelada", bg: "--status-cancelada-bg", fg: "--status-cancelada-fg" },
  "no-show": { rotulo: "Não compareceu", bg: "--status-no-show-bg", fg: "--status-no-show-fg" },
  aguardando: { rotulo: "Aguardando", bg: "--status-aguardando-bg", fg: "--status-aguardando-fg" },
  entrou: { rotulo: "Entrou", bg: "--status-entrou-bg", fg: "--status-entrou-fg" },
};

/** Rótulo em português do status; valor desconhecido volta como veio (não quebra a tela). */
export function rotuloDoStatus(status: string): string {
  return status in STATUS_DE_EVENTOS
    ? STATUS_DE_EVENTOS[status as StatusDeEvento].rotulo
    : status;
}
