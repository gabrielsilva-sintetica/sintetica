// Modo conserto: quando o achado é de prompt, ficha, regra, script ou código da frota (tem `arquivo` e `conserto: 'spider-vps'`),
// o Spider abre `claude -p` NA VPS (Claude Code logado na assinatura, sem token de API), numa worktree do repositório e numa
// branch `spider/<achado>`, deixa o Claude aplicar a correção, confere por código (o achado sumiu? o teste da área passa?),
// comita e empurra a BRANCH. O resultado é uma PROPOSTA (commit + execução registrada + nota no painel): mesclar na main é
// decisão do Gabriel e o Spider nunca faz isso. Nenhuma trava, confirmação ou expiração criada aqui (R10, R13): os números
// (6 por dia, 2 tentativas, 25 min) são padrões de ritmo em variável.
import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { auditarPrompts } from './auditoria-prompts.mjs';
import { execucaoDeClaude, registrarExecucao } from './execucoes.mjs';
import { cortar, emBrasilia, hashCurto, log, rodar, slugar } from './util.mjs';
import { comAviso } from './aviso.mjs';

const PROMPT = new URL('../prompts/conserto.md', import.meta.url);

export const consertavel = (a) => a?.conserto === 'spider-vps' && typeof a.arquivo === 'string' && a.arquivo.length > 0;

export const nomeDaBranch = (a) => `spider/${slugar(a.check, 32)}-${hashCurto(a.alvo ?? a.arquivo)}`;

/** O teste da área do arquivo: onde rodar e o quê. `null` = só conferência de diff. */
export function testeDaArea(arquivo) {
  if (arquivo.startsWith('services/agente/')) return { cwd: 'services/agente', cmd: 'node', args: ['--test', 'test/fundacao.test.ts', 'test/cache.test.ts', 'test/loop.test.ts'], nome: 'node --test (fundacao, cache e loop) em services/agente' };
  if (arquivo.startsWith('services/spider/')) return { cwd: 'services/spider', cmd: 'node', args: ['--test'], nome: 'node --test em services/spider' };
  if (arquivo.startsWith('scripts/eficiencia/')) return { cwd: 'scripts/eficiencia', cmd: 'node', args: ['--test'], nome: 'node --test em scripts/eficiencia' };
  return null;
}

export function montarPrompt(a, ler = () => readFileSync(PROMPT, 'utf8')) {
  const teste = testeDaArea(a.arquivo);
  return comAviso(ler()
    .replace('{achado}', () => `${a.check}: ${a.detalhe}`)
    .replace('{arquivo}', () => a.arquivo)
    .replace('{causa}', () => a.causa ?? 'ver o achado')
    .replace('{correcao}', () => a.correcao ?? 'ver o achado')
    .replace('{teste}', () => `${teste ? teste.nome : 'git diff --check'}${a.tipo === 'prompt' ? ' e a auditoria de prompts do Spider (o achado não pode mais aparecer)' : ''}`));
}

/** Lê o JSON de `claude -p --output-format json` (a última linha com JSON válido). */
export function lerSaidaClaude(texto) {
  const linhas = String(texto ?? '').trim().split('\n').reverse();
  for (const l of linhas) {
    try { const j = JSON.parse(l); if (j && typeof j === 'object') return j; } catch { /* próxima */ }
  }
  return null;
}

// ---- estado em disco: o que já foi proposto, para não repetir e para a nota continuar viva até o Gabriel decidir
const arqEstado = (cfg) => path.join(cfg.pasta, 'consertos.json');
export function lerConsertos(cfg) { try { return JSON.parse(readFileSync(arqEstado(cfg), 'utf8')); } catch { return {}; } }
export function gravarConsertos(cfg, e) { mkdirSync(cfg.pasta, { recursive: true }); writeFileSync(arqEstado(cfg), JSON.stringify(e, null, 2)); }

/** Pode abrir este conserto agora? (devolve { ok, motivo }). Sem trava de segurança: só ritmo e não repetir o que já existe. */
export function podeAbrir(a, estado, cfg, agora = Date.now()) {
  if (!cfg.consertos) return { ok: false, motivo: 'SPIDER_CONSERTOS está off' };
  if (!consertavel(a)) return { ok: false, motivo: 'achado sem arquivo ou sem conserto na VPS' };
  const e = estado[nomeDaBranch(a)];
  if (e && ['proposta', 'sem_mudanca'].includes(e.estado)) return { ok: false, motivo: `já há resultado (${e.estado}) na branch ${nomeDaBranch(a)}` };
  if (e && (e.tentativas ?? 0) >= cfg.consertoTentativas) return { ok: false, motivo: `já tentou ${e.tentativas} vez(es)` };
  const dia = emBrasilia(agora).dia;
  const hoje = Object.values(estado).filter((x) => x.em && emBrasilia(Date.parse(x.em)).dia === dia).length;
  if (hoje >= cfg.consertoPorDia) return { ok: false, motivo: `já abriu ${hoje} conserto(s) hoje` };
  return { ok: true };
}

const git = (cfg, args, opcoes = {}) => rodar('git', args, { cwd: cfg.repo, timeoutMs: 120_000, ...opcoes });

/** Faz o conserto inteiro. `run` entra por parâmetro para o teste. Devolve o registro do estado. */
export async function consertar(a, { cfg, rpc, run = rodar, agora = Date.now(), tentativasAnteriores = 0 }) {
  const branch = nomeDaBranch(a);
  const dir = path.join(cfg.consertoDir, branch.replace('spider/', ''));
  const inicio = Date.now();
  const reg = { check: a.check, alvo: a.alvo, arquivo: a.arquivo, branch, estado: 'erro', em: new Date(agora).toISOString(), tentativas: tentativasAnteriores + 1 };
  const finalizar = async (resultado, detalhe, extra = {}, saida = null) => {
    Object.assign(reg, { estado: resultado, detalhe, ...extra });
    const exec = execucaoDeClaude({ tipo: 'conserto', achado: a.check, alvo: a.alvo, branch, commit: reg.commit, inicio, saida, resultado, detalhe: cortar(detalhe, 3500), ms: Date.now() - inicio });
    reg.execucao_id = exec.id;
    await registrarExecucao(rpc, cfg, exec);
    log('info', 'conserto', { branch, resultado });
    return reg;
  };

  // 1. worktree nova a partir da origin/main (o checkout do repositório fica intocado)
  await git(cfg, ['fetch', 'origin', '--quiet']);
  await git(cfg, ['worktree', 'remove', '--force', dir]);
  await git(cfg, ['branch', '-D', branch]);
  const wt = await git(cfg, ['worktree', 'add', '-B', branch, dir, 'origin/main']);
  if (wt.codigo !== 0) return finalizar('erro', `não criou a worktree: ${cortar(wt.erro, 300)}`);
  const nm = path.join(cfg.repo, 'node_modules');
  if (existsSync(nm) && !existsSync(path.join(dir, 'node_modules'))) { try { symlinkSync(nm, path.join(dir, 'node_modules'), 'dir'); } catch { /* sem node_modules: o teste diz */ } }

  // 2. o Claude Code aplica a correção (assinatura: `claude -p`, sem chave de API)
  const args = ['-p', montarPrompt(a), '--output-format', 'json', '--permission-mode', 'acceptEdits', '--no-session-persistence',
    '--allowedTools', 'Read,Edit,Write,Glob,Grep,Bash(node:*),Bash(npm:*),Bash(git diff:*),Bash(git status:*),Bash(ls:*)',
    ...(cfg.consertoModelo ? ['--model', cfg.consertoModelo] : []), ...(cfg.consertoEsforco ? ['--effort', cfg.consertoEsforco] : [])];
  const r = await run(cfg.claudeBin, args, { cwd: dir, timeoutMs: cfg.consertoMin * 60_000, env: { ...process.env, ANTHROPIC_API_KEY: '' } });
  const saida = lerSaidaClaude(r.saida);
  if (r.codigo !== 0 || !saida || saida.is_error) {
    return finalizar('erro', `claude -p terminou com código ${r.codigo}${saida?.result ? `: ${cortar(saida.result, 400)}` : r.erro ? `: ${cortar(r.erro, 400)}` : ''}`, {}, saida);
  }
  const resumo = String(saida.result ?? '').trim();

  // 3. mudou alguma coisa?
  const noDir = { ...cfg, repo: dir };
  const diff = await git(noDir, ['diff', '--stat']);
  if (!diff.saida.trim()) return finalizar('sem_mudanca', `o Claude não mudou nada. Resposta: ${cortar(resumo, 600)}`, {}, saida);

  // 4. conferências por código: o achado sumiu e o teste da área passa
  const falhas = [];
  if (a.tipo === 'prompt') {
    const ainda = auditarPrompts(dir).filter((x) => x.check === a.check && x.alvo === a.alvo);
    if (ainda.length) falhas.push(`o achado continua na auditoria de prompts: ${cortar(ainda[0].detalhe, 200)}`);
  }
  const teste = testeDaArea(a.arquivo);
  let linhaDoTeste = 'sem teste da área; conferido `git diff --check`';
  if (teste) {
    const t = await run(teste.cmd, teste.args, { cwd: path.join(dir, teste.cwd), timeoutMs: 10 * 60_000 });
    linhaDoTeste = `${teste.nome}: ${t.codigo === 0 ? 'passou' : 'FALHOU'}`;
    if (t.codigo !== 0) falhas.push(`${teste.nome} falhou: ${cortar((t.saida + t.erro).split('\n').filter((l) => /not ok|fail|error/i.test(l)).slice(0, 6).join(' | '), 500)}`);
  } else {
    const c = await git(noDir, ['diff', '--check']);
    if (c.codigo !== 0) falhas.push(`git diff --check: ${cortar(c.saida, 200)}`);
  }
  if (falhas.length) return finalizar('teste_falhou', `${falhas.join('; ')}. Resposta do Claude: ${cortar(resumo, 400)}`, { diff: diff.saida.trim() }, saida);

  // 5. commit na branch e push da branch (nunca da main)
  const mensagem = `spider: ${a.check} em ${a.alvo}\n\n${cortar(a.detalhe, 600)}\n\nCorreção proposta automaticamente pelo Spider (claude -p na VPS). Conferido: ${linhaDoTeste}.\nA decisão de mesclar na main é do Gabriel.`;
  await git(noDir, ['add', '-A', '--', '.', ':!node_modules']);
  const c = await git(noDir, ['-c', 'user.name=Spider (VPS)', '-c', 'user.email=gabriel@hermesia.ia.br', 'commit', '-q', '-m', mensagem]);
  if (c.codigo !== 0) return finalizar('erro', `commit falhou: ${cortar(c.erro || c.saida, 300)}`, {}, saida);
  const sha = (await git(noDir, ['rev-parse', '--short', 'HEAD'])).saida.trim();
  let empurrada = false;
  if (cfg.consertoPush) {
    const p = await git(noDir, ['push', '--force-with-lease', '-u', 'origin', branch]);
    empurrada = p.codigo === 0;
    if (!empurrada) log('erro', 'push da branch falhou', { branch, erro: cortar(p.erro, 300) });
  }
  await git(cfg, ['worktree', 'remove', '--force', dir]);
  return finalizar('proposta', `${cortar(resumo, 900)}\n\nBranch ${branch} (${sha})${empurrada ? ', no GitHub' : ', só na VPS'}. Conferido: ${linhaDoTeste}. Ver: git diff main...${branch}. Mesclar é decisão do Gabriel.`, { commit: sha, empurrada, diff: diff.saida.trim() }, saida);
}

/** Propostas ainda não mescladas, para a nota no painel continuar viva. Marca como `mesclada` o que já entrou na origin/main. */
export async function propostasPendentes(cfg, estado) {
  const pendentes = [];
  for (const [branch, e] of Object.entries(estado)) {
    if (e.estado !== 'proposta') continue;
    const mesclada = await git(cfg, ['merge-base', '--is-ancestor', branch, 'origin/main']);
    if (mesclada.codigo === 0) { e.estado = 'mesclada'; continue; }
    const existe = await git(cfg, ['rev-parse', '--verify', '--quiet', branch]);
    if (existe.codigo !== 0) { e.estado = 'descartada'; continue; }
    pendentes.push({ branch, ...e });
  }
  return pendentes;
}

/** Nota no painel: um achado de aviso por proposta pendente (conserto 'spider-vps': o ciclo da painel-api não abre conversa de API). */
export const notaDaProposta = (p) => ({
  check: 'spider_proposta_de_conserto', gravidade: 'aviso', alvo: p.branch, conserto: 'spider-vps',
  detalhe: `O Spider consertou "${p.check}" (${p.alvo}) numa branch e espera a sua decisão: ${p.branch}${p.commit ? ` (${p.commit})` : ''}. ${cortar((p.detalhe ?? '').replace(/\s+/g, ' '), 600)}`,
});
