'use client';

// A abertura do Vega ao abrir o site (contrato 10): o Corte, a máscara, VEGA, o monograma e a constelação até as
// pontas do A2A. Uma vez por sessão do navegador, pulável por tecla, clique ou toque; com movimento reduzido, 400 ms.
import dynamic from 'next/dynamic';
import { SpriteDeLuz } from './SpriteDeLuz';
import styles from './cena.module.css';

const VegaAbertura = dynamic(() => import('@painel/vega/abertura').then((m) => m.VegaAbertura), { ssr: false });

export function AberturaDoSite() {
  return (
    <VegaAbertura
      luzDoCorte={
        <SpriteDeLuz
          nome="gpt-sprite-rastro"
          avif={[640, 1280]}
          webp={[640, 1280]}
          largura={1280}
          altura={720}
          sizes="90vw"
          className={styles.aberturaRastro}
        />
      }
      luzDoImpacto={
        <SpriteDeLuz
          nome="gpt-sprite-lampejo"
          avif={[400, 800]}
          webp={[400]}
          largura={800}
          altura={800}
          sizes="min(70vw, 520px)"
          className={styles.aberturaLampejo}
        />
      }
    />
  );
}
