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
export function rodarClaude(cfg, { prompt, repo, modelo, esforco, retomar, novaSessao, motor = 'claude', voltas, cwd, ferramentas }) {
  const sid = retomar || novaSessao || randomUUID();
  let bin;
  let args;
  if (motor === 'agy') {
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
    const filho = spawn(bin, [...(cfg.claudePrefixo || []), ...args], { cwd: cwd || pastaDoRepo(cfg, repo), stdio: ['pipe', 'pipe', 'pipe'], env: process.env });
    let out = '';
    let err = '';
    let estourou = false;
    const t = setTimeout(() => {
      estourou = true;
      filho.kill('SIGTERM');
      setTimeout(() => filho.kill('SIGKILL'), 10_000).unref();
    }, cfg.timeoutMin * 60_000);
    filho.stdout.on('data', (d) => { out += d; });
    filho.stderr.on('data', (d) => { err += d; });
    filho.on('error', (e) => { clearTimeout(t); resolve({ ok: false, erro: `não abriu ${motor}: ${e.message}`, sessao: sid }); });
    filho.on('close', (codigo) => {
      clearTimeout(t);
      if (estourou) return resolve({ ok: false, erro: `timeout de ${cfg.timeoutMin} min`, sessao: sid, parcial: out.slice(-4000) });
      const s = lerSaida(out);
      const vazia = codigo === 0 && !s.erro && !String(s.result ?? '').trim();
      if (vazia) s.erro = `${motor} terminou sem saída`;
      const falhou = codigo !== 0 || s.erro;
      resolve({ ...s, ok: !falhou, sessao: s.sessao || sid, erro: falhou ? s.erro || err.trim().slice(-1500) || `saiu com código ${codigo}` : null });
    });
    filho.stdin.on('error', () => {});
    filho.stdin.end(motor === 'agy' ? '' : prompt);
  });
}
