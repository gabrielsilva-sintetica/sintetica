// Edwin, o agente de captura do painel: o Diretor que recebeu uma gravação transcreve com os Workers e devolve por aqui.
//   a2a edwin ver <id>                                    pedido completo: contexto, partes do áudio na ordem, linha do tempo
//   a2a edwin listar [--status no_diretor]                pedidos recentes
//   a2a edwin etapa <id> --etapa "transcrevendo" [--nota "..."] [--status transcrevendo|erro]
//   a2a edwin entregar <id> --arquivo transcricao.md [--link <url do Doc>] [--resumo "..."]   (ou --texto "...")
// Funções SQL da migration 20261030291000: edwin_get, edwin_list, edwin_step, edwin_deliver. Escrita com o Supabase fora do ar
// vai para a fila local (a2a fila reenviar).

import fs from 'node:fs';
import { ErroDeUso } from './dados.js';
import { escrever } from './comandos-dados.js';

export const COMANDOS_DO_EDWIN = new Set(['edwin']);

const valor = (flags, nome) => (flags[nome] === undefined || flags[nome] === true ? undefined : String(flags[nome]));

export async function executarEdwin(_comando, positional, flags, ctx) {
  const [, acao, id] = positional;
  const agente = ctx.config.agentSlug;
  if (acao === 'listar') {
    const p = {};
    if (valor(flags, 'status')) p.status = valor(flags, 'status');
    return { saida: await ctx.client._rpcP('edwin_list', p) };
  }
  if (!id) throw new ErroDeUso('Uso: a2a edwin ver|etapa|entregar <id do pedido> ...');
  if (acao === 'ver') return { saida: await ctx.client._rpcP('edwin_get', { id }) };
  if (acao === 'etapa') {
    const etapa = valor(flags, 'etapa');
    if (!etapa) throw new ErroDeUso('Informe --etapa (ex.: baixando, transcrevendo, revisando).');
    const p = { id, step: etapa, by: agente };
    if (valor(flags, 'nota')) p.note = valor(flags, 'nota');
    if (valor(flags, 'status')) p.status = valor(flags, 'status');
    return await escrever(ctx, 'edwin_step', p, (x) => ctx.client._rpcP('edwin_step', x));
  }
  if (acao === 'entregar') {
    let texto = valor(flags, 'texto');
    const arquivo = valor(flags, 'arquivo');
    if (arquivo) {
      if (!fs.existsSync(arquivo)) throw new ErroDeUso(`Arquivo não encontrado: ${arquivo}`);
      texto = fs.readFileSync(arquivo, 'utf8');
    }
    const link = valor(flags, 'link');
    if (!texto && !link) throw new ErroDeUso('Informe a transcrição: --arquivo transcricao.md, --texto "..." ou ao menos --link <url do Doc>.');
    const p = { id, by: agente };
    if (texto) p.transcript_md = texto;
    if (link) p.transcript_url = link;
    if (valor(flags, 'resumo')) p.summary_md = valor(flags, 'resumo');
    return await escrever(ctx, 'edwin_deliver', p, (x) => ctx.client._rpcP('edwin_deliver', x));
  }
  throw new ErroDeUso('Uso: a2a edwin ver <id> | listar [--status ...] | etapa <id> --etapa "..." | entregar <id> --arquivo t.md [--link url] [--resumo "..."]');
}
