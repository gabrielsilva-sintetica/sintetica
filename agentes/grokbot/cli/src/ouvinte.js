// Ouvinte da fila (pedido do Gabriel, 2026-10-30: "um exe MUITO simples ... que fica ligado o tempo todo na máquina
// absorvendo as requisições do Supabase"). Programa sempre ligado na máquina do Grok:
// - a cada poucos segundos espia a fila (`peek_commands`, só leitura: o comando continua `pending` e o bot o pega com
//   o `a2a comandos` de sempre, com o próprio cursor);
// - comando novo: anota na caixa local do bot (~/.a2a/caixa/<slug>.jsonl) e roda o DESPERTAR configurado para aquele
//   bot (o que faz o Grok Bot começar um turno agora, em vez de esperar a rotina de 5 minutos);
// - comando que continua parado é despertado de novo (até 3 vezes); quando some da fila, o bot pegou: mede o tempo;
// - ENVIA (03/11/2026): varre a pasta de saída (~/.a2a/outbox) a cada 5 s e leva ao Supabase o que o bot soltou (`a2a ... --so-local`
//   ou um arquivo no formato do envelope), idempotente, com espera crescente se a rede cair e log neste mesmo arquivo; e coleta sem
//   modelo (src/coleta.js): máquina, bots vivos, commits e registro de tarefas;
// - a cada minuto, bate o ponto no painel como agente do Grok Machine ("Ouvinte da fila"), com fila, entregas e tempo.
//
//   a2a ouvinte                 roda em primeiro plano (Ctrl+C para)
//   a2a ouvinte ligar           liga em segundo plano, se ainda não estiver (a rotina de 5 min chama sempre: garante)
//   a2a ouvinte parar | estado
//   a2a ouvinte configurar [--despertar "<comando>"] [--bot <slug> --despertar "<comando>"] [--intervalo <s>]
//   a2a ouvinte testar --bot <slug>   roda o despertar daquele bot agora, com um comando de teste
//
// O despertar é um comando de shell. Recebe o comando nas variáveis A2A_CMD_ID, A2A_CMD_AGENTE, A2A_CMD_REF,
// A2A_CMD_INTENCAO, A2A_CMD_RESUMO e A2A_CMD_CONVERSA, e aceita {agente}, {id}, {ref} e {intencao} no texto.
// Sem comando configurado, o ouvinte usa o WEBHOOK DA ROTINA do bot guardado no cofre do painel (rótulo
// `webhook-ciclo-<slug>`: `url` = URL do gatilho webhook da rotina "Ciclo A2A <slug>", `senha` = a chave do remetente,
// `login` = o nome do cabeçalho da chave quando não for `Authorization: Bearer`). O POST acorda a rotina na hora.
import { AVISO_DO_METODO } from './aviso.js';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { OutboxManager } from './outbox.js';
import { Entregador } from './entregador.js';
import { coletarMaquina, atualizarRegistroDeTarefas } from './coleta.js';

export const PADRAO = { intervalo_s: 3, redespertar_min: 2, max_despertares: 3, batimento_s: 60, envio_s: 5, coleta_min: 5 };
export const SLUG_DO_OUVINTE = 'grok-machine--ouvinte-da-fila';

export function caminhos(configDir) {
  return {
    config: path.join(configDir, 'ouvinte.json'),
    pid: path.join(configDir, 'ouvinte.pid'),
    log: path.join(configDir, 'ouvinte.log'),
    estado: path.join(configDir, 'ouvinte.estado.json'),
    caixa: path.join(configDir, 'caixa'),
  };
}

export function lerConfig(configDir) {
  try {
    return { ...PADRAO, por_bot: {}, ...JSON.parse(fs.readFileSync(caminhos(configDir).config, 'utf8')) };
  } catch {
    return { ...PADRAO, por_bot: {} };
  }
}

export function gravarConfig(configDir, cfg) {
  fs.mkdirSync(configDir, { recursive: true });
  fs.writeFileSync(caminhos(configDir).config, JSON.stringify(cfg, null, 2));
}

/** O despertar do bot: o específico dele, senão o geral; vazio = só anota na caixa. */
export function despertarDo(cfg, slug) {
  return (cfg.por_bot && cfg.por_bot[slug]) || cfg.despertar || '';
}

export function montarDespertar(modelo, cmd) {
  const aspas = (v) => `'${String(v ?? '').replace(/'/g, `'\\''`)}'`;
  return modelo
    .replaceAll('{agente}', aspas(cmd.agent))
    .replaceAll('{id}', aspas(cmd.id))
    .replaceAll('{ref}', aspas(cmd.agent_ref))
    .replaceAll('{intencao}', aspas(cmd.intent));
}

/** Roda o despertar (shell, até 60 s) e devolve {ok, codigo, saida}. */
export function rodarDespertar(modelo, cmd, { timeoutMs = 60_000 } = {}) {
  return new Promise((resolve) => {
    const env = {
      ...process.env,
      A2A_CMD_ID: String(cmd.id ?? ''),
      A2A_CMD_AGENTE: String(cmd.agent ?? ''),
      A2A_CMD_REF: String(cmd.agent_ref ?? ''),
      A2A_CMD_INTENCAO: String(cmd.intent ?? ''),
      A2A_CMD_RESUMO: String(cmd.resumo ?? ''),
      A2A_CMD_CONVERSA: String(cmd.thread_id ?? ''),
      A2A_CMD_AVISO: AVISO_DO_METODO,
    };
    const filho = spawn(montarDespertar(modelo, cmd), { shell: true, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let saida = '';
    filho.stdout.on('data', (d) => { saida += d; });
    filho.stderr.on('data', (d) => { saida += d; });
    const t = setTimeout(() => filho.kill('SIGKILL'), timeoutMs);
    filho.on('close', (codigo) => {
      clearTimeout(t);
      resolve({ ok: codigo === 0, codigo, saida: saida.slice(-500) });
    });
    filho.on('error', (e) => {
      clearTimeout(t);
      resolve({ ok: false, codigo: -1, saida: e.message });
    });
  });
}

/** O webhook da rotina do bot no cofre do painel (`webhook-ciclo-<slug>`), ou null. Lido a cada 5 min no máximo. */
export function leitorDeWebhooks(lerAcesso, agora = () => Date.now()) {
  const cache = new Map();
  return async (slug) => {
    const c = cache.get(slug);
    if (c && agora() - c.em < 5 * 60_000) return c.webhook;
    let webhook = null;
    try {
      const r = await lerAcesso({ rotulo: `webhook-ciclo-${slug}` });
      const item = Array.isArray(r?.itens) ? r.itens[0] : Array.isArray(r) ? r[0] : r;
      if (item?.url) webhook = { url: item.url, chave: item.senha ?? null, cabecalho: item.login ?? null };
    } catch {
      webhook = null;
    }
    cache.set(slug, { em: agora(), webhook });
    return webhook;
  };
}

/**
 * Quem acorda um bot sem webhook próprio (2026-10-30): a chave do webhook de cada rotina só aparece na tela do Cursor,
 * então nem todo bot tem a sua. O diretor que manda nele acorda e repassa: bot de tarefa -> Task Giver; Cobaia e o resto
 * -> Grok Machine. Os 4 diretores têm webhook próprio.
 */
export function diretorDoBot(cmd) {
  if (cmd.role === 'task_bot') return 'grok-task-giver';
  if (['machine', 'task_giver', 'vega_chat', 'vega_retro'].includes(cmd.role)) return null;
  return 'grok-machine';
}

/** Acorda a rotina do bot pelo webhook dela (POST com o comando no corpo). */
export async function chamarWebhook(webhook, cmd, buscar = fetch) {
  const headers = { 'Content-Type': 'application/json' };
  if (webhook.chave) {
    if (webhook.cabecalho) headers[webhook.cabecalho] = webhook.chave;
    else headers.Authorization = `Bearer ${webhook.chave}`;
  }
  try {
    const r = await buscar(webhook.url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        origem: 'ouvinte-da-fila',
        comando: cmd.id,
        agente: cmd.agent,
        // quando o webhook é do diretor, ele repassa ao bot: "o bot <agente> tem comando novo; mande ele rodar a2a comandos"
        repassar_para: cmd.repassarPara ?? null,
        intencao: cmd.intent ?? null,
        resumo: cmd.resumo ?? '',
      }),
      signal: AbortSignal.timeout(20_000),
    });
    return { ok: r.ok, codigo: r.status, saida: r.ok ? 'webhook da rotina chamado' : `webhook respondeu ${r.status}` };
  } catch (e) {
    return { ok: false, codigo: -1, saida: `webhook falhou: ${e.message}` };
  }
}

const mediana = (l) => {
  if (!l.length) return null;
  const o = [...l].sort((a, b) => a - b);
  return o[Math.floor(o.length / 2)];
};

/**
 * O coração do ouvinte, sem relógio nem rede próprios (testável): `passo()` espia a fila uma vez e decide quem
 * despertar; `batimento()` monta o ponto para o painel.
 */
export class Ouvinte {
  constructor({ espiar, despertar, anotar, cfg, agora = () => Date.now(), log = () => {} }) {
    this.espiar = espiar;
    this.despertar = despertar;
    this.anotar = anotar;
    this.cfg = cfg;
    this.agora = agora;
    this.log = log;
    /** id -> {cmd, visto, despertares, ultimo} */
    this.pendentes = new Map();
    this.entregas = [];
    this.erroDaFila = null;
  }

  async passo() {
    let fila;
    try {
      fila = await this.espiar();
      this.erroDaFila = null;
    } catch (e) {
      this.erroDaFila = e.message;
      this.log(`fila indisponível: ${e.message}`);
      return { novos: 0, despertados: 0, entregues: 0 };
    }
    const agora = this.agora();
    const naFila = new Set(fila.map((c) => c.id));

    // saiu da fila = o bot pegou (ou venceu): mede o tempo desde que o ouvinte viu
    let entregues = 0;
    for (const [id, p] of this.pendentes) {
      if (naFila.has(id)) continue;
      const s = Math.round((agora - p.visto) / 1000);
      this.entregas.push({ agente: p.cmd.agent, segundos: s, em: agora });
      this.log(`${p.cmd.agent} pegou ${id} em ${s}s`);
      this.pendentes.delete(id);
      entregues++;
    }
    this.entregas = this.entregas.filter((e) => agora - e.em < 24 * 3600_000);

    let novos = 0;
    for (const cmd of fila) {
      if (this.pendentes.has(cmd.id)) continue;
      this.pendentes.set(cmd.id, { cmd, visto: agora, despertares: 0, ultimo: 0 });
      this.anotar(cmd);
      novos++;
    }

    // um despertar por bot por passo: o comando novo, ou o que ficou parado além do prazo
    const prazo = this.cfg.redespertar_min * 60_000;
    const porBot = new Map();
    for (const p of this.pendentes.values()) {
      const devido = p.despertares === 0 || (p.despertares < this.cfg.max_despertares && agora - p.ultimo >= prazo);
      if (devido && !porBot.has(p.cmd.agent)) porBot.set(p.cmd.agent, p);
    }
    let despertados = 0;
    for (const p of porBot.values()) {
      // todos os comandos daquele bot contam este despertar
      for (const q of this.pendentes.values()) {
        if (q.cmd.agent === p.cmd.agent) {
          q.despertares++;
          q.ultimo = agora;
        }
      }
      const r = await this.despertar(p.cmd);
      despertados++;
      this.log(`despertar ${p.cmd.agent} (${p.cmd.intent ?? p.cmd.kind}, ${p.cmd.id}): ${r.ok ? 'ok' : `falhou ${r.codigo}`}${r.saida ? ` ${r.saida.trim()}` : ''}`);
    }
    return { novos, despertados, entregues };
  }

  batimento() {
    const agora = this.agora();
    const tempos = this.entregas.map((e) => e.segundos);
    return {
      ultimo_batimento: new Date(agora).toISOString(),
      pendentes: this.pendentes.size,
      bots_esperando: [...new Set([...this.pendentes.values()].map((p) => p.cmd.agent))],
      entregues_24h: tempos.length,
      tempo_mediano_s: mediana(tempos),
      fila_ok: this.erroDaFila === null,
      erro: this.erroDaFila, // null quando a fila voltou: o painel mescla o metadata e um erro antigo ficaria para sempre
      intervalo_s: this.cfg.intervalo_s,
    };
  }
}

export function pidVivo(pid) {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export function lerPid(configDir) {
  try {
    return Number(fs.readFileSync(caminhos(configDir).pid, 'utf8').trim()) || null;
  } catch {
    return null;
  }
}

/** Roda para sempre (primeiro plano). */
export async function rodarOuvinte({ client, config, host = os.hostname(), outbox = new OutboxManager(config.outboxDir) }) {
  const c = caminhos(config.configDir);
  fs.mkdirSync(c.caixa, { recursive: true });
  fs.writeFileSync(c.pid, String(process.pid));
  const log = (m) => console.log(`${new Date().toISOString()} ${m}`);
  let cfg = lerConfig(config.configDir);
  const entregador = new Entregador({ outbox, client, cfg, log });
  let coleta = null;
  const webhookDe = leitorDeWebhooks((p) => client.acessoLer(p));
  const ouvinte = new Ouvinte({
    cfg,
    log,
    espiar: async () => {
      const r = await client._rpcP('peek_commands', cfg.bots?.length ? { agents: cfg.bots } : {});
      return Array.isArray(r) ? r : [];
    },
    anotar: (cmd) => fs.appendFileSync(path.join(c.caixa, `${cmd.agent}.jsonl`), `${JSON.stringify({ ...cmd, visto_em: new Date().toISOString() })}\n`),
    despertar: async (cmd) => {
      const modelo = despertarDo(cfg, cmd.agent);
      if (modelo) return await rodarDespertar(modelo, cmd);
      const webhook = await webhookDe(cmd.agent);
      if (webhook) return await chamarWebhook(webhook, cmd);
      // sem webhook próprio: acorda o diretor dele, que repassa
      const diretor = diretorDoBot(cmd);
      const doDiretor = diretor ? await webhookDe(diretor) : null;
      if (doDiretor) {
        const r = await chamarWebhook(doDiretor, { ...cmd, repassarPara: cmd.agent });
        return { ...r, saida: `${r.saida} (pelo diretor ${diretor}, que repassa a ${cmd.agent})` };
      }
      return { ok: true, codigo: 0, saida: 'sem despertar (nem comando nem webhook no cofre): só anotado na caixa' };
    },
  });

  const baterPonto = async () => {
    const b = ouvinte.batimento();
    try {
      fs.writeFileSync(c.estado, JSON.stringify({ pid: process.pid, host, ...b }, null, 2));
      await client.upsertHostedAgent({
        bot: 'grok-machine',
        slug: SLUG_DO_OUVINTE,
        kind: 'terminal',
        name: 'Ouvinte da fila',
        surface: 'cli',
        status: b.fila_ok ? (b.pendentes ? 'busy' : 'online') : 'error',
        external_ref: `pid:${process.pid}@${host}`,
        description: 'Programa sempre ligado na máquina do Grok: espia a fila do painel a cada poucos segundos e acorda o bot dono do comando.',
        metadata: { ...b, host, entrega: entregador.resumo(), ...(coleta ? { coleta } : {}), despertar_configurado: !!cfg.despertar || Object.keys(cfg.por_bot ?? {}).length > 0 },
      });
    } catch (e) {
      log(`batimento não gravado: ${e.message}`);
    }
  };

  let parar = false;
  const sair = () => {
    parar = true;
  };
  process.on('SIGINT', sair);
  process.on('SIGTERM', sair);
  log(`ouvinte ligado (pid ${process.pid}, a cada ${cfg.intervalo_s}s, despertar ${cfg.despertar ? 'configurado' : 'não configurado'})`);
  await baterPonto();
  let ultimoPonto = Date.now();
  let ultimaColeta = 0;
  while (!parar) {
    cfg = lerConfig(config.configDir); // muda sem religar (a2a ouvinte configurar)
    ouvinte.cfg = cfg;
    entregador.cfg = { ...entregador.cfg, ...cfg };
    const r = await ouvinte.passo();
    // o que o bot soltou na pasta de saída vai ao Supabase aqui, sem o modelo gastar passo com a rede
    const e = await entregador.varrer();
    // coleta sem modelo: estado da máquina, bots vivos, commits e o registro de tarefas
    let coletou = false;
    if (Date.now() - ultimaColeta >= (cfg.coleta_min ?? 5) * 60_000) {
      ultimaColeta = Date.now();
      try {
        coleta = coletarMaquina({ configDir: config.configDir, cfg, host });
        const n = await atualizarRegistroDeTarefas({ client, coleta, log });
        if (n) log(`coleta: ${n} tarefa(s) do registro atualizada(s) com o commit local`);
        coletou = true;
      } catch (err) {
        log(`coleta não concluída: ${err.message}`);
      }
    }
    if (r.novos || r.entregues || coletou || e.estado === 'ok' || Date.now() - ultimoPonto >= cfg.batimento_s * 1000) {
      await baterPonto();
      ultimoPonto = Date.now();
    }
    await new Promise((res) => setTimeout(res, Math.max(1, cfg.intervalo_s) * 1000));
  }
  try {
    await client.upsertHostedAgent({ bot: 'grok-machine', slug: SLUG_DO_OUVINTE, kind: 'terminal', name: 'Ouvinte da fila', status: 'offline' });
  } catch {
    // desligando: sem rede, fica o último ponto
  }
  try {
    fs.unlinkSync(c.pid);
  } catch {
    // já saiu
  }
  log('ouvinte desligado');
}
