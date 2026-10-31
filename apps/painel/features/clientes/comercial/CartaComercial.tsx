'use client';

// Carta de navegação comercial em níveis de zoom (pedido do Gabriel, 31/10/2026): o funil como rota interestelar que, ao
// aproximar, abre em estações com doca (L1), em interior de negócio (L2: a empresa como planeta com a proposta, o contrato, os
// contatos e as atividades como partes) e em gente trabalhando (L3: Vega, Edwin, workers, equipe). Só dado real (mundo.ts);
// cada coisa tem `porque`. Sem texto fixo sobre a arte: nome, painel e rádio só no foco (mouse, clique ou o corpo que o zoom
// trouxe ao centro); a chave "Nomes" liga todos os nomes.
// Câmera em ref (lib/universo/camera.ts), aplicada direto no <g> do SVG: o React só re-renderiza ao trocar de nível ou de foco.
// Toque: pinça em volta do meio dos dedos e arraste com folga de 12 px. É um ambiente do /universo (AmbienteHandle).

import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Activity, AudioLines, CalendarClock, CalendarDays, ExternalLink, FileSignature, FileText, Flag, Minus, MessageCircle, Plus, Radio, RotateCcw, Siren, Tag, Users } from 'lucide-react';
import { PECAS, type IdDaPeca } from '../../../components/pecas/catalogo';
import { NivelDeDetalheContexto, PecaNoSvg, useMovimentoReduzidoDoNavegador, useTelaDeToque } from '../../../components/pecas/PecaVisual';
import { FiltrosDeGravacao, LogoGravada } from '../../../components/pecas/LogoGravada';
import { aproximar, arrastar, paraTela, zoomEm, type Camera } from '../../../lib/universo/camera';
import { Retratil } from '../../../lib/universo/Retratil';
import type { AmbienteHandle, ChaveDeDado } from '../../../lib/universo/tipos';
import { type Transmissao } from '../../../lib/radio';
import { tocarSom } from '../../../lib/sons';
import { conversarPorVoz } from '../../../lib/foco-do-vega';
import { iniciais } from '../pecas/MarcaDoCliente';
import { dataCurta, formatarValor, tempoRelativo } from '../api';
import { ETAPAS, NOME_DA_ATIVIDADE, TEMPERATURAS } from '../types';
import type { Carta, MetricaDaEtapa, Nave, PlanetaDaCarteira, Portal } from './carta';
import {
  corpoDoPortalDaEmpresa,
  focoDoCentro,
  LIMIAR_DO_NIVEL,
  NOME_DA_LIGACAO,
  nivelDoZoom,
  RAIO_DA_EQUIPE,
  RAIO_DAS_PARTES,
  visibilidadeDosNiveis,
  ZOOM_RELATIVO_MAXIMO,
  ZOOM_RELATIVO_MINIMO,
  type Constelacao,
  type CorpoFocavel,
  type Doca,
  type Fluxo,
  type Membro,
  type MundoDaCarta,
  type Nivel,
  type Parte,
  type TipoDeParte,
} from './mundo';
import { RadioDaCarta } from './RadioDaCarta';
import { transmissaoDasInteracoes, type Interacao } from './radio-comercial';
import estilos from './comercial.module.css';

/** Logos reais das empresas (as mesmas dos planetas da galáxia; origem em public/painel/projetos/README.md). */
const LOGOS: Record<string, string> = {
  'aurea-custodia': '/painel/projetos/fontes/aurea-custodia-logo.png',
  fensor: '/painel/projetos/fontes/fensor-logo.png',
  iocus: '/painel/projetos/fontes/iocus-logo.png',
  k2con: '/painel/projetos/fontes/k2con-logo.png',
  'via-permuta': '/painel/projetos/fontes/via-permuta-logo.svg',
};

function hash(s: string): number {
  let h = 2166136261;
  for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619) >>> 0;
  return h;
}

/** O planeta da empresa: o próprio (com a logo dela, pelo projeto ou pelo slug) ou uma das variações. */
export function pecaDoPlanetaDaCarteira(chaves: readonly string[]): IdDaPeca {
  const propria = chaves.map((k) => `planeta-${k}`).find((id) => id in PECAS);
  return (propria ?? `planeta-${(hash(chaves[chaves.length - 1] ?? '') % 6) + 1}`) as IdDaPeca;
}

const NOME_DO_CONTATO = (tipo: NonNullable<Nave['contato']>['tipo']) => (tipo === 'whatsapp' ? 'WhatsApp' : tipo === 'movimento' ? 'Movimento' : NOME_DA_ATIVIDADE[tipo]);

const COR_DA_TEMPERATURA = { hot: '#5eead4', warm: '#c084fc', cold: '#64748b' } as const;
const COR_DA_LIGACAO: Record<Constelacao['tipo'], string> = {
  segmento: '#5eead4',
  origem: '#c084fc',
  tag: '#a5b4fc',
  contato: '#f0abfc',
  projeto: '#7dd3fc',
  concorrente: '#fb7185',
};
const ICONE_DA_PARTE: Record<TipoDeParte, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  proposta: FileText,
  contrato: FileSignature,
  contatos: Users,
  reunioes: CalendarDays,
  whatsapp: MessageCircle,
  atividades: Activity,
  passo: Flag,
};

const rad = (graus: number) => (graus * Math.PI) / 180;
const ZOOM_PADRAO = (carta: Pick<Carta, 'largura' | 'altura'>, w: number, h: number) => Math.min(w / carta.largura, h / carta.altura);

// ---------------------------------------------------------------- os corpos que o foco enxerga

type Corpo =
  | { tipo: 'portal'; chave: string; x: number; y: number; raio: number; nivel: Nivel; portal: Portal; metrica?: MetricaDaEtapa; doca?: Doca }
  | { tipo: 'porto'; chave: string; x: number; y: number; raio: number; nivel: Nivel; porto: Carta['porto']; metrica?: MetricaDaEtapa; doca?: Doca }
  | { tipo: 'planeta'; chave: string; x: number; y: number; raio: number; nivel: Nivel; slug: string; planeta: PlanetaDaCarteira }
  | { tipo: 'nave'; chave: string; x: number; y: number; raio: number; nivel: Nivel; slug: string; nave: Nave }
  | { tipo: 'parte'; chave: string; x: number; y: number; raio: number; nivel: Nivel; slug: string; nave: Nave; parte: Parte }
  | { tipo: 'membro'; chave: string; x: number; y: number; raio: number; nivel: Nivel; slug: string; nave: Nave; membro: Membro }
  | { tipo: 'constelacao'; chave: string; x: number; y: number; raio: number; nivel: Nivel; constelacao: Constelacao };

const naveDe = (n: Nave) => `nave:${n.id}`;

export interface CartaComercialProps {
  carta: Carta;
  etapas: MetricaDaEtapa[];
  mundo: MundoDaCarta;
  /** interações por empresa (a mais nova primeiro), para o rádio de cada nave */
  interacoes: ReadonlyMap<string, Interacao[]>;
  /** o canal geral (as últimas interações de todas as empresas), tocado pelo botão de rádio */
  canalGeral: Transmissao | null;
  /** cada vez que muda, o canal geral toca (o botão "Ouvir no rádio" do painel ao lado) */
  pedidoDoCanal?: number;
  /** hospedada pelo /universo: ocupa o palco todo e deixa de ter proporção própria */
  embutida?: boolean;
  /** empresas que têm portal para a galáxia (o cartão ganha "Ver na galáxia") */
  empresasComPortal?: ReadonlySet<string>;
  /** viaja pelo portal (chave `empresa:<slug>`) */
  aoViajarPara?: (chave: ChaveDeDado) => void;
}

export const CartaComercial = forwardRef<AmbienteHandle, CartaComercialProps>(function CartaComercial(
  { carta, etapas, mundo, interacoes, canalGeral, pedidoDoCanal = 0, embutida = false, empresasComPortal, aoViajarPara },
  ref,
) {
  const toque = useTelaDeToque();
  const reduzido = useMovimentoReduzidoDoNavegador();
  const [nivel, setNivel] = useState<Nivel>(0);
  const [foco, setFoco] = useState<string | null>(null);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  const [nomes, setNomes] = useState(false);
  const [constelacoesLigadas, setConstelacoesLigadas] = useState(true);
  const [visivel, setVisivel] = useState(true);
  const caixaRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const mundoRef = useRef<SVGGElement>(null);
  const ceuRef = useRef<HTMLDivElement>(null);
  const nebRef = useRef<HTMLDivElement>(null);
  const cam = useRef<Camera>({ x: carta.largura / 2, y: carta.altura / 2, zoom: 1 });
  const alvo = useRef<Camera | null>(null);
  const palco = useRef({ w: 0, h: 0 });
  const padrao = useRef(1);
  const nivelRef = useRef<Nivel>(0);
  const cartaRef = useRef(carta);
  cartaRef.current = carta;
  const arrastou = useRef(false);
  const ultimoSomDeZoom = useRef(0);
  const cx = carta.largura / 2;
  const cy = carta.altura / 2;

  useEffect(() => {
    try {
      setNomes(window.localStorage.getItem('sintetica:comercial:nomes') === '1');
      setConstelacoesLigadas(window.localStorage.getItem('sintetica:comercial:constelacoes') !== '0');
    } catch {
      /* sem armazenamento: padrão */
    }
  }, []);
  const alternar = (chave: 'nomes' | 'constelacoes') => {
    if (chave === 'nomes') {
      setNomes((v) => {
        try {
          window.localStorage.setItem('sintetica:comercial:nomes', v ? '0' : '1');
        } catch {
          /* vale só nesta visita */
        }
        return !v;
      });
    } else {
      setConstelacoesLigadas((v) => {
        try {
          window.localStorage.setItem('sintetica:comercial:constelacoes', v ? '0' : '1');
        } catch {
          /* vale só nesta visita */
        }
        return !v;
      });
    }
  };

  // fora da tela, as animações e o laço da câmera param
  useEffect(() => {
    const el = caixaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => setVisivel(!!e?.isIntersecting), { threshold: 0.02 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // ---- a câmera: escreve no DOM sem passar pelo React
  const aplicar = useCallback(() => {
    const c = cam.current;
    const { w, h } = palco.current;
    const g = mundoRef.current;
    const caixa = caixaRef.current;
    if (!g || !caixa || w === 0) return;
    g.setAttribute('transform', `translate(${w / 2} ${h / 2}) scale(${c.zoom}) translate(${-c.x} ${-c.y})`);
    const rel = c.zoom / padrao.current;
    const v = visibilidadeDosNiveis(rel);
    caixa.style.setProperty('--inv', String(1 / c.zoom));
    caixa.style.setProperty('--n1', v.n1.toFixed(3));
    caixa.style.setProperty('--n2', v.n2.toFixed(3));
    caixa.style.setProperty('--n3', v.n3.toFixed(3));
    const p2 = v.n2 > 0.35 ? '1' : '0';
    const p3 = v.n3 > 0.35 ? '1' : '0';
    if (caixa.dataset.p2 !== p2) caixa.dataset.p2 = p2;
    if (caixa.dataset.p3 !== p3) caixa.dataset.p3 = p3;
    const dx = (cartaRef.current.largura / 2 - c.x) * c.zoom;
    const dy = (cartaRef.current.altura / 2 - c.y) * c.zoom;
    if (ceuRef.current) ceuRef.current.style.transform = `translate3d(${dx * 0.08}px, ${dy * 0.08}px, 0)`;
    if (nebRef.current) nebRef.current.style.transform = `translate3d(${dx * 0.14}px, ${dy * 0.14}px, 0)`;
    const n = nivelDoZoom(rel);
    if (n !== nivelRef.current) {
      nivelRef.current = n;
      setNivel(n);
    }
  }, []);

  const limites = useCallback(() => ({ min: padrao.current * ZOOM_RELATIVO_MINIMO, max: padrao.current * ZOOM_RELATIVO_MAXIMO }), []);
  const tudo = useCallback((): Camera => ({ x: cartaRef.current.largura / 2, y: cartaRef.current.altura / 2, zoom: padrao.current }), []);

  // mede o palco: a câmera inicial mostra a carta inteira; ao redimensionar, mantém o centro e a proporção do zoom
  useEffect(() => {
    const el = caixaRef.current;
    if (!el) return;
    let primeira = true;
    const medir = () => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const novoPadrao = ZOOM_PADRAO(cartaRef.current, r.width, r.height);
      const antigo = padrao.current;
      palco.current = { w: r.width, h: r.height };
      if (primeira) {
        primeira = false;
        padrao.current = novoPadrao;
        cam.current = tudo();
      } else {
        padrao.current = novoPadrao;
        cam.current = { ...cam.current, zoom: cam.current.zoom * (novoPadrao / antigo) };
      }
      aplicar();
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [aplicar, tudo]);

  // paisagem ↔ retrato: outra geometria, volta ao quadro inteiro
  const formatoAnterior = useRef(carta.formato);
  useEffect(() => {
    if (formatoAnterior.current === carta.formato) return;
    formatoAnterior.current = carta.formato;
    const { w, h } = palco.current;
    if (w) padrao.current = ZOOM_PADRAO(carta, w, h);
    cam.current = tudo();
    alvo.current = null;
    aplicar();
  }, [carta, aplicar, tudo]);

  // ---- os corpos (mundo da carta, em coordenadas da carta) que o foco e o cartão conhecem
  const corpos = useMemo(() => {
    const m = new Map<string, Corpo>();
    const metricaPor = new Map(etapas.map((e) => [e.id, e]));
    const docaPor = new Map(mundo.docas.map((d) => [d.chave, d]));
    carta.portais.forEach((p) => m.set(`portal:${p.etapa}`, { tipo: 'portal', chave: `portal:${p.etapa}`, x: p.x, y: p.y, raio: p.tamanho * 0.46, nivel: 0, portal: p, metrica: metricaPor.get(p.etapa), doca: docaPor.get(`portal:${p.etapa}`) }));
    m.set('porto', { tipo: 'porto', chave: 'porto', x: carta.porto.x, y: carta.porto.y, raio: carta.porto.tamanho * 0.46, nivel: 0, porto: carta.porto, metrica: metricaPor.get('closed'), doca: docaPor.get('porto') });
    carta.planetas.forEach((p) => m.set(`planeta:${p.slug}`, { tipo: 'planeta', chave: `planeta:${p.slug}`, x: p.x, y: p.y, raio: p.tamanho * 0.5, nivel: 0, slug: p.slug, planeta: p }));
    carta.naves.forEach((n) => {
      m.set(naveDe(n), { tipo: 'nave', chave: naveDe(n), x: n.x, y: n.y, raio: n.largura * 0.3, nivel: 0, slug: n.slug, nave: n });
      for (const parte of mundo.partes.get(n.id) ?? []) {
        const r = RAIO_DAS_PARTES * n.largura;
        m.set(`parte:${parte.chave}`, { tipo: 'parte', chave: `parte:${parte.chave}`, x: n.x + Math.cos(rad(parte.angulo)) * r, y: n.y + Math.sin(rad(parte.angulo)) * r, raio: n.largura * 0.085, nivel: 2, slug: n.slug, nave: n, parte });
      }
      for (const membro of mundo.equipe.get(n.slug) ?? []) {
        const r = RAIO_DA_EQUIPE * n.largura;
        m.set(`membro:${membro.chave}:${n.id}`, { tipo: 'membro', chave: `membro:${membro.chave}:${n.id}`, x: n.x + Math.cos(rad(membro.angulo)) * r, y: n.y + Math.sin(rad(membro.angulo)) * r, raio: n.largura * 0.08, nivel: 3, slug: n.slug, nave: n, membro });
      }
    });
    mundo.constelacoes.forEach((c) => m.set(`constelacao:${c.id}`, { tipo: 'constelacao', chave: `constelacao:${c.id}`, x: 0, y: 0, raio: 0, nivel: 9 as Nivel, constelacao: c }));
    return m;
  }, [carta, etapas, mundo]);
  const corposRef = useRef(corpos);
  corposRef.current = corpos;
  const nivelParaFoco = useRef<Nivel>(0);
  nivelParaFoco.current = nivel;

  // ---- o laço: voo suave e foco do centro (a cada 6 quadros)
  useEffect(() => {
    if (!visivel) return;
    let raf = 0;
    let ultimo = performance.now();
    let n = 0;
    const quadro = (t: number) => {
      raf = requestAnimationFrame(quadro);
      const dt = Math.min(0.1, (t - ultimo) / 1000);
      ultimo = t;
      if (alvo.current) {
        const novo = aproximar(cam.current, alvo.current, dt, 5);
        cam.current = novo;
        if (novo === alvo.current) alvo.current = null;
        aplicar();
      }
      n += 1;
      if (n % 6 !== 0) return;
      const { w, h } = palco.current;
      if (!w || nivelParaFoco.current < 1) {
        setFoco((f) => (f === null ? f : null));
        return;
      }
      const c = cam.current;
      const focaveis: CorpoFocavel[] = [];
      corposRef.current.forEach((k) => {
        if (k.tipo === 'constelacao' || k.nivel > nivelParaFoco.current) return;
        // a nave some do foco no L2 em diante só se uma parte (ou membro) cobrir o centro; o laço escolhe o menor entre eles
        const p = paraTela(c, k, w, h);
        focaveis.push({ chave: k.chave, x: p.x, y: p.y, raio: k.raio * c.zoom });
      });
      const f = focoDoCentro(focaveis, w, h);
      setFoco((antes) => (antes === f ? antes : f));
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
  }, [visivel, aplicar]);

  // ---- o handle do Universo
  useImperativeHandle(
    ref,
    () => ({
      camera: () => cam.current,
      aplicarCamera: (c, opts) => {
        if (opts?.suave) {
          alvo.current = c;
          return;
        }
        alvo.current = null;
        cam.current = c;
        aplicar();
      },
      tamanho: () => palco.current,
      corpo: (chave) => {
        const slug = chave.startsWith('empresa:') ? chave.slice(8) : null;
        const { w, h } = palco.current;
        if (!slug || !w) return null;
        const k = corpoDoPortalDaEmpresa(cartaRef.current, slug);
        if (!k) return null;
        const p = paraTela(cam.current, k, w, h);
        return { x: p.x, y: p.y, raio: k.raio * cam.current.zoom };
      },
      cameraDoCorpo: (chave, ocupacao = 0.8) => {
        const slug = chave.startsWith('empresa:') ? chave.slice(8) : null;
        const { w, h } = palco.current;
        if (!slug || !w) return null;
        const k = corpoDoPortalDaEmpresa(cartaRef.current, slug);
        if (!k) return null;
        const { min, max } = limites();
        const zoom = Math.min(max, Math.max(min, (ocupacao * Math.min(w, h)) / (2 * k.raio)));
        return { x: k.x, y: k.y, zoom };
      },
      cameraDeTudo: () => (palco.current.w ? tudo() : null),
      limites,
    }),
    [aplicar, limites, tudo],
  );

  // ---- roda: zoom no cursor sem rolar a página
  useEffect(() => {
    const el = caixaRef.current;
    if (!el) return;
    const aoRolar = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const { min, max } = limites();
      const antes = cam.current.zoom;
      const novo = zoomEm(cam.current, e.deltaY < 0 ? 1.14 : 0.877, { x: e.clientX - r.left, y: e.clientY - r.top }, r.width, r.height, min, max);
      if (novo.zoom !== antes && Date.now() - ultimoSomDeZoom.current > 280) {
        ultimoSomDeZoom.current = Date.now();
        tocarSom(novo.zoom > antes ? 'zoomEntra' : 'zoomSai');
      }
      alvo.current = null;
      cam.current = novo;
      aplicar();
    };
    el.addEventListener('wheel', aoRolar, { passive: false });
    return () => el.removeEventListener('wheel', aoRolar);
  }, [aplicar, limites]);

  // ---- ponteiros: um arrasta (folga de 5 px no mouse e 12 px no toque); dois fazem pinça e arrastam juntos
  const ponteiros = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef<{ ini: { x: number; y: number }; ultimo: { x: number; y: number }; dist?: number; meio?: { x: number; y: number } } | null>(null);
  const aoApertar = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ps = [...ponteiros.current.values()];
    alvo.current = null;
    if (ps.length === 1) {
      arrastou.current = false;
      gesto.current = { ini: { x: e.clientX, y: e.clientY }, ultimo: { x: e.clientX, y: e.clientY } };
    } else if (ps.length === 2) {
      const [a, b] = ps as [{ x: number; y: number }, { x: number; y: number }];
      gesto.current = { ini: a, ultimo: a, dist: Math.hypot(a.x - b.x, a.y - b.y), meio: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      arrastou.current = true;
    }
  };
  const aoMover = (e: React.PointerEvent) => {
    if (!ponteiros.current.has(e.pointerId)) return;
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    const caixa = caixaRef.current;
    if (!g || !caixa) return;
    const r = caixa.getBoundingClientRect();
    const ps = [...ponteiros.current.values()];
    const { min, max } = limites();
    if (ps.length >= 2 && g.dist && g.meio) {
      const [a, b] = ps as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const meio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      let c = zoomEm(cam.current, dist / g.dist, { x: meio.x - r.left, y: meio.y - r.top }, r.width, r.height, min, max);
      c = arrastar(c, meio.x - g.meio.x, meio.y - g.meio.y);
      cam.current = c;
      g.dist = dist;
      g.meio = meio;
      aplicar();
      return;
    }
    const folga = e.pointerType === 'touch' ? 12 : 5;
    if (!arrastou.current && Math.hypot(e.clientX - g.ini.x, e.clientY - g.ini.y) <= folga) return;
    if (!arrastou.current) {
      arrastou.current = true;
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      g.ultimo = { x: e.clientX, y: e.clientY };
      return;
    }
    cam.current = arrastar(cam.current, e.clientX - g.ultimo.x, e.clientY - g.ultimo.y);
    g.ultimo = { x: e.clientX, y: e.clientY };
    aplicar();
  };
  const aoSoltar = (e: React.PointerEvent) => {
    ponteiros.current.delete(e.pointerId);
    const resta = [...ponteiros.current.values()][0];
    gesto.current = resta ? { ini: resta, ultimo: resta } : null;
  };
  const aoCancelar = () => {
    ponteiros.current.clear();
    gesto.current = null;
  };

  const voar = (c: Camera) => {
    const { min, max } = limites();
    alvo.current = { ...c, zoom: Math.min(max, Math.max(min, c.zoom)) };
  };
  const ajustarZoom = (fator: number) => {
    tocarSom(fator > 1 ? 'zoomEntra' : 'zoomSai');
    voar({ ...cam.current, zoom: cam.current.zoom * fator });
  };
  const resetar = () => {
    tocarSom('afastar');
    voar(tudo());
  };

  // Esc solta a escolha
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEscolha(null);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, []);

  const escolher = (chave: string) => {
    if (arrastou.current) return;
    tocarSom('atracar');
    setEscolha((atual) => (atual === chave ? null : chave));
  };
  /** O cartão voa até o corpo: aproxima até o nível do corpo. */
  const irAte = (k: Corpo) => {
    const rel = k.tipo === 'parte' || k.tipo === 'nave' ? LIMIAR_DO_NIVEL.l2 * 1.12 : k.tipo === 'membro' ? LIMIAR_DO_NIVEL.l3 * 1.15 : LIMIAR_DO_NIVEL.l1 * 1.35;
    tocarSom('zoomEntra');
    voar({ x: k.tipo === 'parte' || k.tipo === 'membro' ? k.nave.x : k.x, y: k.tipo === 'parte' || k.tipo === 'membro' ? k.nave.y : k.y, zoom: padrao.current * rel });
  };

  // o foco do zoom vira rádio só depois de ficar um tempo no mesmo corpo (como o mapa do Spider)
  const [focoFirme, setFocoFirme] = useState<string | null>(null);
  useEffect(() => {
    setFocoFirme(null);
    if (!foco || nivel < 2) return;
    const t = window.setTimeout(() => setFocoFirme(foco), 1500);
    return () => window.clearTimeout(t);
  }, [foco, nivel]);
  const corpoDe = (chave: string | null) => (chave ? corpos.get(chave) ?? null : null);
  const corpoDoCartao = corpoDe(escolha) ?? corpoDe(foco);
  const corpoDoRadio = corpoDe(escolha) ?? corpoDe(focoFirme);
  const slugDoRadio = corpoDoRadio && 'slug' in corpoDoRadio ? corpoDoRadio.slug : null;
  const nomeDoRadio = corpoDoRadio?.tipo === 'nave' ? corpoDoRadio.nave.nome : corpoDoRadio?.tipo === 'planeta' ? corpoDoRadio.planeta.nome : corpoDoRadio && 'nave' in corpoDoRadio ? corpoDoRadio.nave.nome : '';

  // rádio: a empresa escolhida (ou o corpo em foco firme) transmite as últimas interações; o botão do HUD toca o canal geral
  const [canal, setCanal] = useState<{ chave: string; t: Transmissao; ancora: string } | null>(null);
  useEffect(() => {
    if (!slugDoRadio) return;
    const t = transmissaoDasInteracoes(nomeDoRadio, interacoes.get(slugDoRadio) ?? []);
    if (t) setCanal({ chave: `${slugDoRadio}:${t.geradoEm}`, t, ancora: slugDoRadio });
    else setCanal(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugDoRadio]);
  const tocarCanalGeral = () => {
    if (!canalGeral) return;
    tocarSom('sonar');
    setCanal({ chave: `geral:${Date.now()}`, t: canalGeral, ancora: canalGeral.falas[0]?.quem.slug ?? '' });
  };
  useEffect(() => {
    if (pedidoDoCanal > 0) tocarCanalGeral();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoDoCanal]);

  const parado = !visivel || reduzido;
  const etapaPorId = new Map(etapas.map((e) => [e.id, e]));
  const ganhosNoPorto = carta.naves.filter((n) => n.estado === 'ganho');
  const docaDoPorto = mundo.docas.find((d) => d.chave === 'porto');
  const recentes = useMemo(() => {
    const m = new Map<string, Doca['passagens'][number]>();
    for (const d of mundo.docas) for (const p of d.passagens) if (p.recente) m.set(p.id, p);
    return m;
  }, [mundo.docas]);
  const aoSobrevoar = (chave: string, sim: boolean) => {
    setSobre(sim ? chave : null);
    if (sim && cam.current.zoom / padrao.current >= 1.4) tocarSom('pairarSatelite');
  };
  const destacado = (chave: string) => chave === escolha || chave === foco || chave === sobre;
  const detalhe = useMemo(() => ({ pxPorUnidade: padrao.current * [1.2, 3, 7, 14][nivel]!, videos: nivel >= 1, raioDeToque: 0 }), [nivel]);
  const nivelClasse = nivel;

  return (
    <div
      ref={caixaRef}
      className={`${estilos.carta} ${carta.formato === 'retrato' ? estilos.cartaRetrato : ''} ${embutida ? estilos.cartaEmbutida : ''}`}
      data-parado={parado || undefined}
      data-nomes={nomes || undefined}
      data-nivel={nivelClasse}
      data-constelacoes={constelacoesLigadas || undefined}
      onPointerDown={aoApertar}
      onPointerMove={aoMover}
      onPointerUp={aoSoltar}
      onPointerCancel={aoCancelar}
      onPointerLeave={(e) => e.pointerType === 'mouse' && aoSoltar(e)}
    >
      <div className={estilos.ceu} aria-hidden="true" ref={ceuRef}>
        <div className={estilos.ceuFundo} />
        <div className={estilos.ceuNebulosa} ref={nebRef} />
      </div>

      <svg
        ref={svgRef}
        className={estilos.desenho}
        role="img"
        aria-label={`Carta comercial: ${carta.naves.filter((n) => n.estado === 'aberto').length} negócios em rota, ${ganhosNoPorto.length} ganhos no porto, ${carta.planetas.length} clientes da carteira em órbita, ${mundo.constelacoes.length} constelações`}
      >
        <defs>
          <FiltrosDeGravacao />
          <radialGradient id="comercial-halo">
            <stop offset="0%" stopColor="#c084fc" stopOpacity="0.55" />
            <stop offset="60%" stopColor="#7c3aed" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="comercial-rastro" x1="1" x2="0" y1="0" y2="0">
            <stop offset="0%" stopColor="#c084fc" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
          </linearGradient>
          <filter id="comercial-cinza">
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>

        <NivelDeDetalheContexto.Provider value={detalhe}>
          <g ref={mundoRef}>
            {/* constelações: só onde há dado em comum; as linhas se formam aos poucos, na ordem em que o grupo passou a existir */}
            <g className={estilos.constelacoes}>
              {mundo.linhas.map((l) => (
                <g key={`${l.constelacao}:${l.de}:${l.para}`} className={`${estilos.constelacao} ${destacado(`constelacao:${l.constelacao}`) ? estilos.constelacaoForte : ''}`} data-tipo={l.tipo} style={{ ['--cor' as string]: COR_DA_LIGACAO[l.tipo], ['--atraso' as string]: `${Math.min(l.ordem, 24) * 0.28}s` }}>
                  <path d={`M ${l.a.x} ${l.a.y} L ${l.b.x} ${l.b.y}`} className={estilos.constelacaoLinha} pathLength={1} />
                  <path
                    d={`M ${l.a.x} ${l.a.y} L ${l.b.x} ${l.b.y}`}
                    className={estilos.constelacaoAlvo}
                    onClick={() => escolher(`constelacao:${l.constelacao}`)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar(`constelacao:${l.constelacao}`, true)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar(`constelacao:${l.constelacao}`, false)}
                  >
                    <title>{corpos.get(`constelacao:${l.constelacao}`)?.tipo === 'constelacao' ? (corpos.get(`constelacao:${l.constelacao}`) as Extract<Corpo, { tipo: 'constelacao' }>).constelacao.porque : ''}</title>
                  </path>
                  <circle cx={l.a.x} cy={l.a.y} className={estilos.constelacaoEstrela} />
                  <circle cx={l.b.x} cy={l.b.y} className={estilos.constelacaoEstrela} />
                </g>
              ))}
            </g>

            {/* a rota: o corredor largo, a linha de luz e o fluxo correndo para o porto */}
            <path d={carta.rota} className={estilos.corredor} />
            <path d={carta.rota} className={estilos.rota} />
            <path d={carta.rota} className={estilos.fluxo} />

            {/* portais (etapas); de perto cada um é uma estação com doca */}
            {carta.portais.map((p, k) => {
              const m = etapaPorId.get(p.etapa);
              const ativo = (m?.quantidade ?? 0) > 0;
              const chave = `portal:${p.etapa}`;
              const T = p.tamanho;
              const doca = mundo.docas.find((d) => d.chave === chave);
              const naEtapa = carta.naves.filter((n) => n.etapa === p.etapa && n.estado === 'aberto');
              return (
                <g
                  key={p.etapa}
                  data-corpo={chave}
                  className={`${estilos.portal} ${ativo ? '' : estilos.portalVazio} ${destacado(chave) ? estilos.focado : ''}`}
                  transform={`translate(${p.x} ${p.y})`}
                >
                  <circle r={T * 0.42} fill="url(#comercial-halo)" className={estilos.portalHalo} />
                  <PecaNoSvg id="portal-de-salto" x={-T / 2} y={-T / 2} largura={T} parada={!ativo || parado || nivel >= 2} />
                  <EstacaoDoPortal T={T} angulo={p.angulo} doca={doca} naves={naEtapa} />
                  <circle r={T * 0.5} className={estilos.alvoPortal} onClick={() => escolher(chave)} onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, true)} onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, false)} />
                  <g className={`${estilos.rotulo} ${destacado(chave) ? estilos.rotuloVisivel : ''}`} transform={`translate(0 ${T * 0.56})`}>
                    <text className={estilos.rotuloNome}>
                      <tspan className={estilos.rotuloNumero}>{String(k + 1).padStart(2, '0')}</tspan> {p.nome}
                    </text>
                    <text className={estilos.rotuloDado}>
                      {m?.quantidade ?? 0} {m?.quantidade === 1 ? 'nave' : 'naves'}
                      {m && m.valor > 0 ? ` · ${formatarValor(m.valor)}` : ''}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* o porto: a sede da Sintetica, com a doca dos ganhos e a carteira em órbita */}
            <g data-corpo="porto" className={`${destacado('porto') ? estilos.focado : ''}`} transform={`translate(${carta.porto.x} ${carta.porto.y})`}>
              <circle r={carta.porto.tamanho * 0.84} className={estilos.orbita} />
              <circle r={carta.porto.tamanho * 0.5} fill="url(#comercial-halo)" />
              <PecaNoSvg id="sede-sintetica" x={-carta.porto.tamanho / 2} y={-carta.porto.tamanho / 2} largura={carta.porto.tamanho} parada={parado || toque || nivel >= 2} />
              <EstacaoDoPortal T={carta.porto.tamanho} angulo={carta.portais[3]!.angulo + 180} doca={docaDoPorto} naves={ganhosNoPorto} porto />
              <circle r={carta.porto.tamanho * 0.5} className={estilos.alvoPortal} onClick={() => escolher('porto')} onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar('porto', true)} onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar('porto', false)} />
              <g className={`${estilos.rotulo} ${destacado('porto') ? estilos.rotuloVisivel : ''}`} transform={`translate(0 ${carta.porto.tamanho * 0.52})`}>
                <text className={estilos.rotuloNome}>
                  <tspan className={estilos.rotuloNumero}>05</tspan> Fechado · Sede da Sintetica
                </text>
                <text className={estilos.rotuloDado}>
                  {etapaPorId.get('closed')?.quantidade ?? 0} {etapaPorId.get('closed')?.quantidade === 1 ? 'ganho' : 'ganhos'}
                  {(etapaPorId.get('closed')?.valor ?? 0) > 0 ? ` · ${formatarValor(etapaPorId.get('closed')!.valor)}` : ''}
                </text>
              </g>
            </g>

            {carta.planetas.map((p) => {
              const chave = `planeta:${p.slug}`;
              return (
                <g
                  key={p.slug}
                  data-corpo={p.slug}
                  className={`${estilos.planeta} ${destacado(chave) ? estilos.focado : ''}`}
                  transform={`translate(${p.x} ${p.y})`}
                  style={{ opacity: 0.55 + 0.45 * p.brilho }}
                  onClick={() => escolher(chave)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, true)}
                  onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, false)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${p.nome}, cliente da carteira. Último contato ${tempoRelativo(p.contato?.em ?? null)}.`}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && escolher(chave)}
                >
                  <circle r={p.tamanho * 0.55} className={estilos.alvo} />
                  <PecaNoSvg id={pecaDoPlanetaDaCarteira(p.chaves)} x={-p.tamanho / 2} y={-p.tamanho / 2} largura={p.tamanho} parada />
                  <g className={`${estilos.rotulo} ${destacado(chave) ? estilos.rotuloVisivel : ''}`} transform={`translate(0 ${p.tamanho * 0.5})`}>
                    <text className={estilos.rotuloNome}>{p.nome}</text>
                  </g>
                </g>
              );
            })}

            {/* processos em andamento: proposta indo à frota e voltando pronta */}
            {mundo.fluxos
              .filter((f) => f.tipo === 'proposta-vai' || f.tipo === 'proposta-volta')
              .map((f) => (
                <Mensageira key={f.id} f={f} carta={carta} parado={parado} />
              ))}

            {/* naves (negócios): de perto, o interior e a equipe */}
            {carta.naves.map((n) => {
              const chave = naveDe(n);
              return (
                <NaveDaCarta
                  key={n.id}
                  n={n}
                  chave={chave}
                  destacada={destacado(chave)}
                  escolhida={escolha === chave}
                  parado={parado}
                  partes={mundo.partes.get(n.id) ?? []}
                  equipe={mundo.equipe.get(n.slug) ?? []}
                  fluxos={mundo.fluxos.filter((f) => f.negocioId === n.id)}
                  recente={recentes.get(n.id) ?? null}
                  carta={carta}
                  destaque={destacado}
                  aoEscolher={escolher}
                  aoSobrevoar={aoSobrevoar}
                />
              );
            })}
          </g>
        </NivelDeDetalheContexto.Provider>
      </svg>

      <Retratil id="carta-controles" rotulo="Carta" className={estilos.controlesRetratil} prefixo="sintetica:comercial:retratil:">
        <div className={estilos.controles}>
          <button type="button" onClick={() => ajustarZoom(1.4)} aria-label="Aproximar">
            <Plus size={16} />
          </button>
          <button type="button" onClick={() => ajustarZoom(1 / 1.4)} aria-label="Afastar">
            <Minus size={16} />
          </button>
          <button type="button" onClick={resetar} aria-label="Ver a rota inteira">
            <RotateCcw size={15} />
          </button>
          <button type="button" onClick={tocarCanalGeral} disabled={!canalGeral} aria-label="Ouvir o canal comercial (as últimas interações)" title="Ouvir o canal comercial">
            <Radio size={15} />
          </button>
          <button type="button" onClick={() => alternar('nomes')} aria-pressed={nomes} aria-label="Nomes" title="Nomes de tudo na carta" className={nomes ? estilos.ligado : undefined}>
            <Tag size={15} />
          </button>
          <button type="button" onClick={() => alternar('constelacoes')} aria-pressed={constelacoesLigadas} aria-label="Constelações" title="Constelações (ligações por dado em comum)" className={constelacoesLigadas ? estilos.ligado : undefined}>
            <Sparkle />
          </button>
        </div>
      </Retratil>

      <p className={estilos.dica}>
        {toque
          ? 'Toque numa nave para ver o negócio; pinça aproxima: estações, interior do negócio, equipe.'
          : 'Clique numa nave para ver o negócio; roda aproxima: estações, interior do negócio, equipe.'}
      </p>

      <RadioDaCarta canal={canal} caixaRef={caixaRef} aoFim={() => setCanal(null)} />

      {corpoDoCartao ? (
        <CartaoDoCorpo
          k={corpoDoCartao}
          mundo={mundo}
          aoFechar={() => {
            setEscolha(null);
          }}
          aoIr={() => irAte(corpoDoCartao)}
          podeViajar={!!aoViajarPara && 'slug' in corpoDoCartao && !!empresasComPortal?.has(corpoDoCartao.slug)}
          aoViajar={() => 'slug' in corpoDoCartao && aoViajarPara?.(`empresa:${corpoDoCartao.slug}`)}
        />
      ) : null}
    </div>
  );
});

function Sparkle() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="5" cy="17" r="1.6" />
      <circle cx="12" cy="6" r="1.6" />
      <circle cx="19" cy="15" r="1.6" />
      <path d="M6.3 15.8 10.8 7.4M13.4 6.9l4.9 6.9" />
    </svg>
  );
}

// ---------------------------------------------------------------- L1: estação com doca

function EstacaoDoPortal({ T, angulo, doca, naves, porto = false }: { T: number; angulo: number; doca?: Doca; naves: Nave[]; porto?: boolean }) {
  const R = T * (porto ? 0.5 : 0.52);
  const aberta = !!doca?.aberta;
  const hb = T * 0.2;
  const wb = T * 0.06;
  // uma marca por nave, no arco oposto à doca, na cor da temperatura
  const marcas = naves.slice(0, 14);
  return (
    <g className={estilos.estacao} aria-hidden="true">
      <circle r={R} className={estilos.estacaoAnel} />
      <circle r={R * 0.93} className={estilos.estacaoAnelFino} />
      {marcas.map((n, i) => {
        const a = angulo + 180 + (i - (marcas.length - 1) / 2) * 11;
        return <rect key={n.id} x={R - 2} y={-T * 0.013} width={T * 0.05} height={T * 0.026} rx={T * 0.012} transform={`rotate(${a}) translate(0 0)`} fill={COR_DA_TEMPERATURA[n.temperatura]} opacity={n.estado === 'perdido' ? 0.3 : 0.95} />;
      })}
      <g transform={`rotate(${angulo}) translate(${R} 0)`} className={`${estilos.doca} ${aberta ? estilos.docaAberta : ''}`}>
        <rect x={-wb} y={-hb / 2} width={wb * 2} height={hb} rx={wb * 0.3} className={estilos.docaBoca} />
        <rect x={-wb * 0.6} y={-hb * 0.4} width={wb * 1.2} height={hb * 0.8} className={estilos.docaLuz} />
        <rect x={-wb} y={-hb / 2} width={wb * 2} height={hb / 2} className={`${estilos.docaPorta} ${estilos.docaPortaCima}`} />
        <rect x={-wb} y={0} width={wb * 2} height={hb / 2} className={`${estilos.docaPorta} ${estilos.docaPortaBaixo}`} />
      </g>
    </g>
  );
}

// ---------------------------------------------------------------- processos: a mensageira da proposta

function Mensageira({ f, carta, parado }: { f: Fluxo; carta: Carta; parado: boolean }) {
  const nave = carta.naves.find((n) => n.id === f.negocioId);
  if (!nave) return null;
  const de = f.sentido === 'nave-para-porto' ? { x: nave.x, y: nave.y } : { x: carta.porto.x, y: carta.porto.y };
  const ate = f.sentido === 'nave-para-porto' ? { x: carta.porto.x, y: carta.porto.y } : { x: nave.x, y: nave.y };
  const d = `M ${de.x} ${de.y} L ${ate.x} ${ate.y}`;
  const ang = (Math.atan2(ate.y - de.y, ate.x - de.x) * 180) / Math.PI;
  return (
    <g className={estilos.mensageira} data-sentido={f.sentido} aria-hidden="true">
      <path d={d} className={estilos.mensageiraRota} />
      <g>
        {parado ? null : <animateMotion dur="7s" repeatCount="indefinite" path={d} />}
        <g transform={`rotate(${ang})`}>
          <PecaNoSvg id="carga" x={-22} y={-22} largura={44} parada />
        </g>
      </g>
    </g>
  );
}

// ---------------------------------------------------------------- a nave, o interior (L2) e a equipe (L3)

function NaveDaCarta({
  n,
  chave,
  destacada,
  escolhida,
  parado,
  partes,
  equipe,
  fluxos,
  recente,
  carta,
  destaque,
  aoEscolher,
  aoSobrevoar,
}: {
  n: Nave;
  chave: string;
  destacada: boolean;
  escolhida: boolean;
  parado: boolean;
  partes: Parte[];
  equipe: Membro[];
  fluxos: Fluxo[];
  recente: Doca['passagens'][number] | null;
  carta: Carta;
  destaque: (chave: string) => boolean;
  aoEscolher: (chave: string) => void;
  aoSobrevoar: (chave: string, sim: boolean) => void;
}) {
  const L = n.largura;
  const placa = PECAS.cargueiro.placa;
  const px = (placa.cx - 0.5) * L;
  const py = (placa.cy - 0.5) * L;
  const logo = LOGOS[n.slug];
  const perdido = n.estado === 'perdido';
  const temperatura = TEMPERATURAS.find((t) => t.id === n.temperatura)?.nome ?? '';
  const planeta = useMemo(() => {
    const p = carta.planetas.find((x) => x.slug === n.slug);
    return pecaDoPlanetaDaCarteira(p?.chaves ?? [n.slug]);
  }, [carta.planetas, n.slug]);
  // a nave que acabou de mudar de etapa sai da doca do portal; o ganho recente atraca vindo da doca do porto
  const origem = useMemo(() => {
    if (!recente) return null;
    if (recente.tipo === 'saiu') {
      const p = carta.portais.find((x) => x.etapa === n.etapa);
      if (!p) return null;
      const R = p.tamanho * 0.52;
      return { x: p.x + Math.cos(rad(p.angulo)) * R - n.x, y: p.y + Math.sin(rad(p.angulo)) * R - n.y };
    }
    const a = carta.portais[3]!.angulo + 180;
    const R = carta.porto.tamanho * 0.5;
    return { x: carta.porto.x + Math.cos(rad(a)) * R - n.x, y: carta.porto.y + Math.sin(rad(a)) * R - n.y };
  }, [recente, carta, n.etapa, n.x, n.y]);
  const radio = Math.round(RAIO_DAS_PARTES * L);

  return (
    <g
      data-corpo={n.slug}
      data-nave={n.id}
      className={`${estilos.nave} ${escolhida ? estilos.escolhido : ''} ${destacada ? estilos.focado : ''} ${perdido ? estilos.navePerdida : ''} ${n.atrasado ? estilos.naveAtrasada : ''}`}
      transform={`translate(${n.x} ${n.y})`}
      onClick={() => aoEscolher(chave)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, false)}
      role="button"
      tabIndex={0}
      aria-label={`${n.nome}: ${n.titulo}. ${ETAPAS.find((e) => e.id === n.etapa)?.nome}, ${n.ticket}, ${temperatura}. Último contato ${tempoRelativo(n.contato?.em ?? null)}.${n.atrasado ? ' Atrasado.' : ''}`}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && aoEscolher(chave)}
    >
      <g className={origem ? (recente?.tipo === 'saiu' ? estilos.saindoDaDoca : estilos.atracando) : undefined} style={origem ? { ['--dx' as string]: `${origem.x}px`, ['--dy' as string]: `${origem.y}px` } : undefined}>
        <ellipse rx={L * 0.5} ry={L * 0.2} fill="url(#comercial-halo)" style={{ opacity: perdido ? 0 : n.brilho }} className={estilos.naveHalo} />
        {n.atrasado ? (
          <g className={estilos.alerta} aria-hidden="true">
            <circle r={L * 0.46} />
            <circle r={L * 0.46} className={estilos.alertaOnda} />
          </g>
        ) : null}

        {/* o casco some devagar ao entrar no L2: a empresa aparece como planeta no lugar dele */}
        <g className={estilos.casco}>
          <g transform={`rotate(${n.angulo})`} filter={perdido ? 'url(#comercial-cinza)' : undefined}>
            {!perdido ? <rect x={-L * 0.86} y={-L * 0.035} width={L * 0.46} height={L * 0.07} rx={L * 0.035} fill="url(#comercial-rastro)" className={estilos.rastro} /> : null}
            <g style={{ opacity: perdido ? 0.4 : 0.5 + 0.5 * n.brilho }}>
              <PecaNoSvg id="cargueiro" x={-L / 2} y={-L / 2} largura={L} parada={!escolhida || parado} />
            </g>
            {logo ? (
              <LogoGravada href={logo} cx={px} cy={py} lado={L * 0.05} opacidade={0.9} />
            ) : (
              <text x={px} y={py} className={estilos.placa} style={{ fontSize: L * 0.032 }} aria-hidden="true">
                {iniciais(n.nome)}
              </text>
            )}
          </g>
        </g>
        <rect x={-L * 0.44} y={-L * 0.16} width={L * 0.9} height={L * 0.32} className={estilos.alvo} />

        {/* processos que estão acontecendo, visíveis em qualquer zoom: reunião marcada e cliente esperando resposta */}
        {fluxos
          .filter((f) => f.tipo === 'reuniao' || f.tipo === 'whatsapp')
          .map((f, i) => (
            <g key={f.id} className={`${estilos.selo} ${f.tipo === 'whatsapp' ? estilos.seloAlerta : ''}`} transform={`translate(${L * 0.34 + i * L * 0.16} ${-L * 0.3})`} aria-hidden="true">
              <circle r={L * 0.07} />
              <g transform={`translate(${-L * 0.045} ${-L * 0.045})`}>
                {f.tipo === 'reuniao' ? <CalendarDays size={L * 0.09} strokeWidth={2.4} /> : <MessageCircle size={L * 0.09} strokeWidth={2.4} />}
              </g>
            </g>
          ))}

        <g className={`${estilos.rotulo} ${destacada ? estilos.rotuloVisivel : ''}`} transform={`translate(0 ${L * 0.4})`}>
          <text className={estilos.rotuloNome}>{n.nome}</text>
          <text className={estilos.rotuloDado}>{perdido ? 'perdido' : n.valor > 0 ? n.ticket : 'sem ticket'}</text>
        </g>

        {/* L2: o interior do negócio. A empresa é o planeta; a proposta, o contrato, os contatos e as atividades são as partes */}
        {!perdido ? (
          <g className={estilos.interior} aria-hidden={false}>
            <g className={estilos.interiorPlaneta} pointerEvents="none">
              <circle r={L * 0.3} fill="url(#comercial-halo)" />
              <PecaNoSvg id={planeta} x={-L * 0.22} y={-L * 0.22} largura={L * 0.44} parada />
            </g>
            <circle r={radio} className={estilos.anelInterior} />
            {partes.map((p) => {
              const x = Math.cos(rad(p.angulo)) * radio;
              const y = Math.sin(rad(p.angulo)) * radio;
              const k = `parte:${p.chave}`;
              const Icone = ICONE_DA_PARTE[p.tipo];
              const r = L * 0.085;
              return (
                <g key={p.chave}>
                  <line x1={Math.cos(rad(p.angulo)) * L * 0.24} y1={Math.sin(rad(p.angulo)) * L * 0.24} x2={x} y2={y} className={estilos.espoca} data-estado={p.estado} />
                  <g
                    transform={`translate(${x} ${y})`}
                    className={`${estilos.parte} ${destaque(k) ? estilos.focado : ''}`}
                    data-estado={p.estado}
                    data-corpo={k}
                    onClick={(e) => {
                      e.stopPropagation();
                      aoEscolher(k);
                    }}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar(k, true)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar(k, false)}
                  >
                    <circle r={r * 1.35} className={estilos.parteAnel} />
                    <circle r={r} className={estilos.parteDisco} />
                    <g transform={`translate(${-r * 0.55} ${-r * 0.55})`} className={estilos.parteIcone}>
                      <Icone size={r * 1.1} strokeWidth={2.2} />
                    </g>
                    <g className={`${estilos.rotulo} ${destaque(k) ? estilos.rotuloVisivel : ''}`} transform={`translate(0 ${r * 1.35})`}>
                      <text className={estilos.rotuloNome}>{p.nome}</text>
                    </g>
                  </g>
                </g>
              );
            })}
          </g>
        ) : null}

        {/* L3: gente e agentes trabalhando neste negócio */}
        {!perdido && equipe.length ? (
          <g className={estilos.equipe}>
            {equipe.map((m) => (
              <MembroDaEquipe key={m.chave} m={m} L={L} partes={partes} parado={parado} chave={`membro:${m.chave}:${n.id}`} destacado={destaque(`membro:${m.chave}:${n.id}`)} aoEscolher={aoEscolher} aoSobrevoar={aoSobrevoar} />
            ))}
          </g>
        ) : null}
      </g>
    </g>
  );
}

function EdwinNoSvg({ s, trabalhando }: { s: number; trabalhando: boolean }) {
  const u = s / 64;
  return (
    <g transform={`translate(${-s / 2} ${-s / 2}) scale(${u})`} className={estilos.edwin} data-trabalhando={trabalhando || undefined}>
      <line x1="32" y1="14" x2="32" y2="8" stroke="#e08a4c" strokeWidth="2" strokeLinecap="round" />
      <circle cx="32" cy="6.5" r="3.4" fill="#ff5a4d" className={estilos.edwinLed} />
      <rect x="2.5" y="27" width="7" height="16" rx="3.5" fill="#2b160a" stroke="#e08a4c" strokeWidth="1.6" />
      <rect x="54.5" y="27" width="7" height="16" rx="3.5" fill="#2b160a" stroke="#e08a4c" strokeWidth="1.6" />
      <rect x="8" y="14" width="48" height="42" rx="15" fill="#3a2010" stroke="#e08a4c" strokeWidth="2" />
      {[23, 41].map((cx) => (
        <g key={cx} className={estilos.edwinCarrete} style={{ transformOrigin: `${cx}px 30px` }}>
          <circle cx={cx} cy="30" r="7.5" fill="#2b160a" stroke="#f4bb85" strokeWidth="1.8" />
          <path d={`M${cx} 24.5v11M${cx - 5.5} 30h11`} stroke="#e08a4c" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ))}
      <rect x="22" y="44" width="4" height="6" rx="1" fill="#e08a4c" />
      <rect x="30" y="41" width="4" height="9" rx="1" fill="#f4bb85" />
      <rect x="38" y="44" width="4" height="6" rx="1" fill="#e08a4c" />
    </g>
  );
}

function MembroDaEquipe({
  m,
  L,
  partes,
  parado,
  chave,
  destacado,
  aoEscolher,
  aoSobrevoar,
}: {
  m: Membro;
  L: number;
  partes: Parte[];
  parado: boolean;
  chave: string;
  destacado: boolean;
  aoEscolher: (chave: string) => void;
  aoSobrevoar: (chave: string, sim: boolean) => void;
}) {
  const R = RAIO_DA_EQUIPE * L;
  const x = Math.cos(rad(m.angulo)) * R;
  const y = Math.sin(rad(m.angulo)) * R;
  const s = L * 0.14;
  // o Edwin anda pelas partes que os blocos dele tocam; sem rota fica no lugar dele
  const radioPartes = RAIO_DAS_PARTES * L;
  const ponto = (t: TipoDeParte) => {
    const p = partes.find((q) => q.tipo === t);
    return p ? { x: Math.cos(rad(p.angulo)) * radioPartes, y: Math.sin(rad(p.angulo)) * radioPartes } : null;
  };
  const rota = m.papel === 'edwin' ? m.rota.map(ponto).filter((p): p is { x: number; y: number } => !!p) : [];
  const caminho = rota.length ? `M ${x} ${y} ${rota.map((p) => `L ${p.x * 1.18} ${p.y * 1.18}`).join(' ')} L ${x} ${y}` : null;
  const andando = m.papel === 'edwin' && m.trabalhando && !!caminho && !parado;
  const feixe = m.trabalhando && m.papel !== 'edwin';
  return (
    <g>
      {feixe ? <line x1={x} y1={y} x2="0" y2="0" className={estilos.feixe} data-papel={m.papel} /> : null}
      <g
        className={`${estilos.membro} ${destacado ? estilos.focado : ''}`}
        data-papel={m.papel}
        data-trabalhando={m.trabalhando || undefined}
        data-corpo={chave}
        onClick={(e) => {
          e.stopPropagation();
          aoEscolher(chave);
        }}
        onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar(chave, false)}
      >
        <g transform={andando ? undefined : `translate(${x} ${y})`}>
          {andando ? <animateMotion dur={`${Math.max(8, rota.length * 4)}s`} repeatCount="indefinite" path={caminho!} /> : null}
          <circle r={s * 0.78} className={estilos.membroAlvo} />
          {m.papel === 'edwin' ? (
            <>
              <EdwinNoSvg s={s} trabalhando={m.trabalhando} />
              {m.acao === 'ouvindo' ? (
                <g className={estilos.ondas}>
                  <path d={`M ${s * 0.62} ${-s * 0.2} q ${s * 0.18} ${s * 0.2} 0 ${s * 0.4}`} />
                  <path d={`M ${s * 0.8} ${-s * 0.34} q ${s * 0.3} ${s * 0.34} 0 ${s * 0.68}`} />
                </g>
              ) : null}
              {m.acao === 'enviando' ? (
                <circle r={s * 0.07} cy={-s * 0.62} fill="#f4bb85" className={estilos.envio} />
              ) : null}
            </>
          ) : m.papel === 'vega' ? (
            <PecaNoSvg id="estacao-vega" x={-s * 0.7} y={-s * 0.7} largura={s * 1.4} parada />
          ) : m.papel === 'worker' ? (
            <PecaNoSvg id="worker" x={-s * 0.55} y={-s * 0.55} largura={s * 1.1} parada />
          ) : (
            <g>
              <circle r={s * 0.5} className={estilos.humano} />
              <text className={estilos.humanoSigla} style={{ fontSize: s * 0.42 }}>
                {iniciais(m.nome)}
              </text>
            </g>
          )}
          <g className={`${estilos.rotulo} ${destacado ? estilos.rotuloVisivel : ''}`} transform={`translate(0 ${s * 0.9})`}>
            <text className={estilos.rotuloNome}>{m.nome}</text>
          </g>
        </g>
      </g>
    </g>
  );
}

// ---------------------------------------------------------------- o cartão do corpo em foco ou escolhido

function CartaoDoCorpo({
  k,
  mundo,
  aoFechar,
  aoIr,
  podeViajar,
  aoViajar,
}: {
  k: Corpo;
  mundo: MundoDaCarta;
  aoFechar: () => void;
  aoIr: () => void;
  podeViajar: boolean;
  aoViajar: () => void;
}) {
  const nave = k.tipo === 'nave' ? k.nave : null;
  const planeta = k.tipo === 'planeta' ? k.planeta : null;
  const slug = nave?.slug ?? planeta?.slug ?? ('slug' in k ? k.slug : null);
  const nome =
    k.tipo === 'portal' ? `Portal ${k.portal.nome}` : k.tipo === 'porto' ? 'Sede da Sintetica · porto' : k.tipo === 'planeta' ? k.planeta.nome : k.tipo === 'nave' ? k.nave.nome : k.tipo === 'parte' ? `${k.parte.nome} · ${k.nave.nome}` : k.tipo === 'membro' ? `${k.membro.nome} · ${k.nave.nome}` : `${NOME_DA_LIGACAO[k.constelacao.tipo]}: ${k.constelacao.valor}`;
  const tipo =
    k.tipo === 'portal'
      ? 'Etapa do funil · estação com doca'
      : k.tipo === 'porto'
        ? 'Fechado · porto'
        : k.tipo === 'planeta'
          ? 'Cliente da carteira · em órbita'
          : k.tipo === 'nave'
            ? k.nave.estado === 'ganho'
              ? 'Negócio ganho · no porto'
              : k.nave.estado === 'perdido'
                ? 'Negócio perdido · à deriva'
                : `Negócio · ${ETAPAS.find((x) => x.id === k.nave.etapa)?.nome}`
            : k.tipo === 'parte'
              ? 'Interior do negócio'
              : k.tipo === 'membro'
                ? 'Quem trabalha neste negócio'
                : 'Constelação';
  const porque = k.tipo === 'portal' ? k.portal.porque : k.tipo === 'porto' ? k.porto.porque : k.tipo === 'planeta' ? k.planeta.porque : k.tipo === 'nave' ? k.nave.porque : k.tipo === 'parte' ? k.parte.porque : k.tipo === 'membro' ? k.membro.porque : k.constelacao.porque;
  const contato = nave ? nave.contato : planeta ? planeta.contato : null;
  const constelacoes = slug ? (mundo.constelacoesPorEmpresa.get(slug) ?? []) : [];

  const conversar = () => {
    if (!slug) return;
    const n = nave;
    conversarPorVoz({
      foco: {
        tipo: n ? 'Negócio' : 'Cliente',
        titulo: n ? `${n.nome}: ${n.titulo}` : nome,
        dados: n ? { cliente: slug, negocio_id: n.id, etapa: n.etapa, ticket: n.ticket, dias_na_etapa: n.diasNaEtapa, proximo_passo: n.proximoPasso, atrasado: n.atrasado ? 'sim' : 'não' } : { cliente: slug, status: 'active' },
      },
      abertura: `Vamos conversar por voz sobre ${nave?.nome ?? planeta?.nome ?? nome}. Leia as atividades e as conversas de WhatsApp deste cliente e me conte, curto e falado, como está a relação, o que foi dito por último e qual é o próximo passo.`,
    });
  };
  return (
    <aside className={estilos.cartao} aria-label={nome} onPointerDown={(e) => e.stopPropagation()}>
      <header className={estilos.cartaoTopo}>
        <div style={{ minWidth: 0 }}>
          <p className={estilos.cartaoTipo}>{tipo}</p>
          <h3 className={estilos.cartaoNome}>{nome}</h3>
          {nave ? <p className={estilos.cartaoTitulo}>{nave.titulo}</p> : null}
        </div>
        <button type="button" className={estilos.cartaoFechar} onClick={aoFechar} aria-label="Fechar">
          ×
        </button>
      </header>
      {nave ? (
        <dl className={estilos.cartaoDados}>
          <div>
            <dt>Valor</dt>
            <dd>{nave.valor > 0 ? nave.ticket : 'sem ticket'}</dd>
          </div>
          <div>
            <dt>Nesta etapa</dt>
            <dd>{nave.diasNaEtapa === null ? '—' : nave.diasNaEtapa === 0 ? 'desde hoje' : `há ${nave.diasNaEtapa} d`}</dd>
          </div>
          <div>
            <dt>Temperatura</dt>
            <dd>{TEMPERATURAS.find((t) => t.id === nave.temperatura)?.nome}</dd>
          </div>
        </dl>
      ) : null}
      {k.tipo === 'portal' && k.metrica ? (
        <dl className={estilos.cartaoDados}>
          <div>
            <dt>Naves</dt>
            <dd>{k.metrica.quantidade}</dd>
          </div>
          <div>
            <dt>Valor</dt>
            <dd>{k.metrica.valor > 0 ? formatarValor(k.metrica.valor) : '—'}</dd>
          </div>
          <div>
            <dt>Passagem</dt>
            <dd>{k.metrica.passagem === null ? '—' : `${k.metrica.passagem}%`}</dd>
          </div>
        </dl>
      ) : null}
      {k.tipo === 'parte' ? (
        <p className={estilos.cartaoLinha}>
          <Activity size={13} aria-hidden="true" />
          <span>{k.parte.resumo}</span>
        </p>
      ) : null}
      {k.tipo === 'membro' ? (
        <p className={estilos.cartaoLinha}>
          <Activity size={13} aria-hidden="true" />
          <span>
            {k.membro.trabalhando ? 'Trabalhando agora' : 'Parado'}
            {k.membro.ultimo ? ` · última atividade ${tempoRelativo(k.membro.ultimo)}` : ''}
          </span>
        </p>
      ) : null}
      {(k.tipo === 'portal' || k.tipo === 'porto') && k.doca ? (
        <p className={estilos.cartaoLinha}>
          <Activity size={13} aria-hidden="true" />
          <span>{k.doca.porque}</span>
        </p>
      ) : null}
      {contato ? (
        <p className={estilos.cartaoLinha}>
          <AudioLines size={13} aria-hidden="true" />
          <span>
            {contato.tipo === 'movimento' ? 'Sem contato registrado; último movimento' : `Último contato (${NOME_DO_CONTATO(contato.tipo)})`} {tempoRelativo(contato.em)}: {contato.titulo}
          </span>
        </p>
      ) : null}
      {nave && (nave.proximoPasso || nave.atrasado) ? (
        <p className={`${estilos.cartaoLinha} ${nave.atrasado ? estilos.cartaoAtrasado : ''}`}>
          {nave.atrasado ? <Siren size={13} aria-hidden="true" /> : <CalendarClock size={13} aria-hidden="true" />}
          <span>
            {nave.proximoPasso ?? 'Próximo passo não registrado'}
            {nave.proximoEm ? ` · ${dataCurta(nave.proximoEm)}` : ''}
            {nave.atrasado ? ' · atrasado (passo ou tarefa vencidos)' : ''}
          </span>
        </p>
      ) : null}
      {constelacoes.length && (nave || planeta) ? (
        <p className={estilos.cartaoLinha}>
          <Tag size={13} aria-hidden="true" />
          <span>
            Em {constelacoes.length === 1 ? 'uma constelação' : `${constelacoes.length} constelações`}: {constelacoes.map((c) => `${NOME_DA_LIGACAO[c.tipo].toLowerCase()} (${c.valor})`).slice(0, 3).join('; ')}
          </span>
        </p>
      ) : null}
      <p className={estilos.cartaoPorque}>
        <b>Por que aqui:</b> {porque}
      </p>
      <div className={estilos.cartaoAcoes}>
        {slug && k.tipo !== 'constelacao' ? (
          <button type="button" className={estilos.botaoVoz} onClick={conversar}>
            <AudioLines size={14} aria-hidden="true" /> Conversar com o Vega
          </button>
        ) : null}
        {k.tipo !== 'constelacao' ? (
          <button type="button" className={estilos.botaoLink} onClick={aoIr}>
            Aproximar
          </button>
        ) : null}
        {podeViajar ? (
          <button type="button" className={estilos.botaoLink} onClick={aoViajar}>
            Ver na galáxia
          </button>
        ) : null}
        {nave ? (
          <Link className={estilos.botaoLink} href={`/clientes/crm?negocio=${encodeURIComponent(nave.id)}`}>
            Abrir no CRM
          </Link>
        ) : null}
        {slug ? (
          <Link className={estilos.botaoLink} href={`/clientes/${encodeURIComponent(slug)}`}>
            <ExternalLink size={12} aria-hidden="true" /> Cliente
          </Link>
        ) : null}
      </div>
    </aside>
  );
}
