// Cache comum e curto do GET connections: a galáxia (useConexoesDosServicos) e a tela de Conexões (useConnections) leem a
// mesma lista; quem passa de uma tela para a outra dentro de TTL_MS reaproveita a resposta, e duas buscas ao mesmo tempo
// viram uma só. Quem muda a conexão (verificar, salvar validade) chama `invalidarConexoes()` antes de rebuscar.
import { buscarConexoes } from './api';
import type { ConnectionRecord } from './types';

export const TTL_DAS_CONEXOES_MS = 20_000;

let guardado: { lista: ConnectionRecord[]; em: number } | null = null;
let emVoo: Promise<ConnectionRecord[]> | null = null;
let geracao = 0;

/** Esquece o que está guardado (e a busca em voo) para a próxima leitura ir à API. */
export function invalidarConexoes(): void {
  geracao++;
  guardado = null;
  emVoo = null;
}

/** Atualiza o cache com uma lista que a tela já tem (ex.: depois de verificar uma conexão). */
export function guardarConexoes(lista: ConnectionRecord[]): void {
  guardado = { lista, em: Date.now() };
}

function comSinal<T>(p: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return p;
  if (signal.aborted) return Promise.reject(new DOMException('Aborted', 'AbortError'));
  return new Promise<T>((resolve, reject) => {
    const aoAbortar = () => reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', aoAbortar, { once: true });
    p.then(
      (v) => {
        signal.removeEventListener('abort', aoAbortar);
        resolve(v);
      },
      (e) => {
        signal.removeEventListener('abort', aoAbortar);
        reject(e);
      },
    );
  });
}

/**
 * GET connections com cache de TTL_DAS_CONEXOES_MS e busca única em voo. A busca compartilhada não é cancelada pelo
 * `signal` de um chamador (o outro ainda precisa dela): o chamador só deixa de esperar.
 */
export function buscarConexoesEmCache(signal?: AbortSignal): Promise<ConnectionRecord[]> {
  if (guardado && Date.now() - guardado.em < TTL_DAS_CONEXOES_MS) return comSinal(Promise.resolve(guardado.lista), signal);
  if (!emVoo) {
    const minha = geracao;
    const busca = buscarConexoes().then((lista) => {
      if (minha === geracao) guardado = { lista, em: Date.now() };
      return lista;
    });
    const solta = () => {
      if (emVoo === busca) emVoo = null;
    };
    busca.then(solta, solta);
    emVoo = busca;
  }
  return comSinal(emVoo, signal);
}
