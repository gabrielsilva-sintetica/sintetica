// Incidente (playbook `fly-unauthorized`): FLY_API_TOKEN exportado no ambiente quebra o login do flyctl (token de app não lista apps) e
// derruba o deploy. Confere o ambiente do Spider e os arquivos de perfil do usuário. Só informa a presença do NOME, nunca o valor.
import { existsSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const nome = 'fly-token-no-ambiente';

/** Parte pura: o texto de um arquivo de perfil → true se exporta FLY_API_TOKEN (fora de comentário). */
export function exportaToken(texto) {
  return String(texto ?? '').split('\n').some((l) => /^\s*(export\s+)?FLY_API_TOKEN=/.test(l));
}

export async function checar() {
  const onde = [];
  if (process.env.FLY_API_TOKEN) onde.push('ambiente do Spider');
  for (const f of ['.bashrc', '.profile', '.bash_profile', '.zshrc']) {
    const p = path.join(os.homedir(), f);
    if (existsSync(p) && exportaToken(readFileSync(p, 'utf8'))) onde.push(`~/${f}`);
  }
  return onde.length ? [{ gravidade: 'aviso', alvo: 'FLY_API_TOKEN', conserto: 'ia', detalhe: `FLY_API_TOKEN está definido em: ${onde.join(', ')}`,
    causa: 'token de app exportado: o flyctl usa ele no lugar do login e não consegue listar apps (unauthorized)', correcao: 'unset FLY_API_TOKEN e tirar a linha do perfil; usar o login do flyctl' }] : [];
}
