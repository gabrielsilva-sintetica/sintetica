// A ronda de auditoria: a aplicação do Spider na VPS roda a ronda a cada 5 min (`services/spider/src/ronda.mjs`, a última
// vem em `teia.ronda.em`). Na tela, o Spider dá uma volta pelos corpos nesse ritmo: a volta começa na hora da última ronda
// real e passa por todos os corpos na ordem em volta da estação. Sem ronda registrada, não há volta (fica na estação).

export const CICLO_DA_RONDA_MS = 5 * 60_000;

export interface PontoDaRonda {
  id: string;
  x: number;
  y: number;
}

/** A ordem da volta: em volta da estação, no sentido horário, a partir de quem está acima dela. Estável. */
export function ordemDaRonda<P extends PontoDaRonda>(corpos: readonly P[], estacao: { x: number; y: number }): P[] {
  const ang = (p: P) => (Math.atan2(p.y - estacao.y, p.x - estacao.x) + Math.PI * 2.5) % (Math.PI * 2);
  return [...corpos].sort((a, b) => ang(a) - ang(b) || a.id.localeCompare(b.id));
}

/**
 * Onde a ronda está agora: o corpo de destino, o anterior e quanto do caminho entre eles já andou (0 a 1).
 * `emMs` é a hora da última ronda real; null = sem ronda (devolve null).
 */
export function passoDaRonda<P extends PontoDaRonda>(ordem: readonly P[], emMs: number | null, agora: number): { de: P; para: P; k: number; volta: number } | null {
  if (emMs === null || !Number.isFinite(emMs) || ordem.length === 0) return null;
  const decorrido = Math.max(0, agora - emMs);
  const volta = Math.floor(decorrido / CICLO_DA_RONDA_MS);
  const t = ((decorrido % CICLO_DA_RONDA_MS) / CICLO_DA_RONDA_MS) * ordem.length;
  const i = Math.floor(t);
  return { de: ordem[(i + ordem.length - 1) % ordem.length]!, para: ordem[i % ordem.length]!, k: t - i, volta };
}
