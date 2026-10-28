// Executa um turno do chat: abre o SSE, entrega cada evento tipado e diz como o turno terminou.
// A decisão "o que fazer em cada desfecho" fica no hook; aqui só se classifica o fim do fluxo.
import { ApiError } from '@/lib/http';
import { interpretarEvento, type EventoChat } from './eventos';
import { lerSse } from './sse';

export type DesfechoDoTurno =
  /** Chegou `done` (ou um `error` do agente que não é queda de conexão). */
  | { tipo: 'concluido' }
  /** O fluxo acabou sem `done`, a rede caiu ou o repasse avisou `upstream_failed`: o gravado no servidor é a verdade. */
  | { tipo: 'queda' }
  /** O operador cancelou (botão parar ou troca de tela). */
  | { tipo: 'abortado' }
  /** A API recusou antes de começar o fluxo (409 conversa ocupada, 422, 502 agente fora do ar...). */
  | { tipo: 'falha_http'; erro: ApiError };

export async function executarTurno(
  abrir: (signal: AbortSignal) => Promise<ReadableStream<Uint8Array>>,
  aoEvento: (e: EventoChat) => void,
  signal: AbortSignal,
): Promise<DesfechoDoTurno> {
  let vistoFim = false;
  let vistoErro: { code: string } | null = null;
  try {
    const corpo = await abrir(signal);
    await lerSse(
      corpo,
      (bruto) => {
        const ev = interpretarEvento(bruto);
        if (!ev) return;
        if (ev.tipo === 'fim') vistoFim = true;
        if (ev.tipo === 'erro') vistoErro = { code: ev.code };
        aoEvento(ev);
      },
      signal,
    );
  } catch (err) {
    if (signal.aborted || (err instanceof Error && err.name === 'AbortError')) return { tipo: 'abortado' };
    // Recusa HTTP ou sem conexão ANTES de o fluxo abrir: nada foi gravado, o operador pode tentar de novo.
    if (err instanceof ApiError) return { tipo: 'falha_http', erro: err };
    return { tipo: 'queda' }; // TypeError de rede no meio da leitura
  }
  const erro = vistoErro as { code: string } | null;
  if (erro && erro.code === 'upstream_failed') return { tipo: 'queda' };
  if (vistoFim || erro) return { tipo: 'concluido' };
  return { tipo: 'queda' };
}

/**
 * O servidor já gravou o turno? Compara o que a API devolve com o que existia antes do envio.
 * - Turno de mensagem: a mensagem do usuário apareceu mais uma vez e a última é uma resposta nova do agente.
 * - Turno de continuação (aprovar/recusar): a última mensagem é uma resposta nova do agente.
 */
export function servidorJaGravou(
  servidor: { role: string; content: string }[],
  antes: { textoEnviado?: string; ocorrenciasDoTexto: number; ultimoAssistente: string },
): boolean {
  if (antes.textoEnviado !== undefined) {
    const ocorrencias = servidor.filter((m) => m.role === 'user' && m.content === antes.textoEnviado).length;
    if (ocorrencias < antes.ocorrenciasDoTexto + 1) return false;
  }
  const ultima = servidor[servidor.length - 1];
  return !!ultima && ultima.role === 'assistant' && ultima.content.trim() !== '' && ultima.content !== antes.ultimoAssistente;
}

/** O servidor gravou ao menos a mensagem do usuário (o agente pode não ter dito nada). */
export function servidorGravouSoOUsuario(
  servidor: { role: string; content: string }[],
  antes: { textoEnviado?: string; ocorrenciasDoTexto: number },
): boolean {
  if (antes.textoEnviado === undefined) return false;
  return servidor.filter((m) => m.role === 'user' && m.content === antes.textoEnviado).length >= antes.ocorrenciasDoTexto + 1;
}
