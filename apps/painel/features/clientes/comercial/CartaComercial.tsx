'use client';

// Carta de navegação comercial (pedido do Gabriel, 2026-10-30): o funil como rota interestelar. Os portais de salto são
// as etapas (a peça `portal-de-salto` toca o loop só quando há nave no trecho dela); o porto é a sede da Sintetica, com
// os ganhos atracados e a carteira em órbita (planetas com a logo de cada empresa); cada negócio é um cargueiro com a
// marca gravada na placa: tamanho = valor, brilho = último contato, alerta piscando = passo ou tarefa vencidos.
// Interação igual à da galáxia: roda dá zoom no cursor, arraste com folga (12 px no toque), pinça em volta do meio dos
// dedos, Esc solta. Clique ou toque numa nave abre o cartão e o rádio dela (as últimas interações em falas curtas, na
// voz e no rádio da galáxia); "Conversar com o Vega" abre a conversa por voz sobre o cliente.
// Leve: no toque as peças ficam paradas (PecaNoSvg), fora da tela as animações param (IntersectionObserver).

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AudioLines, CalendarClock, ExternalLink, Minus, Plus, Radio, RotateCcw, Siren } from 'lucide-react';
import { PECAS, type IdDaPeca } from '../../../components/pecas/catalogo';
import { PecaNoSvg, useMovimentoReduzidoDoNavegador, useTelaDeToque } from '../../../components/pecas/PecaVisual';
import { FiltrosDeGravacao, LogoGravada } from '../../../components/pecas/LogoGravada';
import { tocarTransmissao, type Reproducao, type Transmissao } from '../../../lib/radio';
import { tocarSom } from '../../../lib/sons';
import { conversarPorVoz } from '../../../lib/foco-do-vega';
import { iniciais } from '../pecas/MarcaDoCliente';
import { dataCurta, formatarValor, tempoRelativo } from '../api';
import { ETAPAS, NOME_DA_ATIVIDADE, TEMPERATURAS } from '../types';
import type { Carta, MetricaDaEtapa, Nave, PlanetaDaCarteira } from './carta';
import { transmissaoDasInteracoes, type Interacao } from './radio-comercial';
import estilos from './comercial.module.css';

const ZOOM_MINIMO = 0.7;
const ZOOM_MAXIMO = 5;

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

const NOME_DO_CONTATO = (tipo: NonNullable<Nave['contato']>['tipo']) =>
  tipo === 'whatsapp' ? 'WhatsApp' : tipo === 'movimento' ? 'Movimento' : NOME_DA_ATIVIDADE[tipo];

type Escolha = { tipo: 'nave'; nave: Nave } | { tipo: 'planeta'; planeta: PlanetaDaCarteira };

export interface CartaComercialProps {
  carta: Carta;
  etapas: MetricaDaEtapa[];
  /** interações por empresa (a mais nova primeiro), para o rádio de cada nave */
  interacoes: ReadonlyMap<string, Interacao[]>;
  /** o canal geral (as últimas interações de todas as empresas), tocado pelo botão de rádio */
  canalGeral: Transmissao | null;
  /** cada vez que muda, o canal geral toca (o botão "Ouvir no rádio" do painel ao lado) */
  pedidoDoCanal?: number;
}

export function CartaComercial({ carta, etapas, interacoes, canalGeral, pedidoDoCanal = 0 }: CartaComercialProps) {
  const toque = useTelaDeToque();
  const reduzido = useMovimentoReduzidoDoNavegador();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [animando, setAnimando] = useState(false);
  const [escolha, setEscolha] = useState<Escolha | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);
  const [visivel, setVisivel] = useState(true);
  const visao = useRef({ zoom, pan });
  visao.current = { zoom, pan };
  const svgRef = useRef<SVGSVGElement>(null);
  const caixaRef = useRef<HTMLDivElement>(null);
  const arrastou = useRef(false);
  const ultimoSomDeZoom = useRef(0);
  const cx = carta.largura / 2;
  const cy = carta.altura / 2;

  // fora da tela, as animações (rota, alertas, motores) param
  useEffect(() => {
    const el = caixaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([e]) => setVisivel(!!e?.isIntersecting), { threshold: 0.02 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const escala = useCallback(() => {
    const r = svgRef.current?.getBoundingClientRect();
    return r && r.width > 0 ? r.width / carta.largura : 1;
  }, [carta.largura]);

  /** Zoom em volta de um ponto da tela (cursor ou meio dos dedos), mantendo esse ponto parado. */
  const zoomNoPonto = useCallback(
    (clienteX: number, clienteY: number, z1: number, arrasto = { x: 0, y: 0 }) => {
      const r = svgRef.current?.getBoundingClientRect();
      if (!r || r.width === 0) return;
      const k = r.width / carta.largura;
      const px = (clienteX - r.left) / k;
      const py = (clienteY - r.top) / k;
      const { pan: p0, zoom: z0 } = visao.current;
      const z = Math.min(ZOOM_MAXIMO, Math.max(ZOOM_MINIMO, z1));
      const novo = { x: px - cx - ((px - cx - p0.x) * z) / z0 + arrasto.x / k, y: py - cy - ((py - cy - p0.y) * z) / z0 + arrasto.y / k };
      visao.current = { zoom: z, pan: novo };
      setZoom(z);
      setPan(novo);
    },
    [carta.largura, cx, cy],
  );

  // Roda: zoom no cursor sem rolar a página (ouvinte nativo, não passivo)
  useEffect(() => {
    const el = caixaRef.current;
    if (!el) return;
    const aoRolar = (e: WheelEvent) => {
      e.preventDefault();
      const z0 = visao.current.zoom;
      const z1 = z0 * (e.deltaY < 0 ? 1.12 : 0.89);
      if (Date.now() - ultimoSomDeZoom.current > 280) {
        ultimoSomDeZoom.current = Date.now();
        tocarSom(z1 > z0 ? 'zoomEntra' : 'zoomSai');
      }
      zoomNoPonto(e.clientX, e.clientY, z1);
    };
    el.addEventListener('wheel', aoRolar, { passive: false });
    return () => el.removeEventListener('wheel', aoRolar);
  }, [zoomNoPonto]);

  // Ponteiros: um arrasta (folga de 5 px no mouse e 12 px no toque, para o toque não virar arraste); dois fazem pinça
  // em volta do meio dos dedos e arrastam juntos; cancelamento do sistema solta tudo
  const ponteiros = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef<{ ini: { x: number; y: number }; pan0: { x: number; y: number }; dist?: number; meio?: { x: number; y: number } } | null>(null);
  const aoApertar = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const ps = [...ponteiros.current.values()];
    if (ps.length === 1) {
      arrastou.current = false;
      gesto.current = { ini: { x: e.clientX, y: e.clientY }, pan0: visao.current.pan };
    } else if (ps.length === 2) {
      const [a, b] = ps as [{ x: number; y: number }, { x: number; y: number }];
      gesto.current = { ini: a, pan0: visao.current.pan, dist: Math.hypot(a.x - b.x, a.y - b.y), meio: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      arrastou.current = true;
    }
  };
  const aoMover = (e: React.PointerEvent) => {
    if (!ponteiros.current.has(e.pointerId)) return;
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesto.current;
    if (!g) return;
    const ps = [...ponteiros.current.values()];
    if (ps.length >= 2 && g.dist && g.meio) {
      const [a, b] = ps as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const meio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      zoomNoPonto(meio.x, meio.y, visao.current.zoom * (dist / g.dist), { x: meio.x - g.meio.x, y: meio.y - g.meio.y });
      g.dist = dist;
      g.meio = meio;
      return;
    }
    const folga = e.pointerType === 'touch' ? 12 : 5;
    const dx = e.clientX - g.ini.x;
    const dy = e.clientY - g.ini.y;
    if (!arrastou.current && Math.hypot(dx, dy) <= folga) return;
    if (!arrastou.current) {
      arrastou.current = true;
      // o arraste começa: os cliques nas peças não valem mais até soltar
      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    }
    const k = escala();
    const novo = { x: g.pan0.x + dx / k, y: g.pan0.y + dy / k };
    visao.current = { ...visao.current, pan: novo };
    setPan(novo);
  };
  const aoSoltar = (e: React.PointerEvent) => {
    ponteiros.current.delete(e.pointerId);
    const resta = [...ponteiros.current.values()][0];
    // tirou um dos dois dedos: o que ficou continua arrastando dali
    gesto.current = resta ? { ini: resta, pan0: visao.current.pan } : null;
  };
  const aoCancelar = () => {
    ponteiros.current.clear();
    gesto.current = null;
  };

  const ajustarZoom = (fator: number) => {
    tocarSom(fator > 1 ? 'zoomEntra' : 'zoomSai');
    setAnimando(true);
    const r = svgRef.current?.getBoundingClientRect();
    if (r) zoomNoPonto(r.left + r.width / 2, r.top + r.height / 2, visao.current.zoom * fator);
    window.setTimeout(() => setAnimando(false), 300);
  };
  const resetar = () => {
    tocarSom('afastar');
    setAnimando(true);
    visao.current = { zoom: 1, pan: { x: 0, y: 0 } };
    setZoom(1);
    setPan({ x: 0, y: 0 });
    window.setTimeout(() => setAnimando(false), 450);
  };

  // Esc solta a escolha
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEscolha(null);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, []);

  const escolher = (e: Escolha) => {
    if (arrastou.current) return;
    tocarSom('atracar');
    setEscolha((atual) => {
      const mesma = atual && e.tipo === atual.tipo && (e.tipo === 'nave' ? atual.tipo === 'nave' && atual.nave.id === e.nave.id : atual.tipo === 'planeta' && atual.planeta.slug === e.planeta.slug);
      return mesma ? null : e;
    });
  };

  // a escolha segue o dado novo (a nave pode ter mudado de etapa ao vivo)
  const escolhaAtual = useMemo((): Escolha | null => {
    if (!escolha) return null;
    if (escolha.tipo === 'nave') {
      const n = carta.naves.find((x) => x.id === escolha.nave.id);
      return n ? { tipo: 'nave', nave: n } : null;
    }
    const p = carta.planetas.find((x) => x.slug === escolha.planeta.slug);
    return p ? { tipo: 'planeta', planeta: p } : null;
  }, [escolha, carta]);
  const slugEscolhido = escolhaAtual ? (escolhaAtual.tipo === 'nave' ? escolhaAtual.nave.slug : escolhaAtual.planeta.slug) : null;

  // rádio: a nave (ou planeta) escolhida transmite as últimas interações; o botão do HUD toca o canal geral
  const [canal, setCanal] = useState<{ chave: string; t: Transmissao; ancora: string } | null>(null);
  useEffect(() => {
    if (!escolhaAtual || !slugEscolhido) return;
    const nome = escolhaAtual.tipo === 'nave' ? escolhaAtual.nave.nome : escolhaAtual.planeta.nome;
    const t = transmissaoDasInteracoes(nome, interacoes.get(slugEscolhido) ?? []);
    if (t) setCanal({ chave: `${slugEscolhido}:${t.geradoEm}`, t, ancora: slugEscolhido });
    else setCanal(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugEscolhido]);
  const tocarCanalGeral = () => {
    if (!canalGeral) return;
    tocarSom('sonar');
    setCanal({ chave: `geral:${Date.now()}`, t: canalGeral, ancora: canalGeral.falas[0]?.quem.slug ?? '' });
  };
  useEffect(() => {
    if (pedidoDoCanal > 0) tocarCanalGeral();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pedidoDoCanal]);

  const transform = `translate(${cx + pan.x} ${cy + pan.y}) scale(${zoom}) translate(${-cx} ${-cy})`;
  const parado = !visivel || reduzido;
  const etapaPorId = new Map(etapas.map((e) => [e.id, e]));
  // altura da linha dos rótulos (no retrato as letras são maiores: o desenho fica estreito na tela)
  const lh = carta.formato === 'retrato' ? 30 : 21;
  const fechado = etapaPorId.get('closed');
  const ganhosNoPorto = carta.naves.filter((n) => n.estado === 'ganho');

  return (
    <div
      ref={caixaRef}
      className={`${estilos.carta} ${carta.formato === 'retrato' ? estilos.cartaRetrato : ''}`}
      data-parado={parado || undefined}
      onPointerDown={aoApertar}
      onPointerMove={aoMover}
      onPointerUp={aoSoltar}
      onPointerCancel={aoCancelar}
      onPointerLeave={(e) => e.pointerType === 'mouse' && aoSoltar(e)}
    >
      <div className={estilos.ceu} aria-hidden="true" style={{ transform: reduzido ? undefined : `translate3d(${pan.x * 0.12}px, ${pan.y * 0.12}px, 0)` }}>
        <div className={estilos.ceuFundo} />
        <div className={estilos.ceuNebulosa} style={{ transform: reduzido ? undefined : `translate3d(${pan.x * 0.2}px, ${pan.y * 0.2}px, 0)` }} />
      </div>

      <svg
        ref={svgRef}
        className={estilos.desenho}
        viewBox={`0 0 ${carta.largura} ${carta.altura}`}
        role="img"
        aria-label={`Carta comercial: ${carta.naves.filter((n) => n.estado === 'aberto').length} negócios em rota, ${ganhosNoPorto.length} ganhos no porto, ${carta.planetas.length} clientes da carteira em órbita`}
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

        <g transform={transform} className={animando ? estilos.camadaAnimando : undefined}>
          {/* a rota: o corredor largo, a linha de luz e o fluxo correndo para o porto */}
          <path d={carta.rota} className={estilos.corredor} />
          <path d={carta.rota} className={estilos.rota} />
          <path d={carta.rota} className={estilos.fluxo} />

          {/* portais (etapas) */}
          {carta.portais.map((p, k) => {
            const m = etapaPorId.get(p.etapa);
            const ativo = (m?.quantidade ?? 0) > 0;
            const T = p.tamanho;
            return (
              <g key={p.etapa} data-corpo={`portal:${p.etapa}`} className={`${estilos.portal} ${ativo ? '' : estilos.portalVazio}`} transform={`translate(${p.x} ${p.y})`}>
                <circle r={T * 0.42} fill="url(#comercial-halo)" className={estilos.portalHalo} />
                <PecaNoSvg id="portal-de-salto" x={-T / 2} y={-T / 2} largura={T} parada={!ativo || parado} />
                <g
                  className={estilos.portalRotulo}
                  data-lado={p.rotulo}
                  transform={p.rotulo === 'baixo' ? `translate(0 ${T * 0.56})` : `translate(${(p.rotulo === 'esquerda' ? -1 : 1) * T * 0.46} ${-12})`}
                >
                  <text className={estilos.portalNome}>
                    <tspan className={estilos.portalNumero}>{String(k + 1).padStart(2, '0')}</tspan> {p.nome}
                  </text>
                  <text y={lh * 1.15} className={estilos.portalDado}>
                    {m?.quantidade ?? 0} {m?.quantidade === 1 ? 'nave' : 'naves'}
                    {m && m.valor > 0 ? ` · ${formatarValor(m.valor)}` : ''}
                  </text>
                  <text y={lh * 2.15} className={estilos.portalDado}>
                    {m?.diasMedios !== null && m?.diasMedios !== undefined ? `parado ${String(m.diasMedios).replace('.', ',')} d` : 'sem nave parada'}
                  </text>
                  {m?.passagem !== null && m?.passagem !== undefined ? (
                    <text y={lh * 3.15} className={estilos.portalDado}>
                      passagem {m.passagem}%
                    </text>
                  ) : null}
                </g>
              </g>
            );
          })}

          {/* o porto: a sede da Sintetica, com a carteira em órbita */}
          <g data-corpo="porto" transform={`translate(${carta.porto.x} ${carta.porto.y})`}>
            <circle r={carta.porto.tamanho * 0.84} className={estilos.orbita} />
            <circle r={carta.porto.tamanho * 0.5} fill="url(#comercial-halo)" />
            <PecaNoSvg id="sede-sintetica" x={-carta.porto.tamanho / 2} y={-carta.porto.tamanho / 2} largura={carta.porto.tamanho} parada={parado || toque} />
            <g transform={`translate(0 ${carta.porto.tamanho * 0.5 + 8})`}>
              <text className={estilos.portalNome}>
                <tspan className={estilos.portalNumero}>05</tspan> Fechado · Sede da Sintetica
              </text>
              <text y={lh * 1.15} className={estilos.portalDado}>
                {fechado?.quantidade ?? 0} {fechado?.quantidade === 1 ? 'ganho' : 'ganhos'}
                {fechado && fechado.valor > 0 ? ` · ${formatarValor(fechado.valor)}` : ''}
              </text>
              {fechado?.passagem !== null && fechado?.passagem !== undefined ? (
                <text y={lh * 2.15} className={estilos.portalDado}>
                  passagem {fechado.passagem}%
                </text>
              ) : null}
            </g>
          </g>

          {carta.planetas.map((p) => (
            <g
              key={p.slug}
              data-corpo={p.slug}
              className={`${estilos.planeta} ${slugEscolhido === p.slug ? estilos.escolhido : ''}`}
              transform={`translate(${p.x} ${p.y})`}
              style={{ opacity: 0.55 + 0.45 * p.brilho }}
              onClick={() => escolher({ tipo: 'planeta', planeta: p })}
              onPointerEnter={() => setSobre(p.slug)}
              onPointerLeave={() => setSobre(null)}
              role="button"
              tabIndex={0}
              aria-label={`${p.nome}, cliente da carteira. Último contato ${tempoRelativo(p.contato?.em ?? null)}.`}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && escolher({ tipo: 'planeta', planeta: p })}
            >
              <circle r={p.tamanho * 0.55} className={estilos.alvo} />
              <PecaNoSvg id={pecaDoPlanetaDaCarteira(p.chaves)} x={-p.tamanho / 2} y={-p.tamanho / 2} largura={p.tamanho} parada />
              <text y={p.tamanho * 0.5 + 16} className={`${estilos.rotuloNave} ${sobre === p.slug || slugEscolhido === p.slug ? estilos.rotuloForte : ''}`}>
                {p.nome}
              </text>
            </g>
          ))}

          {/* naves (negócios) */}
          {carta.naves.map((n) => (
            <NaveDaCarta
              key={n.id}
              n={n}
              lh={lh}
              escolhida={escolhaAtual?.tipo === 'nave' && escolhaAtual.nave.id === n.id}
              sobre={sobre === n.id}
              parado={parado}
              aoEscolher={() => escolher({ tipo: 'nave', nave: n })}
              aoSobrevoar={(sim) => {
                setSobre(sim ? n.id : null);
                if (sim && visao.current.zoom >= 1.4) tocarSom('pairarSatelite');
              }}
            />
          ))}
        </g>
      </svg>

      <div className={estilos.controles}>
        <button type="button" onClick={() => ajustarZoom(1.25)} aria-label="Aproximar">
          <Plus size={16} />
        </button>
        <button type="button" onClick={() => ajustarZoom(0.8)} aria-label="Afastar">
          <Minus size={16} />
        </button>
        <button type="button" onClick={resetar} aria-label="Ver a rota inteira">
          <RotateCcw size={15} />
        </button>
        <button type="button" onClick={tocarCanalGeral} disabled={!canalGeral} aria-label="Ouvir o canal comercial (as últimas interações)" title="Ouvir o canal comercial">
          <Radio size={15} />
        </button>
      </div>

      <p className={estilos.dica}>
        {toque
          ? 'Toque numa nave para ver o negócio e ouvir o rádio; pinça para zoom, arraste para navegar.'
          : 'Clique numa nave para ver o negócio e ouvir o rádio; roda para zoom, arraste para navegar.'}
      </p>

      <RadioDaCarta canal={canal} caixaRef={caixaRef} aoFim={() => setCanal(null)} />

      {escolhaAtual ? <CartaoDaEscolha e={escolhaAtual} aoFechar={() => setEscolha(null)} /> : null}
    </div>
  );
}

function NaveDaCarta({
  n,
  lh,
  escolhida,
  sobre,
  parado,
  aoEscolher,
  aoSobrevoar,
}: {
  n: Nave;
  lh: number;
  escolhida: boolean;
  sobre: boolean;
  parado: boolean;
  aoEscolher: () => void;
  aoSobrevoar: (sim: boolean) => void;
}) {
  const L = n.largura;
  const placa = PECAS.cargueiro.placa;
  const px = (placa.cx - 0.5) * L;
  const py = (placa.cy - 0.5) * L;
  const logo = LOGOS[n.slug];
  const perdido = n.estado === 'perdido';
  // o nome vai logo abaixo do casco, que fica mais alto quanto mais a nave aponta para baixo (retrato)
  const rad = (n.angulo * Math.PI) / 180;
  const abaixo = Math.abs(Math.sin(rad)) * L * 0.4 + Math.abs(Math.cos(rad)) * L * 0.14 + 16;
  const temperatura = TEMPERATURAS.find((t) => t.id === n.temperatura)?.nome ?? '';
  return (
    <g
      data-corpo={n.slug}
      data-nave={n.id}
      className={`${estilos.nave} ${escolhida ? estilos.escolhido : ''} ${perdido ? estilos.navePerdida : ''} ${n.atrasado ? estilos.naveAtrasada : ''}`}
      transform={`translate(${n.x} ${n.y})`}
      onClick={aoEscolher}
      onPointerEnter={(e) => e.pointerType === 'mouse' && aoSobrevoar(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && aoSobrevoar(false)}
      role="button"
      tabIndex={0}
      aria-label={`${n.nome}: ${n.titulo}. ${ETAPAS.find((e) => e.id === n.etapa)?.nome}, ${n.ticket}, ${temperatura}. Último contato ${tempoRelativo(n.contato?.em ?? null)}.${n.atrasado ? ' Atrasado.' : ''}`}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && aoEscolher()}
    >
      <ellipse rx={L * 0.5} ry={L * 0.2} fill="url(#comercial-halo)" style={{ opacity: perdido ? 0 : n.brilho }} className={estilos.naveHalo} />
      {n.atrasado ? (
        <g className={estilos.alerta} aria-hidden="true">
          <circle r={L * 0.46} />
          <circle r={L * 0.46} className={estilos.alertaOnda} />
        </g>
      ) : null}
      <g transform={`rotate(${n.angulo})`} filter={perdido ? 'url(#comercial-cinza)' : undefined}>
        {!perdido ? <rect x={-L * 0.86} y={-L * 0.035} width={L * 0.46} height={L * 0.07} rx={L * 0.035} fill="url(#comercial-rastro)" className={estilos.rastro} /> : null}
        <g style={{ opacity: perdido ? 0.4 : 0.5 + 0.5 * n.brilho }}>
          <PecaNoSvg id="cargueiro" x={-L / 2} y={-L / 2} largura={L} parada={!escolhida || parado} />
        </g>
        {/* a placa lisa do casco leva a marca do cliente gravada (ou as iniciais, sem logo) */}
        {logo ? (
          <LogoGravada href={logo} cx={px} cy={py} lado={L * 0.05} opacidade={0.9} />
        ) : (
          <text x={px} y={py} className={estilos.placa} style={{ fontSize: L * 0.032 }} aria-hidden="true">
            {iniciais(n.nome)}
          </text>
        )}
        <rect x={-L * 0.44} y={-L * 0.16} width={L * 0.9} height={L * 0.32} className={estilos.alvo} />
      </g>
      <text y={abaixo} className={`${estilos.rotuloNave} ${sobre || escolhida ? estilos.rotuloForte : ''}`}>
        {n.nome}
      </text>
      <text y={abaixo + lh * 0.86} className={estilos.rotuloValor}>
        {perdido ? 'perdido' : n.valor > 0 ? n.ticket : 'sem ticket'}
      </text>
    </g>
  );
}

/** O balão de quem fala no rádio, preso à nave (ou ao planeta) dela; segue o zoom e o arraste a cada quadro. */
function RadioDaCarta({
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

function CartaoDaEscolha({ e, aoFechar }: { e: Escolha; aoFechar: () => void }) {
  const nome = e.tipo === 'nave' ? e.nave.nome : e.planeta.nome;
  const slug = e.tipo === 'nave' ? e.nave.slug : e.planeta.slug;
  const contato = e.tipo === 'nave' ? e.nave.contato : e.planeta.contato;
  const conversar = () => {
    const n = e.tipo === 'nave' ? e.nave : null;
    conversarPorVoz({
      foco: {
        tipo: n ? 'Negócio' : 'Cliente',
        titulo: n ? `${n.nome}: ${n.titulo}` : nome,
        dados: n
          ? { cliente: slug, negocio_id: n.id, etapa: n.etapa, ticket: n.ticket, dias_na_etapa: n.diasNaEtapa, proximo_passo: n.proximoPasso, atrasado: n.atrasado ? 'sim' : 'não' }
          : { cliente: slug, status: 'active' },
      },
      abertura: `Vamos conversar por voz sobre ${nome}. Leia as atividades e as conversas de WhatsApp deste cliente e me conte, curto e falado, como está a relação, o que foi dito por último e qual é o próximo passo.`,
    });
  };
  return (
    <aside className={estilos.cartao} aria-label={`${nome}${e.tipo === 'nave' ? `: ${e.nave.titulo}` : ''}`}>
      <header className={estilos.cartaoTopo}>
        <div style={{ minWidth: 0 }}>
          <p className={estilos.cartaoTipo}>{e.tipo === 'nave' ? (e.nave.estado === 'ganho' ? 'Negócio ganho · no porto' : e.nave.estado === 'perdido' ? 'Negócio perdido · à deriva' : `Negócio · ${ETAPAS.find((x) => x.id === e.nave.etapa)?.nome}`) : 'Cliente da carteira · em órbita'}</p>
          <h3 className={estilos.cartaoNome}>{nome}</h3>
          {e.tipo === 'nave' ? <p className={estilos.cartaoTitulo}>{e.nave.titulo}</p> : null}
        </div>
        <button type="button" className={estilos.cartaoFechar} onClick={aoFechar} aria-label="Fechar">
          ×
        </button>
      </header>
      {e.tipo === 'nave' ? (
        <dl className={estilos.cartaoDados}>
          <div>
            <dt>Valor</dt>
            <dd>{e.nave.valor > 0 ? e.nave.ticket : 'sem ticket'}</dd>
          </div>
          <div>
            <dt>Nesta etapa</dt>
            <dd>{e.nave.diasNaEtapa === null ? '—' : e.nave.diasNaEtapa === 0 ? 'desde hoje' : `há ${e.nave.diasNaEtapa} d`}</dd>
          </div>
          <div>
            <dt>Temperatura</dt>
            <dd>{TEMPERATURAS.find((t) => t.id === e.nave.temperatura)?.nome}</dd>
          </div>
        </dl>
      ) : null}
      <p className={estilos.cartaoLinha}>
        <AudioLines size={13} aria-hidden="true" />
        {contato ? (
          <span>
            {contato.tipo === 'movimento' ? 'Sem contato registrado; último movimento' : `Último contato (${NOME_DO_CONTATO(contato.tipo)})`} {tempoRelativo(contato.em)}: {contato.titulo}
          </span>
        ) : (
          <span>Nenhum contato registrado.</span>
        )}
      </p>
      {e.tipo === 'nave' && (e.nave.proximoPasso || e.nave.atrasado) ? (
        <p className={`${estilos.cartaoLinha} ${e.nave.atrasado ? estilos.cartaoAtrasado : ''}`}>
          {e.nave.atrasado ? <Siren size={13} aria-hidden="true" /> : <CalendarClock size={13} aria-hidden="true" />}
          <span>
            {e.nave.proximoPasso ?? 'Próximo passo não registrado'}
            {e.nave.proximoEm ? ` · ${dataCurta(e.nave.proximoEm)}` : ''}
            {e.nave.atrasado ? ' · atrasado (passo ou tarefa vencidos)' : ''}
          </span>
        </p>
      ) : null}
      <div className={estilos.cartaoAcoes}>
        <button type="button" className={estilos.botaoVoz} onClick={conversar}>
          <AudioLines size={14} aria-hidden="true" /> Conversar com o Vega
        </button>
        {e.tipo === 'nave' ? (
          <Link className={estilos.botaoLink} href={`/clientes/crm?negocio=${encodeURIComponent(e.nave.id)}`}>
            Abrir no CRM
          </Link>
        ) : null}
        <Link className={estilos.botaoLink} href={`/clientes/${encodeURIComponent(slug)}`}>
          <ExternalLink size={12} aria-hidden="true" /> Cliente
        </Link>
      </div>
    </aside>
  );
}
