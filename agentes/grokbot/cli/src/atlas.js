// Acordar o Atlas (Fly `sintetica-atlas`, que dorme sem uso): todo comando da CLI chama o /healthz dele (regra do Gabriel,
// 03/11: toda execução de qualquer agente acorda o Atlas). Um processo filho solto faz a chamada, então o comando nunca espera
// nem morre junto com ela; no máximo uma chamada por minuto por máquina. Desliga com A2A_ATLAS_URL vazio ou A2A_SEM_ATLAS=1.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const ATLAS_URL_PADRAO = 'https://sintetica-atlas.fly.dev';
const INTERVALO_MS = 60_000;

export function acordarAtlas(env = process.env, agora = Date.now, lancar = spawn) {
  const url = (env.A2A_ATLAS_URL ?? ATLAS_URL_PADRAO).replace(/\/+$/, '');
  if (!url || env.A2A_SEM_ATLAS === '1' || env.NODE_TEST_CONTEXT) return false;
  const marca = path.join(env.A2A_ATLAS_MARCA_DIR || os.tmpdir(), 'a2a-atlas-acordado');
  try {
    if (agora() - fs.statSync(marca).mtimeMs < INTERVALO_MS) return false;
  } catch { /* primeira vez */ }
  try {
    fs.writeFileSync(marca, String(agora()));
    const filho = lancar(process.execPath, ['-e', `fetch(${JSON.stringify(`${url}/healthz`)},{signal:AbortSignal.timeout(8000)}).catch(()=>{})`], { detached: true, stdio: 'ignore', windowsHide: true });
    filho.unref();
    return true;
  } catch {
    return false;
  }
}
