'use client';

// Liga os sons de lib/sons.ts à plataforma inteira, sem cada tela precisar saber: clique em botão, link e aba;
// troca de tela; diálogo e gaveta abrindo e fechando; aviso verde e vermelho; e o que as telas pedem por
// `pedirSom` (ex.: cartão encaixando na esteira). Montado no layout raiz.

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { secaoDaRota } from '@painel/ui';
import { type SomDaPlataforma, tocarSom } from '../../lib/sons';
import { viagemAtiva } from '../../lib/viagem/barramento';

const CLICAVEL = 'button, a[href], [role="button"], [role="tab"], [role="radio"], summary, input[type="checkbox"], [role="option"]';

/** Qual som um elemento que acabou de entrar na página pede (exportado para teste). */
export function somDoElementoNovo(el: Element): SomDaPlataforma | null {
  const toast = el.matches('.s-toast') ? el : el.querySelector('.s-toast');
  if (toast) {
    const tom = toast.getAttribute('data-tom');
    return tom === 'ok' ? 'sucesso' : tom === 'danger' ? 'erro' : null;
  }
  if (el.matches('[role="dialog"]') || el.querySelector('[role="dialog"]')) return 'abrir';
  return null;
}

export function SonsDaPlataforma() {
  const rota = usePathname();
  const anterior = useRef<string | null>(null);

  useEffect(() => {
    const antes = anterior.current;
    anterior.current = rota;
    if (antes === null || viagemAtiva()) return; // a viagem entre ambientes toca os próprios sons
    // trocar de seção (Clientes → Trabalho) é um salto longo; dentro da seção, uma dobra curta
    tocarSom(secaoDaRota(antes)?.id !== secaoDaRota(rota)?.id ? 'hiperespaco' : 'dobra');
  }, [rota]);

  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      const alvo = (e.target as Element | null)?.closest?.(CLICAVEL);
      if (!alvo || (alvo as HTMLButtonElement).disabled || alvo.closest('[data-sem-som]')) return;
      const menu = alvo.matches('[role="tab"], [role="radio"], [role="option"], [aria-pressed]') || alvo.closest('.s-segmento');
      tocarSom(menu ? 'selecao' : 'clique');
    };
    const aoPedir = (e: Event) => {
      const som = (e as CustomEvent<SomDaPlataforma>).detail;
      if (som) tocarSom(som);
    };
    const observador = new MutationObserver((mudancas) => {
      for (const m of mudancas) {
        for (const no of Array.from(m.addedNodes)) {
          if (!(no instanceof Element)) continue;
          const som = somDoElementoNovo(no);
          if (som) {
            tocarSom(som);
            return;
          }
        }
        for (const no of Array.from(m.removedNodes)) {
          if (no instanceof Element && (no.matches('[role="dialog"]') || no.querySelector('[role="dialog"]'))) {
            tocarSom('fechar');
            return;
          }
        }
      }
    });
    document.addEventListener('click', aoClicar, true);
    window.addEventListener('sintetica:som', aoPedir);
    observador.observe(document.body, { childList: true, subtree: true });
    return () => {
      document.removeEventListener('click', aoClicar, true);
      window.removeEventListener('sintetica:som', aoPedir);
      observador.disconnect();
    };
  }, []);

  return null;
}
