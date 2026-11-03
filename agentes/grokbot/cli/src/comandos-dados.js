// Subcomandos de uso rápido do banco: projeto, demanda, tarefa, colecao, registro, bucket, schema.
// Cada handler devolve { saida, exit } (saida = JSON a imprimir; exit = código, padrão 0). Erros de uso viram ErroDeUso (exit 2).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import {
  ErroDeUso, lerJson, inteiro,
  montarProjeto, montarDemanda, montarTarefa, montarColecao, montarRegistros, montarConsulta, montarApagar, montarListagem, montarColabJob
} from './dados.js';
import { StorageClient, ErroDeStorage, LIMITE_UPLOAD_BYTES, lerArquivoParaUpload, tipoPelaExtensao, validarBucket, validarCaminho } from './storage.js';

export const COMANDOS_DE_DADOS = new Set(['projeto', 'demanda', 'tarefa', 'colecao', 'registro', 'colab', 'bucket', 'schema']);
const MAX_PAGINAS = 20;

/** Entrada base: --arquivo <json>, --json '<json>' ou --stdin (ou o argumento "-"). Devolve undefined se nenhuma foi usada. */
export async function lerEntradaBase(flags, positional, stdin = process.stdin) {
  if (flags.arquivo !== undefined) {
    if (flags.arquivo === true) throw new ErroDeUso('A opção --arquivo precisa do caminho de um arquivo .json.');
    if (!fs.existsSync(flags.arquivo)) throw new ErroDeUso(`Arquivo não encontrado: ${flags.arquivo}`);
    return lerJson(fs.readFileSync(flags.arquivo, 'utf8'), 'arquivo');
  }
  if (flags.json !== undefined) return lerJson(flags.json, 'json');
  if (flags.stdin || positional.includes('-')) {
    const pedacos = [];
    for await (const p of stdin) pedacos.push(p);
    const bruto = Buffer.concat(pedacos).toString('utf8').trim();
    if (!bruto) throw new ErroDeUso('Nada chegou pela entrada padrão (--stdin). Envie um JSON.');
    return lerJson(bruto, 'stdin');
  }
  return undefined;
}

/** Remove "-" e a entrada base dos posicionais para os montadores. */
const semHifen = (positional) => positional.filter(p => p !== '-');

/** Escrita com fila local: se o Supabase estiver fora do ar, guarda e avisa (exit 3). */
export async function escrever(ctx, funcao, payload, chamar) {
  try {
    return { saida: await chamar(payload) };
  } catch (err) {
    if (err.isOffline) {
      const salvo = ctx.outbox.saveRpc(funcao, payload);
      return {
        saida: {
          status: 'queued',
          warning: err.soLocal ? 'Guardado só local (--so-local); o ouvinte envia ao Supabase em poucos segundos (a2a ouvinte ligar).' : 'Supabase indisponível no momento; a escrita foi guardada na fila local e pode ser reenviada com: a2a fila reenviar',
          funcao,
          file: salvo.fileName
        },
        exit: 3
      };
    }
    throw err;
  }
}

/** Lista uma página, ou todas (até 20 páginas de 200) com --todos. */
async function listar(flags, chamar, payload) {
  if (!flags.todos) return await chamar(payload);
  const itens = [];
  let cursor = payload.cursor;
  let paginas = 0;
  let resposta;
  do {
    resposta = await chamar({ ...payload, limit: payload.limit ?? 200, ...(cursor ? { cursor } : {}) });
    itens.push(...(resposta.items || []));
    cursor = resposta.next_cursor;
    paginas++;
  } while (cursor && paginas < MAX_PAGINAS);
  return { ...resposta, items: itens, total: itens.length, next_cursor: cursor || null, truncated: Boolean(cursor) };
}

async function projeto(ctx, positional, flags) {
  const acao = positional[1];
  if (acao === 'upsert') {
    const base = await lerEntradaBase(flags, positional);
    const payload = montarProjeto(base ?? {}, flags, semHifen(positional));
    return await escrever(ctx, 'upsert_project', payload, (p) => ctx.client.upsertProject(p));
  }
  if (acao === 'listar') return { saida: await listar(flags, (p) => ctx.client.listProjects(p), montarListagem('projeto', flags)) };
  throw new ErroDeUso('Uso: a2a projeto upsert <slug> [--nome ...] | a2a projeto listar [--status active]');
}

async function demanda(ctx, positional, flags) {
  const acao = positional[1];
  if (acao === 'upsert') {
    const base = await lerEntradaBase(flags, positional);
    const payload = montarDemanda(base ?? {}, flags, semHifen(positional), ctx.config.agentSlug);
    return await escrever(ctx, 'upsert_demand', payload, (p) => ctx.client.upsertDemand(p));
  }
  if (acao === 'listar') return { saida: await listar(flags, (p) => ctx.client.listDemands(p), montarListagem('demanda', flags)) };
  throw new ErroDeUso('Uso: a2a demanda upsert --projeto <slug> --titulo "..." | a2a demanda listar [--projeto <slug>] [--status open]');
}

async function tarefa(ctx, positional, flags) {
  const acao = positional[1];
  if (acao === 'upsert') {
    const base = await lerEntradaBase(flags, positional);
    const payload = montarTarefa(base ?? {}, flags, semHifen(positional));
    return await escrever(ctx, 'upsert_task', payload, (p) => ctx.client.upsertTask(p));
  }
  if (acao === 'listar') return { saida: await listar(flags, (p) => ctx.client.listTasks(p), montarListagem('tarefa', flags)) };
  throw new ErroDeUso('Uso: a2a tarefa upsert --projeto <slug> --titulo "..." | a2a tarefa listar [--projeto <slug>] [--status ready,running] [--responsavel <agente>] [--tag <tag>]');
}

/** a2a colab job upsert|listar: o Grok reporta as execuções do Colab (o painel nunca fala com o Colab direto). */
async function colab(ctx, positional, flags) {
  const [, objeto, acao] = positional;
  if (objeto === 'job' && acao === 'upsert') {
    const base = await lerEntradaBase(flags, positional);
    const payload = montarColabJob(base ?? {}, flags, semHifen(positional));
    const r = await escrever(ctx, 'upsert_colab_job', payload, (p) => ctx.client.upsertColabJob(p));
    // --registro <id>: liga a VM à tarefa em andamento (registro_tarefas.colab_job_id) para o Atlas não perdê-la na troca de contas
    if (flags.registro !== undefined && !r.exit) {
      if (flags.registro === true) throw new ErroDeUso('A opção --registro precisa do id do registro de tarefa.');
      const ligado = await escrever(ctx, 'registro_tarefa_gravar', { id: String(flags.registro), colab_job_id: r.saida.id }, (p) => ctx.client.registroTarefaGravar(p));
      if (ligado.exit) return ligado;
      return { saida: { ...r.saida, registro: String(flags.registro), vinculo: 'colab_job_id' } };
    }
    return r;
  }
  if (objeto === 'job' && acao === 'listar') return { saida: await listar(flags, (p) => ctx.client.listColabJobs(p), montarListagem('colabjob', flags)) };
  throw new ErroDeUso('Uso: a2a colab job upsert <sessao> --estado running|succeeded|failed [--runtime gpu-t4] [--inicio <ISO>] [--fim <ISO>] [--cu 1.5] [--artefatos a,b] [--log docs/logs/x.md] [--projeto <slug>] [--packet PKT-...] [--pedido-por <agente>] | a2a colab job listar [--estado running,queued] [--sessao <s>] [--desde <ISO>] [--todos]');
}

async function colecao(ctx, positional, flags) {
  const acao = positional[1];
  if (acao === 'criar') {
    const base = await lerEntradaBase(flags, positional);
    const payload = montarColecao(base ?? {}, flags, semHifen(positional), ctx.config.agentSlug);
    return await escrever(ctx, 'upsert_collection', payload, (p) => ctx.client.upsertCollection(p));
  }
  if (acao === 'listar') return { saida: await listar(flags, (p) => ctx.client.listCollections(p), montarListagem('colecao', flags, positional)) };
  throw new ErroDeUso('Uso: a2a colecao criar <slug> [--titulo ...] [--schema @arquivo.json] [--projeto <slug>] | a2a colecao listar [<slug>]');
}

async function registro(ctx, positional, flags) {
  const acao = positional[1];
  if (acao === 'gravar') {
    const base = await lerEntradaBase(flags, positional);
    const payload = montarRegistros(base, flags, semHifen(positional), ctx.config.agentSlug);
    const r = await escrever(ctx, 'put_records', payload, (p) => ctx.client.putRecords(p));
    // itens recusados pela regra (json_schema, tamanho) não são erro de rede: saem com código 4 para o agente notar
    if (!r.exit && Array.isArray(r.saida?.rejected) && r.saida.rejected.length > 0) r.exit = 4;
    return r;
  }
  if (acao === 'consultar') {
    const p = montarConsulta(flags, semHifen(positional));
    return { saida: await listar(flags, (x) => ctx.client.queryRecords(x), p) };
  }
  if (acao === 'apagar') {
    return await escrever(ctx, 'delete_record', montarApagar(flags, semHifen(positional)), (p) => ctx.client.deleteRecord(p));
  }
  throw new ErroDeUso('Uso: a2a registro gravar <colecao> --chave <k> --dados \'{...}\' | a2a registro consultar <colecao> [--chave k] [--tag a,b] | a2a registro apagar <colecao> --chave <k>');
}

async function bucket(ctx, positional, flags) {
  const acao = positional[1];
  const storage = new StorageClient(ctx.config);
  try {
    if (acao === 'criar') {
      const nome = positional[2];
      if (!nome) throw new ErroDeUso('Uso: a2a bucket criar <nome> [--publico] [--limite-mb 50] [--tipos application/json,text/plain]');
      validarBucket(nome);
      const limiteBytes = flags['limite-mb'] !== undefined ? inteiro(flags['limite-mb'], 'limite-mb', 1, LIMITE_UPLOAD_BYTES / 1048576) * 1048576 : LIMITE_UPLOAD_BYTES;
      const tipos = flags.tipos ? String(flags.tipos).split(',').map(s => s.trim()).filter(Boolean) : null;
      const publico = Boolean(flags.publico);
      const r = await storage.createBucket(nome, { publico, limiteBytes, tipos });
      return { saida: { ...r, bucket: nome, public: publico, file_size_limit: limiteBytes, ...(publico ? { aviso: 'Bucket PÚBLICO: qualquer pessoa com o link lê os arquivos. Só com ordem do Gabriel.' } : {}) } };
    }
    if (acao === 'listar') {
      const nome = positional[2];
      if (!nome) return { saida: await storage.listBuckets() };
      const limite = flags.limite !== undefined ? inteiro(flags.limite, 'limite', 1, 1000) : 100;
      return { saida: await storage.listObjects(nome, { prefixo: flags.prefixo && flags.prefixo !== true ? flags.prefixo : '', limite }) };
    }
    if (acao === 'enviar') {
      const [, , nome, arquivo] = positional;
      if (!nome || !arquivo) throw new ErroDeUso('Uso: a2a bucket enviar <bucket> <arquivo-local> [--destino pasta/arquivo.ext] [--sobrescrever]');
      const destino = flags.destino && flags.destino !== true ? flags.destino : path.basename(arquivo);
      validarBucket(nome);
      validarCaminho(destino);
      const conteudo = lerArquivoParaUpload(arquivo);
      const tipo = flags.tipo && flags.tipo !== true ? flags.tipo : tipoPelaExtensao(arquivo);
      const r = await storage.upload(nome, destino, conteudo, { contentType: tipo, sobrescrever: Boolean(flags.sobrescrever) });
      return { saida: { ...r, bucket: nome, path: destino, bytes: conteudo.length, content_type: tipo } };
    }
    if (acao === 'baixar') {
      const [, , nome, caminho] = positional;
      if (!nome || !caminho) throw new ErroDeUso('Uso: a2a bucket baixar <bucket> <caminho-no-bucket> [--saida arquivo-local]');
      const saida = flags.saida && flags.saida !== true ? flags.saida : path.basename(caminho);
      if (fs.existsSync(saida) && !flags.sobrescrever) throw new ErroDeUso(`O arquivo '${saida}' já existe. Use --saida outro-nome ou --sobrescrever.`);
      const dados = await storage.download(nome, caminho);
      fs.mkdirSync(path.dirname(path.resolve(saida)), { recursive: true });
      fs.writeFileSync(saida, dados);
      return { saida: { bucket: nome, path: caminho, saved_as: saida, bytes: dados.length } };
    }
  } catch (err) {
    if (err instanceof ErroDeStorage) {
      if (err.uso) throw new ErroDeUso(err.message);
      if (err.isOffline) return { saida: { error: 'storage_indisponivel', message: `${err.message} Arquivos não entram na fila local: tente de novo quando o Supabase voltar.` }, exit: 3 };
      const e = new Error(err.message);
      e.status = err.status;
      throw e;
    }
    throw err;
  }
  throw new ErroDeUso('Uso: a2a bucket criar <nome> | listar [<bucket>] | enviar <bucket> <arquivo> | baixar <bucket> <caminho>');
}

/** a2a schema nova-migration "<nome>" [--aplicar] [--simular] */
function acharScriptDeMigration() {
  const alvo = path.join('supabase', 'scripts', 'nova-migration.mjs');
  const candidatos = [];
  if (process.env.A2A_REPO_DIR) candidatos.push(path.resolve(process.env.A2A_REPO_DIR));
  const aqui = path.dirname(fileURLToPath(import.meta.url));
  candidatos.push(path.resolve(aqui, '..', '..', '..', '..'));            // cli/src -> raiz do repositório
  let atual = process.cwd();
  for (let i = 0; i < 8; i++) { candidatos.push(atual); atual = path.dirname(atual); }
  for (const c of candidatos) if (fs.existsSync(path.join(c, alvo))) return path.join(c, alvo);
  throw new ErroDeUso('Não achei supabase/scripts/nova-migration.mjs. Rode dentro do repositório da Sintetica ou defina A2A_REPO_DIR com o caminho dele.');
}

function schema(ctx, positional, flags) {
  if (positional[1] !== 'nova-migration') throw new ErroDeUso('Uso: a2a schema nova-migration "<nome da mudança>" [--aplicar] [--simular]');
  const nome = positional.slice(2).join(' ').trim();
  if (!nome && !flags.aplicar) throw new ErroDeUso('Informe o nome da mudança: a2a schema nova-migration "tabela de relatorios"');
  const args = [acharScriptDeMigration(), ...(nome ? [nome] : [])];
  if (flags.aplicar) args.push('--aplicar');
  if (flags.simular) args.push('--simular');
  if (flags.dir && flags.dir !== true) args.push('--dir', flags.dir);
  const r = spawnSync(process.execPath, args, { encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit'] });
  if (r.status !== 0) {
    return { saida: { error: 'nova_migration_falhou', message: 'O script terminou com erro (veja a mensagem acima).' }, exit: r.status || 1 };
  }
  let saida;
  try { saida = JSON.parse(r.stdout); } catch { saida = { raw: r.stdout.trim() }; }
  return { saida };
}

export async function executarDados(comando, positional, flags, ctx) {
  switch (comando) {
    case 'projeto': return await projeto(ctx, positional, flags);
    case 'demanda': return await demanda(ctx, positional, flags);
    case 'tarefa': return await tarefa(ctx, positional, flags);
    case 'colecao': return await colecao(ctx, positional, flags);
    case 'registro': return await registro(ctx, positional, flags);
    case 'colab': return await colab(ctx, positional, flags);
    case 'bucket': return await bucket(ctx, positional, flags);
    case 'schema': return schema(ctx, positional, flags);
    default: throw new ErroDeUso(`Comando desconhecido: ${comando}`);
  }
}
