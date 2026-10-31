'use client';

// A página /universo: junta os dados que os dois ambientes usam (frota, teia, logs, casos, tarefas, carteira) e entrega ao
// Universo. `?ambiente=galaxia|spider|comercial` escolhe onde começa e `?foco=<projeto:slug | agente:slug | slug>` voa até o dado,
// igual às telas isoladas (`/?foco=` e `/spider?foco=`).
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Skeleton } from '@painel/ui';
import { useEmDemonstracao } from '../../lib/use-demo';
import { useFrota } from '../agentes/frota/useFrota';
import { abrirConversaCom } from '../agentes/frota/FrotaPorProjeto';
import { useSpider } from '../spider/useSpider';
import { useDadosDoMapa } from '../spider/mapa/useDadosDoMapa';
import type { IdDoAmbiente } from '../../lib/universo/tipos';
import h from '../../app/(painel)/home.module.css';
import { useCartaComercial } from '../clientes/comercial/useCartaComercial';
import type { Formato } from '../clientes/comercial/carta';
import { Universo } from './Universo';

/** O mesmo corte da tela do Comercial: retrato no celular e em tela alta. */
function useFormatoDaCarta(): Formato {
  const [retrato, setRetrato] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(max-width: 640px), (orientation: portrait) and (max-width: 1024px)');
    const aplicar = () => setRetrato(mq.matches);
    aplicar();
    mq.addEventListener('change', aplicar);
    return () => mq.removeEventListener('change', aplicar);
  }, []);
  return retrato ? 'retrato' : 'paisagem';
}

export function UniversoPagina() {
  const demo = useEmDemonstracao();
  const params = useSearchParams();
  const { frota, carregando, erro } = useFrota(!demo);
  const { teia, estado, casos, logs } = useSpider(!demo);
  const dados = useDadosDoMapa(!demo);
  const { metricas, carta, mundo, porEmpresa, canalGeral } = useCartaComercial(useFormatoDaCarta());
  const comercial = carta && mundo && metricas ? { carta, etapas: metricas.etapas, mundo, interacoes: porEmpresa, canalGeral } : null;
  const ambiente = params.get('ambiente');
  const ambienteInicial: IdDoAmbiente = ambiente === 'spider' || ambiente === 'comercial' ? ambiente : 'galaxia';

  const falarCom = (slug: string) => {
    const a = frota?.agentes.find((x) => x.slug === slug);
    if (a && frota) abrirConversaCom(a, frota);
  };

  return (
    <div className={h.pagina}>
      <header>
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Universo</h1>
      </header>
      {frota || carregando ? (
        <Universo
          frota={frota}
          comercial={comercial}
          spider={{ teia, estado, logs: logs.dados, casos: casos.dados, tarefas: dados.tarefas, empresas: dados.empresas }}
          aoFalarCom={falarCom}
          ambienteInicial={ambienteInicial}
          focoInicial={params.get('foco')}
        />
      ) : (
        <p>A frota não respondeu agora{erro ? `: ${erro}` : ''}. Tente de novo em instantes.</p>
      )}
      {carregando && !frota ? <Skeleton height={520} /> : null}
    </div>
  );
}
