'use client';

// O balão de rádio da carta: quem fala (a empresa focada ou o canal geral), preso ao corpo dela e seguindo a câmera a cada quadro.
// Mesma cadeia de som e mesma frequência do rádio da galáxia (lib/radio.ts).

import React, { useEffect, useRef, useState } from 'react';
import { Radio } from 'lucide-react';
import { tocarTransmissao, type Reproducao, type Transmissao } from '../../../lib/radio';
import estilos from './comercial.module.css';

/** O balão de quem fala no rádio, preso à nave (ou ao planeta) dela; segue o zoom e o arraste a cada quadro. */
export function RadioDaCarta({
  canal,
  caixaRef,
  aoFim,
}: {
  canal: { chave: string; t: Transmissao; ancora: string } | null;
  caixaRef: React.RefObject<HTMLDivElement | null>;
  aoFim: () => void;
}) {
  const [i, setI] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const fim = useRef(aoFim);
  fim.current = aoFim;
  const chave = canal?.chave ?? null;

  useEffect(() => {
    if (!canal) return;
    let reproducao: Reproducao | null = null;
    const espera = window.setTimeout(() => {
      reproducao = tocarTransmissao(canal.t, (k) => {
        setI(k);
        if (k === null) fim.current();
      });
    }, 450);
    return () => {
      window.clearTimeout(espera);
      reproducao?.parar();
      setI(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave]);

  const f = canal && i !== null ? canal.t.falas[i] : null;
  useEffect(() => {
    if (!f) return;
    let quadro = 0;
    const seguir = () => {
      const c = caixaRef.current;
      const el = ref.current;
      if (c && el) {
        // a nave da empresa primeiro (o planeta da carteira tem o mesmo slug)
        const slug = CSS.escape(f.quem.slug);
        const corpo = c.querySelector<SVGGElement>(`[data-nave][data-corpo="${slug}"]`) ?? c.querySelector<SVGGElement>(`[data-corpo="${slug}"]`);
        const rc = c.getBoundingClientRect();
        if (corpo) {
          const r = corpo.getBoundingClientRect();
          const x = Math.max(12, Math.min(rc.width - 12, r.left + r.width / 2 - rc.left));
          el.style.left = `${x}px`;
          el.style.top = `${Math.max(8, r.top - rc.top - 8)}px`;
          el.dataset.lado = x > rc.width * 0.66 ? 'direita' : x < rc.width * 0.34 ? 'esquerda' : 'meio';
        } else {
          el.style.left = `${rc.width / 2}px`;
          el.style.top = '16px';
          el.dataset.lado = 'meio';
        }
      }
      quadro = requestAnimationFrame(seguir);
    };
    seguir();
    return () => cancelAnimationFrame(quadro);
  }, [f, caixaRef]);

  if (!canal || !f) return null;
  return (
    <div ref={ref} className={estilos.balao} role="status" aria-live="polite">
      <span className={estilos.balaoQuem}>
        <Radio size={12} aria-hidden="true" /> {f.quem.nome}
      </span>
      <span className={estilos.balaoTexto}>{f.texto}</span>
      {canal.t.falas.length > 1 ? (
        <span className={estilos.balaoPassos} aria-hidden="true">
          {canal.t.falas.map((_, k) => (
            <i key={k} data-no-ar={k === i || undefined} />
          ))}
        </span>
      ) : null}
    </div>
  );
}

