// Higiene do próprio modo conserto: worktree de `spider/*` esquecida (conserto interrompido no meio) ocupa disco e prende a branch.
// Só informa (o Spider remove a worktree ao terminar cada conserto; se sobrou, houve interrupção).
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

export const nome = 'worktrees-de-conserto';

export async function checar({ cfg }) {
  if (!cfg.consertoDir || !existsSync(cfg.consertoDir)) return [];
  const velhas = readdirSync(cfg.consertoDir).filter((d) => Date.now() - statSync(path.join(cfg.consertoDir, d)).mtimeMs > 3 * 3600e3);
  return velhas.length ? [{ gravidade: 'info', alvo: cfg.consertoDir, conserto: 'nenhum', detalhe: `${velhas.length} worktree(s) de conserto parada(s) há mais de 3 h: ${velhas.join(', ')}`,
    causa: 'conserto interrompido (reinício da VPS ou estouro de tempo)', correcao: 'git worktree remove --force <pasta> e deixar o auditor tentar de novo' }] : [];
}
