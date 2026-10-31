// Subcomandos da seção Clientes do painel (Carteira e CRM), pelas mesmas funções que a tela e o Vega usam:
// upsert_client, list_clients, get_client, upsert_client_activity, upsert_crm_deal, list_crm.
//   a2a cliente upsert <slug> [--nome ...] [--status prospect|active|paused|former] [--segmento ...] [--resumo ...]
//   a2a cliente listar [--status active] [--busca texto]
//   a2a cliente ver <slug>
//   a2a cliente atividade <slug> --titulo "..." [--tipo note|task|research|drive|repo|meeting|call|email|proposal]
//   a2a crm listar [--busca texto] [--cliente <slug>]
//   a2a crm negocio upsert --cliente <slug> --titulo "..." [--etapa inbound|contacted|follow_up|proposal|closed] ...
// Escrita com o Supabase fora do ar vai para a fila local (a2a fila reenviar), como os outros comandos de dados.

import { ErroDeUso } from './dados.js';
import { escrever, lerEntradaBase } from './comandos-dados.js';

export const COMANDOS_DE_CLIENTES = new Set(['cliente', 'crm']);

const lista = (v) => String(v).split(',').map((x) => x.trim()).filter(Boolean);
const inteiro = (v, nome) => {
  const n = Number(v);
  if (!Number.isInteger(n)) throw new ErroDeUso(`--${nome} precisa ser um número inteiro.`);
  return n;
};
/** "15.000" ou "15000,50" (reais) -> centavos. */
export function reaisParaCentavos(v) {
  const limpo = String(v).replace(/[^\d,.-]/g, '');
  const normal = limpo.includes(',') ? limpo.replace(/\./g, '').replace(',', '.') : limpo.replace(/\.(?=\d{3}(\D|$))/g, '');
  const n = Number(normal);
  if (!Number.isFinite(n) || n < 0) throw new ErroDeUso('--ticket precisa ser um valor em reais, por exemplo 15000 ou 15.000,50.');
  return Math.round(n * 100);
}

const FLAGS = {
  cliente: {
    nome: ['name'], status: ['status'], segmento: ['segment'], site: ['website'], resumo: ['summary'],
    contexto: ['context_md'], escopo: ['scope_md'], pesquisa: ['research_md'], drive: ['drive_folder_id'],
    repos: ['repos', lista], tags: ['tags', lista], projetos: ['projects', lista],
  },
  atividade: {
    tipo: ['kind'], titulo: ['title'], corpo: ['body_md'], prazo: ['due_at'], chave: ['key'], fonte: ['source_url'],
    negocio: ['deal_id'],
  },
  negocio: {
    id: ['id'], cliente: ['client'], titulo: ['title'], slug: ['slug'], etapa: ['stage'], resultado: ['outcome'],
    temperatura: ['temperature'], prioridade: ['priority', (v) => inteiro(v, 'prioridade')],
    ticket: ['ticket_cents', reaisParaCentavos], cobranca: ['ticket_kind'], 'proximo-passo': ['next_step'],
    'proximo-passo-em': ['next_step_at'], dores: ['pains_md'], oferta: ['offer_md'], origem: ['source'], dono: ['owner'],
  },
};

/** Junta a entrada base (--json/--arquivo/--stdin) com as flags do tipo (as flags vencem). */
export function montar(tipo, base, flags) {
  const p = { ...(base ?? {}) };
  for (const [flag, [campo, conversor]] of Object.entries(FLAGS[tipo])) {
    if (flags[flag] === undefined) continue;
    if (flags[flag] === true) throw new ErroDeUso(`A opção --${flag} precisa de um valor.`);
    p[campo] = conversor ? conversor(flags[flag]) : String(flags[flag]);
  }
  return p;
}

async function cliente(ctx, positional, flags) {
  const [, acao, slug] = positional;
  const agente = ctx.config.agentSlug;
  if (acao === 'upsert') {
    const p = montar('cliente', await lerEntradaBase(flags, positional), flags);
    if (slug && slug !== '-') p.slug = slug;
    if (!p.slug && !p.name) throw new ErroDeUso('Informe o slug do cliente: a2a cliente upsert <slug> [--nome ...]');
    if (!p.created_by) p.created_by = agente;
    return await escrever(ctx, 'upsert_client', p, (x) => ctx.client.upsertClient(x));
  }
  if (acao === 'listar') {
    const p = {};
    if (flags.status && flags.status !== true) p.status = String(flags.status);
    if (flags.busca && flags.busca !== true) p.q = String(flags.busca);
    return { saida: await ctx.client.listClients(p) };
  }
  if (acao === 'ver') {
    if (!slug) throw new ErroDeUso('Uso: a2a cliente ver <slug>');
    return { saida: await ctx.client.getClient({ slug }) };
  }
  if (acao === 'atividade') {
    if (!slug) throw new ErroDeUso('Uso: a2a cliente atividade <slug> --titulo "..." [--tipo note]');
    const p = montar('atividade', await lerEntradaBase(flags, positional), flags);
    p.client = slug;
    if (!p.title) throw new ErroDeUso('Informe --titulo da atividade.');
    if (!p.kind) p.kind = 'note';
    if (!p.created_by) p.created_by = agente;
    return await escrever(ctx, 'upsert_client_activity', p, (x) => ctx.client.upsertClientActivity(x));
  }
  throw new ErroDeUso(
    'Uso: a2a cliente upsert <slug> [--nome ...] [--status ...] | a2a cliente listar [--status active] [--busca ...] | a2a cliente ver <slug> | a2a cliente atividade <slug> --titulo "..." [--tipo note]',
  );
}

async function crm(ctx, positional, flags) {
  const [, objeto, acao] = positional;
  if (objeto === 'listar') {
    const p = {};
    if (flags.busca && flags.busca !== true) p.q = String(flags.busca);
    if (flags.cliente && flags.cliente !== true) p.client = String(flags.cliente);
    return { saida: await ctx.client.listCrm(p) };
  }
  if (objeto === 'negocio' && acao === 'upsert') {
    const p = montar('negocio', await lerEntradaBase(flags, positional), flags);
    if (!p.id && !p.client) throw new ErroDeUso('Informe o cliente: a2a crm negocio upsert --cliente <slug> --titulo "..."');
    if (!p.id && !p.title && !p.slug) throw new ErroDeUso('Informe --titulo (ou --slug) do negócio.');
    if (!p.created_by) p.created_by = ctx.config.agentSlug;
    return await escrever(ctx, 'upsert_crm_deal', p, (x) => ctx.client.upsertCrmDeal(x));
  }
  throw new ErroDeUso('Uso: a2a crm listar [--busca ...] [--cliente <slug>] | a2a crm negocio upsert --cliente <slug> --titulo "..." [--etapa inbound] [--temperatura warm] [--ticket 15000]');
}

export async function executarClientes(comando, positional, flags, ctx) {
  if (comando === 'cliente') return await cliente(ctx, positional, flags);
  return await crm(ctx, positional, flags);
}
