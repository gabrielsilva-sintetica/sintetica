// O laço: `paralelo` vagas, cada uma reivindica um pedido, roda o Claude Code (ou o agy), manda batimento e devolve a saída.
// Por tipo de pedido: motor, modelo e teto de voltas (config.tipos). Uma sessão por frente (`ref.frente`) com --resume;
// pedido de código roda num worktree e branch próprios; limite da assinatura = esperar e tentar de novo.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ehLimite, pastaDoRepo, rodarClaude, rodarCursor } from './claude.mjs';
import { tipoDoPedido } from './config.mjs';
import { rodarGpt } from './gpt.mjs';
import { rodarShell } from './shell.mjs';
import { blocosDoEdwin, promptDoAgente } from './prompts.mjs';
import { acordarAtlas } from './atlas.mjs';
import { gestoDasMudancas, mudancasDoWorktree } from './frota.mjs';

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));
export const log = (...a) => console.log(new Date().toISOString(), ...a);

// ---- sessões por frente (arquivo no disco: sobrevive a reinício) e trava por frente (uma sessão não roda em duas vagas)
const travas = new Map();
export async function comTrava(chave, fn) {
  const anterior = travas.get(chave) || Promise.resolve();
  let soltar;
  const minha = new Promise((r) => { soltar = r; });
  travas.set(chave, anterior.then(() => minha));
  await anterior;
  try { return await fn(); } finally { soltar(); if (travas.get(chave) === minha) travas.delete(chave); }
}

const arquivoDeSessoes = (cfg) => path.join(cfg.pasta, 'sessoes.json');
export function lerSessoes(cfg) {
  try { return JSON.parse(fs.readFileSync(arquivoDeSessoes(cfg), 'utf8')); } catch { return {}; }
}
export function gravarSessao(cfg, frente, sessao) {
  const m = lerSessoes(cfg);
  m[frente] = sessao;
  fs.mkdirSync(cfg.pasta, { recursive: true });
  fs.writeFileSync(arquivoDeSessoes(cfg), JSON.stringify(m));
}

const git = (cwd, ...args) => new Promise((res, rej) => execFile('git', args, { cwd }, (e, out, err) => (e ? rej(new Error(err || e.message)) : res(out))));

/** Nome da branch: `ref.branch` do pedido (ex.: vps/clientes-acoes-arte) ou `pedido/<id>`. */
export function branchDoPedido(pedido) {
  const b = String(pedido.ref?.branch || '').trim();
  return /^[A-Za-z0-9._/-]+$/.test(b) && !b.includes('..') ? b : `pedido/${pedido.id.slice(0, 8)}`;
}

/** Pedido de código ou front: worktree e branch próprios, para vários rodarem em paralelo sem se pisar. */
export async function prepararWorktree(cfg, pedido) {
  const dir = path.join(cfg.worktreesDir, pedido.id.slice(0, 8));
  const branch = branchDoPedido(pedido);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(cfg.worktreesDir, { recursive: true });
    const existe = await git(pastaDoRepo(cfg, pedido.repo), 'rev-parse', '--verify', '-q', `refs/heads/${branch}`).then(() => true, () => false);
    await git(pastaDoRepo(cfg, pedido.repo), 'worktree', 'add', '-q', ...(existe ? [dir, branch] : ['-b', branch, dir, 'HEAD']));
  }
  const base = (await git(dir, 'rev-parse', 'HEAD')).trim();
  return { dir, branch, base };
}

/**
 * Depois do agente: o que ficou sem commit é commitado, e a branch vai ao GitHub. Sem nenhuma alteração desde a base,
 * o pedido não foi feito (o agy chegou a devolver "feito" em 10 s, com 1 volta e nada mudado): devolve o erro.
 */
export async function entregarWorktree(w, pedido) {
  if ((await git(w.dir, 'status', '--porcelain')).trim()) {
    await git(w.dir, 'add', '-A');
    await git(w.dir, '-c', 'user.name=executor-vps', '-c', 'user.email=executor-vps@sintetica', 'commit', '-q', '-m', `pedido ${pedido.id.slice(0, 8)}: ${String(pedido.titulo || '').slice(0, 72)}`);
  }
  const novos = Number((await git(w.dir, 'rev-list', '--count', `${w.base}..HEAD`)).trim());
  if (!novos) return { erro: `nenhuma alteração no worktree ${w.dir} (branch ${w.branch})` };
  await git(w.dir, 'push', '-q', '-u', 'origin', w.branch);
  return { commits: novos, branch: w.branch };
}

/** Roda uma vez com a sessão da frente; no limite da assinatura espera e repete (sem cair para a API). */
async function rodarComEspera(cfg, params) {
  let r;
  if (params.motor === 'cursor') {
    // CLI do Cursor primeiro; recusada (limite das duas contas, chave, falha), o mesmo pedido cai para o Claude Code do tipo-base
    r = await rodarCursor(cfg, params);
    if (r.ok) return r;
    log(`cursor falhou (${String(r.erro).slice(0, 160)}): caindo para o Claude Code`);
    const f = cfg.tipos[params.fallback] || cfg.tipos.plano;
    params = { ...params, motor: 'claude', modelo: f.modelo, esforco: f.esforco, voltas: f.voltas, modo: undefined, retomar: undefined };
  }
  for (let i = 0; i <= cfg.tentativasLimite; i += 1) {
    r = await rodarClaude(cfg, params);
    if (r.ok || !ehLimite(r.erro) || i === cfg.tentativasLimite) break;
    log(`limite atingido (${String(r.erro).slice(0, 80)}): esperando ${cfg.esperaLimiteMin} min (tentativa ${i + 1}/${cfg.tentativasLimite})`);
    await dormir(cfg.esperaLimiteMin * 60_000);
  }
  return r;
}

/** Executa um pedido já reivindicado e o conclui na API. Nunca lança: o erro vira conclusão com erro. */
export async function executarPedido(cfg, api, pedido, vaga = 'v0') {
  const t0 = Date.now();
  const tipo = tipoDoPedido(cfg, pedido);
  let sessaoAtual = pedido.sessao || null;
  // relato na frota (galáxia): começo, gesto novo a cada batimento (pelo que mudou no worktree) e fim; sem `relatar`, nada
  let wAtual = null;
  let gesto = 'repensar';
  let seq = 0;
  // em fila, um evento por vez: um run_ended que chegasse antes do run_started (que espera o agente) deixava a execução
  // aberta para sempre (31/10, pedido 0fe1812b: a nave ficou agindo no IOCUS depois da falha)
  let filaDoRelato = Promise.resolve(false);
  const relatar = (t, extra) => {
    if (!api.relatar) return Promise.resolve(false);
    filaDoRelato = filaDoRelato.then(() => api.relatar(pedido, t, { resumo: pedido.titulo, ...extra })).catch(() => false);
    return filaDoRelato;
  };
  relatar('run_started', { gesto });
  // o gesto pelo que mudou no worktree; também logo antes do fim, para o último passo (commit poucos segundos antes de
  // acabar) não se perder entre duas olhadas (31/10, pedido 69d29f61: o reconstruir final não chegou à galáxia)
  const olharGesto = async () => {
    const novo = gestoDasMudancas(await mudancasDoWorktree(wAtual));
    if (novo !== gesto) {
      gesto = novo;
      await relatar('progress', { gesto, seq: ++seq, branch: wAtual?.branch ?? null });
    }
  };
  const bat = setInterval(() => api.batimento(pedido.id, sessaoAtual).catch((e) => log('batimento falhou:', e.message)), cfg.batimentoS * 1000);
  bat.unref?.();
  const olho = setInterval(() => { olharGesto().catch(() => {}); }, cfg.gestoS * 1000);
  olho.unref?.();
  const frente = pedido.ref?.frente ? String(pedido.ref.frente) : null;
  try {
    const rodar = async () => {
      const base = { repo: pedido.repo, modelo: tipo.modelo, esforco: tipo.esforco, motor: tipo.motor, voltas: tipo.voltas, modo: tipo.modo, fallback: tipo.fallback };
      let extra = '';
      let w = null;
      if (tipo.worktree) {
        w = await prepararWorktree(cfg, pedido);
        wAtual = w;
        base.cwd = w.dir;
        base.ferramentas = cfg.ferramentasCodigo;
        extra = `\n\n(Trabalho no worktree ${w.dir}, branch ${w.branch}: altere os arquivos e commite lá; o executor empurra a branch e o merge é decisão do Gabriel. Sem alteração, o pedido volta como erro.)`;
      }
      const prompt = promptDoAgente(pedido) + extra;
      let r = null;
      if (pedido.sessao && pedido.tentativas > 1) {
        // retomada de um pedido que parou: continua a sessão dele; se não existir mais, começa limpo
        r = await rodarComEspera(cfg, { ...base, prompt: 'Continue de onde parou e entregue o resultado final no formato pedido.', retomar: pedido.sessao });
        if (!r.ok) r = null;
      }
      if (!r && frente) {
        const guardada = lerSessoes(cfg)[frente];
        if (guardada) {
          r = await rodarComEspera(cfg, { ...base, prompt, retomar: guardada });
          if (!r.ok && !ehLimite(r.erro)) r = null; // sessão perdida: abre outra
        }
      }
      if (!r) {
        r = await rodarComEspera(cfg, { ...base, prompt });
        if (frente && r.ok && r.sessao) gravarSessao(cfg, frente, r.sessao);
      }
      if (w && r.ok) {
        const e = await entregarWorktree(w, pedido);
        if (e.erro) Object.assign(r, { ok: false, erro: e.erro });
        else r.result = `${r.result}\n\n(Branch ${e.branch} no GitHub com ${e.commits} commit(s).)`;
      }
      return r;
    };
    const r = tipo.motor === 'gpt' ? await rodarGpt(cfg, pedido) // cada pedido abre a própria aba: as vagas (EXECUTOR_PARALELO) rodam juntas
      : tipo.motor === 'shell' ? await rodarShell(cfg, pedido) // comando sem IA, na hora
      : frente ? await comTrava(`frente:${frente}`, rodar) : await rodar();
    sessaoAtual = r.sessao;
    const corpo = {
      id: pedido.id, sessao: r.sessao, saida: r.result ?? r.parcial ?? '', erro: r.ok ? null : r.erro,
      duracao_ms: Date.now() - t0, tokens_entrada: r.tokensEntrada || 0, tokens_saida: r.tokensSaida || 0,
      custo_estimado_usd: r.custo || 0, modelo: r.modelo || tipo.modelo, voltas: r.voltas || 0, tipo: tipo.nome,
    };
    if (pedido.agente === 'edwin' && r.ok) {
      const blocos = blocosDoEdwin(r.result || '');
      if (blocos) corpo.blocos = blocos;
    }
    await api.concluir(corpo);
    if (r.ok) await olharGesto().catch(() => {});
    await relatar('run_ended', { ok: r.ok, resumo: `${r.ok ? 'Concluído' : 'Parou com erro'}: ${pedido.titulo || pedido.agente}`, branch: wAtual?.branch ?? null });
    log(`[${vaga}] ${tipo.nome} ${pedido.id.slice(0, 8)} ${r.ok ? 'feito' : 'erro'} em ${Math.round(corpo.duracao_ms / 1000)} s, ${corpo.voltas} voltas`);
    return corpo;
  } catch (e) {
    log(`[${vaga}] ${pedido.id.slice(0, 8)} falhou ao concluir:`, e.message);
    await api.concluir({ id: pedido.id, erro: String(e.message).slice(0, 1500), duracao_ms: Date.now() - t0, tipo: tipo.nome }).catch(() => {});
    await relatar('run_ended', { ok: false, resumo: `Parou com erro: ${pedido.titulo || pedido.agente}` });
    return null;
  } finally {
    clearInterval(bat);
    clearInterval(olho);
  }
}

export async function rodarLaco(cfg, api, { parar = { valor: false }, uma = false } = {}) {
  const vagas = Array.from({ length: cfg.paralelo }, (_, i) => (async () => {
    const nome = `${cfg.nome}/v${i}`;
    while (!parar.valor) {
      let pedido = null;
      try { pedido = await api.reivindicar(nome); } catch (e) { log(`[v${i}] reivindicar falhou:`, e.message); }
      if (!pedido) {
        if (uma) return;
        await dormir(cfg.pollS * 1000);
        continue;
      }
      void acordarAtlas(cfg); // sem esperar
      log(`[v${i}] reivindicou ${pedido.agente} ${pedido.id.slice(0, 8)} (${pedido.repo}, tentativa ${pedido.tentativas}): ${pedido.titulo}`);
      await executarPedido(cfg, api, pedido, `v${i}`);
    }
  })());
  await Promise.all(vagas);
}
