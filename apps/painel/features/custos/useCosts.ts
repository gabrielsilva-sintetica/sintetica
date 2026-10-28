'use client';

import { useCallback, useState } from 'react';
import { buscarCustos } from './api';
import type { CostDashboardData } from './types';
import { emDemonstracao } from '../../lib/demo';
import { useResource } from '../../lib/use-resource';

/**
 * Custos por dia, camada e modelo. O fluxo ao vivo não carrega uso de LLM (não há gatilho para llm_usage),
 * então a tela atualiza ao trocar o período e no botão "Atualizar".
 */
export function useCosts(diasIniciais = 7) {
  const [dias, setDias] = useState(diasIniciais);

  const carregarDemo = useCallback(async (): Promise<CostDashboardData> => {
    if (!emDemonstracao()) throw new Error('A demonstração está desligada.');
    const { carregarDemoCustos } = await import('./demonstracao');
    return carregarDemoCustos(dias);
  }, [dias]);

  const recurso = useResource<CostDashboardData>({
    load: (signal) => buscarCustos(dias, signal),
    demo: carregarDemo,
    key: dias,
  });

  return {
    data: recurso.data,
    loading: recurso.loading,
    error: recurso.error,
    demo: recurso.demo,
    reload: recurso.reload,
    dias,
    setDias,
  };
}
