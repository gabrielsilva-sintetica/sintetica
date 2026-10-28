// Fluxo ao vivo pelo BFF: prazo de vida do repasse SSE na Vercel.

/**
 * A Vercel mata a função aos 300 s e registra "Task timed out". O fluxo fecha sozinho antes (280 s) e o
 * hub do navegador reconecta com Last-Event-ID / after_seq, sem perder evento e sem erro no log.
 */
export const PRAZO_DO_FLUXO_MS = 280_000;

/** Repassa o corpo do fluxo e o encerra de forma limpa no prazo, cancelando a conexão com a API. */
export function encerrarNoPrazo(resposta: Response, prazoMs: number = PRAZO_DO_FLUXO_MS): Response {
  if (!resposta.ok || !resposta.body) return resposta;
  const leitor = resposta.body.getReader();
  let fechado = false;
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const fechar = (controller: ReadableStreamDefaultController<Uint8Array>) => {
    if (fechado) return;
    fechado = true;
    clearTimeout(relogio);
    void leitor.cancel().catch(() => undefined);
    try {
      controller.close();
    } catch {
      // já fechado pelo navegador
    }
  };
  const corpo = new ReadableStream<Uint8Array>({
    start(controller) {
      relogio = setTimeout(() => fechar(controller), prazoMs);
    },
    async pull(controller) {
      try {
        const { done, value } = await leitor.read();
        if (fechado) return;
        if (done) fechar(controller);
        else controller.enqueue(value);
      } catch {
        fechar(controller);
      }
    },
    cancel() {
      fechado = true;
      clearTimeout(relogio);
      void leitor.cancel().catch(() => undefined);
    },
  });
  return new Response(corpo, { status: resposta.status, statusText: resposta.statusText, headers: resposta.headers });
}
