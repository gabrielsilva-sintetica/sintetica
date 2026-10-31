// "Aproximar": o corpo que o zoom trouxe para perto do centro da tela ganha o painel e o rádio sem precisar clicar.
//  - com zoom alto (a partir de 0,9×): a aranha, o agente ou a tarefa mais perto do centro, dentro de um raio na tela;
//  - com zoom médio (a partir de 0,1×): o menor cluster (projeto ou empresa) que contém o centro.
// Conta pura, sem DOM.
import type { Aranha } from './aranhas';
import { paraMundo, paraTela, type Camera } from './camera';
import { tamanhoDaAranha } from './desenho';
import type { Alvo, Mundo } from './mundo';

export const ZOOM_DOS_CORPOS = 0.9;
export const ZOOM_DAS_TAREFAS = 1.8;
export const ZOOM_DOS_CLUSTERS = 0.1;

export function alvoNoCentro(m: Mundo, aranhas: Iterable<Aranha>, cam: Camera, w: number, h: number, comTarefas = true): Alvo | null {
  const z = cam.zoom;
  const raio = 0.24 * Math.min(w, h);
  const cx = w / 2;
  const cy = h / 2;
  if (z >= ZOOM_DOS_CORPOS) {
    let melhor: { alvo: Alvo; folga: number } | null = null;
    const tenta = (alvo: Alvo, x: number, y: number, tamanho: number) => {
      const s = paraTela(cam, { x, y }, w, h);
      const folga = Math.hypot(s.x - cx, s.y - cy) - tamanho;
      if (folga <= raio && (!melhor || folga < melhor.folga)) melhor = { alvo, folga };
    };
    for (const a of aranhas) tenta({ tipo: 'aranha', id: a.id }, a.x, a.y, tamanhoDaAranha(a, z) * 0.6);
    for (const n of m.nos.values()) tenta({ tipo: 'no', id: n.id }, n.x, n.y, n.rm * z * 1.5);
    if (comTarefas && z >= ZOOM_DAS_TAREFAS) for (const t of m.tarefas.values()) tenta({ tipo: 'tarefa', id: t.id }, t.x, t.y, t.r * z + 8);
    if (melhor) return (melhor as { alvo: Alvo }).alvo;
  }
  if (z >= ZOOM_DOS_CLUSTERS) {
    const c0 = paraMundo(cam, { x: cx, y: cy }, w, h);
    // a estação do Spider, no fim da teia
    if (Math.hypot(m.estacao.x - c0.x, m.estacao.y - c0.y) <= m.estacao.r * 1.3) return { tipo: 'estacao', id: 'spider' };
    let menor: { id: string; r: number } | null = null;
    for (const c of m.clusters.values()) {
      if (c.tipo === 'frota') continue;
      if (Math.hypot(c.x - c0.x, c.y - c0.y) <= c.r && (!menor || c.r < menor.r)) menor = { id: c.id, r: c.r };
    }
    if (menor) return { tipo: 'cluster', id: (menor as { id: string }).id };
  }
  return null;
}
