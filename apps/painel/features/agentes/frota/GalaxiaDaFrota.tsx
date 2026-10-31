'use client';

// Galáxia da frota (D1b / D1c): o sol no centro é o cérebro do painel (clique abre o Vega); os bots centrais são estações
// de batalha com a logo do Grok no prato (vídeo em loop nas 4; a do Cobaia, bot de testes, só toca testando, com o anel tracejado de teste); as estações
// de comando do Vega mandam naves vivas para os planetas; cada planeta é um projeto, com bots de tarefa como estações espaciais
// e agentes como luas em órbita com a logo da ferramenta.
// Tópicos G1-G8: vídeos com alfa, zoom e arraste suaves, painel lateral do planeta focado, cartão flutuante e mapa de sistemas.
// Interação: o arraste segue o dedo e o mouse (em unidades do desenho), a roda dá zoom no ponto do cursor sem rolar a
// página, pinça proporcional, Esc solta o foco. No toque, o primeiro toque num corpo mostra quem é (cartão com o botão de
// conversar) e o segundo abre a conversa; no mouse, passar mostra e clicar abre. Passar ou focar um planeta acende a rota
// das naves e a linha de comando dos bots centrais que trabalham nele. No celular e no tablet em pé o desenho fica em pé
// (formato retrato).
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Compass, Minus, Plus, RotateCcw } from 'lucide-react';
import { abrirVega } from '../../../lib/foco-do-vega';
import { tocarSom, type SomDaPlataforma } from '../../../lib/sons';
import { ambienteDaGalaxia } from '../../../lib/ambiente-da-galaxia';
import { marcaDoAgente } from '../../../components/vega/LogoDoAgente';
import { FiltrosDeGravacao, LogoGravada } from '../../../components/pecas/LogoGravada';
import { peca } from '../../../components/pecas/catalogo';
import { ehBot, ehCentral, NOME_DO_PAPEL, NOME_DO_STATUS, NOME_DO_TIPO, type AgenteDaFrota, type Frota } from './frota-api';
import { abrirConversaCom } from './FrotaPorProjeto';
import { alcanceDasOrbitas, ESPECIALISTAS_PADRAO, montarGalaxia, SERVICOS, todosOsCorpos, type Especialista, type FichaDeEspecialista, type Formato, type Lua, type Planeta, type Sede } from './galaxia';
import { CartaoFlutuante } from './CartaoFlutuante';
import { RadioDaGalaxia, ZOOM_DO_RADIO, type CanalDoRadio } from './RadioDaGalaxia';
import { buscarConversaDaRota, buscarTransmissao, transmissaoDaRota, transmissaoDoDado, type Transmissao } from '../../../lib/radio';
import { PainelLateralDoProjeto } from './PainelLateralDoProjeto';
import { MapaDeSistemas } from './MapaDeSistemas';
import { CeuDaGalaxia } from './CeuDaGalaxia';
import { useTarefasDosClientes } from './useTarefasDosClientes';
import estilos from './galaxia.module.css';
import { NivelDeDetalheContexto, PecaNoSvg, useMovimentoReduzidoDoNavegador } from '../../../components/pecas/PecaVisual';
import type { IdDaPeca } from '../../../components/pecas/catalogo';
import { BotaoDoManual, SeloDaCamada } from '../../../components/frota/ManualDeBordo';
import { useManualDeBordo } from '../../../lib/camadas';
import { Sheet } from '@painel/ui';
import { EstacaoDoSpider, FiosDaTeia, type AlvoDoFio } from '../../../components/spider/EstacaoDoSpider';
import { TeiaDoSpider } from '../../../components/spider/TeiaDoSpider';
import { HeroDoSpider } from '../../../components/spider/HeroDoSpider';
import { useSpiderTeia } from '../../../components/spider/useSpiderTeia';

/** As peças de planeta ocupam 84% do quadrado (scripts/pecas/fonte_quadrada.py): o desenho compensa. */
/** Zoom máximo: as peças têm resolução para isso (imagens de 512 a 1024 px, loops de 512 a 720). */
const ZOOM_MAXIMO = 6;
const OCUPA = 0.84;

function useMidia(consulta: string): boolean {
  const [bate, setBate] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(consulta);
    const aplicar = () => setBate(mq.matches);
    aplicar();
    mq.addEventListener('change', aplicar);
    return () => mq.removeEventListener('change', aplicar);
  }, [consulta]);
  return bate;
}


function rotulo(a: AgenteDaFrota): string {
  return [a.nome, a.papel && a.papel !== 'hosted' ? NOME_DO_PAPEL[a.papel] : NOME_DO_TIPO[a.tipo], a.projeto?.nome, NOME_DO_STATUS[a.status]]
    .filter(Boolean)
    .join(' · ');
}

function curto(t: string, max: number): string {
  return t.length > max ? `${t.slice(0, max - 1).trimEnd()}…` : t;
}

/** Área invisível de clique e toque em volta do corpo (raio fixo na tela, vindo do nível de detalhe). */
function AreaDeToque({ minimo = 0 }: { minimo?: number }) {
  const { raioDeToque } = useContext(NivelDeDetalheContexto);
  const r = Math.max(raioDeToque, minimo);
  return r > 0 ? <circle r={r} className={estilos.areaDeToque} aria-hidden="true" /> : null;
}

/** Um corpo clicável (estação, lua, bot): abre o Vega focado no agente. */
function Alvo({
  a,
  frota,
  children,
  className,
  aoSobrevoar,
  aoSair,
  aoEscolher,
}: {
  a: AgenteDaFrota;
  frota: Frota;
  children: React.ReactNode;
  className?: string;
  aoSobrevoar?: (e: React.MouseEvent) => void;
  aoSair?: () => void;
  /** no toque: o primeiro toque só mostra quem é (devolve true); o segundo abre a conversa */
  aoEscolher?: (a: AgenteDaFrota, e: React.MouseEvent) => boolean;
}) {
  const abrir = () => {
    tocarSom('atracar');
    abrirConversaCom(a, frota);
  };
  return (
    <g
      className={`${estilos.alvo} ${className ?? ''}`}
      data-status={a.status}
      data-corpo={a.slug}
      role="button"
      tabIndex={0}
      aria-label={`${rotulo(a)}. Abrir conversa do Vega com ele`}
      onClick={(e) => {
        if (aoEscolher?.(a, e)) return;
        abrir();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          abrir();
        }
      }}
      onMouseEnter={aoSobrevoar}
      onMouseMove={aoSobrevoar}
      onMouseLeave={aoSair}
      onFocus={(e) => {
        const rect = (e.currentTarget as SVGElement).getBoundingClientRect();
        aoSobrevoar?.({ clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 } as unknown as React.MouseEvent);
      }}
      onBlur={aoSair}
    >
      <title>{rotulo(a)}</title>
      <AreaDeToque />
      {children}
    </g>
  );
}

/**
 * A logo da ferramenta do agente gravada na placa de vidro do satélite (posição da placa no catálogo). Sem marca
 * (terminal, VM sem provedor conhecido), a placa leva a máscara do Vega (o monograma é da Sintetica, não do Vega).
 */
function LogoNaPlaca({ a, tamanho, pecaId = 'satelite' }: { a: AgenteDaFrota; tamanho: number; pecaId?: 'satelite' | 'estaleiro' | 'fundicao' | 'cruzador' }) {
  const placa = peca(pecaId).placa!;
  const marca = marcaDoAgente(a.tipo, a.provedor);
  return (
    <LogoGravada
      href={marca ? `/painel/logos/${marca.arquivo}.svg` : '/painel/logos/vega-mascara.svg'}
      cx={(placa.cx - 0.5) * tamanho}
      cy={(placa.cy - 0.5) * tamanho}
      lado={placa.r * 2 * tamanho * 0.62}
    />
  );
}

/** A peça de cada corpo pela camada: estação (diretor), cruzador (gerente), drone (worker), estaleiro ou fundição (indústria). */
function pecaDaLua(l: Lua): 'estacao' | 'worker' | 'satelite' | 'cruzador' | 'estaleiro' | 'fundicao' {
  if (l.tipo === 'fabrica') return l.industria ?? 'estaleiro';
  if (l.tipo === 'lua') return 'satelite';
  return l.tipo;
}

/** Luas e estações em órbita de um corpo (o grupo gira; o conteúdo gira ao contrário para a logo ficar em pé).
 * O loop de vídeo só toca no agente trabalhando ou no planeta focado; o resto fica na imagem parada (poucos vídeos por vez). */
function Orbitas({
  luas,
  frota,
  focado = false,
  aoSobrevoarAgente,
  aoSairAgente,
  aoEscolher,
}: {
  luas: Lua[];
  frota: Frota;
  focado?: boolean;
  aoSobrevoarAgente: (a: AgenteDaFrota, e: React.MouseEvent) => void;
  aoSairAgente: () => void;
  aoEscolher?: (a: AgenteDaFrota, e: React.MouseEvent) => boolean;
}) {
  const raios = [...new Set(luas.map((l) => l.orbita))];
  return (
    <>
      {raios.map((r) => (
        <circle key={`o-${r}`} r={r} className={estilos.trilhaDaLua} />
      ))}
      {luas.map((l) => (
        <g key={l.a.slug} transform={`rotate(${l.angulo})`}>
          <g className={estilos.gira} style={{ animationDuration: `${l.volta}s` }}>
            {l.entregando ? (
              // a carga do worker voa até quem o comanda (o centro desta órbita), no sentido da entrega
              <g className={estilos.carga}>
                <animateMotion dur="2.6s" repeatCount="indefinite" path={`M ${l.orbita} 0 L ${Math.max(8, l.orbita * 0.3)} 0`} rotate="auto-reverse" />
                <PecaNoSvg id="carga" x={-6} y={-6} largura={12} parada />
              </g>
            ) : null}
            <g transform={`translate(${l.orbita} 0) rotate(${-l.angulo})`}>
              <g className={estilos.giraAoContrario} style={{ animationDuration: `${l.volta}s` }}>
                {l.luas?.length ? (
                  <Orbitas
                    luas={l.luas}
                    frota={frota}
                    focado={focado}
                    aoSobrevoarAgente={aoSobrevoarAgente}
                    aoSairAgente={aoSairAgente}
                    aoEscolher={aoEscolher}
                  />
                ) : null}
                <Alvo
                  a={l.a}
                  frota={frota}
                  className={
                    l.tipo === 'estacao'
                      ? estilos.estacao
                      : l.tipo === 'worker'
                        ? estilos.worker
                        : l.tipo === 'fabrica'
                          ? estilos.fabrica
                          : l.tipo === 'cruzador'
                            ? estilos.cruzador
                            : estilos.lua
                  }
                  aoSobrevoar={(e) => aoSobrevoarAgente(l.a, e)}
                  aoSair={aoSairAgente}
                  aoEscolher={aoEscolher}
                >
                  {l.a.status === 'busy' ? <circle r={l.tamanho / 2 + 5} className={estilos.pulso} /> : null}
                  <PecaNoSvg
                    id={pecaDaLua(l)}
                    x={-l.tamanho / 2}
                    y={-l.tamanho / 2}
                    largura={l.tamanho}
                    className={estilos.sprite}
                    parada={!focado && l.a.status !== 'busy'}
                  />
                  {l.tipo === 'lua' ? <LogoNaPlaca a={l.a} tamanho={l.tamanho} /> : null}
                  {l.tipo === 'fabrica' || l.tipo === 'cruzador' ? (
                    <LogoNaPlaca a={l.a} tamanho={l.tamanho} pecaId={pecaDaLua(l) as 'estaleiro' | 'fundicao' | 'cruzador'} />
                  ) : null}
                </Alvo>
              </g>
            </g>
          </g>
        </g>
      ))}
    </>
  );
}

/** Especialista com projeto: desenhado como a estação do projeto (forma estação, o nome do especialista). */
function especialistaComoPlaneta(e: Especialista): Planeta {
  return {
    chave: e.projeto!,
    nome: e.nome,
    x: e.x,
    y: e.y,
    tamanho: e.tamanho,
    variacao: 1,
    luas: e.luas,
    ativo: e.ativo,
    vazio: false,
    fluxo: null,
    peca: e.peca,
    forma: 'estacao',
    porque: e.porque,
  };
}

/**
 * Especialista ainda sem projeto no painel (candidato, como Zombee e Prompt-Lens): a estação genérica translúcida, com o
 * anel tracejado e "em homologação" embaixo. Vira a estação cheia quando o projeto dele existir e o status for homologado.
 */
function EstacaoEmHomologacao({ e, apagado }: { e: Especialista; apagado: boolean }) {
  const candidato = e.status !== 'homologado';
  return (
    <g
      transform={`translate(${e.x} ${e.y})`}
      className={`${estilos.especialista} ${apagado ? estilos.apagado : ''}`}
      data-status={e.status}
      role="img"
      aria-label={`${e.nome}: ${e.narrativa ?? 'especialista'}${candidato ? ', em homologação' : ''}`}
    >
      <title>{`${e.nome}${e.narrativa ? ` · ${e.narrativa}` : ''}${candidato ? ' (em homologação)' : ''}
${e.porque}`}</title>
      <circle r={e.tamanho / 2 + 5} className={estilos.anelDeHomologacao} />
      <PecaNoSvg id={e.peca} x={-e.tamanho / 2} y={-e.tamanho / 2} largura={e.tamanho} className={estilos.sprite} parada />
      <text y={e.tamanho / 2 + 14} className={estilos.nomeDaLua}>
        {e.nome}
      </text>
      {candidato ? (
        <text y={e.tamanho / 2 + 24} className={estilos.emHomologacao}>
          em homologação
        </text>
      ) : null}
    </g>
  );
}

function PlanetaDoProjeto({
  p,
  frota,
  foco,
  aoFocar,
  aoSobrevoarAgente,
  aoSairAgente,
  aoEscolher,
  aoSobrevoarPlaneta,
  nomeEmCima = false,
}: {
  p: Planeta;
  frota: Frota;
  foco: string | null;
  aoFocar: (c: string | null) => void;
  aoSobrevoarAgente: (a: AgenteDaFrota, e: React.MouseEvent) => void;
  aoSairAgente: () => void;
  aoEscolher?: (a: AgenteDaFrota, e: React.MouseEvent) => boolean;
  aoSobrevoarPlaneta: (c: string | null) => void;
  /** o nome vai do lado de fora da órbita (em cima nos planetas da metade de cima), longe do sol e das estações */
  nomeEmCima?: boolean;
}) {
  const apagado = foco !== null && foco !== p.chave;
  const focado = foco === p.chave;
  const quantos = todosOsCorpos(p.luas).length;
  const nivel = useContext(NivelDeDetalheContexto);

  return (
    <NivelDeDetalheContexto.Provider value={focado && !nivel.videos ? { ...nivel, videos: true } : nivel}>
    <g
      transform={`translate(${p.x} ${p.y})`}
      className={`${estilos.planeta} ${apagado ? estilos.apagado : ''} ${focado ? estilos.focado : ''} ${p.vazio ? estilos.vazio : ''}`}
      data-ativo={p.ativo}
    >
      <g
        className={estilos.corpoDoPlaneta}
        role="button"
        tabIndex={0}
        aria-label={`${p.forma === 'estacao' ? 'Estação' : 'Planeta'} ${p.nome}: ${quantos} agentes. ${foco === p.chave ? 'Mostrar todos' : 'Focar projeto'}`}
        onClick={() => aoFocar(foco === p.chave ? null : p.chave)}
        onMouseEnter={() => aoSobrevoarPlaneta(p.chave)}
        onMouseLeave={() => aoSobrevoarPlaneta(null)}
        onFocus={() => aoSobrevoarPlaneta(p.chave)}
        onBlur={() => aoSobrevoarPlaneta(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            aoFocar(foco === p.chave ? null : p.chave);
          }
        }}
      >
        <title>{`${p.vazio ? `${p.nome} · ainda sem agente` : `${p.nome} · ${quantos} agentes`}
${p.porque}`}</title>
        <AreaDeToque minimo={p.tamanho / 2} />
        {p.ativo || focado ? <circle r={p.tamanho / 2 + 10} className={estilos.halo} /> : null}
        <PecaNoSvg
          id={p.peca}
          x={-p.tamanho / OCUPA / 2}
          y={-p.tamanho / OCUPA / 2}
          largura={p.tamanho / OCUPA}
          parada={!focado && !p.ativo}
        />
      </g>
      <Orbitas
        luas={p.luas}
        frota={frota}
        focado={focado}
        aoSobrevoarAgente={aoSobrevoarAgente}
        aoSairAgente={aoSairAgente}
        aoEscolher={aoEscolher}
      />
      <text
        y={nomeEmCima ? -(Math.max(p.tamanho / 2, alcanceDasOrbitas(p.luas)) + 10) : Math.max(p.tamanho / 2, alcanceDasOrbitas(p.luas)) + 18}
        className={estilos.nomeDoPlaneta}
      >
        {curto(p.nome, 24)}
      </text>
    </g>
    </NivelDeDetalheContexto.Provider>
  );
}

/** A sede como corpo focável (painel lateral e câmera iguais aos dos projetos). */
function sedeComoPlaneta(sede: Sede): Planeta {
  return {
    chave: sede.chave,
    nome: sede.nome,
    x: sede.x,
    y: sede.y,
    tamanho: sede.tamanho,
    variacao: 1,
    luas: sede.luas,
    ativo: sede.ativo,
    vazio: false,
    fluxo: sede.fluxo,
    peca: 'sede-sintetica' as Planeta['peca'],
    forma: 'estacao',
    porque: sede.porque,
  };
}

/**
 * A sede da Sintetica (o Painel A2A), no canto: o feixe até o sol (o Vega mora na API dela), os módulos da
 * infraestrutura real em órbita (banco, API, tela, código, arquivos), os agentes do painel em volta e o nome.
 */
function SedeDaSintetica({
  sede,
  frota,
  sol,
  foco,
  aoFocar,
  aoSobrevoarAgente,
  aoSairAgente,
  aoEscolher,
  aoSobrevoarSede,
}: {
  sede: Sede;
  frota: Frota;
  sol: { x: number; y: number };
  foco: string | null;
  aoFocar: (c: string | null) => void;
  aoSobrevoarAgente: (a: AgenteDaFrota, e: React.MouseEvent) => void;
  aoSairAgente: () => void;
  aoEscolher?: (a: AgenteDaFrota, e: React.MouseEvent) => boolean;
  aoSobrevoarSede: (c: string | null) => void;
}) {
  const focado = foco === sede.chave;
  const apagado = foco !== null && !focado;
  const quantos = todosOsCorpos(sede.luas).length;
  const nivel = useContext(NivelDeDetalheContexto);
  return (
    <NivelDeDetalheContexto.Provider value={focado && !nivel.videos ? { ...nivel, videos: true } : nivel}>
    <g transform={`translate(${sede.x} ${sede.y})`} className={`${estilos.sede} ${apagado ? estilos.apagado : ''}`} data-ativo={sede.ativo}>
      <line x1={0} y1={0} x2={sol.x - sede.x} y2={sol.y - sede.y} className={estilos.feixeDaSede} data-fluxo={sede.fluxo ?? undefined} />
      <circle r={sede.orbitaDosServicos} className={estilos.trilhaDaLua} />
      <g className={estilos.gira} style={{ animationDuration: '140s' }}>
        {SERVICOS.map((sv, i) => {
          const ang = (360 / SERVICOS.length) * i;
          return (
            <g key={sv.id} transform={`rotate(${ang}) translate(${sede.orbitaDosServicos} 0) rotate(${-ang})`}>
              <g className={estilos.giraAoContrario} style={{ animationDuration: '140s' }}>
                <g className={`${estilos.alvo} ${estilos.servico}`} data-corpo={`servico:${sv.id}`} tabIndex={0} aria-label={`${sv.nome}: ${sv.papel}`}>
                  <title>{`${sv.nome} · ${sv.papel}`}</title>
                  <AreaDeToque minimo={13} />
                  <PecaNoSvg id={sv.peca} x={-11} y={-11} largura={22} className={estilos.sprite} parada />
                  <text y={19} className={estilos.nomeDaLua}>
                    {sv.nome}
                  </text>
                </g>
              </g>
            </g>
          );
        })}
      </g>
      <Orbitas luas={sede.luas} frota={frota} focado={focado} aoSobrevoarAgente={aoSobrevoarAgente} aoSairAgente={aoSairAgente} aoEscolher={aoEscolher} />
      <g
        className={estilos.corpoDoPlaneta}
        role="button"
        tabIndex={0}
        aria-label={`Sede da Sintetica (${sede.nome}): ${quantos} agentes e a infraestrutura. ${focado ? 'Mostrar todos' : 'Focar'}`}
        onClick={() => aoFocar(focado ? null : sede.chave)}
        onMouseEnter={() => aoSobrevoarSede(sede.chave)}
        onMouseLeave={() => aoSobrevoarSede(null)}
        onFocus={() => aoSobrevoarSede(sede.chave)}
        onBlur={() => aoSobrevoarSede(null)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            aoFocar(focado ? null : sede.chave);
          }
        }}
      >
        <title>{`Sede da Sintetica · ${sede.nome} · ${quantos} agentes
${sede.porque}`}</title>
        <AreaDeToque minimo={sede.tamanho / 2} />
        {sede.ativo || focado ? <circle r={sede.tamanho / 2 + 8} className={estilos.halo} /> : null}
        <PecaNoSvg id="sede-sintetica" x={-sede.tamanho / OCUPA / 2} y={-sede.tamanho / OCUPA / 2} largura={sede.tamanho / OCUPA} parada={!focado && !sede.ativo} />
      </g>
      <text y={sede.tamanho / 2 + 26} className={estilos.nomeDoPlaneta}>
        Sede da Sintetica
      </text>
    </g>
    </NivelDeDetalheContexto.Provider>
  );
}

type Ponto = { x: number; y: number };

/**
 * Uma nave na rota (curva de Bézier quadrática de -> meio -> para), andando por um laço próprio: com o mouse em cima ela
 * para sozinha (o resto da galáxia segue) e volta de onde parou. Aponta para onde vai; no movimento reduzido fica no meio.
 */
function NaveNaRota({
  de,
  meio,
  para,
  duracao,
  atraso,
  parada,
  children,
  ...resto
}: {
  de: Ponto;
  meio: Ponto;
  para: Ponto;
  duracao: number;
  atraso: number;
  parada: boolean;
  children: React.ReactNode;
} & Omit<React.SVGProps<SVGGElement>, 'ref'>) {
  const ref = useRef<SVGGElement>(null);
  const paradaRef = useRef(parada);
  paradaRef.current = parada;
  const tempo = useRef(-atraso);
  useEffect(() => {
    let quadro = 0;
    let ultimo = performance.now();
    const passo = (agora: number) => {
      const dt = Math.min(0.1, (agora - ultimo) / 1000);
      ultimo = agora;
      if (!paradaRef.current) tempo.current += dt;
      const u = tempo.current < 0 ? 0 : (tempo.current / duracao) % 1;
      const v = 1 - u;
      const x = v * v * de.x + 2 * v * u * meio.x + u * u * para.x;
      const y = v * v * de.y + 2 * v * u * meio.y + u * u * para.y;
      const ang = (Math.atan2(2 * v * (meio.y - de.y) + 2 * u * (para.y - meio.y), 2 * v * (meio.x - de.x) + 2 * u * (para.x - meio.x)) * 180) / Math.PI;
      ref.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})`);
      ref.current?.style.setProperty('visibility', tempo.current < 0 ? 'hidden' : '');
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [de.x, de.y, meio.x, meio.y, para.x, para.y, duracao]);
  return (
    <g ref={ref} transform={`translate(${de.x} ${de.y})`} {...resto}>
      {children}
    </g>
  );
}

export function GalaxiaDaFrota({ frota }: { frota: Frota }) {
  // retrato no celular e no tablet em pé; paisagem no tablet deitado e no computador
  const retrato = useMidia('(max-width: 640px), (orientation: portrait) and (max-width: 1024px)');
  const toque = useMidia('(pointer: coarse)');
  const formato: Formato = retrato ? 'retrato' : 'paisagem';
  // especialistas do Manual de Bordo (camada agente); sem o manual, os homologados conhecidos
  const { manual } = useManualDeBordo();
  const fichasDeEspecialistas = useMemo<FichaDeEspecialista[]>(() => {
    const doManual = (manual?.itens ?? []).filter((i) => i.camada === 'agente');
    return doManual.length ? doManual.map((i) => ({ slug: i.slug, nome: i.nome, narrativa: i.narrativa, status: i.status })) : ESPECIALISTAS_PADRAO;
  }, [manual]);
  // tarefas em aberto de cada cliente (a fila do Task Giver); sem a carteira, a fila segue o nome e o cartão diz isso
  const tarefasAbertas = useTarefasDosClientes();
  const sistemas = useMemo(() => montarGalaxia(frota, formato, Date.now(), fichasDeEspecialistas, { tarefasAbertas }), [frota, formato, fichasDeEspecialistas, tarefasAbertas]);
  const [indice, setIndice] = useState(0);
  const [foco, setFoco] = useState<string | null>(null);
  const [modoMapa, setModoMapa] = useState(false);

  // G5: Zoom e arraste
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [animando, setAnimando] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const arrasteInicio = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);
  const arrastou = useRef(false);
  const toqueDistancia = useRef<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const ceuRef = useRef<HTMLDivElement>(null);
  const [planetaSobrevoado, setPlanetaSobrevoado] = useState<string | null>(null);
  const ultimoSomDeZoom = useRef(0);

  // G6: Cartão flutuante (fixo = escolhido no toque, com o botão de conversar)
  const [cartaoAtivo, setCartaoAtivo] = useState<{ a: AgenteDaFrota; pos: { x: number; y: number }; fixo?: boolean } | null>(null);
  // o canal de rádio do corpo sob o cartão, de bem perto (RadioDaGalaxia)
  const [radio, setRadio] = useState<{ t: Transmissao; noAr: boolean } | null>(null);
  // a nave sob o mouse (ou clicada: fixa) abre a conversa da rota dela
  const [nave, setNave] = useState<{ chave: string; fixa: boolean } | null>(null);

  // Vídeos: cada peça se pausa sozinha fora da tela (components/pecas/PecaVisual); aqui só o movimento reduzido.
  const containerRef = useRef<HTMLDivElement>(null);
  const reduzido = useMovimentoReduzidoDoNavegador();

  const s = sistemas[Math.min(indice, sistemas.length - 1)]!;
  const geo = s.geo;
  const { cx: CX, cy: CY } = geo;

  // pixels da tela por unidade do desenho (o arraste e a roda convertem com isto)
  const escala = useCallback(() => {
    const r = svgRef.current?.getBoundingClientRect();
    return r && r.width > 0 ? r.width / geo.largura : 1;
  }, [geo.largura]);
  // nível de detalhe: px de tela por unidade do desenho (tamanho do svg × zoom × densidade da tela) e vídeos só de perto
  const [escalaTela, setEscalaTela] = useState(1);
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => setEscalaTela(el.getBoundingClientRect().width / geo.largura || 1);
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [geo.largura]);
  const visao = useRef({ pan, zoom });
  visao.current = { pan, zoom };
  const sedeP = useMemo(() => (s.sede ? sedeComoPlaneta(s.sede) : null), [s.sede]);
  // os especialistas com projeto viram estações focáveis (o clique foca o projeto deles)
  const especialistasP = useMemo(() => (s.especialistas ?? []).filter((e) => e.projeto).map(especialistaComoPlaneta), [s.especialistas]);
  const corposFocaveis = useMemo(
    () => [...s.planetas, ...especialistasP, ...(sedeP ? [sedeP] : [])],
    [s.planetas, especialistasP, sedeP],
  );
  // o Spider (Especialista da teia): a teia ao vivo, a estação no cinturão e os fios dele até todos os corpos
  const { teia: teiaDoSpider, estado: estadoDoSpider } = useSpiderTeia(true);
  const [teiaAberta, setTeiaAberta] = useState(false);
  const spiderNoCinturao = (s.especialistas ?? []).find((e) => e.slug === 'spider') ?? null;
  const alvosDoSpider = useMemo<AlvoDoFio[]>(() => {
    if (!spiderNoCinturao) return [];
    const presos = new Set((teiaDoSpider?.nos ?? []).filter((n) => n.saude === 'preso').map((n) => n.slug));
    const temPreso = (luas: Lua[], extra?: string) => (extra ? presos.has(extra) : false) || todosOsCorpos(luas).some((l) => presos.has(l.a.slug));
    return [
      { id: 'sol', x: CX, y: CY, preso: false },
      ...s.comandos.map((c) => ({ id: c.a.slug, x: c.x, y: c.y, preso: temPreso(c.luas, c.a.slug) })),
      ...s.planetas.map((p) => ({ id: p.chave, x: p.x, y: p.y, preso: temPreso(p.luas) })),
      ...s.estacoes.map((e) => ({ id: e.id, x: e.x, y: e.y, preso: false })),
      ...(s.sede ? [{ id: 'sede', x: s.sede.x, y: s.sede.y, preso: temPreso(s.sede.luas) }] : []),
      ...(s.especialistas ?? []).filter((e) => e.slug !== 'spider').map((e) => ({ id: `esp-${e.slug}`, x: e.x, y: e.y, preso: temPreso(e.luas) })),
    ];
  }, [spiderNoCinturao, teiaDoSpider, s]);
  const planetaPorChave = useMemo(() => new Map(corposFocaveis.map((p) => [p.chave, p])), [corposFocaveis]);
  // o porquê do lugar de cada agente e de cada diretor central (o cartão mostra)
  const porqueDoAgente = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of s.comandos) {
      m.set(c.a.slug, c.porque);
      for (const l of todosOsCorpos(c.luas)) m.set(l.a.slug, l.porque);
    }
    for (const corpo of [...s.planetas, ...(s.especialistas ?? []), ...(s.sede ? [s.sede] : [])]) for (const l of todosOsCorpos(corpo.luas)) m.set(l.a.slug, l.porque);
    return m;
  }, [s]);
  const planetaFocado = foco ? planetaPorChave.get(foco) ?? null : null;
  const nivelDeDetalhe = useMemo(
    () => ({
      pxPorUnidade: escalaTela * zoom * (typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1)),
      // o resto da galáxia só anima de perto; o corpo focado anima (o provedor dele, em PlanetaDoProjeto e na sede)
      videos: zoom >= 2,
      // área de clique de ~26 px no mouse e ~40 px no toque, do mesmo tamanho na tela em qualquer zoom
      raioDeToque: (toque ? 20 : 13) / Math.max(0.05, escalaTela * zoom),
    }),
    [escalaTela, zoom, toque],
  );

  // Zoom no planeta focado (G5)
  const focarPlaneta = useCallback(
    (chave: string | null) => {
      tocarSom(chave ? 'aproximar' : 'afastar');
      setFoco(chave);
      setCartaoAtivo(null);
      setAnimando(true);
      if (!chave) {
        setPan({ x: 0, y: 0 });
        setZoom(1);
      } else {
        const p = planetaPorChave.get(chave);
        if (p) {
          // Centraliza a câmera no planeta focado
          const targetScale = geo.formato === 'retrato' ? 1.45 : 1.6;
          const targetX = (CX - p.x) * targetScale;
          const targetY = (CY - p.y) * targetScale;
          setPan({ x: targetX, y: targetY });
          setZoom(targetScale);
        }
      }
      setTimeout(() => setAnimando(false), 500);
    },
    [planetaPorChave, CX, CY, geo.formato]
  );

  const ajustarZoom = useCallback((fator: number) => {
    tocarSom(fator > 1 ? 'zoomEntra' : 'zoomSai');
    setAnimando(true);
    setZoom((z) => Math.min(ZOOM_MAXIMO, Math.max(0.6, z * fator)));
    setTimeout(() => setAnimando(false), 300);
  }, []);

  const resetarVisao = useCallback(() => {
    setAnimando(true);
    setFoco(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setTimeout(() => setAnimando(false), 450);
  }, []);

  // Handlers de arraste (mouse e touch)
  const comecarArraste = (x: number, y: number) => {
    arrasteInicio.current = { x, y, panX: pan.x, panY: pan.y };
    arrastou.current = false;
    setArrastando(true);
  };
  const moverArraste = (x: number, y: number, limiar = 5) => {
    const ini = arrasteInicio.current;
    if (!ini) return;
    if (Math.hypot(x - ini.x, y - ini.y) > limiar) arrastou.current = true;
    const k = escala();
    setPan({ x: ini.panX + (x - ini.x) / k, y: ini.panY + (y - ini.y) / k });
  };

  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    comecarArraste(e.clientX, e.clientY);
  };

  const onMouseMove = (e: React.MouseEvent) => {
    if (!arrastando) return;
    moverArraste(e.clientX, e.clientY);
  };

  const onMouseUp = () => {
    setArrastando(false);
    arrasteInicio.current = null;
  };

  // Toque: um dedo arrasta (com folga de 12 px, para o toque não virar arraste), dois dedos fazem pinça em volta do meio
  // deles e arrastam juntos; o cancelamento do sistema solta tudo (nada fica preso)
  const meioDosDedos = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const t = e.touches[0]!;
      comecarArraste(t.clientX, t.clientY);
    } else if (e.touches.length === 2) {
      const t1 = e.touches[0]!;
      const t2 = e.touches[1]!;
      arrasteInicio.current = null;
      toqueDistancia.current = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      meioDosDedos.current = { x: (t1.clientX + t2.clientX) / 2, y: (t1.clientY + t2.clientY) / 2 };
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 1 && arrasteInicio.current) {
      const t = e.touches[0]!;
      moverArraste(t.clientX, t.clientY, 12);
    } else if (e.touches.length === 2 && toqueDistancia.current && meioDosDedos.current) {
      const t1 = e.touches[0]!;
      const t2 = e.touches[1]!;
      const novaDist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const meio = { x: (t1.clientX + t2.clientX) / 2, y: (t1.clientY + t2.clientY) / 2 };
      const r = svgRef.current?.getBoundingClientRect();
      arrastou.current = true;
      if (r && r.width > 0) {
        const k = r.width / geo.largura;
        const px = (meio.x - r.left) / k;
        const py = (meio.y - r.top) / k;
        const { pan: p0, zoom: z0 } = visao.current;
        const z1 = Math.min(ZOOM_MAXIMO, Math.max(0.6, z0 * (novaDist / toqueDistancia.current)));
        const dx = (meio.x - meioDosDedos.current.x) / k;
        const dy = (meio.y - meioDosDedos.current.y) / k;
        setZoom(z1);
        setPan({ x: px - CX - ((px - CX - p0.x) * z1) / z0 + dx, y: py - CY - ((py - CY - p0.y) * z1) / z0 + dy });
        visao.current = { pan: visao.current.pan, zoom: z1 };
      }
      toqueDistancia.current = novaDist;
      meioDosDedos.current = meio;
    }
  };

  const onTouchEnd = (e?: React.TouchEvent) => {
    // tirou um dos dois dedos: o que ficou continua arrastando dali
    if (e && e.touches.length === 1) {
      const t = e.touches[0]!;
      toqueDistancia.current = null;
      meioDosDedos.current = null;
      comecarArraste(t.clientX, t.clientY);
      arrastou.current = true;
      return;
    }
    setArrastando(false);
    arrasteInicio.current = null;
    toqueDistancia.current = null;
    meioDosDedos.current = null;
  };

  // Roda: zoom no ponto do cursor, sem rolar a página (ouvinte nativo não passivo; o do React é passivo)
  useEffect(() => {
    const el = ceuRef.current;
    if (!el) return;
    const aoRolar = (e: WheelEvent) => {
      e.preventDefault();
      const r = svgRef.current?.getBoundingClientRect();
      if (!r || r.width === 0) return;
      const k = r.width / geo.largura;
      const px = (e.clientX - r.left) / k;
      const py = (e.clientY - r.top) / k;
      const { pan: p0, zoom: z0 } = visao.current;
      const z1 = Math.min(ZOOM_MAXIMO, Math.max(0.6, z0 * (e.deltaY < 0 ? 1.12 : 0.89)));
      if (z1 !== z0 && Date.now() - ultimoSomDeZoom.current > 280) {
        ultimoSomDeZoom.current = Date.now();
        tocarSom(z1 > z0 ? 'zoomEntra' : 'zoomSai');
      }
      setZoom(z1);
      setPan({ x: px - CX - ((px - CX - p0.x) * z1) / z0, y: py - CY - ((py - CY - p0.y) * z1) / z0 });
    };
    el.addEventListener('wheel', aoRolar, { passive: false });
    return () => el.removeEventListener('wheel', aoRolar);
  }, [geo.largura, CX, CY]);

  // Esc: fecha o cartão escolhido; depois solta o foco do planeta
  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (nave) setNave(null);
      else if (cartaoAtivo?.fixo) setCartaoAtivo(null);
      else if (foco) focarPlaneta(null);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [cartaoAtivo, foco, focarPlaneta, nave]);

  // A voz de cada corpo quando se passa por cima de perto (zoom de 1,4x em diante), uma vez por entrada
  const ultimaVoz = useRef<string | null>(null);
  const vozDoCorpo = useCallback((chave: string, som: SomDaPlataforma) => {
    if (ultimaVoz.current === chave) return;
    ultimaVoz.current = chave;
    if (visao.current.zoom >= 1.4) tocarSom(som);
  }, []);
  const sairDaVoz = useCallback(() => {
    ultimaVoz.current = null;
  }, []);

  // Hover do cartão flutuante (G6)
  const posicaoNoContainer = (e: { clientX: number; clientY: number }) => {
    const rect = containerRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const aoSobrevoarAgente = useCallback((a: AgenteDaFrota, e: React.MouseEvent) => {
    if (!containerRef.current) return;
    vozDoCorpo(a.slug, ehBot(a) && (ehCentral(a) || a.papel === 'legacy') ? 'pairarBatalha' : ehBot(a) ? 'pairarEstacao' : a.onde === 'browser' ? 'pairarWorker' : 'pairarSatelite');
    setCartaoAtivo((atual) => (atual?.fixo ? atual : { a, pos: posicaoNoContainer(e) }));
  }, []);

  const aoSairAgente = useCallback(() => {
    sairDaVoz();
    setCartaoAtivo((atual) => (atual?.fixo ? atual : null));
  }, [sairDaVoz]);

  // Toque: o primeiro toque num corpo mostra quem é; o segundo (no mesmo) abre a conversa
  const aoEscolher = useCallback(
    (a: AgenteDaFrota, e: React.MouseEvent) => {
      if (arrastou.current) return true;
      if (!toque) return false;
      if (cartaoAtivo?.fixo && cartaoAtivo.a.slug === a.slug) return false;
      if (containerRef.current) setCartaoAtivo({ a, pos: posicaoNoContainer(e), fixo: true });
      tocarSom('selecao');
      return true;
    },
    [toque, cartaoAtivo],
  );

  // Som da frota de verdade: o ambiente sobe com a proximidade (zoom e foco) e conta só o que está trabalhando à vista;
  // nave partindo quando uma rota ganha tráfego; carga chegando quando um worker acaba de entregar.
  const visiveis = useMemo(() => {
    const corposDosPlanetas = (planetaFocado ? [planetaFocado] : corposFocaveis).flatMap((p) => todosOsCorpos(p.luas));
    const corposDosCentrais = planetaFocado ? [] : s.comandos.flatMap((c) => todosOsCorpos(c.luas));
    const corpos = [...corposDosPlanetas, ...corposDosCentrais];
    const centraisTrabalhando = planetaFocado ? 0 : s.comandos.filter((c) => c.a.status === 'busy').length;
    return {
      estacoes: centraisTrabalhando + corpos.filter((l) => l.tipo === 'estacao' && l.a.status === 'busy').length,
      workers: corpos.filter((l) => l.tipo === 'worker' && l.a.status === 'busy').length,
      trafego: (planetaFocado ? [planetaFocado] : s.planetas).filter((p) => p.fluxo).length,
      rotas: s.planetas.filter((p) => p.fluxo).map((p) => `${p.chave}:${p.fluxo}`),
      entregas: s.planetas.flatMap((p) => todosOsCorpos(p.luas)).concat(s.comandos.flatMap((c) => todosOsCorpos(c.luas))).filter((l) => l.entregando).map((l) => l.a.slug),
    };
  }, [s, planetaFocado, corposFocaveis]);

  useEffect(() => {
    ambienteDaGalaxia().atualizar({ zoom, focado: !!planetaFocado, estacoes: visiveis.estacoes, workers: visiveis.workers, trafego: visiveis.trafego });
  }, [zoom, planetaFocado, visiveis]);
  useEffect(() => () => ambienteDaGalaxia().parar(), []);

  const rotasAntes = useRef<Set<string> | null>(null);
  const entregasAntes = useRef<Set<string> | null>(null);
  useEffect(() => {
    const rotas = new Set(visiveis.rotas);
    const entregas = new Set(visiveis.entregas);
    if (rotasAntes.current && [...rotas].some((r) => !rotasAntes.current!.has(r))) tocarSom('naveParte');
    if (entregasAntes.current && [...entregas].some((e) => !entregasAntes.current!.has(e))) tocarSom('cargaEntregue');
    rotasAntes.current = rotas;
    entregasAntes.current = entregas;
  }, [visiveis]);

  // Rádio: a nave aberta fala a conversa da rota; senão, o corpo sob o cartão fala de bem perto
  // de perto (3x) com o mouse em cima; no toque, o corpo escolhido (cartão fixo) já abre o canal em qualquer zoom
  const corpoDoRadio = cartaoAtivo && (zoom >= ZOOM_DO_RADIO || cartaoAtivo.fixo) ? cartaoAtivo.a : null;
  const canal = useMemo<CanalDoRadio | null>(() => {
    if (nave) {
      const p = planetaPorChave.get(nave.chave);
      const agentes = p ? todosOsCorpos(p.luas).map((l) => l.a) : [];
      return {
        chave: `rota:${nave.chave}`,
        ancora: `nave:${nave.chave}`,
        buscar: () => buscarConversaDaRota(nave.chave, () => transmissaoDaRota(nave.chave, agentes)),
      };
    }
    if (corpoDoRadio) {
      const a = corpoDoRadio;
      return { chave: a.slug, ancora: a.slug, buscar: () => buscarTransmissao(a.slug, () => transmissaoDoDado(a)) };
    }
    return null;
  }, [nave, corpoDoRadio, planetaPorChave]);

  // destaque da narrativa: o planeta sob o mouse (ou focado) acende a rota das naves e a linha de comando
  const emDestaque = planetaSobrevoado ?? foco;

  // Se o usuário alternou para o Mapa de Sistemas (G7)
  if (modoMapa) {
    return (
      <div className={estilos.galaxia}>
        <MapaDeSistemas
          sistemas={sistemas}
          aoEscolherSistema={(idx) => {
            setIndice(idx);
            setModoMapa(false);
            resetarVisao();
          }}
          aoFechar={() => setModoMapa(false)}
        />
      </div>
    );
  }

  return (
    <div className={estilos.galaxia} ref={containerRef}>
      {/* Barra de controle */}
      <div className={estilos.barra}>
        <div className={estilos.barraEsq}>
          <span className={estilos.rotulo}>{s.nome}</span>
          {sistemas.length > 1 ? (
            <div className="s-segmento" role="group" aria-label="Sistemas solares">
              {sistemas.map((x, i) => (
                <button
                  key={x.nome}
                  type="button"
                  aria-pressed={i === indice}
                  onClick={() => {
                    setIndice(i);
                    resetarVisao();
                  }}
                >
                  {x.nome}
                </button>
              ))}
            </div>
          ) : null}
          {foco ? (
            <button type="button" className={estilos.limpar} onClick={() => focarPlaneta(null)}>
              Ver todos os planetas
            </button>
          ) : null}
        </div>

        <div className={estilos.barraDir}>
          {sistemas.length > 1 ? (
            <button
              type="button"
              className={estilos.botaoMapa}
              onClick={() => setModoMapa(true)}
              aria-label="Abrir mapa de sistemas estelares"
              title="Abrir mapa estelar da galáxia"
            >
              <Compass size={13} /> Mapa Estelar
            </button>
          ) : null}

          {/* Controles de Zoom e Pan */}
          <div className={estilos.controlesNavegacao} role="toolbar" aria-label="Controles de navegação da galáxia">
            <button
              type="button"
              className={estilos.botaoControle}
              onClick={() => ajustarZoom(1.2)}
              aria-label="Aumentar zoom"
              title="Aumentar zoom (+)"
            >
              <Plus size={14} />
            </button>
            <button
              type="button"
              className={estilos.botaoControle}
              onClick={() => ajustarZoom(0.83)}
              aria-label="Diminuir zoom"
              title="Diminuir zoom (−)"
            >
              <Minus size={14} />
            </button>
            <button
              type="button"
              className={estilos.botaoControle}
              onClick={resetarVisao}
              aria-label="Resetar visão da galáxia"
              title="Centralizar e resetar visão"
            >
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* Viewport do espaço com zoom e arraste */}
      <div
        ref={ceuRef}
        className={`${estilos.ceu} ${arrastando ? estilos.arrastando : ''}`}
        style={{ aspectRatio: `${geo.largura} / ${geo.altura}` }}
        data-formato={geo.formato}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => onTouchEnd()}
        onClickCapture={(e) => {
          // depois de arrastar, o clique que fecha o gesto não abre ninguém
          if (arrastou.current) {
            e.stopPropagation();
            arrastou.current = false;
            return;
          }
          if (cartaoAtivo?.fixo && !(e.target as Element).closest('[role="button"], button')) setCartaoAtivo(null);
          if (nave?.fixa && !(e.target as Element).closest('[data-corpo^="nave:"]')) setNave(null);
        }}
      >
        <CeuDaGalaxia deslocamento={pan} zoom={zoom} />
        <NivelDeDetalheContexto.Provider value={nivelDeDetalhe}>
        <svg
          ref={svgRef}
          data-sem-som
          viewBox={`0 0 ${geo.largura} ${geo.altura}`}
          className={estilos.svg}
          role="group"
          aria-label="Galáxia dos agentes da Sintetica"
        >
          <defs>
            <FiltrosDeGravacao />
            <radialGradient id="galaxia-coroa" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(216,180,254,0.65)" />
              <stop offset="55%" stopColor="rgba(124,58,237,0.22)" />
              <stop offset="100%" stopColor="rgba(124,58,237,0)" />
            </radialGradient>
          </defs>

          {/* Grupo transformado para zoom e pan */}
          <g
            className={estilos.camadaCorpos}
            transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}
            style={{
              transformOrigin: `${CX}px ${CY}px`,
              transition: animando ? 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)' : 'none',
            }}
          >
            <ellipse cx={CX} cy={CY} rx={172 * geo.kx} ry={172 * geo.ky} className={estilos.orbita} />
            <ellipse cx={CX} cy={CY} rx={geo.planetas.rx} ry={geo.planetas.ry} className={`${estilos.orbita} ${estilos.orbitaDosPlanetas}`} />
            <ellipse cx={CX} cy={CY} rx={geo.cinturao.rx} ry={geo.cinturao.ry} className={`${estilos.orbita} ${estilos.cinturao}`} />

            {/* Linhas de comando: cada bot central até os planetas onde estão os bots e agentes dele */}
            {s.comandos.flatMap((c) =>
              c.destinos.map((d) => {
                const p = planetaPorChave.get(d);
                if (!p) return null;
                return (
                  <line
                    key={`cmd-${c.a.slug}-${d}`}
                    x1={c.x}
                    y1={c.y}
                    x2={p.x}
                    y2={p.y}
                    className={estilos.linhaDeComando}
                    data-destaque={emDestaque === d}
                    data-status={c.a.status}
                  />
                );
              })
            )}

            {/* Rotas das estações do Vega até os planetas, com as naves (G4) */}
            {[...s.estacoes, ...(s.sede ? [{ id: 'sede', x: s.sede.x, y: s.sede.y, destinos: s.sede.destinos }] : [])].flatMap((e) =>
              e.destinos.map((d, i) => {
                const p = planetaPorChave.get(d);
                if (!p) return null;
                const mx = (e.x + p.x) / 2 + (p.y - e.y) * 0.18;
                const my = (e.y + p.y) / 2 - (p.x - e.x) * 0.18;
                // ida: o pedido sai da estação do Vega para o planeta; volta: o resultado volta do planeta para a estação
                const [de, para] = p.fluxo === 'volta' ? [{ x: p.x, y: p.y }, { x: e.x, y: e.y }] : [{ x: e.x, y: e.y }, { x: p.x, y: p.y }];
                const caminho = `M ${de.x} ${de.y} Q ${mx} ${my} ${para.x} ${para.y}`;
                // a nave cresce com o que o destino tem de agentes trabalhando (16 a 24), não por sorteio nem por índice
                const tamNave = 16 + Math.min(8, todosOsCorpos(p.luas).length * 2);

                return (
                  <g
                    key={`${e.id}-${d}`}
                    className={`${estilos.rota} ${p.ativo || emDestaque === d ? estilos.rotaAtiva : ''}`}
                    data-destaque={emDestaque === d}
                    data-fluxo={p.fluxo ?? undefined}
                  >
                    <title>{p.fluxo === 'volta' ? `${p.nome} → Vega: resultado voltando` : `Vega → ${p.nome}: pedido indo`}</title>
                    <path d={caminho} />
                    <NaveNaRota
                      de={de}
                      meio={{ x: mx, y: my }}
                      para={para}
                      duracao={p.ativo ? 5 : 10}
                      atraso={i * 1.5}
                      parada={nave?.chave === d || reduzido}
                      className={estilos.naveGrupo}
                      data-corpo={`nave:${d}`}
                      data-aberta={nave?.chave === d || undefined}
                      role="button"
                      tabIndex={0}
                      aria-label={`Nave da rota ${p.nome}: ouvir a conversa`}
                      onMouseEnter={() => setNave((n) => (n?.fixa ? n : { chave: d, fixa: false }))}
                      onMouseLeave={() => setNave((n) => (n?.fixa ? n : null))}
                      onFocus={() => setNave((n) => (n?.fixa ? n : { chave: d, fixa: false }))}
                      onBlur={() => setNave((n) => (n?.fixa ? n : null))}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (arrastou.current) return;
                        tocarSom('selecao');
                        setNave((n) => (n?.fixa && n.chave === d ? null : { chave: d, fixa: true }));
                      }}
                    >
                      <AreaDeToque minimo={tamNave / 2 + 4} />
                      {/* Chama de propulsão ionizada no motor traseiro */}
                      <polygon
                        points={`-${tamNave * 0.55},-2.5 -${tamNave * 1.05},0 -${tamNave * 0.55},2.5`}
                        className={estilos.chamaPropulsao}
                      />
                      <PecaNoSvg id="nave" x={-tamNave / 2} y={-tamNave / 2} largura={tamNave} className={estilos.naveSprite} parada />
                    </NaveNaRota>
                  </g>
                );
              })
            )}

            {/* Sol: o cérebro do painel com loop de vídeo Veo (G1) */}
            <circle cx={CX} cy={CY} r={155} fill="url(#galaxia-coroa)" className={estilos.coroa} />
            <g
              className={estilos.sol}
              role="button"
              tabIndex={0}
              aria-label="Vega, o cérebro do painel. Abrir conversa"
              onClick={() => {
                tocarSom('abrir');
                abrirVega();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  abrirVega();
                }
              }}
            >
              <title>Vega · cérebro do painel</title>
              <PecaNoSvg id="sol" x={CX - 95} y={CY - 95} largura={190} className={estilos.videoLoop} />
            </g>

            {/* Estações de comando do Vega com loop de vídeo (G3) */}
            {/* (a máscara do Vega já está no núcleo da peça do GPT) */}
            {s.estacoes.map((e) => (
              <g
                key={e.id}
                transform={`translate(${e.x} ${e.y})`}
                className={estilos.estacaoDoVega}
                onMouseEnter={() => vozDoCorpo(e.id, 'pairarVega')}
                onMouseLeave={sairDaVoz}
              >
                <title>{`Estação de comando do Vega · naves para ${e.destinos.length} planeta${e.destinos.length === 1 ? '' : 's'}
${e.porque}`}</title>
                <PecaNoSvg id="estacao-vega" x={-46} y={-46} largura={92} className={estilos.videoLoop} />
              </g>
            ))}

            {/* Bots centrais: estações de batalha com a logo do Grok no prato (G2) */}
            {s.comandos.map((c) => (
              <g key={c.a.slug} transform={`translate(${c.x} ${c.y})`} className={c.cobaia ? estilos.cobaia : undefined}>
                <line x1={0} y1={0} x2={CX - c.x} y2={CY - c.y} className={estilos.feixe} data-status={c.a.status} />
                <Orbitas
                  luas={c.luas}
                  frota={frota}
                  aoSobrevoarAgente={aoSobrevoarAgente}
                  aoSairAgente={aoSairAgente}
                  aoEscolher={aoEscolher}
                />
                <Alvo
                  a={c.a}
                  frota={frota}
                  className={estilos.comando}
                  aoSobrevoar={(e) => aoSobrevoarAgente(c.a, e)}
                  aoSair={aoSairAgente}
                  aoEscolher={aoEscolher}
                >
                  {c.a.status === 'busy' || c.a.status === 'online' ? (
                    <circle r={c.tamanho / 2 + 6} className={estilos.pulso} />
                  ) : null}
                  {c.cobaia ? <circle r={c.tamanho / 2 + 11} className={estilos.anelDeTeste} /> : null}

                  <PecaNoSvg
                    id="estacao-de-batalha"
                    x={-c.tamanho / 2}
                    y={-c.tamanho / 2}
                    largura={c.tamanho}
                    className={estilos.sprite}
                    parada={c.cobaia && c.a.status !== 'busy'}
                  />

                  {/* O prato do superlaser já é o monograma do Vega (peça do GPT); o Grok vem gravado no casco, embaixo */}
                  <LogoGravada href="/painel/logos/grok.svg" cx={c.tamanho * 0.16} cy={c.tamanho * 0.2} lado={c.tamanho * 0.2} />
                  <text y={c.tamanho / 2 + 16} className={estilos.nomeDoComando}>
                    {c.a.nome}
                  </text>
                </Alvo>
              </g>
            ))}

            {/* A sede da Sintetica, no canto */}
            {s.sede ? (
              <SedeDaSintetica
                sede={s.sede}
                frota={frota}
                sol={{ x: CX, y: CY }}
                foco={foco}
                aoFocar={focarPlaneta}
                aoSobrevoarAgente={aoSobrevoarAgente}
                aoSairAgente={aoSairAgente}
                aoEscolher={aoEscolher}
                aoSobrevoarSede={(c) => {
                  setPlanetaSobrevoado(c);
                  if (c) vozDoCorpo('sede', 'pairarVega');
                  else sairDaVoz();
                }}
              />
            ) : null}

            {/* Cinturão dos especialistas: fora da hierarquia, cada um com o feixe direto ao sol (o Vega os chama) */}
            {spiderNoCinturao ? <FiosDaTeia de={spiderNoCinturao} alvos={alvosDoSpider} estado={estadoDoSpider} /> : null}
            {(s.especialistas ?? []).filter((e) => e.slug !== 'spider').map((e) => (
              <line
                key={`feixe-${e.slug}`}
                x1={e.x}
                y1={e.y}
                x2={CX}
                y2={CY}
                className={estilos.feixeDoEspecialista}
                data-status={e.status}
                data-ativo={e.ativo || undefined}
              />
            ))}
            {(s.especialistas ?? []).map((e) =>
              e.slug === 'spider' ? (
                <EstacaoDoSpider
                  key="esp-spider"
                  x={e.x}
                  y={e.y}
                  tamanho={e.tamanho}
                  nome={e.nome}
                  narrativa={e.narrativa}
                  estado={estadoDoSpider}
                  apagado={foco !== null}
                  aoAbrir={() => setTeiaAberta(true)}
                  aoSobrevoar={() => vozDoCorpo('spider', 'spiderPairar')}
                  aoSair={sairDaVoz}
                />
              ) : e.projeto ? (
                <PlanetaDoProjeto
                  key={`esp-${e.slug}`}
                  p={especialistaComoPlaneta(e)}
                  frota={frota}
                  foco={foco}
                  aoFocar={focarPlaneta}
                  aoSobrevoarAgente={aoSobrevoarAgente}
                  aoSairAgente={aoSairAgente}
                  aoEscolher={aoEscolher}
                  aoSobrevoarPlaneta={(c) => {
                    setPlanetaSobrevoado(c);
                    if (c) vozDoCorpo(`planeta:${c}`, 'pairarPlaneta');
                    else sairDaVoz();
                  }}
                  nomeEmCima={false}
                />
              ) : (
                <EstacaoEmHomologacao key={`esp-${e.slug}`} e={e} apagado={foco !== null} />
              ),
            )}

            {/* Planetas dos clientes e estações dos projetos da Sintetica */}
            {s.planetas.map((p) => (
              <PlanetaDoProjeto
                key={p.chave}
                p={p}
                frota={frota}
                foco={foco}
                aoFocar={focarPlaneta}
                aoSobrevoarAgente={aoSobrevoarAgente}
                aoSairAgente={aoSairAgente}
                aoEscolher={aoEscolher}
                aoSobrevoarPlaneta={(c) => {
                  setPlanetaSobrevoado(c);
                  if (c) vozDoCorpo(`planeta:${c}`, 'pairarPlaneta');
                  else sairDaVoz();
                }}
                nomeEmCima={p.y < CY - 40}
              />
            ))}
          </g>
        </svg>
        </NivelDeDetalheContexto.Provider>

        {/* G5: Painel lateral quando um planeta está focado */}
        {planetaFocado ? (
          <PainelLateralDoProjeto
            planeta={planetaFocado}
            frota={frota}
            aoFechar={() => focarPlaneta(null)}
          />
        ) : null}

        {/* G6: Cartão flutuante ao passar o mouse numa lua ou estação */}
        {cartaoAtivo ? (
          <CartaoFlutuante
            agente={cartaoAtivo.a}
            posicao={cartaoAtivo.pos}
            containerRef={containerRef}
            aoConversar={cartaoAtivo.fixo ? () => abrirConversaCom(cartaoAtivo.a, frota) : undefined}
            aoFechar={cartaoAtivo.fixo ? () => setCartaoAtivo(null) : undefined}
            porque={porqueDoAgente.get(cartaoAtivo.a.slug) ?? null}
            radio={radio && radio.t.slug === cartaoAtivo.a.slug ? radio : null}
            dicaDoRadio={zoom < ZOOM_DO_RADIO ? `Chegue a ${ZOOM_DO_RADIO}x de zoom para ouvir o rádio dele` : null}
          />
        ) : null}

        {/* Rádio: de bem perto, o canal do corpo abre e quem fala ganha um balão */}
        <RadioDaGalaxia canal={canal} containerRef={containerRef} aoTransmitir={setRadio} />
      </div>

      <Sheet open={teiaAberta} onOpenChange={setTeiaAberta} title="Spider · a teia dos agentes" description="O Especialista que interconecta a teia: vigia erros e eficiência e conserta o que o código conserta. Nós = agentes; fios = quem criou quem, quem conversou e os comandos do Vega.">
        <HeroDoSpider altura={170} estado={estadoDoSpider} />
        <TeiaDoSpider teia={teiaDoSpider} estado={estadoDoSpider} />
      </Sheet>

      <div className={estilos.camadasDaLegenda} aria-label="Camadas da frota">
        {(['sol', 'diretor', 'gerente', 'agente', 'fabrica', 'worker'] as const).map((c) => (
          <SeloDaCamada key={c} camada={c} />
        ))}
        <BotaoDoManual />
      </div>
      <p className={estilos.legenda}>
        O sol é o Vega. As estações de batalha são os bots centrais do Grok (Diretores), ligadas aos planetas onde estão os
        bots delas; as estações do Vega mandam naves para os clientes com agentes. Cada planeta é um cliente, com os bots de
        tarefa (estações), os coders e especialistas (satélites com a logo), as fábricas (estaleiros: o Cursor Cloud sobe,
        constrói e devolve a branch) e os workers (drones dos chats de navegador). No canto fica a sede da Sintetica (o próprio painel), com os módulos do banco, da
        API, da tela, do código e dos arquivos em órbita, os agentes do painel em volta e o feixe até o sol; ela manda naves
        para todos, e as estações perto dela são os projetos da própria Sintetica.{' '}
        {toque
          ? 'Toque num corpo para ver quem é e de novo para falar com ele pelo Vega; toque numa nave para ouvir a conversa da rota; pinça para zoom, arraste para explorar.'
          : 'Passe o mouse para ver quem é (a galáxia para enquanto você lê) e clique para falar com ele pelo Vega; de perto (3x) cada corpo fala no rádio e cada nave conta a conversa da rota; roda para zoom, arraste para explorar, Esc solta o foco.'}{' '}
        Toque ou clique num planeta para focar o projeto.
      </p>
    </div>
  );
}
