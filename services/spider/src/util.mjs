// Utilidades pequenas: log em linhas JSON, tempo em Brasília, pausa, hash curto, cliente RPC do schema `painel`.
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';

/** Uma linha JSON por evento (o systemd e o Docker guardam; `journalctl -u spider -f`). */
export function log(nivel, mensagem, extra = {}) {
  const linha = JSON.stringify({ t: new Date().toISOString(), nivel, msg: mensagem, ...extra });
  (nivel === 'erro' ? process.stderr : process.stdout).write(linha + '\n');
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Minutos entre um instante (texto ISO ou número) e `agora`; null se faltar. */
export function minutosDesde(instante, agora = Date.now()) {
  if (!instante) return null;
  const t = typeof instante === 'number' ? instante : Date.parse(instante);
  return Number.isFinite(t) ? (agora - t) / 60000 : null;
}

export function hashCurto(texto) {
  return createHash('sha1').update(String(texto)).digest('hex').slice(0, 8);
}

/** Data e hora de Brasília (UTC−3, sem horário de verão) a partir de um instante. */
export function emBrasilia(instante = Date.now()) {
  const d = new Date((typeof instante === 'number' ? instante : Date.parse(instante)) - 3 * 3600e3);
  const dois = (n) => String(n).padStart(2, '0');
  return { dia: `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())}`, hora: `${dois(d.getUTCHours())}:${dois(d.getUTCMinutes())}` };
}

export function cortar(texto, n) {
  const t = String(texto ?? '');
  return t.length > n ? `${t.slice(0, n - 1)}…` : t;
}

/**
 * Cliente RPC do schema `painel` (a porta de máquina: as tabelas só se leem por função). Corpo = parâmetros nomeados da
 * função (as que recebem um objeto usam `{ p: {...} }`). Erros viram `Error` com `.status` e `.codigo`.
 */
export function criarRpc(cfg, fetchImpl = fetch) {
  return async function rpc(funcao, corpo = {}) {
    if (!cfg.supabaseUrl || !cfg.supabaseKey) throw new Error('Faltam A2A_SUPABASE_URL e A2A_SUPABASE_KEY.');
    const r = await fetchImpl(`${String(cfg.supabaseUrl).replace(/\/+$/, '')}/rest/v1/rpc/${funcao}`, {
      method: 'POST',
      headers: { apikey: cfg.supabaseKey, Authorization: `Bearer ${cfg.supabaseKey}`, 'Content-Type': 'application/json', 'Content-Profile': 'painel', 'Accept-Profile': 'painel' },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(60_000),
    });
    const texto = await r.text();
    let dados;
    try { dados = texto ? JSON.parse(texto) : null; } catch { dados = texto; }
    if (!r.ok) {
      const e = new Error(`RPC ${funcao} respondeu ${r.status}: ${typeof dados === 'object' && dados ? dados.message ?? JSON.stringify(dados) : dados}`);
      e.status = r.status;
      e.codigo = typeof dados === 'object' && dados ? dados.code : undefined;
      throw e;
    }
    return dados;
  };
}

/** Roda um programa sem shell e devolve { codigo, saida, erro, ms } (nunca rejeita; estouro de tempo vira codigo 124). */
export function rodar(cmd, args = [], { cwd, timeoutMs = 120_000, env, entrada } = {}) {
  return new Promise((resolve) => {
    const inicio = Date.now();
    const filho = execFile(cmd, args, { cwd, timeout: timeoutMs, env: env ?? process.env, maxBuffer: 32 * 1024 * 1024, windowsHide: true }, (e, saida, erro) => {
      const codigo = e ? (e.killed ? 124 : typeof e.code === 'number' ? e.code : 1) : 0;
      resolve({ codigo, saida: String(saida ?? ''), erro: String(erro ?? (e && !e.killed ? e.message : '')), ms: Date.now() - inicio });
    });
    if (entrada !== undefined) { filho.stdin?.end(entrada); }
  });
}

/** Texto seguro para nome de branch e de arquivo. */
export function slugar(texto, max = 48) {
  return String(texto ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, max) || 'achado';
}
