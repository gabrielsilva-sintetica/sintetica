// Apoio dos testes e2e: roda o CLI como processo separado (assíncrono: o servidor falso mora no processo do teste).
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const aqui = path.dirname(fileURLToPath(import.meta.url));
export const bin = path.resolve(aqui, '..', 'bin', 'a2a.js');

export function a2a(args, { url, input, home, extraEnv = {} }) {
  return new Promise((resolve) => {
    // o .env real de um bot (A2A_AGENT_SLUG, tokens) não pode vazar para o teste
    const herdado = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('A2A_')));
    const env = {
      ...herdado,
      A2A_SUPABASE_URL: url,
      A2A_SUPABASE_KEY: 'chave-de-teste',
      A2A_CONFIG_DIR: home,
      A2A_OUTBOX_DIR: path.join(home, 'outbox'),
      A2A_STATE_PATH: path.join(home, 'state.json'),
      ...extraEnv
    };
    const filho = spawn(process.execPath, [bin, ...args], { env, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    filho.stdout.on('data', d => { out += d; });
    filho.stderr.on('data', d => { err += d; });
    filho.on('close', (code) => {
      let json = null;
      try { json = JSON.parse(out); } catch { /* saída não é JSON */ }
      let erroJson = null;
      try { erroJson = JSON.parse(err); } catch { /* idem */ }
      resolve({ code, out, err, json, erroJson });
    });
    filho.stdin.end(input ?? '');
  });
}
