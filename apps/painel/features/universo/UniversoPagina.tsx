'use client';

// A página /universo: junta os dados que os dois ambientes usam (frota, teia, logs, casos, tarefas, carteira) e entrega ao
// Universo. `?ambiente=galaxia|spider` escolhe onde começa e `?foco=<projeto:slug | agente:slug | slug>` voa até o dado,
// igual às telas isoladas (`/?foco=` e `/spider?foco=`).
import React from 'react';
import { useSearchParams } from 'next/navigation';
import { Skeleton, rotuloDaTela } from '@painel/ui';
import { useEmDemonstracao } from '../../lib/use-demo';
import { useFrota } from '../agentes/frota/useFrota';
import { abrirConversaCom } from '../agentes/frota/FrotaPorProjeto';
import { useSpider } from '../spider/useSpider';
import { useDadosDoMapa } from '../spider/mapa/useDadosDoMapa';
import type { IdDoAmbiente } from '../../lib/universo/tipos';
import h from '../../app/(painel)/home.module.css';
import { Universo } from './Universo';

export function UniversoPagina() {
  const demo = useEmDemonstracao();
  const params = useSearchParams();
  const { frota, carregando, erro } = useFrota(!demo);
  const { teia, estado, casos, logs } = useSpider(!demo);
  const dados = useDadosDoMapa(!demo);
  const ambiente = params.get('ambiente');
  const ambienteInicial: IdDoAmbiente = ambiente === 'spider' ? 'spider' : 'galaxia';

  const falarCom = (slug: string) => {
    const a = frota?.agentes.find((x) => x.slug === slug);
    if (a && frota) abrirConversaCom(a, frota);
  };

  return (
    <div className={h.pagina}>
      <header>
        <p className={h.eyebrow}>
          [{rotuloDaTela('universo')}]<span className={h.eyebrowDim}>os ambientes criativos num só mundo</span>
        </p>
        <h1 style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>Universo</h1>
      </header>
      {frota || carregando ? (
        <Universo
          frota={frota}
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
