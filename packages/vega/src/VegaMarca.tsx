'use client';

// VegaMarca: o rosto oficial do Vega, contrato 10 revisado. O Vega vem da logo da Sintetica (monograma A+T+i) mas não é
// ela (pedido do Gabriel, 2026-10-30): na primeira aparição de cada página a marca abre como o monograma e se transforma
// no rosto do Vega (a máscara com as fendas dos olhos e o corte lilás), e é o rosto que vive os estados depois.
// Visual: núcleo branco luminoso (como a logo principal BW, "branco com brilho suave sobre preto"),
// brilho lilás e halo violeta difuso; o halo muda de cor pelo estado. Os cinco traços do Emblem se
// TRANSFORMAM entre poses (nascimento oficial, monograma, garra, erro): a interpolação roda em
// requestAnimationFrame e escreve direto nos atributos das linhas (sem re-render). Uma linha de luz
// corre ao longo dos traços no "pensando" (camadas) e no "roteando".

import React, { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import {
  SEGMENTS,
  CONTORNO_DO_ROSTO,
  POSES_ROSTO,
  POSES_ROSTO_ERRO,
  type Pose,
  type SegmentId,
  espessuraOptica,
  extremidadesPose,
  poseNascimento,
  POSES_GARRA,
  CORES,
} from './geometria-marca';
import { useLoopPausado, useMovimentoReduzido } from './movimento';
import { aoTrocarDePagina, primeiraAparicao } from './abertura-da-pagina';
import { VegaEstilos } from './estilos';
import type { VegaEstado, VegaModo } from './tipos';

const ROTULO: Record<'monograma' | 'garra', Record<VegaEstado, string>> = {
  monograma: {
    nascendo: 'Vega',
    repouso: 'Vega em repouso',
    pensando: 'Vega pensando',
    roteando: 'Vega roteando o trabalho',
    esperando_voce: 'Vega esperando a sua decisão',
    ouvindo: 'Vega ouvindo você',
    erro: 'Vega: erro',
    concluido: 'Vega: concluído',
    mascarado: 'Vega de máscara, em modo sério',
  },
  garra: {
    nascendo: 'Vega',
    repouso: 'Vega em guarda',
    pensando: 'Vega pensando',
    roteando: 'Vega: Rolling Crystal Flash',
    esperando_voce: 'Vega esperando a sua decisão',
    ouvindo: 'Vega ouvindo você',
    erro: 'Vega: a garra caiu',
    concluido: 'Vega: golpe de conclusão',
    mascarado: 'Vega de máscara, em modo sério',
  },
};

export function rotuloDoVega(modo: VegaModo, estado: VegaEstado): string {
  return ROTULO[modo === 'garra' ? 'garra' : 'monograma'][estado];
}

type Poses = Record<SegmentId, Pose>;
type Camada = 'halo' | 'brilho' | 'seg' | 'luz';

const IDS: readonly SegmentId[] = ['top', 'mid-left', 'mid-right', 'low-left', 'low-right'];
const CAMADAS: readonly Camada[] = ['halo', 'brilho', 'seg', 'luz'];
const POSES_K0: Poses = Object.fromEntries(SEGMENTS.map((s) => [s.id, s.k0])) as Poses;
const POSES_MONOGRAMA: Poses = Object.fromEntries(SEGMENTS.map((s) => [s.id, s.k2])) as Poses;

// Erro no monograma: ele se desfaz de volta nas três barras, desalinhadas.
const DESALINHO: Record<SegmentId, { dx: number; dy: number; da: number }> = {
  top: { dx: -46, dy: -10, da: -3 },
  'mid-left': { dx: 38, dy: 6, da: 4 },
  'mid-right': { dx: 38, dy: 6, da: 4 },
  'low-left': { dx: -14, dy: 14, da: -2 },
  'low-right': { dx: -14, dy: 14, da: -2 },
};
const POSES_ERRO: Poses = Object.fromEntries(
  SEGMENTS.map((s) => {
    const d = DESALINHO[s.id];
    return [s.id, { cx: s.k0.cx + d.dx, cy: s.k0.cy + d.dy, angle: s.k0.angle + d.da, len: s.k0.len }];
  }),
) as Poses;

// Garra caída: as três lâminas tombam para a base da caixa.
const POSES_GARRA_CAIDA: Poses = {
  top: { ...POSES_GARRA.top },
  'mid-left': { cx: 470, cy: 1010, angle: 168, len: 400 },
  'mid-right': { cx: 800, cy: 990, angle: 194, len: 400 },
  'low-left': { cx: 640, cy: 1060, angle: 176, len: 400 },
  'low-right': { cx: 640, cy: 1060, angle: 176, len: 400 },
};

function alvo(modo: 'monograma' | 'garra', estado: VegaEstado): Poses {
  if (modo === 'garra') return estado === 'erro' ? POSES_GARRA_CAIDA : (POSES_GARRA as Poses);
  if (estado === 'erro') return POSES_ROSTO_ERRO;
  return POSES_ROSTO;
}

// O erro do monograma (as barras desalinhadas) segue exportado para quem desenha o monograma da Sintetica.
export const POSES_DO_MONOGRAMA_NO_ERRO = POSES_ERRO;

const useEfeitoAntesDaPintura = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// Enquadramento justo no monograma (caixa original 1254): o desenho ocupa o quadro e o brilho transborda.
const ENQUADRAMENTO = '177 170 900 900';

const suave = (t: number) => 1 - Math.pow(1 - t, 4); // aproxima a curva fluida da marca
const DURACAO_MS = 820;
const NASCIMENTO_MS = 1500;
// a abertura da página: o monograma da Sintetica fica um instante e vira o rosto do Vega
const MONOGRAMA_PARADO_MS = 420;
const TRANSFORMACAO_MS = 980;
const CAMADAS_DO_CONTORNO: readonly Camada[] = ['halo', 'brilho', 'seg'];

// Largura de cada camada em relação ao traço (o núcleo branco é o traço).
const LARGURA: Record<Camada, number> = { halo: 3.4, brilho: 1.7, seg: 1, luz: 0.5 };

export interface VegaMarcaProps {
  modo?: VegaModo;
  estado?: VegaEstado;
  tamanho?: number;
  rotulo?: string;
  decorativo?: boolean;
  orbita?: boolean;
  /** Halo e brilho. Desligue em listas densas; nos tamanhos de UI o halo fica discreto sozinho. */
  brilho?: boolean;
  camadaAtiva?: 'scout' | 'worker' | 'manager' | null;
  /** a marca da empresa (ao lado do nome SINTETICA): fica no monograma e não vira o rosto do Vega */
  sintetica?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const VegaMarca: React.FC<VegaMarcaProps> = ({
  modo = 'monograma',
  estado = 'repouso',
  tamanho = 48,
  rotulo,
  decorativo = false,
  orbita = false,
  brilho = true,
  camadaAtiva = null,
  sintetica = false,
  className,
  style,
}) => {
  const uid = useId().replace(/:/g, '');
  const ref = useRef<SVGSVGElement>(null);
  const linhas = useRef<Partial<Record<`${Camada}:${SegmentId}`, SVGLineElement | null>>>({});
  const atual = useRef<Poses | null>(null);
  const reduzido = useMovimentoReduzido();
  const pausado = useLoopPausado(ref);

  const estrela = modo === 'estrela';
  const modoEfetivo: 'monograma' | 'garra' = estado === 'mascarado' || estado === 'nascendo' || estrela ? 'monograma' : modo;
  const espessura = espessuraOptica(tamanho);
  const doMonograma = sintetica && modoEfetivo === 'monograma';
  const alvoDaMarca = (e: VegaEstado): Poses => (doMonograma ? (e === 'erro' ? POSES_ERRO : POSES_MONOGRAMA) : alvo(modoEfetivo, e));
  const inicial = estado === 'nascendo' ? POSES_K0 : alvoDaMarca(estado);
  const pequeno = tamanho <= 32;

  // abre como Sintetica na primeira aparição da página (e de novo quando a página troca, para quem já está na tela)
  const [abrindo] = useState(() => !sintetica && primeiraAparicao());
  const abrir = useRef(abrindo);
  const [vez, setVez] = useState(0);
  useEffect(
    () =>
      aoTrocarDePagina(() => {
        abrir.current = true;
        setVez((v) => v + 1);
      }),
    [],
  );
  const contornos = useRef<Partial<Record<Camada, SVGPathElement | null>>>({});
  const rosto = useRef(abrindo ? 0 : 1);

  useEfeitoAntesDaPintura(() => {
    if (estrela) return;
    const aplicar = (poses: Poses) => {
      for (const id of IDS) {
        const p = poses[id];
        const e = extremidadesPose(p);
        const visibilidade = p.len > 2 ? '' : 'hidden';
        for (const camada of CAMADAS) {
          const el = linhas.current[`${camada}:${id}`];
          if (!el) continue;
          el.setAttribute('x1', e.x1.toFixed(1));
          el.setAttribute('y1', e.y1.toFixed(1));
          el.setAttribute('x2', e.x2.toFixed(1));
          el.setAttribute('y2', e.y2.toFixed(1));
          el.style.visibility = visibilidade;
        }
      }
      atual.current = poses;
    };
    // o rosto (0 = monograma da Sintetica, 1 = máscara do Vega): o contorno se desenha de cima e o corte fica lilás
    const aplicarRosto = (k: number) => {
      rosto.current = k;
      for (const camada of CAMADAS_DO_CONTORNO) {
        const el = contornos.current[camada];
        if (!el) continue;
        el.style.strokeDashoffset = (100 * (1 - k)).toFixed(2);
        el.style.visibility = k > 0.005 ? '' : 'hidden';
      }
      ref.current?.toggleAttribute('data-rosto', k >= 0.5);
    };
    const mistura = (a: Poses, b: Poses, k: number) =>
      Object.fromEntries(
        IDS.map((id) => {
          const pa = a[id];
          const pb = b[id];
          return [
            id,
            { cx: pa.cx + (pb.cx - pa.cx) * k, cy: pa.cy + (pb.cy - pa.cy) * k, angle: pa.angle + (pb.angle - pa.angle) * k, len: pa.len + (pb.len - pa.len) * k },
          ];
        }),
      ) as Poses;

    const destino = alvoDaMarca(estado === 'nascendo' ? 'repouso' : estado);
    const rostoNoFim = modoEfetivo === 'garra' || doMonograma ? 0 : 1;
    const abre = abrir.current && modoEfetivo === 'monograma' && !doMonograma;
    abrir.current = false;
    if (reduzido) {
      aplicar(destino);
      aplicarRosto(rostoNoFim);
      return;
    }

    // a sequência: [nascimento das barras ->] monograma parado -> transformação no rosto; ou só a ida ao estado novo
    const nasce = estado === 'nascendo';
    const vaiDoMonograma = nasce || abre;
    const origem = vaiDoMonograma ? POSES_MONOGRAMA : (atual.current ?? destino);
    const rostoDeOrigem = vaiDoMonograma ? 0 : rosto.current;
    const tNascer = nasce ? NASCIMENTO_MS : 0;
    const tParado = vaiDoMonograma ? MONOGRAMA_PARADO_MS : 0;
    const tIr = vaiDoMonograma ? TRANSFORMACAO_MS : DURACAO_MS;
    if (vaiDoMonograma) {
      aplicar(nasce ? POSES_K0 : POSES_MONOGRAMA);
      aplicarRosto(0);
    }
    const inicio = performance.now();
    let quadro = 0;
    const passo = (agora: number) => {
      const t = agora - inicio;
      if (t < tNascer) {
        const p = suave(t / tNascer);
        aplicar(Object.fromEntries(SEGMENTS.map((s) => [s.id, poseNascimento(s, p)])) as Poses);
      } else if (t < tNascer + tParado) {
        aplicar(POSES_MONOGRAMA);
      } else {
        const u = Math.min(1, (t - tNascer - tParado) / tIr);
        const k = suave(u);
        aplicar(mistura(origem, destino, k));
        // o contorno vem um pouco depois das barras começarem a andar
        aplicarRosto(rostoDeOrigem + (rostoNoFim - rostoDeOrigem) * (vaiDoMonograma ? suave(Math.max(0, (u - 0.15) / 0.85)) : k));
        if (u >= 1) return;
      }
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [modoEfetivo, estado, reduzido, estrela, vez, doMonograma]);

  if (estrela) return <VegaEstrelaSvg {...{ estado, tamanho, rotulo, decorativo, className, style }} />;

  const inicioDoDesenho = estado === 'nascendo' ? POSES_K0 : abrindo && modoEfetivo === 'monograma' ? POSES_MONOGRAMA : inicial;
  const rostoInicial = modoEfetivo === 'monograma' && !doMonograma && !abrindo && estado !== 'nascendo';
  const contorno = (camada: Camada) => (
    <path
      key={`${camada}-contorno`}
      ref={(el) => {
        contornos.current[camada] = el;
      }}
      className={`vg-marca__${camada} vg-marca__contorno`}
      d={CONTORNO_DO_ROSTO}
      fill="none"
      strokeWidth={espessura * LARGURA[camada] * 0.82}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={100}
      strokeDasharray="100 100"
      style={{ strokeDashoffset: rostoInicial ? 0 : 100, visibility: rostoInicial ? undefined : 'hidden' }}
    />
  );
  const linha = (camada: Camada, id: SegmentId) => {
    const e = extremidadesPose(inicioDoDesenho[id]);
    const papel = SEGMENTS.find((s) => s.id === id)!.papel;
    const classe = `vg-marca__${camada}`;
    return (
      <line
        key={`${camada}-${id}`}
        ref={(el) => {
          linhas.current[`${camada}:${id}`] = el;
        }}
        className={`${classe} ${classe}--${id} vg-marca__papel--${papel}`}
        x1={e.x1}
        y1={e.y1}
        x2={e.x2}
        y2={e.y2}
        strokeWidth={espessura * LARGURA[camada]}
        strokeLinecap="round"
        pathLength={camada === 'luz' ? 100 : undefined}
        style={inicioDoDesenho[id].len > 2 ? undefined : { visibility: 'hidden' }}
      />
    );
  };

  return (
    <>
      <VegaEstilos />
      <svg
        ref={ref}
        className={className ? `vega vega-marca ${className}` : 'vega vega-marca'}
        style={style}
        viewBox={ENQUADRAMENTO}
        width={tamanho}
        height={tamanho}
        data-modo={modoEfetivo}
        data-estado={estado}
        data-rosto={rostoInicial ? '' : undefined}
        data-camada={camadaAtiva ?? undefined}
        data-pequeno={pequeno ? '' : undefined}
        data-reduzido={reduzido ? '' : undefined}
        data-pausado={pausado ? '' : undefined}
        role={decorativo ? undefined : 'img'}
        aria-hidden={decorativo ? true : undefined}
        aria-label={decorativo ? undefined : (rotulo ?? rotuloDoVega(modoEfetivo, estado))}
        focusable="false"
        overflow="visible"
      >
        <defs>
          {/* Núcleo: branco no centro, puxando para o lilás nas pontas */}
          <radialGradient id={`${uid}-nucleo`} gradientUnits="userSpaceOnUse" cx="627" cy="600" r="560">
            <stop offset="0" style={{ stopColor: 'var(--vm-centro)' }} />
            <stop offset="0.62" style={{ stopColor: 'var(--vm-meio)' }} />
            <stop offset="1" style={{ stopColor: 'var(--vm-borda)' }} />
          </radialGradient>
          <filter id={`${uid}-halo`} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={pequeno ? 22 : 46} />
          </filter>
          <filter id={`${uid}-brilho`} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
            <feGaussianBlur stdDeviation={pequeno ? 8 : 16} />
          </filter>
          <filter id={`${uid}-luz`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        {orbita ? <circle className="vg-marca__orbita" cx="627" cy="627" r="590" fill="none" strokeWidth="2" /> : null}
        <g className="vg-marca__corpo">
          {brilho ? (
            <>
              <g className="vg-marca__camada-halo" filter={`url(#${uid}-halo)`}>
                {contorno('halo')}
                {IDS.map((id) => linha('halo', id))}
              </g>
              <g className="vg-marca__camada-brilho" filter={`url(#${uid}-brilho)`}>
                {contorno('brilho')}
                {IDS.map((id) => linha('brilho', id))}
              </g>
            </>
          ) : null}
          <g className="vg-marca__camada-nucleo" stroke={`url(#${uid}-nucleo)`}>
            {contorno('seg')}
            {IDS.map((id) => linha('seg', id))}
          </g>
          <g className="vg-marca__camada-luz" filter={`url(#${uid}-luz)`}>
            {IDS.map((id) => linha('luz', id))}
          </g>
        </g>
      </svg>
    </>
  );
};

// A estrela: secundária (constelação, marcador de norte). Nunca avatar nem centro de cena.
function VegaEstrelaSvg({
  estado = 'repouso',
  tamanho = 48,
  rotulo,
  decorativo = false,
  className,
  style,
}: Pick<VegaMarcaProps, 'estado' | 'tamanho' | 'rotulo' | 'decorativo' | 'className' | 'style'>) {
  return (
    <svg
      className={className ? `vega vega-estrela ${className}` : 'vega vega-estrela'}
      style={style}
      viewBox="0 0 120 120"
      width={tamanho}
      height={tamanho}
      data-modo="estrela"
      data-estado={estado}
      role={decorativo ? undefined : 'img'}
      aria-hidden={decorativo ? true : undefined}
      aria-label={decorativo ? undefined : (rotulo ?? 'A estrela Vega')}
      focusable="false"
    >
      <g transform="translate(60 60)" fill={CORES.humano}>
        {[0, 60, 120].map((grau) => (
          <rect key={grau} x="-42" y="-3.5" width="84" height="7" rx="3.5" transform={`rotate(${grau})`} />
        ))}
      </g>
    </svg>
  );
}

// Nomes da passada 1 continuam exportados até a adoção.
export type VegaGlyphProps = VegaMarcaProps;
export const VegaGlyph = VegaMarca;
export const VegaEstrela: React.FC<VegaMarcaProps> = (props) => <VegaEstrelaSvg {...props} />;
