import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const content = fs.readFileSync(filePath, 'utf-8');
  const env = {};
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    env[key] = val;
  }
  return env;
}

export function getConfig() {
  const homeDir = os.homedir();
  const defaultA2ADir = process.env.A2A_CONFIG_DIR || path.join(homeDir, '.a2a');
  const envFilePath = path.join(defaultA2ADir, 'env');
  const fileEnv = loadEnvFile(envFilePath);

  const supabaseUrl = process.env.A2A_SUPABASE_URL || fileEnv.A2A_SUPABASE_URL || '';
  const supabaseKey = process.env.A2A_SUPABASE_KEY || fileEnv.A2A_SUPABASE_KEY || '';
  const apiUrl = process.env.A2A_API_URL || fileEnv.A2A_API_URL || '';
  const agentToken = process.env.A2A_AGENT_TOKEN || fileEnv.A2A_AGENT_TOKEN || '';
  const agentSlug = process.env.A2A_AGENT_SLUG || fileEnv.A2A_AGENT_SLUG || 'grok-bot-1';
  const outboxDir = process.env.A2A_OUTBOX_DIR || path.join(defaultA2ADir, 'outbox');
  // Cursor de comandos por bot: os bots da frota dividem a mesma máquina e o mesmo ~/.a2a; um state.json único
  // fazia um bot pular os comandos dos outros (achado do VEGA Chat em 2026-10-30).
  const statePath = process.env.A2A_STATE_PATH || path.join(defaultA2ADir, `state.${agentSlug}.json`);

  return {
    supabaseUrl: supabaseUrl.replace(/\/+$/, ''),
    supabaseKey,
    apiUrl: apiUrl.replace(/\/+$/, ''),
    agentToken,
    agentSlug,
    outboxDir,
    statePath,
    configDir: defaultA2ADir
  };
}
