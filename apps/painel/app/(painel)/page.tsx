'use client';

// Página inicial: a galáxia da frota ao vivo (o sol é o Vega; os bots centrais, estações de batalha; cada projeto, um
// planeta com as estações dos bots de tarefa e os agentes em órbita), o que está acontecendo agora e a velocidade de
// execução e de entrega. O Centro de comando fica em /comando, logo depois no menu.
import React from 'react';
import Link from 'next/link';
import { Skeleton, rotuloDaTela } from '@painel/ui';
import { GalaxiaDaFrota } from '../../features/agentes/frota/GalaxiaDaFrota';
import { useFrota } from '../../features/agentes/frota/useFrota';
import { ehBot, ehCentral, type Frota } from '../../features/agentes/frota/frota-api';
import { PainelDeVelocidade } from '../../features/inicio/PainelDeVelocidade';
import { useVelocidade } from '../../features/inicio/velocidade';
import { useEmDemonstracao } from '../../lib/use-demo';
import e from '../../features/inicio/inicio.module.css';

/** O que está acontecendo agora, contado da frota real. */
function agoraNaFrota(f: Frota) {
  const trabalhando = f.agentes.filter((a) => a.status === 'busy').length;
  const vms = f.agentes.filter((a) => a.onde === 'cloud_vm' || a.onde === 'colab_vm');
  const workers = f.agentes.filter((a) => a.onde === 'browser');
  const bots = f.agentes.filter((a) => ehBot(a) && !ehCentral(a) && a.papel !== 'legacy');
  const projetos = new Set(f.agentes.map((a) => a.projeto?.slug).filter(Boolean)).size;
  return { trabalhando, vms: vms.length, vmsAtivas: vms.filter((a) => a.status === 'busy').length, workers: workers.length, bots: bots.length, projetos };
}

export default function GalaxiaInicial() {
  const demo = useEmDemonstracao();
  const { frota, carregando, erro } = useFrota(!demo);
  const velocidade = useVelocidade(7, !demo);
  const agora = frota ? agoraNaFrota(frota) : null;

  return (
    <div className={e.pagina}>
      <header className={e.topo}>
        <div>
          <p className={e.rotulo}>
            [{rotuloDaTela('galaxia')}]<span className={e.rotuloDim}>a frota ao vivo</span>
          </p>
          <h1 className={e.titulo}>A frota agora</h1>
        </div>
        {agora ? (
          <ul className={e.agora} aria-label="O que está acontecendo agora">
            <li>
              <strong>{agora.trabalhando}</strong> trabalhando
            </li>
            <li>
              <strong>{agora.projetos}</strong> projeto{agora.projetos === 1 ? '' : 's'} com agentes
            </li>
            <li>
              <strong>{agora.bots}</strong> bot{agora.bots === 1 ? '' : 's'} de tarefa
            </li>
            <li>
              <Link href="/vms">
                <strong>{agora.vms}</strong> VM{agora.vms === 1 ? '' : 's'}
                {agora.vmsAtivas ? ` · ${agora.vmsAtivas} rodando` : ''}
              </Link>
            </li>
            <li>
              <Link href="/workers">
                <strong>{agora.workers}</strong> worker{agora.workers === 1 ? '' : 's'} no navegador
              </Link>
            </li>
            <li>
              <Link href="/comando">Centro de comando →</Link>
            </li>
          </ul>
        ) : null}
      </header>

      {frota ? (
        <GalaxiaDaFrota frota={frota} />
      ) : carregando ? (
        <Skeleton height={520} />
      ) : (
        <p className={e.aviso}>A frota não respondeu agora{erro ? `: ${erro}` : ''}. Tente de novo em instantes.</p>
      )}

      <PainelDeVelocidade velocidade={velocidade.velocidade} carregando={velocidade.carregando} erro={velocidade.erro} semRota={velocidade.semRota} />
    </div>
  );
}
