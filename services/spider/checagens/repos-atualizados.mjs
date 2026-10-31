// Incidente: o `atualizar-repos.timer` (git pull a cada 10 min) parar e a VPS rodar o Spider, o painel e os testes em árvore velha
// (o mesmo defeito do "deploy a partir de árvore velha" do playbook). Mede a idade do FETCH_HEAD do repositório da frota.
import { existsSync, statSync } from 'node:fs';
import path from 'node:path';

export const nome = 'repos-atualizados';

/** Parte pura: minutos desde o último fetch → achado ou null. */
export function avaliar(minutos, limite = 45) {
  if (minutos === null || minutos < limite) return null;
  return { gravidade: 'aviso', alvo: 'atualizar-repos', conserto: 'ia', detalhe: `o repositório da frota não faz fetch há ${Math.round(minutos)} min (o timer roda a cada 10)`,
    causa: 'atualizar-repos.timer parado ou o git pull --ff-only falhando (divergência local)', correcao: 'systemctl --user status atualizar-repos.service; git -C <repo> status; git pull --ff-only' };
}

export async function checar({ cfg }) {
  const f = path.join(cfg.repo ?? '', '.git', 'FETCH_HEAD');
  if (!cfg.repo || !existsSync(f)) return [];
  const a = avaliar((Date.now() - statSync(f).mtimeMs) / 60000);
  return a ? [a] : [];
}
