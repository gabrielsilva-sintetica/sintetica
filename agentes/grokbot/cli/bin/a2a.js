#!/usr/bin/env node
import { executarClientes } from '../src/comandos-clientes.js';
import { executarEdwin } from '../src/comandos-edwin.js';
import { executarCentral } from '../src/comandos-central.js';
import { executarProposta } from '../src/comandos-proposta.js';
import { executarFrota } from '../src/comandos-frota.js';
import { executarConexoes } from '../src/comandos-conexoes.js';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getConfig } from '../src/config.js';
import { A2AClient } from '../src/client.js';
import { OutboxManager } from '../src/outbox.js';
import { parseContinuityMd } from '../src/continuity-parser.js';
import { executarDados } from '../src/comandos-dados.js';
import { ErroDeUso } from '../src/dados.js';
import { spawn } from 'node:child_process';
import { comAviso } from '../src/aviso.js';
import { acordarAtlas } from '../src/atlas.js';
import { registrarAtividade } from '../src/coleta.js';
import { caminhos, gravarConfig, lerConfig, lerPid, pidVivo, rodarDespertar, rodarOuvinte, despertarDo } from '../src/ouvinte.js';

// O validador (Ajv) leva cerca de 1 s para carregar: só é importado pelos comandos que validam contrato.
const carregarValidador = () => import('../src/validator.js');

const config = getConfig();
// --so-local (1.17.1): o bot só solta o dado na pasta de saída e segue; o ouvinte entrega ao Supabase. Sem rede e sem espera:
// toda chamada ao banco vira "fora do ar", então os caminhos de fila local que já existem guardam o envelope.
const SO_LOCAL = process.argv.includes('--so-local');
class ClienteSoLocal extends A2AClient {
  _soLocal(nome) {
    const e = new Error(`--so-local: ${nome} não vai ao Supabase agora; o ouvinte entrega`);
    e.isOffline = true;
    e.soLocal = true;
    return e;
  }
  async _rpc(nome) { throw this._soLocal(nome); }
  async _api(_m, caminho) { throw this._soLocal(caminho); }
}
const client = SO_LOCAL ? new ClienteSoLocal(config) : new A2AClient(config);
if (SO_LOCAL) {
  const sairOriginal = process.exit.bind(process);
  process.exit = (c) => sairOriginal(c === 3 ? 0 : c); // guardar local é sucesso, não "Supabase fora do ar"
}
const avisoDaFila = (err, padrao) => (err.soLocal ? 'Guardado só local (--so-local); o ouvinte envia ao Supabase em poucos segundos (a2a ouvinte ligar).' : padrao);
const outbox = new OutboxManager(config.outboxDir);

function printHelp() {
  console.log(`
CLI a2a — Sintetica A2A Agent Kit (v1.17.1)

Uso:
  a2a registrar [--slug <slug>] [--kind <kind>] [--display-name <nome>] [--host <host>] [--capabilities <json>]
  a2a evento <arquivo.json | string-json> | [--type <tipo>] [--summary <resumo>] ...
  a2a progresso --current-step <etapa> [--state <estado>] [--tool <ferramenta>] [--percent <0-100>] ...
  a2a comandos [--agent <slug>] [--after-seq <n>] [--limit <n>] [--esperar]
  a2a ouvinte [ligar|parar|estado|configurar|testar]   (programa sempre ligado: espia a fila e acorda o bot na hora)
  a2a ack <id> [--status <acked|done|failed>] [--result <json>] [--error <texto>]
  a2a packet ver <code>
  a2a packet reivindicar <code> [--agente <slug>]
  a2a packet concluir <code> [--evidencia <json|arquivo>] [--agente <slug>]
  a2a packet falhar <code> [--evidencia <json|arquivo>] [--agente <slug>]
  a2a continuidade enviar <arquivo.md> [--projeto <slug>] [--repo <repo>] [--commit-sha <sha>]
  a2a conta estado <label> <active|limit_reached|disabled> [--resets-at <iso>]
  a2a contas | a2a conta listar
  a2a fila ver
  a2a <evento|progresso|ack|responder|registro|andamento|...> ... --so-local   (só guarda na pasta de saída, sem rede; o ouvinte envia ao Supabase)
  a2a fila reenviar
  a2a versao
  a2a ajuda

Frota do Grok (cada Grok Bot usa o próprio A2A_AGENT_SLUG; método em agentes/grokbot/frota/00_METODO_DA_FROTA.md):
  a2a bot registrar [--papel machine|task_giver|vega_chat|vega_retro|task_bot] [--nome <n>] [--pai <slug>] [--projeto <slug>] [--secao "<seção no Grok>"] [--secao-do-projeto <slug>] [--conversa <thread_id>] [--ref <link do bot>]
  a2a bot agente upsert --tipo claude_code|antigravity|cursor_cloud|colab|claude_web|chatgpt_web|gemini_web|grok_web|cloud_vm|terminal|other --nome "<nome exato do chat ou da tarefa>" [--projeto <slug>] [--ref <link ou id>] [--conta <rótulo>] [--status busy] [--aposentar]
  a2a frota [--projeto <slug>] [--bot <slug>] [--aposentados]
  a2a worker upsert --tipo chatgpt_web --nome "<título do chat>" --url <guia> --navegador "<navegador>" [--host <máquina>]
  a2a radio pendentes [--minutos 5] | a2a radio gravar --json '{...}'   (rádio da galáxia: falas curtas em pt-BR e inglês)
  a2a acesso gravar|ler|listar   (cofre do painel: logins, senhas no Vault, 2FA e tutorial; leia antes de pedir login)
  a2a repo achar --q <nome> [--repo dono/nome]   (índice dos repositórios: onde está uma função, rota, tabela ou arquivo; sem IA)
  a2a conexoes mapa [slug] [--lista]   (Mapa das conexões: como falar com cada serviço, env, cofre, checagem, o que fazer se cair; local, sem rede)
  a2a cursor ler|alterar --pedido "..." [--repo dono/nome] [--branch cursor/x] | a2a cursor resumo   (repositório pelo Cloud Cursor: agentes da VPS e da Grok VM)
  a2a manual [--camada worker] [--status homologado]   (Manual de Bordo: camadas e quem faz o quê)
  a2a despachar [--tipo <tipo>] [--tarefa "texto"] [--tamanho pequeno|medio|grande]   (quem usar, por quê e como multiplicar: chat novo, branch e worktree por frente)
  a2a orientacao gravar --slug <x> --titulo "..." --palavras "<frase do Gabriel>" --origem "<onde e quando>" --lembrete "..." [--prevencao --pergunta --escopo a,b --deteccao <json>] | listar | candidatas | md [--saida <arquivo>]   (orientações do Gabriel: só com a frase dele e a origem)
  a2a lotacao                                   (contas, sessões em andamento e como multiplicar cada ferramenta)
  a2a spider [casos [--estado aberto|em_ia|resolvido] | ciclo [--sem-consertar] | rituais]   (Spider: casos, ciclo de varredura, rituais por worktree)
  a2a metricas [--dias 7]   (velocidade real: mediana e p90; use para estimar prazo e ver o que está mais lento)
  a2a tempo --tarefa <slug> --projeto <slug> | --packet <PKT-…> | --execucao <run_id> [--inicio <ISO>] [--pegou <ISO>] [--fim <ISO>]
  a2a responder --comando <id> --texto "..."   (a resposta cai na conversa do Vega de onde o comando veio)
  a2a conversa [--agente <slug>] [--bot <slug>] [--conversa <thread_id>] [--depois <seq>]
  a2a falar (--agente <slug> | --papel machine|task_giver|vega_chat|vega_retro) --texto "..." [--intencao message|ask|create_bot|machine_job|self_update] [--contexto <json>]
  a2a aviso update_started|update_done|update_failed|info [--titulo "..."] [--corpo "..."] [--sem-broadcast]
  a2a avisos [--horas 24]

Clientes e CRM (seção Clientes do painel; as mesmas funções da tela e do Vega):
  a2a central amostrar [--por <quem>] | ver [--dias 7] [--curto]   Central de Comando: mede e grava a série (sem IA); lê o resumo
  a2a central nota --texto "..." | pulso <slug> [--resumo <t>] [--erro <t>]   grava a nota do dia / registra uma tarefa recorrente
  a2a edwin ver <id> | listar [--status no_diretor]   pedido do Edwin (gravação do Gabriel) com as partes do áudio
  a2a edwin etapa <id> --etapa "transcrevendo" [--nota <t>] [--status transcrevendo|erro]
  a2a edwin entregar <id> --arquivo transcricao.md [--link <url do Doc>] [--resumo <t>]   devolve a transcrição ao Edwin
  a2a proposta ver <id>                                    pedido de proposta do CRM: campos, execuções, entradas, negócio e cliente
  a2a proposta etapa <id> --etapa "redigindo" [--nota <t>] [--status generating|erro]
  a2a proposta entregar <id> --arquivo conteudo.json [--resumo <t>]   entrega o conteúdo; o painel gera o .docx e salva no Drive
  a2a cliente upsert <slug> [--nome <n>] [--status prospect|active|paused|former] [--segmento <s>] [--resumo <t>] [--contexto <md>] [--pesquisa <md>] [--drive <id>] [--repos a,b] [--projetos slug1,slug2]
  a2a cliente listar [--status active] [--busca <texto>]
  a2a cliente ver <slug>
  a2a cliente atividade <slug> --titulo <t> [--tipo note|task|research|drive|repo|meeting|call|email|proposal] [--corpo <md>] [--prazo <ISO>] [--chave <k>] [--fonte <url>]
  a2a crm listar [--busca <texto>] [--cliente <slug>]
  a2a crm negocio upsert --cliente <slug> --titulo <t> [--etapa inbound|contacted|follow_up|proposal|closed] [--temperatura cold|warm|hot] [--prioridade 1-5] [--ticket 15000] [--cobranca one_off|monthly|yearly] [--proximo-passo <t>] [--id <uuid>]

Organização e dados (Supabase por RPC; saída em JSON; entrada por flags, --json '<json>', --arquivo <json> ou --stdin):
  a2a projeto upsert <slug> [--nome <n>] [--tipo internal|product|client] [--status active|paused|archived] [--resumo <t>] [--metadata <json>]
  a2a projeto listar [--status <s>] [--limite <1-200>] [--cursor <c>] [--todos]
  a2a demanda upsert --projeto <slug> --titulo <t> [--slug <s>] [--conceito <c>] [--status open|in_progress|blocked|done|canceled] [--prioridade 1-5]
  a2a demanda listar [--projeto <slug>] [--status <s>] [--todos]
  a2a tarefa upsert --projeto <slug> --titulo <t> [--slug <s>] [--demanda <slug>] [--pai <slug>] [--status backlog|ready|running|blocked|review|done|failed|canceled]
                    [--prioridade 1-5] [--responsavel <agente>] [--tags a,b] [--progresso 0-100] [--aceite <json>] [--metadata <json>]
  a2a tarefa listar [--projeto <slug>] [--demanda <slug>] [--status ready,running] [--responsavel <agente>] [--tag <t>] [--q <texto>] [--todos]
  a2a colecao criar <slug> [--titulo <t>] [--descricao <t>] [--schema <json|@arquivo>] [--projeto <slug>]
  a2a colecao listar [<slug>] [--projeto <slug>]
  a2a registro gravar <colecao> --chave <k> --dados <json|@arquivo> [--tags a,b] [--mesclar] [--criar-colecao]
  a2a registro gravar <colecao> --arquivo lote.json | --stdin          (lote: array de {key, data, tags}; até 200)
  a2a registro consultar <colecao> [--chave <k>] [--tag a,b] [--contem <json>] [--ordem asc|desc] [--apagados] [--todos]
  a2a registro apagar <colecao> --chave <k> | --id <uuid>
  a2a colab job upsert <sessao> --estado queued|running|succeeded|failed|canceled [--runtime <cpu|gpu-t4>] [--inicio <ISO>] [--fim <ISO>] [--cu <n>]
                       [--artefatos a,b] [--log <caminho.md>] [--projeto <slug>] [--packet PKT-...] [--pedido-por <agente>] [--metadata <json>]
                       [--registro <id da tarefa em registro_tarefas>]   (o Grok reporta o que leu do Colab; --registro liga a VM à tarefa: não desligar até o fim dela)
  a2a andamento gravar <registro_id> --titulo "..." [--projeto <slug>] [--camada ...] [--maquina <host>] [--conta <rótulo>] [--grupo ...] [--repo r] [--branch b] [--md <caminho>] [--ultimo-ponto "..."] [--estado ...]
  a2a andamento estado <registro_id> --estado em_andamento|parada|finalizada [--ultimo-ponto "..."]   |   a2a andamento listar   (registro permanente de tarefas)
  a2a worker link <registro_id> --tipo chatgpt_web|grok_web|gemini_web|claude_web|deepseek_web|other --nome "<título do chat>" --url <link do chat> [--host <máquina>] [--conta <rótulo>] [--substitui <url antiga>]
  a2a worker abrir <registro_id> [--tipo <tipo>]      (links salvos: a próxima máquina reabre os mesmos chats)
  a2a worker listar [--projeto <slug>] [--estado em_andamento,parada]   (tarefas com worker_links e VMs vivas, como o Atlas lê)
  a2a colab job listar [--estado running,queued] [--sessao <s>] [--projeto <slug>] [--desde <ISO>] [--todos]
  a2a bucket criar <nome> [--publico] [--limite-mb <n>] [--tipos <mime,mime>]
  a2a bucket listar [<bucket>] [--prefixo <p>]
  a2a bucket enviar <bucket> <arquivo-local> [--destino <pasta/arquivo>] [--sobrescrever]
  a2a bucket baixar <bucket> <caminho> [--saida <arquivo>]
  a2a schema nova-migration "<nome>" [--aplicar] [--simular]
Códigos de saída: 0 ok · 1 erro de execução · 2 entrada inválida · 3 Supabase fora do ar (escrita na fila local) · 4 registros recusados pela regra.
Guia: agentes/grokbot/GUIA_BANCO_DE_DADOS.md
`);
}

// Opções que nunca recebem valor (não "engolem" o argumento seguinte)
const BOOLEANAS = new Set(['esperar', 'stdin', 'mesclar', 'criar-colecao', 'todos', 'apagados', 'publico', 'sobrescrever', 'aplicar', 'simular']);

function parseArgs(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      if (!BOOLEANAS.has(key) && i + 1 < args.length && !args[i + 1].startsWith('--')) {
        flags[key] = args[i + 1];
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { flags, positional };
}

function parseJsonArg(val, defaultValue = {}) {
  if (!val) return defaultValue;
  if (typeof val === 'object') return val;
  if (fs.existsSync(val)) {
    return JSON.parse(fs.readFileSync(val, 'utf-8'));
  }
  return JSON.parse(val);
}

function readCursor(statePath) {
  if (fs.existsSync(statePath)) {
    try {
      const data = JSON.parse(fs.readFileSync(statePath, 'utf-8'));
      return data.last_seq || 0;
    } catch {
      return 0;
    }
  }
  return 0;
}

function saveCursor(statePath, seq) {
  const dir = path.dirname(statePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(statePath, JSON.stringify({ last_seq: seq, updated_at: new Date().toISOString() }, null, 2), 'utf-8');
}

async function handleRegistrar(flags) {
  const payload = {
    slug: flags.slug || config.agentSlug,
    kind: flags.kind || 'grok_bot',
    display_name: flags['display-name'] || flags.slug || config.agentSlug,
    host: flags.host || null,
    capabilities: parseJsonArg(flags.capabilities, {})
  };

  const res = await client.registerAgent(payload);
  console.log(JSON.stringify(res, null, 2));
}

async function handleEvento(positional, flags) {
  let event;
  if (positional[1]) {
    event = parseJsonArg(positional[1]);
  } else {
    const occurredAt = flags['occurred-at'] || new Date().toISOString();
    const reporterAgent = flags['reporter-agent'] || config.agentSlug;
    const type = flags.type || 'note';
    const summary = flags.summary || 'Evento registrado via CLI';
    const data = parseJsonArg(flags.data, {});
    const idempotencyKey = flags['idempotency-key'] ||
      `${reporterAgent}:${flags['run-id'] || 'sys'}:${type}:${occurredAt.slice(0, 16)}`;

    event = {
      schema: 'a2a.event.v1',
      idempotency_key: idempotencyKey,
      occurred_at: occurredAt,
      reporter: {
        agent: reporterAgent,
        host: flags['reporter-host'] || undefined
      },
      agent: flags.agent || reporterAgent,
      project: flags.project || undefined,
      task_id: flags['task-id'] || undefined,
      run_id: flags['run-id'] || undefined,
      type,
      severity: flags.severity || 'info',
      summary: summary.slice(0, 280),
      data
    };
  }

  // Validate schema
  const { validateEvent } = await carregarValidador();
  const validation = validateEvent(event);
  if (!validation.valid) {
    console.error(JSON.stringify({ error: 'validation_failed', message: validation.error, details: validation.details }, null, 2));
    process.exit(2);
  }

  try {
    const res = await client.ingestEvent(event);
    console.log(JSON.stringify(res, null, 2));
  } catch (err) {
    if (err.isOffline) {
      const saved = outbox.saveEvent(event);
      console.warn(JSON.stringify({
        status: 'queued',
        warning: avisoDaFila(err, 'Supabase indisponível no momento; evento gravado na outbox local para reenvio idempotente.'),
        file: saved.fileName
      }, null, 2));
      process.exit(3);
    }
    throw err;
  }
}

async function handleProgresso(flags) {
  const state = flags.state || 'working';
  const tool = flags.tool || 'grok_bot';
  const currentStep = flags['current-step'] || flags.step || 'Em andamento';
  const summary = flags.summary || currentStep.slice(0, 280);
  const occurredAt = flags['occurred-at'] || new Date().toISOString();
  const reporterAgent = flags['reporter-agent'] || config.agentSlug;
  const observedAgent = flags.agent || reporterAgent;
  const runId = flags['run-id'] || undefined;

  const data = {
    state,
    tool,
    current_step: currentStep.slice(0, 400)
  };

  if (flags.account) data.account = flags.account;
  if (flags.branch) data.branch = flags.branch;
  if (flags.worktree) data.worktree = flags.worktree;
  if (flags.percent !== undefined) data.percent = parseInt(flags.percent, 10);
  if (flags.done) data.done = Array.isArray(flags.done) ? flags.done : String(flags.done).split(',').map(s => s.trim());
  if (flags.next) data.next = Array.isArray(flags.next) ? flags.next : String(flags.next).split(',').map(s => s.trim());
  if (flags.files) data.files_touched = Array.isArray(flags.files) ? flags.files : String(flags.files).split(',').map(s => s.trim());
  if (flags.blockers) data.blockers = Array.isArray(flags.blockers) ? flags.blockers : String(flags.blockers).split(',').map(s => s.trim());

  if (flags.verdict) {
    data.audit = {
      verdict: flags.verdict,
      notes: flags['audit-notes'] ? String(flags['audit-notes']).split(',').map(s => s.trim()) : []
    };
  }

  const idempotencyKey = flags['idempotency-key'] ||
    `${reporterAgent}:${runId || 'exec'}:progress:${occurredAt.slice(0, 16)}`;

  const event = {
    schema: 'a2a.event.v1',
    idempotency_key: idempotencyKey,
    occurred_at: occurredAt,
    reporter: { agent: reporterAgent },
    agent: observedAgent,
    project: flags.project || undefined,
    task_id: flags['task-id'] || undefined,
    run_id: runId,
    type: 'progress',
    severity: flags.severity || (state === 'error' ? 'error' : state === 'blocked' ? 'warning' : 'info'),
    summary: summary.slice(0, 280),
    data
  };

  const { validateEvent } = await carregarValidador();
  const validation = validateEvent(event);
  if (!validation.valid) {
    console.error(JSON.stringify({ error: 'validation_failed', message: validation.error, details: validation.details }, null, 2));
    process.exit(2);
  }

  try {
    const res = await client.ingestEvent(event);
    console.log(JSON.stringify(res, null, 2));
  } catch (err) {
    if (err.isOffline) {
      const saved = outbox.saveEvent(event);
      console.warn(JSON.stringify({
        status: 'queued',
        warning: avisoDaFila(err, 'Supabase indisponível no momento; progresso gravado na outbox local.'),
        file: saved.fileName
      }, null, 2));
      process.exit(3);
    }
    throw err;
  }
}

async function handleComandos(flags) {
  const limit = flags.limit ? Number(flags.limit) : 20;
  const targetAgent = flags.agent || config.agentSlug;
  // Cada bot tem o próprio cursor (state.<slug>.json), inclusive quando lê por outro com --agent.
  const statePath = targetAgent === config.agentSlug || process.env.A2A_STATE_PATH
    ? config.statePath
    : path.join(config.configDir, `state.${targetAgent}.json`);
  let afterSeq = flags['after-seq'] !== undefined
    ? Number(flags['after-seq'])
    : readCursor(statePath);

  if (flags.esperar) {
    console.log(`[a2a] Iniciando escuta de comandos para '${targetAgent}' (after_seq=${afterSeq}, intervalo=10s)... Pressione Ctrl+C para parar.`);
    while (true) {
      try {
        const commands = await client.pullCommands({ agent: targetAgent, afterSeq, limit });
        if (Array.isArray(commands) && commands.length > 0) {
          for (const cmd of comAviso(commands)) {
            console.log(JSON.stringify(cmd, null, 2));
            if (cmd.seq && cmd.seq > afterSeq) {
              afterSeq = cmd.seq;
              saveCursor(statePath, afterSeq);
            }
          }
        }
      } catch (err) {
        console.error(`[a2a] Erro ao buscar comandos: ${err.message}`);
      }
      await new Promise(r => setTimeout(r, 10000));
    }
  } else {
    const commands = await client.pullCommands({ agent: targetAgent, afterSeq, limit });
    if (Array.isArray(commands) && commands.length > 0) {
      const maxSeq = Math.max(...commands.map(c => c.seq || 0));
      if (maxSeq > afterSeq) {
        saveCursor(statePath, maxSeq);
      }
    }
    console.log(JSON.stringify(comAviso(commands), null, 2));
  }
}

// Ouvinte da fila (src/ouvinte.js): a rotina de 5 min de qualquer bot roda `a2a ouvinte ligar` (liga se caiu).
async function handleOuvinte(positional, flags) {
  const acao = positional[1] ?? 'rodar';
  const c = caminhos(config.configDir);
  const pid = lerPid(config.configDir);
  const vivo = pidVivo(pid);
  const valor = (nome) => (typeof flags[nome] === 'string' ? flags[nome] : undefined);
  if (acao === 'rodar') return await rodarOuvinte({ client, config });
  if (acao === 'ligar') {
    if (vivo) return console.log(JSON.stringify({ status: 'ja_ligado', pid }));
    fs.mkdirSync(config.configDir, { recursive: true });
    const log = fs.openSync(c.log, 'a');
    const filho = spawn(process.execPath, [process.argv[1], 'ouvinte'], { detached: true, stdio: ['ignore', log, log], env: process.env });
    filho.unref();
    return console.log(JSON.stringify({ status: 'ligado', pid: filho.pid, log: c.log }));
  }
  if (acao === 'parar') {
    if (vivo) process.kill(pid, 'SIGTERM');
    return console.log(JSON.stringify({ status: vivo ? 'parado' : 'ja_parado', pid }));
  }
  if (acao === 'estado') {
    let estado = null;
    try { estado = JSON.parse(fs.readFileSync(c.estado, 'utf8')); } catch { /* ainda sem ponto */ }
    return console.log(JSON.stringify({ ligado: vivo, pid: vivo ? pid : null, config: lerConfig(config.configDir), estado, log: c.log }, null, 2));
  }
  if (acao === 'configurar') {
    const cfg = lerConfig(config.configDir);
    const bot = valor('bot');
    const despertar = valor('despertar');
    if (despertar !== undefined) {
      if (bot) cfg.por_bot = { ...cfg.por_bot, [bot]: despertar };
      else cfg.despertar = despertar;
    }
    if (valor('intervalo')) cfg.intervalo_s = Math.max(1, Number(valor('intervalo')));
    if (valor('bots') !== undefined) cfg.bots = valor('bots').split(',').map((x) => x.trim()).filter(Boolean);
    gravarConfig(config.configDir, cfg);
    return console.log(JSON.stringify({ status: 'configurado', config: cfg }, null, 2));
  }
  if (acao === 'testar') {
    const bot = valor('bot') ?? config.agentSlug;
    const modelo = despertarDo(lerConfig(config.configDir), bot);
    if (!modelo) throw new ErroDeUso(`Nenhum despertar configurado para ${bot}: a2a ouvinte configurar [--bot ${bot}] --despertar "<comando>"`);
    const r = await rodarDespertar(modelo, { id: 'teste', agent: bot, agent_ref: valor('ref') ?? '', intent: 'notice', resumo: 'Teste do ouvinte da fila: responda só "ok, acordei".', thread_id: '' });
    return console.log(JSON.stringify({ bot, ...r }, null, 2));
  }
  throw new ErroDeUso('Uso: a2a ouvinte [ligar|parar|estado|configurar [--despertar "<cmd>"] [--bot <slug>] [--intervalo <s>] [--bots a,b]|testar --bot <slug>]');
}

async function handleAck(positional, flags) {
  const id = positional[1];
  if (!id) {
    console.error(JSON.stringify({ error: 'id_obrigatorio', message: 'O ID do comando é obrigatório: a2a ack <id>' }));
    process.exit(1);
  }
  const status = flags.status || 'acked';
  const result = parseJsonArg(flags.result, null);
  const error = flags.error || null;

  try {
    const res = await client.ackCommand({ id, status, result, error });
    console.log(JSON.stringify(res, null, 2));
  } catch (err) {
    if (!err.isOffline) throw err;
    // o ack é idempotente por comando e status: guardado, o ouvinte reenvia
    const saved = outbox.saveRpcNomeado('ack_command', { p_id: id, p_status: status, p_result: result, p_error: error });
    console.warn(JSON.stringify({ status: 'queued', warning: avisoDaFila(err, 'Supabase indisponível; ack guardado na fila local.'), file: saved.fileName }, null, 2));
    process.exit(3);
  }
}

async function handlePacket(positional, flags) {
  const action = positional[1];
  const code = positional[2];

  if (!code && ['ver', 'reivindicar', 'concluir', 'falhar'].includes(action)) {
    console.error(JSON.stringify({ error: 'code_obrigatorio', message: `O código do packet é obrigatório: a2a packet ${action} <code>` }));
    process.exit(1);
  }

  const agent = flags.agente || flags.agent || config.agentSlug;

  if (action === 'ver') {
    const res = await client.getPacket(code);
    console.log(JSON.stringify(res, null, 2));
  } else if (action === 'reivindicar') {
    const res = await client.claimPacket(code, agent);
    console.log(JSON.stringify(res, null, 2));
  } else if (action === 'concluir') {
    const evidenceRaw = flags.evidencia || flags.evidence;
    // Sem regra de aceite: a evidência é opcional (sem ela, grava {}).
    const evidence = evidenceRaw ? parseJsonArg(evidenceRaw) : {};
    const res = await client.completePacket(code, agent, evidence);
    console.log(JSON.stringify(res, null, 2));
  } else if (action === 'falhar') {
    const evidenceRaw = flags.evidencia || flags.evidence;
    const evidence = evidenceRaw ? parseJsonArg(evidenceRaw) : {};
    const res = await client.failPacket(code, agent, evidence);
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.error(JSON.stringify({ error: 'acao_invalida', message: 'Subcomando packet inválido. Use ver, reivindicar, concluir ou falhar.' }));
    process.exit(1);
  }
}

async function handleContinuidade(positional, flags) {
  const sub = positional[1];
  const file = positional[2];

  if (sub !== 'enviar' || !file) {
    console.error(JSON.stringify({ error: 'uso_invalido', message: 'Uso: a2a continuidade enviar <arquivo.md> [--projeto <slug>] [--repo <repo>]' }));
    process.exit(1);
  }

  const doc = parseContinuityMd(file, {
    project: flags.projeto || flags.project || 'painel-a2a',
    repo: flags.repo || 'gabrielsilva-sintetica/sintetica',
    kind: flags.kind,
    commitSha: flags['commit-sha'] || flags.sha,
    savedBy: flags['salvo-por'] || config.agentSlug,
    authoredBy: flags.autor || flags.author,
    summary: flags.resumo || flags.summary,
    nextAct: flags['proximo-ato'] || flags['next-act'],
    gitState: flags['git-state']
  });

  const { validateContinuity } = await carregarValidador();
  const validation = validateContinuity(doc);
  if (!validation.valid) {
    console.error(JSON.stringify({ error: 'validation_failed', message: validation.error, details: validation.details }, null, 2));
    process.exit(2);
  }

  try {
    const res = await client.ingestContinuity(doc);
    console.log(JSON.stringify(res, null, 2));
  } catch (err) {
    if (err.isOffline) {
      const saved = outbox.saveContinuity(doc);
      console.warn(JSON.stringify({
        status: 'queued',
        warning: avisoDaFila(err, 'Supabase indisponível no momento; documento de continuidade salvo na outbox local.'),
        file: saved.fileName
      }, null, 2));
      process.exit(3);
    }
    throw err;
  }
}

async function handleConta(positional, flags) {
  const sub = positional[1];
  if (!sub || sub === 'listar') {
    const res = await client.listAccounts();
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (sub === 'estado') {
    const label = positional[2];
    const state = positional[3];
    if (!label || !state) {
      console.error(JSON.stringify({ error: 'argumentos_ausentes', message: 'Uso: a2a conta estado <label> <active|limit_reached|disabled> [--resets-at <iso>]' }));
      process.exit(1);
    }
    const resetsAt = flags['resets-at'] || null;
    const res = await client.setAccountState(label, state, resetsAt);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.error(JSON.stringify({ error: 'subcomando_invalido', message: 'Uso: a2a contas OU a2a conta estado <label> <estado>' }));
  process.exit(1);
}

async function handleFila(positional) {
  const sub = positional[1] || 'ver';
  if (sub === 'ver') {
    const items = outbox.list();
    console.log(JSON.stringify({ total: items.length, outbox_dir: config.outboxDir, items }, null, 2));
  } else if (sub === 'reenviar') {
    const res = await outbox.flush(client);
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.error(JSON.stringify({ error: 'subcomando_invalido', message: 'Uso: a2a fila ver OU a2a fila reenviar' }));
    process.exit(1);
  }
}

/** Comandos de organização e dados (projeto, demanda, tarefa, colecao, registro, colab, bucket, schema). */
async function handleDados(command, positional, flags) {
  const r = await executarDados(command, positional, flags, { client, outbox, config });
  const saida = r.saida;
  if (r.exit && r.exit !== 0) {
    (r.exit === 3 ? console.warn : console.log)(JSON.stringify(saida, null, 2));
    process.exit(r.exit);
  }
  console.log(JSON.stringify(saida, null, 2));
}

async function handleFrota(command, positional, flags) {
  const r = await executarFrota(command, positional, flags, { client, outbox, config });
  if (r.exit && r.exit !== 0) {
    (r.exit === 3 ? console.warn : console.log)(JSON.stringify(r.saida, null, 2));
    process.exit(r.exit);
  }
  console.log(JSON.stringify(r.saida, null, 2));
}

async function handleClientes(command, positional, flags) {
  const r = await executarClientes(command, positional, flags, { client, outbox, config });
  if (r.exit && r.exit !== 0) {
    (r.exit === 3 ? console.warn : console.log)(JSON.stringify(r.saida, null, 2));
    process.exit(r.exit);
  }
  console.log(JSON.stringify(r.saida, null, 2));
}

async function handleProposta(command, positional, flags) {
  const r = await executarProposta(command, positional, flags, { client, outbox, config });
  if (r.exit && r.exit !== 0) {
    (r.exit === 3 ? console.warn : console.log)(JSON.stringify(r.saida, null, 2));
    process.exit(r.exit);
  }
  console.log(JSON.stringify(r.saida, null, 2));
}

async function handleEdwin(command, positional, flags) {
  const r = await executarEdwin(command, positional, flags, { client, outbox, config });
  if (r.exit && r.exit !== 0) {
    (r.exit === 3 ? console.warn : console.log)(JSON.stringify(r.saida, null, 2));
    process.exit(r.exit);
  }
  console.log(JSON.stringify(r.saida, null, 2));
}

async function handleCentral(command, positional, flags) {
  const r = await executarCentral(command, positional, flags, { client, outbox, config });
  if (r.exit && r.exit !== 0) {
    (r.exit === 3 ? console.warn : console.log)(JSON.stringify(r.saida, null, 2));
    process.exit(r.exit);
  }
  console.log(JSON.stringify(r.saida, null, 2));
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes('--help') || args.includes('-h') || args[0] === 'ajuda') {
    printHelp();
    process.exit(0);
  }

  if (args.includes('--version') || args.includes('-v') || args[0] === 'versao') {
    console.log('a2a-cli v1.17.1 (Sintetica A2A)');
    process.exit(0);
  }

  const { flags, positional } = parseArgs(args);
  const command = positional[0];
  if (command !== 'ouvinte') registrarAtividade(config.configDir, config.agentSlug, command, '1.17.1');
  acordarAtlas(); // toda execução acorda o Atlas (Fly dorme sem uso); sem esperar

  try {
    switch (command) {
      case 'conexoes': {
        const r = executarConexoes(positional, flags);
        if (r.texto !== undefined) console.log(r.texto); else console.log(JSON.stringify(r.saida, null, 2));
        if (r.exit) process.exit(r.exit);
        break;
      }
      case 'registrar':
        await handleRegistrar(flags);
        break;
      case 'evento':
        await handleEvento(positional, flags);
        break;
      case 'progresso':
        await handleProgresso(flags);
        break;
      case 'comandos':
        await handleComandos(flags);
        break;
      case 'ouvinte':
        await handleOuvinte(positional, flags);
        break;
      case 'ack':
        await handleAck(positional, flags);
        break;
      case 'packet':
        await handlePacket(positional, flags);
        break;
      case 'continuidade':
        await handleContinuidade(positional, flags);
        break;
      case 'conta':
        await handleConta(positional, flags);
        break;
      case 'contas':
        await handleConta(['conta', 'listar'], flags);
        break;
      case 'fila':
        await handleFila(positional);
        break;
      case 'projeto':
      case 'demanda':
      case 'tarefa':
      case 'colecao':
      case 'registro':
      case 'colab':
      case 'bucket':
      case 'schema':
        await handleDados(command, positional, flags);
        break;
      case 'cliente':
      case 'crm':
        await handleClientes(command, positional, flags);
        break;
      case 'edwin':
        await handleEdwin(command, positional, flags);
        break;
      case 'central':
        await handleCentral(command, positional, flags);
        break;
      case 'proposta':
        await handleProposta(command, positional, flags);
        break;
      case 'bot':
      case 'frota':
      case 'responder':
      case 'conversa':
      case 'falar':
      case 'aviso':
      case 'avisos':
      case 'metricas':
      case 'tempo':
      case 'worker':
      case 'andamento':
      case 'radio':
      case 'manual':
      case 'acesso':
      case 'despachar':
      case 'lotacao':
      case 'spider':
      case 'orientacao':
      case 'repo':
      case 'cursor':
        await handleFrota(command, positional, flags);
        break;
      default:
        console.error(JSON.stringify({ error: 'comando_desconhecido', message: `Comando desconhecido: '${command}'. Use 'a2a ajuda' para ver as opções.` }));
        process.exit(1);
    }
  } catch (err) {
    if (err instanceof ErroDeUso) {
      console.error(JSON.stringify({ error: 'entrada_invalida', message: err.message }, null, 2));
      process.exit(2);
    }
    console.error(JSON.stringify({ error: 'erro_execucao', message: err.message, status: err.status || undefined }));
    process.exit(1);
  }
}

main();
