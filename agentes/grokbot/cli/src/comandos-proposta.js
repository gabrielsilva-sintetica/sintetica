// Proposta do CRM pela frota (C4): o Diretor que recebeu o pedido "Proposta · SIN-P-… · <empresa>" lê o contexto, monta o
// conteúdo com Workers gratuitos e entrega por aqui. O painel gera o .docx e salva no Drive sozinho (sem IA).
//   a2a proposta ver <id da versão>                         contexto completo: campos, execuções, entradas, negócio, cliente
//   a2a proposta etapa <id> --etapa "redigindo" [--nota "..."] [--status generating|erro]
//   a2a proposta entregar <id> --arquivo conteudo.json [--resumo "3 a 5 linhas"]    (ou --json '{...}')
// Funções SQL da migration 20261030301000: get_crm_proposal_version, step_crm_proposal_version, deliver_crm_proposal_content.
// Escrita com o Supabase fora do ar vai para a fila local (a2a fila reenviar).

import fs from 'node:fs';
import { ErroDeUso } from './dados.js';
import { escrever } from './comandos-dados.js';

export const COMANDOS_DA_PROPOSTA = new Set(['proposta']);

const valor = (flags, nome) => (flags[nome] === undefined || flags[nome] === true ? undefined : String(flags[nome]));

/** Confere o mínimo antes de entregar (o painel valida o resto): objeto com titulo, frentes e precos no formato certo. */
export function problemasDoConteudo(c) {
  const erros = [];
  if (!c || typeof c !== 'object' || Array.isArray(c)) return ['o conteúdo deve ser UM objeto JSON'];
  if (typeof c.titulo !== 'string' || !c.titulo.trim()) erros.push('falta "titulo" (texto)');
  if (!Array.isArray(c.frentes) || c.frentes.length === 0) erros.push('"frentes" deve ser uma lista com ao menos 1 execução: [{"nome": "...", "itens": ["..."]}]');
  else c.frentes.forEach((f, i) => {
    if (!f || typeof f.nome !== 'string') erros.push(`frentes[${i}] precisa de "nome"`);
    if (!Array.isArray(f?.itens)) erros.push(`frentes[${i}].itens deve ser uma lista de textos`);
  });
  if (!Array.isArray(c.precos)) erros.push('"precos" deve ser uma lista: [{"item": "...", "cobre": "...", "valor": "..."}]');
  for (const chave of ['problema', 'fora', 'precisamos', 'considerandos']) {
    if (c[chave] !== undefined && !Array.isArray(c[chave])) erros.push(`"${chave}" deve ser uma lista de textos`);
  }
  return erros;
}

export async function executarProposta(_comando, positional, flags, ctx) {
  const [, acao, id] = positional;
  const agente = ctx.config.agentSlug;
  if (!id) throw new ErroDeUso('Uso: a2a proposta ver|etapa|entregar <id da versão> ...');
  if (acao === 'ver') return { saida: await ctx.client._rpcP('get_crm_proposal_version', { id }) };
  if (acao === 'etapa') {
    const etapa = valor(flags, 'etapa');
    if (!etapa) throw new ErroDeUso('Informe --etapa (ex.: lendo o contexto, redigindo, revisando).');
    const p = { id, step: etapa, by: agente };
    if (valor(flags, 'nota')) p.note = valor(flags, 'nota');
    if (valor(flags, 'status')) p.status = valor(flags, 'status') === 'erro' ? 'error' : valor(flags, 'status');
    return await escrever(ctx, 'step_crm_proposal_version', p, (x) => ctx.client._rpcP('step_crm_proposal_version', x));
  }
  if (acao === 'entregar') {
    let bruto = valor(flags, 'json');
    const arquivo = valor(flags, 'arquivo');
    if (arquivo) {
      if (!fs.existsSync(arquivo)) throw new ErroDeUso(`Arquivo não encontrado: ${arquivo}`);
      bruto = fs.readFileSync(arquivo, 'utf8');
    }
    if (!bruto) throw new ErroDeUso('Informe o conteúdo: --arquivo conteudo.json ou --json \'{...}\'.');
    let conteudo;
    try {
      conteudo = JSON.parse(bruto);
    } catch (e) {
      throw new ErroDeUso(`O conteúdo não é JSON válido (${e.message}). Entregue um único objeto JSON, sem texto em volta nem cercas de código.`);
    }
    const erros = problemasDoConteudo(conteudo);
    if (erros.length) throw new ErroDeUso(`Corrija o conteúdo antes de entregar: ${erros.join('; ')}.`);
    const p = { id, content: conteudo, by: agente };
    if (valor(flags, 'resumo')) p.summary = valor(flags, 'resumo');
    return await escrever(ctx, 'deliver_crm_proposal_content', p, (x) => ctx.client._rpcP('deliver_crm_proposal_content', x));
  }
  throw new ErroDeUso('Uso: a2a proposta ver <id> | etapa <id> --etapa "..." | entregar <id> --arquivo conteudo.json [--resumo "..."]');
}
