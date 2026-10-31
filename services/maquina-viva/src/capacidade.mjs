// Folga da VPS antes de gerar: a máquina usa a MESMA decisão do Spider (services/spider/src/capacidade.mjs, tarefa
// `pecas-da-galaxia`): VPS com folga → gera aqui; sem folga e com VM do Colab livre → o destino é o Colab (hoje só registrado e
// avisado); sem nada → adia o ciclo e tenta no próximo. Os limiares são os padrões de ritmo do Spider (SPIDER_CARGA_DELEGAR e
// SPIDER_MEMORIA_DELEGAR), em variável, nenhum é trava. Medido em 31/10: o Real-ESRGAN na CPU com várias ampliações juntas
// deixou a carga em 4,5 por núcleo.
import fs from 'node:fs';
import os from 'node:os';
import { escolherDestino } from '../../spider/src/capacidade.mjs';

/** Carga média de 5 min por núcleo e memória realmente em uso (MemAvailable), como o Spider mede. */
export function medirMaquina(so = os, lerMeminfo = () => fs.readFileSync('/proc/meminfo', 'utf8')) {
  const nucleos = so.cpus().length || 1;
  let memoriaPct = Math.round((1 - so.freemem() / so.totalmem()) * 100);
  try {
    const m = Object.fromEntries(lerMeminfo().split('\n').map((l) => l.split(':')).filter((p) => p.length === 2).map(([k, v]) => [k, Number.parseInt(v, 10)]));
    if (m.MemTotal && m.MemAvailable) memoriaPct = Math.round((1 - m.MemAvailable / m.MemTotal) * 100);
  } catch { /* fora do Linux: vale o freemem */ }
  return { host: so.hostname(), cargaPorNucleo: Number((so.loadavg()[1] / nucleos).toFixed(2)), memoriaPct };
}

/** Decide onde rodar a produção agora: { destino: 'vps' | 'colab:<slug>' | 'adiar', motivo }. */
export function decidirOnde(maquina, compute, cfg, escolher = escolherDestino) {
  const d = escolher('pecas-da-galaxia', { maquina, compute }, { cargaDelegar: cfg.cargaAdiar, memoriaDelegar: cfg.memoriaAdiar });
  return { destino: d.destino, motivo: d.motivo };
}
