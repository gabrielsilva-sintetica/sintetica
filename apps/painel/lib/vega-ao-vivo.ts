// Ponte entre o SSE do painel e o Vega: converte o evento que chega por `useLiveStream` no evento do contrato 02
// que a tabela de reações do `@painel/vega` entende. Só a categoria `event` traz `type` e `severity` do contrato 02;
// run, task, agent, command e pending_action ficam de fora (já viram estado nas telas próprias).
import { TIPOS_DE_EVENTO, type EventoVivo } from '@painel/vega';
import type { StreamEventPayload } from './api-client';

const SEVERIDADES = ['info', 'warning', 'error', 'critical'] as const;

export function paraEventoVivo(e: StreamEventPayload): EventoVivo | null {
  if (e.type !== 'event' || !e.data || typeof e.data !== 'object' || Array.isArray(e.data)) return null;
  const d = e.data as Record<string, unknown>;
  const tipo = d.type;
  if (typeof tipo !== 'string' || !(TIPOS_DE_EVENTO as readonly string[]).includes(tipo)) return null;
  const sev = d.severity;
  const dados = d.data;
  return {
    type: tipo as EventoVivo['type'],
    severity: (SEVERIDADES as readonly unknown[]).includes(sev) ? (sev as EventoVivo['severity']) : undefined,
    summary: typeof d.summary === 'string' ? d.summary : undefined,
    data: dados && typeof dados === 'object' && !Array.isArray(dados) ? (dados as EventoVivo['data']) : undefined,
  };
}
