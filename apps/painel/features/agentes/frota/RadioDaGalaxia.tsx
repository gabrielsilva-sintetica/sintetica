// Rádio da galáxia (pedido do Gabriel, 2026-10-30): de muito perto de um corpo (zoom de 3x em diante, mouse em cima ou
// corpo escolhido no toque), o canal dele abre; numa nave (clique, ou mouse em cima de perto), abre a conversa da rota.
// Falas curtas e humanas, cada uma num balão em cima de quem fala (o corpo achado pelo `data-corpo`; quem não está à
// vista fala de onde o canal está, o corpo ou a nave). Um boletim toca uma vez; o próximo vem quando o Grok gravar outro.
// O dado e o som vêm de lib/radio.ts.
import React, { useEffect, useRef, useState } from 'react';
import { Radio } from 'lucide-react';
import { tocarTransmissao, type Reproducao, type Transmissao } from '../../../lib/radio';
import estilos from './galaxia.module.css';
import { IconeDaCamada } from '../../../components/frota/ManualDeBordo';
import { COR_DA_CAMADA, nomeDaCamada, useManualDeBordo } from '../../../lib/camadas';

/** Zoom a partir do qual o rádio de um corpo abre. */
export const ZOOM_DO_RADIO = 3;
/** Zoom a partir do qual passar o mouse numa nave abre a conversa da rota (o clique abre em qualquer zoom). */
export const ZOOM_DA_NAVE = 1.8;
const ESPERA_MS = 600;

/** Um canal aberto: o corpo ou a nave, onde o balão se ancora e de onde vem a transmissão. */
export interface CanalDoRadio {
  chave: string;
  /** `data-corpo` de onde o canal fala (o corpo ou a nave) */
  ancora: string;
  buscar: () => Promise<Transmissao | null>;
}

const SILENCIO: Transmissao = {
  slug: '',
  geradoEm: null,
  proximoEm: null,
  novidade: false,
  resumo: '',
  falas: [{ quem: { slug: '', nome: 'Canal quieto', papel: null }, texto: 'Ninguém falou por aqui na última hora.', textoEn: null }],
  audioUrl: null,
};

// boletins já ouvidos nesta tela (um boletim toca uma vez)
const ouvidos = new Set<string>();
const chaveDoBoletim = (t: Transmissao) => `${t.slug}:${t.geradoEm ?? t.falas.map((f) => f.texto).join('|')}`;

export function RadioDaGalaxia({
  canal,
  containerRef,
  aoTransmitir,
}: {
  canal: CanalDoRadio | null;
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** o boletim do canal aberto (para o cartão) e se está no ar */
  aoTransmitir: (r: { t: Transmissao; noAr: boolean } | null) => void;
}) {
  const [fala, setFala] = useState<{ t: Transmissao; i: number } | null>(null);
  // canal sem nada na última hora: um aviso curto no lugar do silêncio
  const [quieto, setQuieto] = useState(false);
  const canalRef = useRef(canal);
  canalRef.current = canal;
  const aviso = useRef(aoTransmitir);
  aviso.current = aoTransmitir;
  const chave = canal?.chave ?? null;

  useEffect(() => {
    if (!chave) {
      aviso.current(null);
      return;
    }
    let vivo = true;
    let reproducao: Reproducao | null = null;
    const espera = window.setTimeout(async () => {
      const t = await canalRef.current?.buscar();
      if (!vivo) return;
      if (!t) {
        setQuieto(true);
        window.setTimeout(() => vivo && setQuieto(false), 2600);
        return;
      }
      const boletim = chaveDoBoletim(t);
      if (ouvidos.has(boletim)) {
        aviso.current({ t, noAr: false });
        return;
      }
      ouvidos.add(boletim);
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
      setQuieto(false);
    };
  }, [chave]);

  if (!canal) return null;
  if (fala) return <BalaoDaFala t={fala.t} i={fala.i} ancora={canal.ancora} containerRef={containerRef} />;
  if (quieto) return <BalaoDaFala t={SILENCIO} i={0} ancora={canal.ancora} containerRef={containerRef} />;
  return null;
}

/** O balão de quem está falando, preso ao corpo dele na galáxia (segue a órbita e a nave a cada quadro). */
function BalaoDaFala({
  t,
  i,
  ancora,
  containerRef,
}: {
  t: Transmissao;
  i: number;
  ancora: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const f = t.falas[i];
  const ref = useRef<HTMLDivElement>(null);
  const { manual } = useManualDeBordo();
  useEffect(() => {
    let quadro = 0;
    const seguir = () => {
      const c = containerRef.current;
      const el = ref.current;
      if (c && el && f) {
        const corpo =
          c.querySelector<SVGGElement>(`[data-corpo="${CSS.escape(f.quem.slug)}"]`) ??
          c.querySelector<SVGGElement>(`[data-corpo="${CSS.escape(ancora)}"]`);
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
  }, [containerRef, f, ancora]);
  if (!f) return null;
  return (
    <div
      ref={ref}
      className={estilos.balaoDoRadio}
      role="status"
      aria-live="polite"
      data-balao-do-radio
      data-camada={f.quem.camada ?? undefined}
      style={f.quem.camada ? ({ '--cor-da-camada': COR_DA_CAMADA[f.quem.camada] } as React.CSSProperties) : undefined}
    >
      <span className={estilos.balaoQuem}>
        {f.quem.camada ? <IconeDaCamada camada={f.quem.camada} tamanho={12} /> : <Radio size={12} aria-hidden="true" />}
        {f.quem.nome}
        {f.quem.camada ? <small>{nomeDaCamada(f.quem.camada, manual)}</small> : null}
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
