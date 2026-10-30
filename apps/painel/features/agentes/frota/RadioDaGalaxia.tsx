// Rádio da galáxia (pedido do Gabriel, 2026-10-30): de muito perto de um corpo (zoom de 3x em diante, mouse em cima ou
// corpo escolhido no toque), o canal dele abre — o boletim dos últimos minutos em radio chatter, com os agentes falando
// como personagens das estações. Cada fala aparece num balão em cima de quem fala (o corpo na galáxia, achado pelo
// `data-corpo`; quem não está à vista fala do corpo do canal). Um boletim toca uma vez; o próximo vem quando a rota
// gerar outro (a cada 5 min). O dado vem de lib/radio.ts.
import React, { useEffect, useRef, useState } from 'react';
import { Radio } from 'lucide-react';
import { buscarTransmissao, tocarTransmissao, transmissaoDoDado, type Reproducao, type Transmissao } from '../../../lib/radio';
import type { AgenteDaFrota } from './frota-api';
import estilos from './galaxia.module.css';

/** Zoom a partir do qual o rádio de um corpo abre. */
export const ZOOM_DO_RADIO = 3;
const ESPERA_MS = 650;

// boletins já ouvidos nesta tela (um boletim toca uma vez)
const ouvidos = new Set<string>();
const chaveDoBoletim = (t: Transmissao) => `${t.slug}:${t.geradoEm ?? t.resumo}`;

export function RadioDaGalaxia({
  agente,
  zoom,
  containerRef,
  aoTransmitir,
}: {
  agente: AgenteDaFrota | null;
  zoom: number;
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** o boletim do canal aberto (para o cartão) e se está no ar */
  aoTransmitir: (r: { t: Transmissao; noAr: boolean } | null) => void;
}) {
  const [fala, setFala] = useState<{ t: Transmissao; i: number } | null>(null);
  const perto = zoom >= ZOOM_DO_RADIO;
  const slug = perto ? agente?.slug ?? null : null;
  const agenteRef = useRef(agente);
  agenteRef.current = agente;
  const aviso = useRef(aoTransmitir);
  aviso.current = aoTransmitir;

  useEffect(() => {
    if (!slug) {
      aviso.current(null);
      return;
    }
    let vivo = true;
    let reproducao: Reproducao | null = null;
    const espera = window.setTimeout(async () => {
      const a = agenteRef.current;
      const t = await buscarTransmissao(slug, () => (a ? transmissaoDoDado(a) : null));
      if (!vivo || !t) return;
      const chave = chaveDoBoletim(t);
      if (ouvidos.has(chave)) {
        aviso.current({ t, noAr: false });
        return;
      }
      ouvidos.add(chave);
      aviso.current({ t, noAr: true });
      reproducao = tocarTransmissao(t, (i) => {
        if (!vivo) return;
        if (i === null) {
          setFala(null);
          aviso.current({ t, noAr: false });
        } else setFala({ t, i });
      });
    }, ESPERA_MS);
    return () => {
      vivo = false;
      window.clearTimeout(espera);
      reproducao?.parar();
      setFala(null);
    };
  }, [slug]);

  return fala ? <BalaoDaFala t={fala.t} i={fala.i} containerRef={containerRef} /> : null;
}

/** O balão de quem está falando, preso ao corpo dele na galáxia (segue a órbita a cada quadro). */
function BalaoDaFala({ t, i, containerRef }: { t: Transmissao; i: number; containerRef: React.RefObject<HTMLDivElement | null> }) {
  const f = t.falas[i];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let quadro = 0;
    const seguir = () => {
      const c = containerRef.current;
      const el = ref.current;
      if (c && el && f) {
        const corpo =
          c.querySelector<SVGGElement>(`[data-corpo="${CSS.escape(f.quem.slug)}"]`) ??
          c.querySelector<SVGGElement>(`[data-corpo="${CSS.escape(t.slug)}"]`);
        const rc = c.getBoundingClientRect();
        if (corpo) {
          const r = corpo.getBoundingClientRect();
          const x = Math.max(12, Math.min(rc.width - 12, r.left + r.width / 2 - rc.left));
          el.style.left = `${x}px`;
          el.style.top = `${Math.max(8, r.top - rc.top - 10)}px`;
          el.dataset.lado = x > rc.width * 0.66 ? 'direita' : x < rc.width * 0.34 ? 'esquerda' : 'meio';
        }
      }
      quadro = requestAnimationFrame(seguir);
    };
    seguir();
    return () => cancelAnimationFrame(quadro);
  }, [containerRef, f, t.slug]);
  if (!f) return null;
  return (
    <div ref={ref} className={estilos.balaoDoRadio} role="status" aria-live="polite" data-balao-do-radio>
      <span className={estilos.balaoQuem}>
        <Radio size={12} aria-hidden="true" />
        {f.quem.nome}
        {f.quem.papel ? <small>{f.quem.papel}</small> : null}
      </span>
      <span className={estilos.balaoTexto}>{f.texto}</span>
      {t.falas.length > 1 ? (
        <span className={estilos.balaoPassos} aria-hidden="true">
          {t.falas.map((_, k) => (
            <i key={k} data-no-ar={k === i || undefined} />
          ))}
        </span>
      ) : null}
    </div>
  );
}
