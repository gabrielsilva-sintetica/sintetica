// Servidor HTTP falso da painel-api para os testes do BFF: emite SSE com intervalo e grava o que recebeu.
import http from 'node:http';
import type { AddressInfo } from 'node:net';

export interface Gravacao {
  method: string;
  url: string;
  headers: http.IncomingHttpHeaders;
  body: string;
}

export interface ServidorFalso {
  url: string;
  gravacoes: Gravacao[];
  /** Quando a conexão da resposta foi fechada pelo lado do proxy (cancelamento) ou terminou. */
  fechadas: { quando: number; terminouNormalmente: boolean }[];
  fechar: () => Promise<void>;
}

export type Tratador = (
  req: http.IncomingMessage,
  res: http.ServerResponse,
  corpo: string,
  registrarFim: (terminouNormalmente: boolean) => void,
) => void;

export async function subirServidorFalso(tratador: Tratador): Promise<ServidorFalso> {
  const gravacoes: Gravacao[] = [];
  const fechadas: ServidorFalso['fechadas'] = [];
  const sockets = new Set<import('node:net').Socket>();

  const server = http.createServer((req, res) => {
    const partes: Buffer[] = [];
    req.on('data', (p: Buffer) => partes.push(p));
    req.on('end', () => {
      const corpo = Buffer.concat(partes).toString('utf8');
      gravacoes.push({ method: req.method ?? '', url: req.url ?? '', headers: req.headers, body: corpo });
      let registrado = false;
      const registrarFim = (terminouNormalmente: boolean) => {
        if (registrado) return;
        registrado = true;
        fechadas.push({ quando: Date.now(), terminouNormalmente });
      };
      res.on('close', () => registrarFim(res.writableFinished));
      tratador(req, res, corpo, registrarFim);
    });
  });
  server.on('connection', (s) => {
    sockets.add(s);
    s.on('close', () => sockets.delete(s));
  });
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
  const porta = (server.address() as AddressInfo).port;

  return {
    url: `http://127.0.0.1:${porta}`,
    gravacoes,
    fechadas,
    fechar: () =>
      new Promise<void>((ok) => {
        for (const s of sockets) s.destroy();
        server.close(() => ok());
      }),
  };
}

export const esperar = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

export async function esperarAte(condicao: () => boolean, ms = 3000): Promise<boolean> {
  const limite = Date.now() + ms;
  while (Date.now() < limite) {
    if (condicao()) return true;
    await esperar(15);
  }
  return condicao();
}
