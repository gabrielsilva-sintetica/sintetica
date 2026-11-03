// Caça a bugs: em horário fixo (SPIDER_CACA_HORA, Brasília, padrão 04:30) roda na VPS os testes e linters da frota e abre um
// achado para cada falha, com a saída que mostra o erro, para o modo conserto (conserto.mjs) propor a correção numa branch.
// Roda no checkout do repositório da VPS (atualizado a cada 10 min pelo `atualizar-repos.timer`). Sem IA: é só código.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { execucaoDeClaude, registrarExecucao } from './execucoes.mjs';
import { cortar, emBrasilia, log, rodar } from './util.mjs';

/** Os comandos da caça. `pasta` é relativa ao repositório; `quando(repo)` diz se existe (pasta e script). */
export const COMANDOS = [
  { nome: 'testes do Spider', pasta: 'services/spider', cmd: 'node', args: ['--test'], tipo: 'teste' },
  { nome: 'testes de scripts/eficiencia', pasta: 'scripts/eficiencia', cmd: 'node', args: ['--test'], tipo: 'teste' },
  { nome: 'testes do agente do chat', pasta: 'services/agente', cmd: 'node', args: ['--test', 'test/**/*.test.ts'], tipo: 'teste', limiteMin: 12 },
  { nome: 'typecheck do agente do chat', pasta: 'services/agente', cmd: 'npx', args: ['--no-install', 'tsc', '-p', 'tsconfig.json', '--noEmit'], tipo: 'linter', limiteMin: 8 },
];

/** Linhas que mostram a falha, em poucas palavras (formato do node:test e do tsc). */
export function resumoDaFalha(saida) {
  const linhas = String(saida ?? '').split('\n');
  const chaves = linhas.filter((l) => /^\s*(not ok|# fail|✖|error TS|Error:|AssertionError)/i.test(l) || /error TS\d+/.test(l)).slice(0, 8);
  return cortar((chaves.length ? chaves : linhas.slice(-6)).map((l) => l.trim()).join(' | '), 700);
}

/** Roda a caça. `run` e `existe` entram por parâmetro para o teste. Devolve { achados, resultados, ms }. */
export async function cacarBugs({ cfg, rpc, run = rodar, existe = existsSync, comandos = COMANDOS, agora = Date.now() }) {
  const inicio = Date.now();
  const achados = [];
  const resultados = [];
  for (const c of comandos) {
    const dir = path.join(cfg.repo, c.pasta);
    if (!existe(dir)) continue;
    const r = await run(c.cmd, c.args, { cwd: dir, timeoutMs: (c.limiteMin ?? 6) * 60_000 });
    resultados.push({ nome: c.nome, ok: r.codigo === 0, codigo: r.codigo, ms: r.ms });
    if (r.codigo === 0) continue;
    const resumo = r.codigo === 124 ? `estourou o tempo (${c.limiteMin ?? 6} min)` : resumoDaFalha(r.saida + '\n' + r.erro);
    achados.push({
      check: c.tipo === 'teste' ? 'bug_teste_falhando' : 'bug_linter_falhando', gravidade: 'aviso', alvo: c.nome,
      arquivo: `${c.pasta}/`, tipo: 'bug', conserto: r.codigo === 124 ? 'nenhum' : 'spider-vps',
      detalhe: `${c.nome} falhou na caça das ${cfg.cacaHora} (código ${r.codigo}): ${resumo}`,
      causa: 'regressão em código da frota que os testes pegaram (ou teste que dependia de algo que mudou)',
      correcao: `fazer ${c.nome} voltar a passar mudando o mínimo no código ou no teste; rodar \`${c.cmd} ${c.args.join(' ')}\` em ${c.pasta} para ver a falha`,
      teste: `${c.cmd} ${c.args.join(' ')} em ${c.pasta}`,
    });
  }
  const ms = Date.now() - inicio;
  const falhou = resultados.filter((r) => !r.ok).length;
  await registrarExecucao(rpc, cfg, execucaoDeClaude({
    tipo: 'caca', achado: falhou ? 'bug_falhando' : 'caca_limpa', alvo: `${resultados.length} comando(s)`, inicio, ms, saida: null,
    resultado: falhou ? 'falhou' : 'ok',
    detalhe: resultados.map((r) => `${r.nome}: ${r.ok ? 'ok' : `FALHOU (${r.codigo})`} ${Math.round(r.ms / 1000)}s`).join('; ') || 'nada para rodar (repositório ausente)',
  }));
  const em = new Date(agora).toISOString();
  try {
    mkdirSync(cfg.pasta, { recursive: true });
    writeFileSync(path.join(cfg.pasta, 'caca.json'), JSON.stringify({ em, dia: emBrasilia(agora).dia, resultados, achados }, null, 2));
  } catch (e) { log('erro', 'não gravou caca.json', { erro: String(e?.message ?? e) }); }
  return { em, achados, resultados, ms };
}

/** O último resultado da caça (do disco). Falhas continuam valendo por 36 h ou até a próxima caça. */
export function ultimaCaca(cfg, agora = Date.now()) {
  try {
    const j = JSON.parse(readFileSync(path.join(cfg.pasta, 'caca.json'), 'utf8'));
    return { ...j, vigente: agora - Date.parse(j.em) < 36 * 3600e3 };
  } catch { return null; }
}

/** Intervalo mínimo entre duas reconferências das falhas da última caça. */
export const RECONFERE_MIN = 30;

/**
 * Reconfere SÓ os comandos que falharam na última caça (os que passaram não rodam de novo). O que passou agora sai dos achados
 * e do caca.json, e como a ronda deixa de entregá-lo, o caso do painel fecha sozinho no ciclo seguinte (sem ser visto = resolvido);
 * antes a falha ficava valendo por 36 h mesmo depois de consertada. No máximo uma reconferência a cada 30 min por falha.
 * Devolve a caça já atualizada (a mesma forma de `ultimaCaca`) e `reconferidos` com o que foi rodado.
 */
export async function reconferirCaca({ cfg, rpc, run = rodar, existe = existsSync, comandos = COMANDOS, agora = Date.now() }) {
  const j = ultimaCaca(cfg, agora);
  if (!j?.vigente || !(j.achados ?? []).length) return j ? { ...j, reconferidos: [] } : j;
  if (j.reconferidaEm && agora - Date.parse(j.reconferidaEm) < RECONFERE_MIN * 60e3) return { ...j, reconferidos: [] };
  const reconferidos = [];
  const achados = [];
  const resultados = [...(j.resultados ?? [])];
  for (const a of j.achados) {
    const c = comandos.find((x) => x.nome === a.alvo);
    const dir = c && path.join(cfg.repo, c.pasta);
    if (!c || !existe(dir)) { achados.push(a); continue; }
    const r = await run(c.cmd, c.args, { cwd: dir, timeoutMs: (c.limiteMin ?? 6) * 60_000 });
    reconferidos.push({ nome: c.nome, ok: r.codigo === 0, codigo: r.codigo, ms: r.ms });
    const i = resultados.findIndex((x) => x.nome === c.nome);
    if (i >= 0) resultados[i] = { nome: c.nome, ok: r.codigo === 0, codigo: r.codigo, ms: r.ms };
    if (r.codigo === 0) continue;
    const resumo = r.codigo === 124 ? `estourou o tempo (${c.limiteMin ?? 6} min)` : resumoDaFalha(r.saida + '\n' + r.erro);
    achados.push({ ...a, detalhe: `${c.nome} continua falhando (reconferido às ${emBrasilia(agora).hora}, código ${r.codigo}): ${resumo}` });
  }
  const atualizada = { em: j.em, dia: j.dia, resultados, achados, reconferidaEm: new Date(agora).toISOString() };
  try { writeFileSync(path.join(cfg.pasta, 'caca.json'), JSON.stringify(atualizada, null, 2)); }
  catch (e) { log('erro', 'não gravou caca.json', { erro: String(e?.message ?? e) }); }
  const resolvidos = reconferidos.filter((x) => x.ok).map((x) => x.nome);
  if (rpc) {
    await registrarExecucao(rpc, cfg, execucaoDeClaude({
      tipo: 'caca', achado: resolvidos.length ? 'bug_resolvido' : 'bug_falhando', alvo: `${reconferidos.length} comando(s) reconferido(s)`,
      inicio: agora, ms: reconferidos.reduce((t, x) => t + (x.ms ?? 0), 0), saida: null, resultado: resolvidos.length === reconferidos.length ? 'ok' : 'falhou',
      detalhe: reconferidos.map((x) => `${x.nome}: ${x.ok ? 'passa agora' : `continua falhando (${x.codigo})`}`).join('; '),
    }));
  }
  if (resolvidos.length) log('info', 'caça: falha consertada, reconferida', { resolvidos });
  return { ...atualizada, vigente: true, reconferidos };
}

/** Já passou da hora da caça (Brasília) e ainda não houve caça hoje? */
export function deveCacar(cfg, agora = Date.now()) {
  if (!cfg.caca) return false;
  const { dia, hora } = emBrasilia(agora);
  return hora >= cfg.cacaHora && ultimaCaca(cfg, agora)?.dia !== dia;
}
