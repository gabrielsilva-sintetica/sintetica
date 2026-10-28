'use client';

// Fundo em camadas do núcleo do Vega (B8-3 e B8-4): poeira, névoa, luz volumétrica do Grok na cor do estado e as
// luzes próximas. Com movimento reduzido, a luz fica parada no pôster.
import type { VegaEstado } from '@painel/vega';
import styles from './cena.module.css';

export function FundoDoNucleo({ estado, reduzido }: { estado: VegaEstado; reduzido: boolean }) {
  const tinta = estado === 'erro' ? 'vermelho' : estado === 'esperando_voce' ? 'bronze' : 'lilas';
  return (
    <div aria-hidden="true" className={styles.fundo}>
      <picture>
        <source srcSet="/painel/vega/nucleo-poeira-1376.webp 1376w, /painel/vega/nucleo-poeira-1280.webp 1280w" type="image/webp" />
        <img src="/painel/vega/nucleo-poeira-1280.webp" alt="" loading="lazy" className={`${styles.camada} ${styles.poeira}`} />
      </picture>
      <picture>
        <source srcSet="/painel/vega/nucleo-nevoa-1376.webp 1376w, /painel/vega/nucleo-nevoa-1280.webp 1280w" type="image/webp" />
        <img src="/painel/vega/nucleo-nevoa-1280.webp" alt="" loading="lazy" className={`${styles.camada} ${styles.nevoa}`} />
      </picture>
      {reduzido ? (
        <img
          src={`/painel/vega/grok-luz-${tinta}-poster-1280.webp`}
          alt=""
          className={`${styles.camada} ${styles.luz}`}
          width={1280}
          height={720}
        />
      ) : (
        <video
          key={tinta}
          className={`${styles.camada} ${styles.luz}`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={`/painel/vega/grok-luz-${tinta}-poster-1280.webp`}
          width={1280}
          height={720}
        >
          <source src={`/painel/vega/grok-luz-${tinta}-loop-1280.webm`} type="video/webm" />
          <source src={`/painel/vega/grok-luz-${tinta}-loop-1280.mp4`} type="video/mp4" />
        </video>
      )}
      <picture>
        <source
          type="image/avif"
          srcSet="/painel/vega/nucleo-luzes-1792.avif 1792w, /painel/vega/nucleo-luzes-1280.avif 1280w"
          sizes="(max-width: 768px) 100vw, 1100px"
        />
        <img
          src="/painel/vega/nucleo-luzes-1280.webp"
          srcSet="/painel/vega/nucleo-luzes-1792.webp 1792w, /painel/vega/nucleo-luzes-1280.webp 1280w"
          sizes="(max-width: 768px) 100vw, 1100px"
          alt=""
          loading="lazy"
          className={`${styles.camada} ${styles.luzes}`}
          width={1792}
          height={1008}
        />
      </picture>
    </div>
  );
}
