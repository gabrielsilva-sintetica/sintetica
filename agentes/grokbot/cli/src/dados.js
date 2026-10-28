// Montagem e validação (em PT-BR) das entradas dos comandos de uso rápido: projeto, demanda, tarefa, coleção, registro.
// A regra de verdade está nas funções SQL (migration painel_uso_rapido); aqui se evita a viagem de rede para erro óbvio.
import fs from 'node:fs';

export class ErroDeUso extends Error {
  constructor(mensagem, detalhes) {
    super(mensagem);
    this.detalhes = detalhes;
  }
}

export const SLUG = /^[a-z0-9][a-z0-9-]{0,62}$/;
export const STATUS = {
  projeto: ['active', 'paused', 'archived'],
  demanda: ['open', 'in_progress', 'blocked', 'done', 'canceled'],
  tarefa: ['backlog', 'ready', 'running', 'blocked', 'review', 'done', 'failed', 'canceled'],
  colabjob: ['queued', 'running', 'succeeded', 'failed', 'canceled']
};
const KINDS = ['internal', 'product', 'client'];
const ORIGENS = ['chat', 'manual', 'packet', 'system'];

// ---- conversões de flag ----
const texto = (valor, nome) => {
  if (valor === true || valor === undefined || valor === null || String(valor) === '') {
    throw new ErroDeUso(`A opção --${nome} precisa de um valor.`);
  }
  return String(valor);
};

export function inteiro(valor, nome, min, max) {
  const n = Number(valor);
  if (valor === true || valor === '' || !Number.isInteger(n) || n < min || n > max) {
    throw new ErroDeUso(`A opção --${nome} deve ser um número inteiro de ${min} a ${max} (recebido: ${valor === true ? 'nada' : valor}).`);
  }
  return n;
}

export function numero(valor, nome) {
  const n = Number(valor);
  if (valor === true || valor === '' || !Number.isFinite(n) || n < 0) {
    throw new ErroDeUso(`A opção --${nome} deve ser um número maior ou igual a zero (recebido: ${valor === true ? 'nada' : valor}).`);
  }
  return n;
}

/** "a,b,c" ou '["a","b"]' -> array de textos */
export function lista(valor, nome) {
  if (Array.isArray(valor)) return valor.map(String);
  const t = texto(valor, nome).trim();
  if (t.startsWith('[')) {
    try {
      const j = JSON.parse(t);
      if (Array.isArray(j)) return j.map(String);
    } catch { /* cai no erro abaixo */ }
    throw new ErroDeUso(`A opção --${nome} recebeu um JSON inválido; use texto separado por vírgula (a,b,c) ou um array JSON.`);
  }
  return t.split(',').map(s => s.trim()).filter(Boolean);
}

/** JSON na linha de comando, ou caminho de arquivo .json, ou "@arquivo.json" */
export function lerJson(valor, nome) {
  if (typeof valor === 'object' && valor !== null) return valor;
  const t = texto(valor, nome);
  const arquivo = t.startsWith('@') ? t.slice(1) : (!/^[\s[{"]/.test(t) && fs.existsSync(t) ? t : null);
  try {
    return JSON.parse(arquivo ? fs.readFileSync(arquivo, 'utf8') : t);
  } catch (err) {
    throw new ErroDeUso(`A opção --${nome} não é um JSON válido${arquivo ? ` (arquivo ${arquivo})` : ''}: ${err.message}. Dica: no Windows, é mais seguro gravar o JSON num arquivo e passar --${nome} @arquivo.json, ou usar --stdin.`);
  }
}

/** Aceite é só dado: JSON (lista), @arquivo.json, ou texto livre como está. */
export function aceiteLivre(valor, nome) {
  if (typeof valor === 'object' && valor !== null) return valor;
  const t = texto(valor, nome);
  const pareceJson = /^s*[[{"]/.test(t) || t.startsWith('@') || fs.existsSync(t);
  return pareceJson ? lerJson(valor, nome) : t;
}

const primeiro = (flags, nomes) => {
  for (const n of nomes) if (flags[n] !== undefined) return [n, flags[n]];
  return [null, undefined];
};

// ---- tabelas de flags: [campo, [nomes da flag], conversor] ----
const CAMPOS = {
  projeto: [
    ['name', ['nome', 'name'], (v, n) => texto(v, n)],
    ['kind', ['tipo', 'kind'], (v, n) => texto(v, n)],
    ['status', ['status'], (v, n) => texto(v, n)],
    ['summary', ['resumo', 'summary'], (v, n) => texto(v, n)],
    ['repo_url', ['repo-url'], (v, n) => texto(v, n)],
    ['drive_folder_id', ['drive-folder-id'], (v, n) => texto(v, n)],
    ['metadata', ['metadata'], lerJson]
  ],
  demanda: [
    ['project', ['projeto', 'project'], (v, n) => texto(v, n)],
    ['slug', ['slug'], (v, n) => texto(v, n)],
    ['id', ['id'], (v, n) => texto(v, n)],
    ['title', ['titulo', 'title'], (v, n) => texto(v, n)],
    ['concept', ['conceito', 'concept'], (v, n) => texto(v, n)],
    ['description_md', ['descricao', 'description'], (v, n) => texto(v, n)],
    ['status', ['status'], (v, n) => texto(v, n)],
    ['priority', ['prioridade', 'priority'], (v, n) => inteiro(v, n, 1, 5)],
    ['metadata', ['metadata'], lerJson]
  ],
  tarefa: [
    ['project', ['projeto', 'project'], (v, n) => texto(v, n)],
    ['slug', ['slug'], (v, n) => texto(v, n)],
    ['id', ['id'], (v, n) => texto(v, n)],
    ['title', ['titulo', 'title'], (v, n) => texto(v, n)],
    ['demand', ['demanda', 'demand'], (v, n) => texto(v, n)],
    ['parent', ['pai', 'parent'], (v, n) => texto(v, n)],
    ['description_md', ['descricao', 'description'], (v, n) => texto(v, n)],
    ['status', ['status'], (v, n) => texto(v, n)],
    ['priority', ['prioridade', 'priority'], (v, n) => inteiro(v, n, 1, 5)],
    ['assignee', ['responsavel', 'assignee'], (v, n) => texto(v, n)],
    ['branch', ['branch'], (v, n) => texto(v, n)],
    ['ref_commit', ['commit', 'ref-commit'], (v, n) => texto(v, n)],
    ['acceptance', ['aceite', 'acceptance'], aceiteLivre],
    ['budget_hint', ['orcamento', 'budget-hint'], lerJson],
    ['tags', ['tags'], lista],
    ['source', ['origem', 'source'], (v, n) => texto(v, n)],
    ['progress', ['progresso', 'progress'], (v, n) => inteiro(v, n, 0, 100)],
    ['metadata', ['metadata'], lerJson]
  ],
  colabjob: [
    ['id', ['id'], (v, n) => texto(v, n)],
    ['session_name', ['sessao', 'session', 'session-name'], (v, n) => texto(v, n)],
    ['state', ['estado', 'state', 'status'], (v, n) => texto(v, n)],
    ['runtime', ['runtime'], (v, n) => texto(v, n)],
    ['cu_used', ['cu', 'cu-usado', 'cu-used'], (v, n) => numero(v, n)],
    ['artifacts', ['artefatos', 'artifacts'], lista],
    ['started_at', ['inicio', 'started-at'], (v, n) => texto(v, n)],
    ['ended_at', ['fim', 'ended-at'], (v, n) => texto(v, n)],
    ['project', ['projeto', 'project'], (v, n) => texto(v, n)],
    ['task_id', ['tarefa', 'task-id'], (v, n) => texto(v, n)],
    ['packet_code', ['packet', 'packet-code'], (v, n) => texto(v, n)],
    ['repo_log_path', ['log', 'repo-log-path'], (v, n) => texto(v, n)],
    ['requested_by', ['pedido-por', 'requested-by'], (v, n) => texto(v, n)],
    ['metadata', ['metadata'], lerJson]
  ],
  colecao: [
    ['title', ['titulo', 'title'], (v, n) => texto(v, n)],
    ['description', ['descricao', 'description'], (v, n) => texto(v, n)],
    ['json_schema', ['schema', 'json-schema'], lerJson],
    ['project', ['projeto', 'project'], (v, n) => texto(v, n)]
  ]
};

function aplicarFlags(tipo, base, flags) {
  const payload = { ...base };
  for (const [campo, nomes, conv] of CAMPOS[tipo]) {
    const [nome, valor] = primeiro(flags, nomes);
    if (nome !== null) payload[campo] = conv(valor, nome);
  }
  return payload;
}

function conferir(tipo, p) {
  const rotulo = { projeto: 'projeto', demanda: 'demanda', tarefa: 'tarefa', colecao: 'coleção', colabjob: 'job do Colab' }[tipo];
  if (p.slug !== undefined && !SLUG.test(p.slug)) {
    throw new ErroDeUso(`Slug inválido ('${p.slug}'): use kebab-case (letras minúsculas, números e hífen, até 63 caracteres). Exemplo: painel-a2a.`);
  }
  if (STATUS[tipo] && p.status !== undefined && !STATUS[tipo].includes(p.status)) {
    throw new ErroDeUso(`Status inválido para ${rotulo} ('${p.status}'). Valores aceitos: ${STATUS[tipo].join(', ')}.`);
  }
  if (tipo === 'projeto' && p.kind !== undefined && !KINDS.includes(p.kind)) {
    throw new ErroDeUso(`Tipo de projeto inválido ('${p.kind}'). Valores aceitos: ${KINDS.join(', ')}.`);
  }
  if (tipo === 'tarefa' && p.source !== undefined && !ORIGENS.includes(p.source)) {
    throw new ErroDeUso(`Origem inválida ('${p.source}'). Valores aceitos: ${ORIGENS.join(', ')}.`);
  }
  if (p.metadata !== undefined && (typeof p.metadata !== 'object' || p.metadata === null || Array.isArray(p.metadata))) {
    throw new ErroDeUso('metadata deve ser um objeto JSON, por exemplo {"cor":"azul"}.');
  }
  // aceite (acceptance) é só dado: texto livre ou lista de qualquer forma; nada é conferido aqui
  if (p.tags !== undefined && p.tags.length > 20) throw new ErroDeUso('No máximo 20 tags.');
}

/** projeto upsert <slug> */
export function montarProjeto(base, flags, positional) {
  const p = aplicarFlags('projeto', base, flags);
  if (positional[2] !== undefined) p.slug = positional[2];
  if (flags.slug !== undefined) p.slug = texto(flags.slug, 'slug');
  if (p.slug === undefined) throw new ErroDeUso('Informe o slug do projeto: a2a projeto upsert <slug> [--nome ...]');
  conferir('projeto', p);
  return p;
}

/** demanda upsert --projeto <slug> --titulo "..." */
export function montarDemanda(base, flags, positional, agente) {
  const p = aplicarFlags('demanda', base, flags);
  if (positional[2] !== undefined && p.slug === undefined) p.slug = positional[2];
  if (!p.created_by) p.created_by = agente;
  if (p.id === undefined && p.project === undefined) throw new ErroDeUso('Informe o projeto: a2a demanda upsert --projeto <slug> --titulo "..."');
  if (p.id === undefined && p.title === undefined && p.slug === undefined) throw new ErroDeUso('Informe --titulo (ou --slug) da demanda.');
  conferir('demanda', p);
  return p;
}

/** tarefa upsert --projeto <slug> --titulo "..." */
export function montarTarefa(base, flags, positional) {
  const p = aplicarFlags('tarefa', base, flags);
  if (positional[2] !== undefined && p.slug === undefined) p.slug = positional[2];
  if (p.id === undefined && p.project === undefined) throw new ErroDeUso('Informe o projeto: a2a tarefa upsert --projeto <slug> --titulo "..."');
  if (p.id === undefined && p.title === undefined && p.slug === undefined) throw new ErroDeUso('Informe --titulo (ou --slug) da tarefa.');
  conferir('tarefa', p);
  return p;
}

/** colab job upsert [<sessao>] --estado running ...: o Grok reporta a execução do Colab que leu. */
export function montarColabJob(base, flags, positional) {
  const p = aplicarFlags('colabjob', base, flags);
  if (positional[3] !== undefined && p.session_name === undefined) p.session_name = positional[3];
  if (p.id === undefined && p.session_name === undefined) {
    throw new ErroDeUso('Informe a sessão do Colab: a2a colab job upsert <sessao> --estado running|succeeded|failed [--runtime gpu-t4] [--inicio <ISO>] [--fim <ISO>]');
  }
  conferir('colabjob', p);
  if (p.state !== undefined && !STATUS.colabjob.includes(p.state)) {
    throw new ErroDeUso(`Status inválido para job do Colab ('${p.state}'). Valores aceitos: ${STATUS.colabjob.join(', ')}.`);
  }
  if (p.cu_used !== undefined && (typeof p.cu_used !== 'number' || p.cu_used < 0)) throw new ErroDeUso('cu_used deve ser um número maior ou igual a zero.');
  if (p.artifacts !== undefined && !Array.isArray(p.artifacts)) throw new ErroDeUso('artefatos (artifacts) deve ser uma lista (ids ou links do Drive).');
  return p;
}

/** colecao criar <slug> */
export function montarColecao(base, flags, positional, agente) {
  const p = aplicarFlags('colecao', base, flags);
  if (positional[2] !== undefined) p.slug = positional[2];
  if (flags.slug !== undefined) p.slug = texto(flags.slug, 'slug');
  if (!p.created_by) p.created_by = agente;
  if (p.slug === undefined) throw new ErroDeUso('Informe o slug da coleção: a2a colecao criar <slug> [--titulo ...] [--schema @arquivo.json]');
  conferir('colecao', p);
  if (p.json_schema !== undefined && p.json_schema !== null && (typeof p.json_schema !== 'object' || Array.isArray(p.json_schema))) {
    throw new ErroDeUso('--schema deve ser um objeto JSON com type, required e properties (exemplo: {"type":"object","required":["texto"]}).');
  }
  return p;
}

/** registro gravar <colecao> ... : uma ou várias linhas */
export function montarRegistros(base, flags, positional, agente) {
  const colecao = positional[2] ?? flags.colecao;
  if (!colecao || colecao === true) throw new ErroDeUso('Informe a coleção: a2a registro gravar <colecao> --chave <k> --dados \'{"campo":"valor"}\'');
  if (!SLUG.test(colecao)) throw new ErroDeUso(`Slug de coleção inválido ('${colecao}'): use kebab-case.`);

  const payload = { collection: colecao, created_by: agente };
  let registros;
  const temBase = base !== undefined && base !== null;
  const [, dadosFlag] = primeiro(flags, ['dados', 'data']);
  const [, chaveFlag] = primeiro(flags, ['chave', 'key']);
  const [, tagsFlag] = primeiro(flags, ['tags']);

  if (Array.isArray(base)) {
    registros = base;                                   // arquivo/stdin com um array de {key?, data, tags?}
  } else if (temBase && Array.isArray(base.records)) {
    Object.assign(payload, base);                       // arquivo/stdin já no formato da função
    payload.collection = colecao;
    registros = base.records;
  } else {
    // um registro só: --dados, ou o JSON de --arquivo/--stdin como o próprio data
    let dados = dadosFlag !== undefined ? lerJson(dadosFlag, 'dados') : (temBase ? base : undefined);
    if (dados === undefined) throw new ErroDeUso('Informe os dados: --dados \'{"campo":"valor"}\' (ou --arquivo lote.json, ou --stdin).');
    const item = { data: dados };
    if (chaveFlag !== undefined) item.key = texto(chaveFlag, 'chave');
    if (tagsFlag !== undefined) item.tags = lista(tagsFlag, 'tags');
    registros = [item];
  }
  if (!Array.isArray(registros) || registros.length === 0) throw new ErroDeUso('Nenhum registro para gravar.');
  if (registros.length > 200) throw new ErroDeUso(`Lote com ${registros.length} registros: o máximo é 200 por chamada. Divida em arquivos menores.`);
  registros.forEach((r, i) => {
    if (typeof r !== 'object' || r === null || Array.isArray(r) || r.data === undefined) {
      throw new ErroDeUso(`Registro ${i} inválido: cada item deve ser {"key": "...", "data": {...}, "tags": [...]}.`);
    }
  });
  payload.records = registros;
  if (flags.mesclar) payload.merge = true;
  if (flags['criar-colecao']) payload.auto_create = true;
  return payload;
}

/** registro consultar <colecao> */
export function montarConsulta(flags, positional) {
  const colecao = positional[2] ?? flags.colecao;
  if (!colecao || colecao === true) throw new ErroDeUso('Informe a coleção: a2a registro consultar <colecao> [--chave k] [--tag a,b] [--contem \'{"campo":"valor"}\']');
  const p = { collection: colecao };
  const [, chave] = primeiro(flags, ['chave', 'key']);
  const [, tags] = primeiro(flags, ['tag', 'tags']);
  const [, contem] = primeiro(flags, ['contem', 'contains']);
  const [, ordem] = primeiro(flags, ['ordem', 'order']);
  if (chave !== undefined) p.key = texto(chave, 'chave');
  if (tags !== undefined) p.tags = lista(tags, 'tag');
  if (contem !== undefined) {
    p.contains = lerJson(contem, 'contem');
    if (typeof p.contains !== 'object' || p.contains === null || Array.isArray(p.contains)) throw new ErroDeUso('--contem deve ser um objeto JSON.');
  }
  if (ordem !== undefined) {
    if (!['asc', 'desc'].includes(ordem)) throw new ErroDeUso("--ordem deve ser 'asc' ou 'desc'.");
    p.order = ordem;
  }
  if (flags.apagados) p.include_deleted = true;
  return { ...p, ...paginacao(flags) };
}

/** registro apagar <colecao> --chave k | --id uuid */
export function montarApagar(flags, positional) {
  const colecao = positional[2] ?? flags.colecao;
  if (!colecao || colecao === true) throw new ErroDeUso('Informe a coleção: a2a registro apagar <colecao> --chave <k> (ou --id <uuid>)');
  const [, chave] = primeiro(flags, ['chave', 'key']);
  const p = { collection: colecao };
  if (chave !== undefined) p.key = texto(chave, 'chave');
  if (flags.id !== undefined) p.id = texto(flags.id, 'id');
  if (p.key === undefined && p.id === undefined) throw new ErroDeUso('Informe --chave ou --id do registro a apagar.');
  return p;
}

export function paginacao(flags) {
  const p = {};
  if (flags.limite !== undefined) p.limit = inteiro(flags.limite, 'limite', 1, 200);
  if (flags.cursor !== undefined) p.cursor = texto(flags.cursor, 'cursor');
  return p;
}

/** filtros das listagens. Devolve o payload da função list_*. */
export function montarListagem(tipo, flags, positional = []) {
  const p = paginacao(flags);
  const filtro = (campo, nomes, conv = (v, n) => texto(v, n)) => {
    const [nome, valor] = primeiro(flags, nomes);
    if (nome !== null) p[campo] = conv(valor, nome);
  };
  if (tipo === 'projeto') {
    filtro('status', ['status']);
    filtro('kind', ['tipo', 'kind']);
  } else if (tipo === 'demanda') {
    filtro('project', ['projeto', 'project']);
    filtro('status', ['status'], (v, n) => (String(v).includes(',') ? lista(v, n) : texto(v, n)));
  } else if (tipo === 'tarefa') {
    filtro('project', ['projeto', 'project']);
    filtro('demand', ['demanda', 'demand']);
    filtro('status', ['status'], (v, n) => (String(v).includes(',') ? lista(v, n) : texto(v, n)));
    filtro('assignee', ['responsavel', 'assignee']);
    filtro('tag', ['tag']);
    filtro('q', ['q', 'busca']);
  } else if (tipo === 'colabjob') {
    filtro('project', ['projeto', 'project']);
    filtro('state', ['estado', 'state', 'status'], (v, n) => (String(v).includes(',') ? lista(v, n) : texto(v, n)));
    filtro('session_name', ['sessao', 'session', 'session-name']);
    filtro('since', ['desde', 'since']);
  } else if (tipo === 'colecao') {
    filtro('project', ['projeto', 'project']);
    if (positional[2]) p.slug = positional[2];
    filtro('slug', ['slug']);
  }
  return p;
}
