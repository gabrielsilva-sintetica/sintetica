// Mapa rota → área → famílias de estilo da trilha (pedido do Gabriel, 2026-10-31: "tudo na vibe de cada área, de cada
// página"). A família de uma faixa é o começo do id (`spider-a` → `spider`); as faixas de cada família saem de
// scripts/pecas/musica_em_lote.py. A primeira família de cada área é a dela; as seguintes são parentes que completam o
// repertório. Rota sem área própria usa o repertório geral.

export interface AreaDaTrilha {
  nome: string;
  /** rotas (prefixo do caminho) que tocam esta área; a mais específica ganha */
  rotas: string[];
  /** famílias de estilo, da mais própria à mais parente */
  familias: string[];
}

export const AREAS_DA_TRILHA: AreaDaTrilha[] = [
  { nome: 'galaxia', rotas: ['/'], familias: ['galaxia', 'nebulosa', 'viagem'] },
  { nome: 'universo', rotas: ['/universo'], familias: ['universo', 'nebulosa', 'hiperespaco', 'galaxia'] },
  { nome: 'spider', rotas: ['/spider'], familias: ['spider', 'estacao', 'carga'] },
  { nome: 'comercial', rotas: ['/clientes'], familias: ['comercial', 'bossa', 'cidade', 'cantina'] },
  { nome: 'comando', rotas: ['/comando'], familias: ['comando', 'ponte', 'hiperespaco'] },
  { nome: 'vega', rotas: ['/vega'], familias: ['vega', 'nebulosa', 'viagem'] },
  { nome: 'conversa', rotas: ['/chat', '/edwin'], familias: ['conversa', 'bossa', 'hangar'] },
  { nome: 'frota', rotas: ['/agentes', '/workers'], familias: ['frota', 'fliperama', 'hangar'] },
  { nome: 'servidor', rotas: ['/vms', '/conexoes', '/colab'], familias: ['servidor', 'estacao', 'vapor'] },
  { nome: 'turno', rotas: ['/tarefas', '/execucoes'], familias: ['turno', 'hiperespaco', 'fliperama'] },
  { nome: 'ledger', rotas: ['/custos', '/creditos', '/auditoria'], familias: ['ledger', 'vapor', 'cantina'] },
  { nome: 'arquivo', rotas: ['/continuidade', '/projetos', '/guia'], familias: ['arquivo', 'hangar', 'viagem'] },
];

/** Repertório geral: telas sem área própria (login, utilitários). */
export const AREA_GERAL: AreaDaTrilha = {
  nome: 'geral',
  rotas: [],
  familias: ['cantina', 'hangar', 'hiperespaco', 'ponte', 'fliperama', 'bossa', 'nebulosa', 'estacao', 'cidade', 'viagem', 'carga', 'vapor'],
};

/** A família de uma faixa: o começo do id, até o primeiro hífen. */
export function familiaDaFaixa(id: string): string {
  return id.split('-')[0]!;
}

/** A área de uma rota: a de rota mais específica (maior prefixo); "/" só casa com a página inicial. */
export function areaDaRota(rota: string): AreaDaTrilha {
  const caminho = rota.split('?')[0]!.replace(/\/+$/, '') || '/';
  let melhor: { area: AreaDaTrilha; tamanho: number } | null = null;
  for (const area of AREAS_DA_TRILHA) {
    for (const r of area.rotas) {
      const casa = r === '/' ? caminho === '/' : caminho === r || caminho.startsWith(`${r}/`);
      if (casa && (!melhor || r.length > melhor.tamanho)) melhor = { area, tamanho: r.length };
    }
  }
  return melhor?.area ?? AREA_GERAL;
}
