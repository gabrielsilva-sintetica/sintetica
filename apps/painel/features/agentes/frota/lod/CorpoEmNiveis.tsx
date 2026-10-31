'use client';

// Um corpo da galáxia desenhado pela pirâmide (contrato: docs/integracoes/niveis-de-detalhe.md). Por baixo fica sempre o
// desenho de sempre (`children`: a imagem do catálogo); quando o corpo passa do tamanho que ela aguenta, por cima entram os
// ladrilhos do nível que a tela pede, só os que estão na vista, o centro primeiro. O ladrilho que ainda não chegou é coberto
// pelo ancestral que já chegou. Corpo sem manifesto: só o desenho de sempre.
import React, { useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { NivelDeDetalheContexto } from '../../../../components/pecas/PecaVisual';
import { carregador } from './carregador';
import { esquecerMedida, ouvirCamera, registrarMedida, useManifesto } from './motor';
import {
  chaveDoLadrilho,
  ladrilhosNaCaixa,
  LADRILHO,
  mapaDeNiveis,
  nivelParaTela,
  oQueDesenhar,
  porPrioridade,
  urlDoLadrilho,
  type Ladrilho,
  type Manifesto,
} from './piramide';
import estilos from '../galaxia.module.css';
import { DECODIFICAR_NA_HORA } from '../../../../components/pecas/decodificar';

/** Abaixo disso (px do aparelho, pelo zoom aproximado do contexto) o corpo nem mede a tela. Bem antes de precisar de
 *  ladrilho: o manifesto tem de chegar antes de a câmera passar do limite do corpo (uma rodada de roda dá ~5x). */
const ACORDA_EM = LADRILHO * 0.25;
/** Teto de ladrilhos por corpo ao mesmo tempo (tela de 2880 px com ladrilhos de 512: ~24). */
const TETO_POR_CORPO = 48;

interface Desenho {
  z: number;
  lado: number;
  ladrilhos: Array<Ladrilho & { href: string }>;
}

/** O quadrado da pirâmide dentro da caixa do corpo: o desenho (`conteudo`) encaixado como o `<image>` faz (meet, centrado). */
export function quadradoNaCaixa(m: Pick<Manifesto, 'conteudo'>, x: number, y: number, largura: number, altura: number) {
  const [c0, c1, c2, c3] = m.conteudo ?? [0, 0, 1, 1];
  const cw = c2 - c0 || 1;
  const ch = c3 - c1 || 1;
  const lado = Math.min(largura / cw, altura / ch);
  const cx = x + largura / 2 - (c0 + cw / 2 - 0.5) * lado;
  const cy = y + altura / 2 - (c1 + ch / 2 - 0.5) * lado;
  return { x: cx - lado / 2, y: cy - lado / 2, lado };
}

export function CorpoEmNiveis({
  corpo,
  x,
  y,
  largura,
  altura = largura,
  limita = true,
  ladrilhos = true,
  desdeZero = false,
  className,
  children,
}: {
  corpo: string;
  x: number;
  y: number;
  largura: number;
  altura?: number;
  /** o corpo segura a câmera quando esgota a pirâmide (planeta que vira superfície e a própria superfície: não) */
  limita?: boolean;
  /** false: só mede (o corpo ainda toca o loop em vídeo, que fica por cima de tudo), sem ladrilhos */
  ladrilhos?: boolean;
  /** a pirâmide é outra arte (corpo novo da máquina viva): desenha desde o nível 0 e esconde `children` quando cobre */
  desdeZero?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  const { pxPorUnidade } = useContext(NivelDeDetalheContexto);
  const perto = desdeZero || Math.max(largura, altura) * pxPorUnidade >= ACORDA_EM;
  const m = useManifesto(corpo, perto);
  const ref = useRef<SVGGElement>(null);
  const dono = useId();
  const [desenho, setDesenho] = useState<Desenho | null>(null);
  const chaveRef = useRef('');

  const refazer = useCallback(() => {
    const g = ref.current;
    const c = carregador();
    if (!g || !m || !perto) {
      if (chaveRef.current) {
        chaveRef.current = '';
        setDesenho(null);
      }
      c.largar(dono);
      esquecerMedida(dono);
      return;
    }
    const ctm = g.getScreenCTM();
    const svg = g.ownerSVGElement;
    if (!ctm || !svg) return;
    const q = quadradoNaCaixa(m, x, y, largura, altura);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const escala = Math.hypot(ctm.a, ctm.b);
    const ladoPx = q.lado * escala * dpr;
    const z = nivelParaTela(ladoPx, m.zMax);
    // a vista (o palco do SVG cortado pela janela) levada para as coordenadas do quadrado
    const r = svg.getBoundingClientRect();
    const vx0 = Math.max(0, r.left);
    const vy0 = Math.max(0, r.top);
    const vx1 = Math.min(window.innerWidth, r.right);
    const vy1 = Math.min(window.innerHeight, r.bottom);
    const inv = ctm.inverse();
    const local = (px: number, py: number) => {
      const p = new DOMPoint(px, py).matrixTransform(inv);
      return { x: p.x - q.x, y: p.y - q.y };
    };
    const cantos = [local(vx0, vy0), local(vx1, vy0), local(vx0, vy1), local(vx1, vy1)];
    const caixa = {
      x0: Math.min(...cantos.map((p) => p.x)),
      y0: Math.min(...cantos.map((p) => p.y)),
      x1: Math.max(...cantos.map((p) => p.x)),
      y1: Math.max(...cantos.map((p) => p.y)),
    };
    // medida para o limite de zoom: a caixa do corpo na tela
    const b = g.getBoundingClientRect();
    if (limita) registrarMedida(dono, { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }, ladoPx, m.zMax);
    if (!ladrilhos || (z < 1 && !desdeZero) || caixa.x1 < 0 || caixa.y1 < 0 || caixa.x0 > q.lado || caixa.y0 > q.lado) {
      c.largar(dono);
      if (chaveRef.current) {
        chaveRef.current = '';
        setDesenho(null);
      }
      return;
    }
    const mapa = mapaDeNiveis(m);
    const centro = local((vx0 + vx1) / 2, (vy0 + vy1) / 2);
    const visiveis = porPrioridade(ladrilhosNaCaixa(caixa, q.lado, z), q.lado, centro).slice(0, TETO_POR_CORPO);
    const existentes = visiveis.filter((l) => mapa.has(l.z) && (mapa.get(l.z) === null || mapa.get(l.z)!.has(`${l.x}-${l.y}`)));
    c.pedir(
      dono,
      existentes.map((l) => urlDoLadrilho(m, l)),
    );
    // o que falta (esparso ou chegando) é coberto pelo ancestral pronto; o nível 0 é a própria imagem de baixo
    const lista = oQueDesenhar(visiveis, (l) => (l.z >= 1 || desdeZero) && !!c.pronto(urlDoLadrilho(m, l))).map((l) => ({
      ...l,
      href: c.pronto(urlDoLadrilho(m, l))!,
    }));
    c.usar(
      dono,
      lista.map((l) => urlDoLadrilho(m, l)),
    );
    const chave = `${z}|${q.lado}|${lista.map(chaveDoLadrilho).join(',')}`;
    if (chave !== chaveRef.current) {
      chaveRef.current = chave;
      setDesenho({ z, lado: q.lado, ladrilhos: lista });
    }
  }, [m, perto, x, y, largura, altura, limita, ladrilhos, desdeZero, dono]);

  useEffect(() => {
    refazer();
    if (!m || !perto) return;
    const a = ouvirCamera(refazer);
    const b = carregador().ouvir(refazer);
    return () => {
      a();
      b();
    };
  }, [refazer, m, perto, pxPorUnidade]);

  useEffect(
    () => () => {
      carregador().largar(dono);
      esquecerMedida(dono);
    },
    [dono],
  );

  const q = m ? quadradoNaCaixa(m, x, y, largura, altura) : null;
  // meio pixel do aparelho de sobra em cada ladrilho fecha a fresta do anti-aliasing entre vizinhos
  const sobra = 0.6 / Math.max(0.01, pxPorUnidade);
  return (
    <g ref={ref} className={className} data-corpo-lod={corpo} data-nivel-lod={desenho?.z ?? 0}>
      {desdeZero && desenho?.ladrilhos.length ? <g opacity={0}>{children}</g> : children}
      {q && desenho ? (
        <g className={estilos.lod} aria-hidden="true" pointerEvents="none">
          {desenho.ladrilhos.map((l) => {
            const t = q.lado / 2 ** l.z;
            return (
              <image {...DECODIFICAR_NA_HORA}
                key={`${l.z}/${l.x}-${l.y}`}
                className={estilos.ladrilhoLod}
                href={l.href}
                x={q.x + l.x * t - sobra}
                y={q.y + l.y * t - sobra}
                width={t + 2 * sobra}
                height={t + 2 * sobra}
                preserveAspectRatio="none"
              />
            );
          })}
        </g>
      ) : null}
    </g>
  );
}
