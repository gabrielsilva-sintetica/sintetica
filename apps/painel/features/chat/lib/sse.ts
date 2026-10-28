// Leitor de SSE sobre fetch + ReadableStream. EventSource não serve ao chat: ele só faz GET e o chat é POST.
// Segue o formato do WHATWG: linhas \n, \r\n ou \r; evento termina em linha vazia; `:` abre comentário;
// vários `data:` viram uma linha por \n; um evento cortado no meio (conexão caiu) é descartado.

export interface EventoSse {
  event: string;
  data: string;
  id?: string;
}

export interface ParserSse {
  /** Alimenta com texto já decodificado (pode vir cortado em qualquer ponto). */
  alimentar: (texto: string) => void;
}

export function criarParserSse(aoEvento: (e: EventoSse) => void): ParserSse {
  let resto = '';
  let nome = '';
  let dados: string[] = [];
  let id: string | undefined;
  let temCampo = false;
  let ultimoFoiCR = false;

  const despachar = () => {
    if (temCampo && dados.length > 0) {
      aoEvento({ event: nome || 'message', data: dados.join('\n'), ...(id !== undefined ? { id } : {}) });
    }
    nome = '';
    dados = [];
    id = undefined;
    temCampo = false;
  };

  const linha = (l: string) => {
    if (l === '') {
      despachar();
      return;
    }
    if (l.startsWith(':')) return; // comentário / keep-alive
    const i = l.indexOf(':');
    const campo = i < 0 ? l : l.slice(0, i);
    let valor = i < 0 ? '' : l.slice(i + 1);
    if (valor.startsWith(' ')) valor = valor.slice(1);
    if (campo === 'event') {
      nome = valor;
      temCampo = true;
    } else if (campo === 'data') {
      dados.push(valor);
      temCampo = true;
    } else if (campo === 'id') {
      if (!valor.includes('\0')) id = valor;
      temCampo = true;
    }
  };

  return {
    alimentar(texto: string) {
      let t = resto + texto;
      resto = '';
      // Um \n logo depois de um \r que fechou o chunk anterior faz parte do mesmo fim de linha.
      if (ultimoFoiCR && t.startsWith('\n')) t = t.slice(1);
      ultimoFoiCR = false;
      let inicio = 0;
      for (let i = 0; i < t.length; i += 1) {
        const c = t[i];
        if (c === '\n' || c === '\r') {
          linha(t.slice(inicio, i));
          if (c === '\r') {
            if (t[i + 1] === '\n') i += 1;
            else if (i + 1 >= t.length) ultimoFoiCR = true;
          }
          inicio = i + 1;
        }
      }
      resto = t.slice(inicio);
    },
  };
}

/**
 * Lê o corpo até o fim (ou até `signal` abortar) e chama `aoEvento` para cada evento completo.
 * Resolve quando o servidor encerra; rejeita se a conexão cair (TypeError) ou se `signal` abortar (AbortError).
 */
export async function lerSse(
  corpo: ReadableStream<Uint8Array>,
  aoEvento: (e: EventoSse) => void,
  signal?: AbortSignal,
): Promise<void> {
  const leitor = corpo.getReader();
  const decodificador = new TextDecoder('utf-8');
  const parser = criarParserSse(aoEvento);
  const aoAbortar = () => {
    leitor.cancel().catch(() => undefined);
  };
  if (signal) {
    if (signal.aborted) aoAbortar();
    else signal.addEventListener('abort', aoAbortar, { once: true });
  }
  try {
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      parser.alimentar(decodificador.decode(value, { stream: true }));
    }
    parser.alimentar(decodificador.decode());
  } finally {
    signal?.removeEventListener('abort', aoAbortar);
    try {
      leitor.releaseLock();
    } catch {
      /* leitura pendente cancelada */
    }
  }
  if (signal?.aborted) {
    const erro = new Error('Leitura interrompida pelo operador.');
    erro.name = 'AbortError';
    throw erro;
  }
}
