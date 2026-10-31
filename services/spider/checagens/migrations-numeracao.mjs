// Incidente (30/10): duas migrations com o mesmo número de versão (320000 da Central de Comando e do Spider): o `supabase db push` quebra ou
// pula uma delas. Confere no repositório da frota se há versões repetidas.
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';

export const nome = 'migrations-numeracao';

/** Parte pura: nomes de arquivo → [[versão, arquivos]] das versões repetidas. */
export function repetidas(arquivos) {
  const por = new Map();
  for (const f of arquivos.filter((x) => /^\d{14}_.+\.sql$/.test(x))) {
    const v = f.slice(0, 14);
    por.set(v, [...(por.get(v) ?? []), f]);
  }
  return [...por.entries()].filter(([, fs]) => fs.length > 1);
}

export async function checar({ cfg }) {
  const dir = path.join(cfg.repo ?? '', 'supabase', 'migrations');
  if (!cfg.repo || !existsSync(dir)) return [];
  return repetidas(readdirSync(dir)).map(([v, fs]) => ({ gravidade: 'alerta', alvo: v, conserto: 'ia', detalhe: `a versão de migration ${v} está em ${fs.length} arquivos: ${fs.join(', ')}`,
    causa: 'duas frentes escolheram o mesmo número', correcao: 'renumerar a mais nova (ainda não aplicada) para um número livre e conferir `supabase db push --dry-run`' }));
}
