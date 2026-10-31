// Central de Comando: as tarefas recorrentes que mantêm a página /comando viva, feitas por código e pelo Grok Machine (sem IA do Vega).
//   a2a central amostrar [--por <quem>]         mede fila, agentes por camada, latência por Diretor, custo e cache do Vega e grava a série
//   a2a central ver [--dias 7] [--curto]        o resumo que a tela lê (--curto: só os números que importam, para a nota do dia)
//   a2a central nota --texto "..."              grava a nota do dia (pulso central-nota-do-dia); aceita --arquivo
//   a2a central pulso <slug> [--resumo "..."] [--erro "..."] [--dados json] [--titulo ... --descricao ... --executor grok_machine|codigo|vega --intervalo 30]
// Funções SQL da migration 20261030320000: central_amostrar, central_resumo, central_pulso. Escrita com o Supabase fora do ar vai para a
// fila local (a2a fila reenviar).

import fs from 'node:fs';
import { ErroDeUso } from './dados.js';
import { escrever } from './comandos-dados.js';

export const COMANDOS_DA_CENTRAL = new Set(['central']);

const valor = (flags, nome) => (flags[nome] === undefined || flags[nome] === true ? undefined : String(flags[nome]));

/** Os números que importam do resumo, em poucas linhas: a base da nota do dia. */
export function resumoCurto(r) {
  const camadas = Object.fromEntries((r.camadas ?? []).map((c) => [c.camada, `${c.online}/${c.total} online, ${c.trabalhando} trabalhando`]));
  return {
    gerado_em: r.gerado_em,
    camadas,
    fila: { na_fila: r.fila?.na_fila, aguardando_aval: r.fila?.aguardando_aval, mais_antigo_min: r.fila?.mais_antigo_min },
    diretores: (r.diretores ?? []).map((d) => ({ slug: d.slug, status: d.status, concluidos: d.concluidos, falhos: d.falhos, pendentes: d.pendentes, p50_min: d.p50_min })),
    vega_hoje: r.vega?.hoje,
    rotinas: (r.rotinas ?? []).map((x) => ({ slug: x.slug, estado: x.estado, proxima: x.proxima, ultima: x.ultima })),
    contas_em_limite: (r.contas ?? []).filter((c) => c.estado !== 'active').map((c) => ({ rotulo: c.rotulo, estado: c.estado, volta_em: c.volta_em })),
    pulsos: (r.pulsos ?? []).map((p) => ({ slug: p.slug, ok: p.ok, ultima_em: p.ultima_em })),
    saude: r.saude,
  };
}

export async function executarCentral(_comando, positional, flags, ctx) {
  const [, acao, slug] = positional;
  if (acao === 'amostrar') {
    const por = valor(flags, 'por') ?? ctx.config.agentSlug ?? 'a2a';
    return await escrever(ctx, 'central_amostrar', { por }, (x) => ctx.client._rpcP('central_amostrar', x));
  }
  if (acao === 'ver') {
    const dias = valor(flags, 'dias') ? Number(valor(flags, 'dias')) : 7;
    if (!Number.isInteger(dias) || dias < 1 || dias > 30) throw new ErroDeUso('--dias deve ser um inteiro de 1 a 30.');
    const r = await ctx.client._rpcP('central_resumo', { dias });
    return { saida: flags.curto ? resumoCurto(r) : r };
  }
  if (acao === 'nota') {
    let texto = valor(flags, 'texto');
    const arquivo = valor(flags, 'arquivo');
    if (arquivo) {
      if (!fs.existsSync(arquivo)) throw new ErroDeUso(`Arquivo não encontrado: ${arquivo}`);
      texto = fs.readFileSync(arquivo, 'utf8').trim();
    }
    if (!texto) throw new ErroDeUso('Informe a nota: --texto "..." ou --arquivo nota.md.');
    const p = { slug: 'central-nota-do-dia', resumo: texto, dados: { autor: ctx.config.agentSlug ?? 'grok-machine' } };
    return await escrever(ctx, 'central_pulso', p, (x) => ctx.client._rpcP('central_pulso', x));
  }
  if (acao === 'pulso') {
    if (!slug) throw new ErroDeUso('Uso: a2a central pulso <slug> [--resumo "..."] [--erro "..."] [--dados json] [--titulo --descricao --executor --intervalo]');
    const p = { slug };
    if (valor(flags, 'resumo')) p.resumo = valor(flags, 'resumo');
    if (valor(flags, 'erro')) p.erro = valor(flags, 'erro');
    if (valor(flags, 'titulo')) p.titulo = valor(flags, 'titulo');
    if (valor(flags, 'descricao')) p.descricao = valor(flags, 'descricao');
    if (valor(flags, 'executor')) p.executor = valor(flags, 'executor');
    if (valor(flags, 'intervalo')) p.intervalo_min = Number(valor(flags, 'intervalo'));
    if (valor(flags, 'dados')) {
      try {
        p.dados = JSON.parse(valor(flags, 'dados'));
      } catch {
        throw new ErroDeUso('--dados deve ser um JSON válido (ex.: --dados {"itens":3}).');
      }
    }
    return await escrever(ctx, 'central_pulso', p, (x) => ctx.client._rpcP('central_pulso', x));
  }
  throw new ErroDeUso('Uso: a2a central amostrar [--por quem] | ver [--dias 7] [--curto] | nota --texto "..." | pulso <slug> [--resumo ...] [--erro ...]');
}
