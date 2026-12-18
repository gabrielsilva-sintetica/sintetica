// Roda `claude -p` (assinatura, sem token de API) ou `agy -p` (Antigravity) na pasta do repositório alvo.
// O prompt do Claude vai pela entrada padrão; o do agy, como argumento.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

export function pastaDoRepo(cfg, repo) {
  return path.join(cfg.reposDir, repo === 'aprendizado-frontend' ? 'aprendizado-frontend' : 'sintetica');
}

/** Interpreta a saída `--output-format json` do Claude Code (um objeto ou lista de eventos) e a do agy (`response`). */
export function lerSaida(texto) {
  let v;
  try { v = JSON.parse(texto); } catch { return { result: texto.trim(), erro: null }; }
  const fim = Array.isArray(v) ? [...v].reverse().find((e) => e && e.type === 'result') ?? v.at(-1) : v;
  if (!fim || typeof fim !== 'object') return { result: String(texto).trim(), erro: null };
  const u = fim.usage || {};
  if (u.inputTokens !== undefined || u.outputTokens !== undefined) {
    // CLI do Cursor (`agent -p --output-format json`): { is_error, result, session_id, duration_ms, usage: {inputTokens, outputTokens, cacheReadTokens} }
    return {
      result: typeof fim.result === 'string' ? fim.result : '',
      erro: fim.is_error ? String(fim.result || fim.subtype || 'erro do Cursor') : null,
      sessao: fim.session_id || null,
      custo: 0,
      duracaoMs: Number(fim.duration_ms) || null,
      voltas: 0,
      tokensEntrada: (u.inputTokens || 0) + (u.cacheReadTokens || 0) + (u.cacheWriteTokens || 0),
      tokensSaida: u.outputTokens || 0,
      modelo: null,
    };
  }
  if (typeof fim.response === 'string') {
    // agy: { conversation_id, status, response, duration_seconds, num_turns, usage: {input_tokens, output_tokens, cache_read_tokens} }
    // SUCCESS com resposta vazia acontece quando o agy nega uma ferramenta sem poder perguntar (`denied_actions`): é erro.
    const negadas = Array.isArray(fim.denied_actions) ? fim.denied_actions.map((a) => a?.display_name || a?.action).filter(Boolean) : [];
    const falhou = (fim.status && fim.status !== 'SUCCESS') || negadas.length > 0 || !fim.response.trim();
    const motivo = negadas.length ? `agy negou ${negadas.join(', ')} (sem regra em permissions.allow)` : !fim.response.trim() ? 'agy terminou sem resposta' : fim.response || fim.status;
    return {
      result: fim.response,
      erro: falhou ? String(motivo) : null,
      sessao: fim.conversation_id || null,
      custo: 0,
      duracaoMs: Number(fim.duration_seconds) ? Math.round(fim.duration_seconds * 1000) : null,
      voltas: Number(fim.num_turns) || 0,
      tokensEntrada: (u.input_tokens || 0) + (u.cache_read_tokens || 0),
      tokensSaida: u.output_tokens || 0,
      modelo: null,
    };
  }
  return {
    result: typeof fim.result === 'string' ? fim.result : JSON.stringify(fim.result ?? ''),
    erro: fim.is_error ? String(fim.result || fim.subtype || 'erro do Claude Code') : null,
    sessao: fim.session_id || null,
    custo: Number(fim.total_cost_usd) || 0,
    duracaoMs: Number(fim.duration_ms) || null,
    voltas: Number(fim.num_turns) || 0,
    tokensEntrada: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
    tokensSaida: u.output_tokens || 0,
    modelo: fim.modelUsage ? Object.keys(fim.modelUsage)[0] : null,
  };
}

/** O limite da assinatura (ou do provedor) foi atingido: o executor espera e tenta de novo, sem cair para a API. */
export function ehLimite(erro) {
  return /usage limit|rate.?limit|limit reached|quota|too many requests|\b429\b|overloaded|limite de uso/i.test(erro || '');
}

/**
 * Executa uma vez. `retomar` = sessão anterior (--resume); `novaSessao` = id da sessão a criar (--session-id).
 * `motor`: 'claude' (padrão) ou 'agy'. `voltas` = --max-turns. `cwd` e `ferramentas` mudam por tipo.
 * Timeout: SIGTERM e, 10 s depois, SIGKILL. Devolve `{ ok, ...saida, sessao }`.
 */
export function rodarClaude(cfg, { prompt, repo, modelo, esforco, retomar, novaSessao, motor = 'claude', voltas, cwd, ferramentas, modo, chave }) {
  const sid = retomar || novaSessao || randomUUID();
  let bin;
  let args;
  if (motor === 'cursor') {
    // --trust e --force: sem tela, o agent pede confirmação de pasta e de comando (permissões sempre liberadas, ordem do Gabriel)
    bin = cfg.cursorBin;
    args = ['-p', '--trust', '--output-format', 'json'];
    if (modo === 'ask' || modo === 'plan') args.push('--mode', modo);
    else args.push('--force');
    if (modelo) args.push('--model', modelo);
    if (retomar) args.push('--resume', retomar);
    args.push(prompt);
  } else if (motor === 'agy') {
    bin = cfg.agyBin;
    const ajustes = { permissions: { allow: (cfg.agyComandos || []).map((c) => `command(${c})`) } };
    if (cfg.agyPermissao) ajustes.toolPermission = cfg.agyPermissao;
    args = ['-p', prompt, '--output-format', 'json', '--settings', JSON.stringify(ajustes)];
    if (modelo) args.push('--model', modelo);
    if (retomar) args.push('--conversation', retomar); // o agy 1.4 não tem --resume
    if (cwd) args.push('--add-dir', cwd);
  } else {
    bin = cfg.claudeBin;
    args = ['-p', '--output-format', 'json', '--allowedTools', ferramentas || cfg.ferramentas, ...cfg.claudeArgsExtras];
    if (modelo) args.push('--model', modelo);
    if (esforco) args.push('--effort', esforco);
    if (voltas) args.push('--max-turns', String(voltas));
    args.push(retomar ? '--resume' : '--session-id', sid);
  }
  return new Promise((resolve) => {
    const ambiente = { ...process.env };
    if (motor === 'cursor') {
      // CURSOR_AUTH_TOKEN (login do Origin) só vale para a CLI `origin`: com ele o agent recusa (permission_denied)
      delete ambiente.CURSOR_AUTH_TOKEN;
      if (chave) ambiente.CURSOR_API_KEY = chave; else delete ambiente.CURSOR_API_KEY;
    }
    const limiteMin = motor === 'cursor' ? cfg.cursorTimeoutMin || cfg.timeoutMin : cfg.timeoutMin;
    const filho = spawn(bin, [...(cfg.claudePrefixo || []), ...args], { cwd: cwd || pastaDoRepo(cfg, repo), stdio: ['pipe', 'pipe', 'pipe'], env: ambiente });
    let out = '';
    let err = '';
    let estourou = false;
    const t = setTimeout(() => {
      estourou = true;
      filho.kill('SIGTERM');
      setTimeout(() => filho.kill('SIGKILL'), 10_000).unref();
    }, limiteMin * 60_000);
    filho.stdout.on('data', (d) => { out += d; });
    filho.stderr.on('data', (d) => { err += d; });
    filho.on('error', (e) => { clearTimeout(t); resolve({ ok: false, erro: `não abriu ${motor}: ${e.message}`, sessao: sid }); });
    filho.on('close', (codigo) => {
      clearTimeout(t);
      if (estourou) return resolve({ ok: false, erro: `timeout de ${limiteMin} min`, sessao: sid, parcial: out.slice(-4000) });
      const s = lerSaida(out);
      const vazia = codigo === 0 && !s.erro && !String(s.result ?? '').trim();
      if (vazia) s.erro = `${motor} terminou sem saída`;
      const falhou = codigo !== 0 || s.erro;
      resolve({ ...s, ok: !falhou, sessao: s.sessao || sid, erro: falhou ? s.erro || err.trim().slice(-1500) || `saiu com código ${codigo}` : null });
    });
    filho.stdin.on('error', () => {});
    filho.stdin.end(motor === 'agy' || motor === 'cursor' ? '' : prompt);
  });
}

/** Limite da conta do Cursor ("Weekly usage limit reached"), chave ruim ou plano: a próxima conta assume. */
export function cursorRecusou(erro) {
  return /usage limit|ActionRequired|api key is invalid|unauthorized|permission_denied|payment|credits|\b40[123]\b|\b429\b|not logged in|authentication/i.test(erro || '');
}

/** Contas do Cursor que recusaram, com a hora em que voltam a ser tentadas (a recusa por limite dura dias: não gasta 8 a 37 s por pedido). */
export const contasDeMolho = new Map();

/** Motor `cursor`: tenta cada conta (cursor-2 pelo login ou chave, cursor-1 pela chave); a que recusa fica de molho por
 *  `cursorMolhoMin` e os próximos pedidos vão direto para a seguinte. Se todas estão de molho, tenta todas de novo. */
export async function rodarCursor(cfg, params) {
  const todas = cfg.cursorContas?.length ? cfg.cursorContas : [{ rotulo: 'cursor-2', chave: '' }];
  const agora = Date.now();
  const livres = todas.filter((x) => (contasDeMolho.get(x.rotulo) || 0) <= agora);
  const contas = livres.length ? livres : todas;
  let r = null;
  const recusas = [];
  for (const conta of contas) {
    r = await rodarClaude(cfg, { ...params, motor: 'cursor', chave: conta.chave });
    if (r.ok) { contasDeMolho.delete(conta.rotulo); return { ...r, conta: conta.rotulo, modelo: `${params.modelo} (${conta.rotulo})` }; }
    recusas.push(`${conta.rotulo}: ${String(r.erro).slice(0, 120)}`);
    if (!cursorRecusou(r.erro)) break;
    contasDeMolho.set(conta.rotulo, Date.now() + (cfg.cursorMolhoMin ?? 30) * 60_000);
  }
  return { ...r, ok: false, erro: `cursor: ${recusas.join(' | ')}`, recusas };
}
