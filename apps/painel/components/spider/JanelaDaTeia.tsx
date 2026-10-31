'use client';

// A janela larga da teia (abre da estação do Spider na galáxia): o retrato do Spider por estado no topo e a teia
// completa, legível, embaixo. Esc ou o fundo fecham. Foco volta para quem abriu.
import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { HeroDoSpider } from './HeroDoSpider';
import { TeiaViva } from '../../features/spider/TeiaViva';
import { haQuanto, TEXTO_DO_ESTADO, type EstadoDoSpider, type Teia } from './spider-api';
import estilos from './spider.module.css';

export function JanelaDaTeia({ aberta, aoFechar, teia, estado }: { aberta: boolean; aoFechar: () => void; teia: Teia | null; estado: EstadoDoSpider }) {
  const fechar = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!aberta) return;
    const volta = document.activeElement as HTMLElement | null;
    fechar.current?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') aoFechar();
    };
    window.addEventListener('keydown', tecla);
    return () => {
      window.removeEventListener('keydown', tecla);
      volta?.focus?.();
    };
  }, [aberta, aoFechar]);
  if (!aberta) return null;
  return (
    <div className={estilos.janelaFundo} onMouseDown={(e) => (e.target === e.currentTarget ? aoFechar() : undefined)}>
      <section className={estilos.janela} role="dialog" aria-modal="true" aria-label="Spider: a teia dos agentes" data-estado={estado}>
        <header className={estilos.janelaTopo}>
          <HeroDoSpider altura={132} estado={estado} className={estilos.janelaHero} />
          <div className={estilos.janelaTitulo}>
            <span className={estilos.janelaRotulo}>Especialista · Teia, debugging e eficiência</span>
            <h2>Spider · a teia dos agentes</h2>
            <p>
              Interconecta a teia: vigia erros e eficiência e conserta o que o código conserta. Nós são agentes; fios mostram quem criou quem, quem
              conversou e os comandos do Vega. {teia ? `${teia.nos.length} agentes, ${teia.fios.length} fios, ${teia.presos} presos.` : ''}
            </p>
            <span className={estilos.janelaEstado} data-estado={estado}>
              {TEXTO_DO_ESTADO[estado]}
            </span>
            {teia ? (
              <span className={estilos.janelaRonda} data-ligada={teia.ronda ? 'sim' : 'nao'}>
                {teia.ronda
                  ? `Aplicação na VPS: última ronda ${haQuanto(teia.ronda.em)}`
                  : 'Aplicação na VPS: ainda não rodou'}
                {teia.cicloEm ? ` · ciclo da API ${haQuanto(teia.cicloEm)}` : ''}
              </span>
            ) : null}
          </div>
          <button ref={fechar} type="button" className={estilos.janelaFechar} onClick={aoFechar} aria-label="Fechar a teia">
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <TeiaViva teia={teia} estado={estado} />
      </section>
    </div>
  );
}
