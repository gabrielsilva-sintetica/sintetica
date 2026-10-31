// Roda `claude -p` na pasta do repositório alvo (assinatura, sem token de API). O prompt vai pela entrada padrão.
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

export function pastaDoRepo(cfg, repo) {
  return path.join(cfg.reposDir, repo === 'aprendizado-frontend' ? 'aprendizado-frontend' : 'sintetica');
}

/** Interpreta a saída `--output-format json` do Claude Code (um objeto ou, em versões novas, uma lista de eventos). */
export function lerSaida(texto) {
  let v;
  try { v = JSON.parse(texto); } catch { return { result: texto.trim(), erro: null }; }
  const fim = Array.isArray(v) ? [...v].reverse().find((e) => e && e.type === 'result') ?? v.at(-1) : v;
  if (!fim || typeof fim !== 'object') return { result: String(texto).trim(), erro: null };
  const u = fim.usage || {};
  return {
    result: typeof fim.result === 'string' ? fim.result : JSON.stringify(fim.result ?? ''),
    erro: fim.is_error ? String(fim.result || fim.subtype || 'erro do Claude Code') : null,
    sessao: fim.session_id || null,
    custo: Number(fim.total_cost_usd) || 0,
    duracaoMs: Number(fim.duration_ms) || null,
    tokensEntrada: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0),
    tokensSaida: u.output_tokens || 0,
    modelo: fim.modelUsage ? Object.keys(fim.modelUsage)[0] : null,
  };
}

/**
 * Executa uma vez. `retomar` = sessão de uma tentativa anterior (--resume). Devolve `{ ok, ...saida, sessao }`.
 * Timeout: SIGTERM e, 10 s depois, SIGKILL.
 */
export function rodarClaude(cfg, { prompt, repo, modelo, retomar }) {
  const sid = retomar || randomUUID();
  const args = ['-p', '--output-format', 'json', '--allowedTools', cfg.ferramentas, ...cfg.claudeArgsExtras];
  if (modelo) args.push('--model', modelo);
  args.push(retomar ? '--resume' : '--session-id', sid);
  return new Promise((resolve) => {
    const filho = spawn(cfg.claudeBin, [...(cfg.claudePrefixo || []), ...args], { cwd: pastaDoRepo(cfg, repo), stdio: ['pipe', 'pipe', 'pipe'], env: process.env });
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
    filho.on('error', (e) => { clearTimeout(t); resolve({ ok: false, erro: `não abriu o Claude Code: ${e.message}`, sessao: sid }); });
    filho.on('close', (codigo) => {
      clearTimeout(t);
      if (estourou) return resolve({ ok: false, erro: `timeout de ${cfg.timeoutMin} min`, sessao: sid, parcial: out.slice(-4000) });
      const s = lerSaida(out);
      const falhou = codigo !== 0 || s.erro;
      resolve({ ...s, ok: !falhou, sessao: s.sessao || sid, erro: falhou ? s.erro || err.trim().slice(-1500) || `saiu com código ${codigo}` : null });
    });
    filho.stdin.on('error', () => {});
    filho.stdin.end(prompt);
  });
}
