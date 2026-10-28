'use client';

// A abertura do Vega ao abrir o site (contrato 10): o Corte, a máscara, VEGA, o monograma e a constelação até as
// pontas do A2A. Uma vez por sessão do navegador, pulável por tecla, clique ou toque; com movimento reduzido, 400 ms.
// Na tela de login ela espera: toca logo depois de entrar, porque o clique em "Entrar" é o gesto que o navegador
// exige para liberar o som do corte e da logo (sem gesto, o áudio fica mudo).
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { SpriteDeLuz } from './SpriteDeLuz';
import styles from './cena.module.css';

const VegaAbertura = dynamic(() => import('@painel/vega/abertura').then((m) => m.VegaAbertura), { ssr: false });

export function AberturaDoSite() {
  const rota = usePathname();
  if (rota?.startsWith('/login')) return null;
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
