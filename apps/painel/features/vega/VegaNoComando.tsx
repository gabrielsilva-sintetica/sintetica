'use client';

// O Vega no topo do Centro de comando: o núcleo com as pontas reais do A2A (agentes do GET agents), reagindo ao
// fluxo ao vivo pelo VegaProvider do layout. Sem agente cadastrado, a órbita fica vazia (sem ponta de exemplo).
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { VegaCarregando, VegaLockup, VegaFala, useVega, type PontaA2AView } from '@painel/vega';
import type { CentroAgente } from '../comando/types';
import { FundoDoNucleo } from './FundoDoNucleo';
import styles from './cena.module.css';

const VegaNucleo = dynamic(() => import('@painel/vega/nucleo').then((m) => m.VegaNucleo), {
  ssr: false,
  loading: () => (
    <div
      style={{
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 'var(--radius-lg, 18px)',
        background: 'radial-gradient(ellipse at center, #0b0b10 0%, #000 70%)',
        border: '1px solid var(--border-color, rgba(255,255,255,0.08))',
      }}
    >
      <VegaCarregando tamanho={40} mensagem="Vega preparando a cena…" />
    </div>
  ),
});

const ORDEM: Record<CentroAgente['status'], number> = { running: 0, error: 1, idle: 2, offline: 3 };
const ROTULO: Record<CentroAgente['status'], string> = {
  running: 'em execução',
  error: 'com erro',
  idle: 'conectado',
  offline: 'offline',
};

function paraPontas(agentes: readonly CentroAgente[]): PontaA2AView[] {
  return [...agentes]
    .sort((a, b) => ORDEM[a.status] - ORDEM[b.status])
    .map((a) => ({
      id: a.slug,
      nome: a.nome,
      papel: a.host ?? a.conta ?? 'agente',
      estado: a.status === 'running' ? 'working' : a.status === 'error' ? 'error' : 'idle',
      ultimoBatimento: ROTULO[a.status],
    }));
}

export function VegaNoComando({ agentes }: { agentes: readonly CentroAgente[] }) {
  const vega = useVega();
  return (
    <section className={styles.vegaCartao} aria-labelledby="heading-vega">
      <div className={styles.vegaCabecalho}>
        <div className={styles.vegaIdentidade}>
          <h2 id="heading-vega" style={{ margin: 0 }}>
            <VegaLockup tamanhoMascara={26} />
          </h2>
          <span className={styles.vegaLinha}>
            <VegaFala />
          </span>
        </div>
        <Link href="/vega" className={styles.vegaLink}>
          Abrir o Vega →
        </Link>
      </div>
      <VegaNucleo
        modo={vega.modo}
        estado={vega.estado}
        fala={vega.fala?.texto}
        pontas={paraPontas(agentes)}
        fundoDecorativo={<FundoDoNucleo estado={vega.estado} reduzido={vega.reduzido} />}
      />
    </section>
  );
}
