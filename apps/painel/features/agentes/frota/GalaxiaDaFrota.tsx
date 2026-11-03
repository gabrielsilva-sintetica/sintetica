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
import React, { forwardRef, useCallback, useContext, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Compass, Crosshair, Download, Layers, Maximize2, Minimize2, Minus, Navigation, Plus, RotateCcw, Search as IconeBusca } from 'lucide-react';
import { abrirVega } from '../../../lib/foco-do-vega';
import { tocarSom, type SomDaPlataforma } from '../../../lib/sons';
import { ambienteDaGalaxia } from '../../../lib/ambiente-da-galaxia';
import { marcaDoAgente } from '../../../components/vega/LogoDoAgente';
import { FiltrosDeGravacao, LogoGravada } from '../../../components/pecas/LogoGravada';
import { peca } from '../../../components/pecas/catalogo';
import { ehBot, ehCentral, NOME_DO_PAPEL, NOME_DO_STATUS, NOME_DO_TIPO, type AgenteDaFrota, type Frota } from './frota-api';
import { abrirConversaCom } from './FrotaPorProjeto';
import { alcanceDasOrbitas, caixaDoSistema, ESPECIALISTAS_PADRAO, montarGalaxia, posicaoDosServicos, SERVICOS, TAMANHO_DO_SERVICO, todosOsCorpos, type Especialista, type FichaDeEspecialista, type Formato, type Lua, type Planeta, type SecaoNoPlaneta, type Sede } from './galaxia';
import { CartaoFlutuante } from './CartaoFlutuante';
import {
  CartaoDoCorpo,
  CartaoDosCorpos,
  useEventosDoCartao,
  cartaoDoAgenteEmAcao,
  cartaoDaEstacaoDoVega,
  cartaoDaNave,
  cartaoDaSecao,
  cartaoDaSede,
  cartaoDoEspecialista,
  cartaoDoPlaneta,
  cartaoDoServico,
  cartaoDoSol,
  paraSelo,
  NOME_DO_TIPO_DO_PROJETO,
  type ConteudoDoCartao,
} from './CartaoDoCorpo';
import { SecoesContexto, type AcoesDasSecoes } from './EstacoesDoPlaneta';
import { RadioDaGalaxia, ZOOM_DO_RADIO, type CanalDoRadio } from './RadioDaGalaxia';
import { buscarConversaDaRota, buscarTransmissao, transmissaoDaRota, transmissaoDoDado, type Transmissao } from '../../../lib/radio';
import { PainelLateralDoProjeto } from './PainelLateralDoProjeto';
import { MapaDeSistemas } from './MapaDeSistemas';
import { DocaDeNaves } from './DocaDeNaves';
import { bocaNoMundo, docaNoBordo, faseDaNave, idDaDoca, pontoDaCurva } from './docas';
import { LARGURA_DA_DOCA_DO_BORDO, montarRotas, type Emissor } from './rotas';
import { SuperficieDoPlaneta, opacidadeDaSuperficie, pousosNaSuperficie, POUSO_DE } from './SuperficieDoPlaneta';
import { CinturaoDeAsteroides, pedrasDoCinturao } from './CinturaoDeAsteroides';
import { CorpoEmNiveis } from './lod/CorpoEmNiveis';
import { avisarCamera, limiteDaVista } from './lod/motor';
import { CeuVetorial, type CeuVetorialAcoes } from './CeuVetorial';
import { BuscaDaGalaxia, GrupoRetratil, MinimapaDaGalaxia, useRecolhivel, type MinimapaAcoes, type PontoDoMini } from './HudDaGalaxia';
import { corposDoSistema, type Achado } from './busca-galaxia';
import { aproximar, arrastar, enquadrar, paraMundo, zoomEm, type Camera } from '../../spider/mapa/camera';
import type { AmbienteHandle, ChaveDeDado } from '../../../lib/universo/tipos';
import { useTarefasDosClientes } from './useTarefasDosClientes';
import { duracaoDoCicloDoServico, useConexoesDosServicos, type EstadoDoServico } from './useConexoesDosServicos';
import { AcaoNaSecao, RotasDosEspecialistas, useAcoesDaFrota, VERBO } from './AcaoNaSecao';
import { frotaComVisitantes, semOsQueAgem, type AcaoNaSecao as Acao } from './acoes';
import estilos from './galaxia.module.css';
import { NivelDeDetalheContexto, PecaNoSvg, useMovimentoReduzidoDoNavegador } from '../../../components/pecas/PecaVisual';
import type { IdDaPeca } from '../../../components/pecas/catalogo';
import { BotaoDoManual, SeloDaCamada } from '../../../components/frota/ManualDeBordo';
import { useManualDeBordo } from '../../../lib/camadas';
import { EstacaoDoSpider, FiosDaTeia, type AlvoDoFio } from '../../../components/spider/EstacaoDoSpider';
import { JanelaDaTeia } from '../../../components/spider/JanelaDaTeia';
import { useSpiderTeia } from '../../../components/spider/useSpiderTeia';
import { useCasosDoSpider } from '../../spider/aranhas/useCasosDoSpider';
import { useBaseDasLigacoes } from '../../spider/aranhas/useBaseDasLigacoes';
import { seloVivoDoAgente } from '../../spider/aranhas/reorganizado';
import { tripulacao, type AranhaDoCaso } from '../../spider/aranhas/casos';
import { AranhasDaGalaxia, cartaoDaEstacaoDoSpider, TAMANHO_DA_ARANHA, type DestinoDaAranha } from './AranhasDaGalaxia';
import { viajar } from '../../../lib/viagem';

/** As peças de planeta ocupam 84% do quadrado (scripts/pecas/fonte_quadrada.py): o desenho compensa. */
const OCUPA = 0.84;
/**
 * Zoom em relação ao quadro que mostra a galáxia inteira (1 = tudo à vista). Gabriel, 2026-10-30: "mais níveis de zoom e um
 * mapa mais extenso": dá para afastar até metade (ver o céu em volta) e chegar 400 vezes mais perto (31/10: "nível máximo de
 * zooms": o menor planeta tem uns 4 px no quadro inteiro e precisa de ~300x para encher a tela; o vetor segue nítido e, de
 * perto, o planeta vira superfície de 2048 px com relevo fino: SuperficieDoPlaneta.tsx).
 */
export const ZOOM_REL_MIN = 0.5;
export const ZOOM_REL_MAX = 400;
const PASSO_DO_ZOOM = 1.07;
/** A partir deste zoom o corpo mais perto do centro da tela mostra o nome, abre o painel e fala no rádio. */
const ZOOM_DA_PROXIMIDADE = 5;

/** O texto da galáxia: tamanho fixo na tela (nunca ilegível, nunca gigante), a distância do corpo também em pixels. */
function Rotulo({ y = 0, gap = 0, className, children, ...resto }: { y?: number; gap?: number; className?: string; children: React.ReactNode } & Omit<React.SVGProps<SVGTextElement>, 'y'>) {
  return (
    <text y={y} className={`${estilos.rotuloTela} ${className ?? ''}`} style={{ ['--gap' as string]: `${gap}px` }} {...resto}>
      {children}
    </text>
  );
}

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

/**
 * A peça da fábrica de cada camada que trabalha (pirâmide `pecas/<id>` no bucket galaxia-lod): gerente = cruzador de comando,
 * worker = drone de carga com garras, indústria (Cursor Cloud) = fábrica orbital redonda, VM (`cloud_vm`, Colab) = módulo de racks. Silhuetas
 * diferentes a olho nu (POSICOES.md, "Agentes agindo"); peças do catálogo, com a pirâmide pelo PecaNoSvg.
 */
function pecaNovaDaLua(l: Pick<Lua, 'tipo' | 'a'>): string | null {
  if (l.tipo === 'cruzador') return 'nave-gerente';
  if (l.tipo === 'worker') return 'nave-worker';
  // VM de verdade (cloud_vm, VM do Colab) = módulo de racks; Cursor Cloud (agente que sobe numa VM e devolve branch) = fábrica orbital
  if (l.tipo === 'fabrica') return l.a.tipo === 'cloud_vm' || l.a.tipo === 'colab' ? 'vm-modulo' : 'industria-orbital';
  return null;
}

/** A logo da ferramenta num selo no canto da peça nova (a arte da fábrica não tem a placa das peças antigas). */
function SeloDaMarca({ a, tamanho }: { a: AgenteDaFrota; tamanho: number }) {
  const marca = marcaDoAgente(a.tipo, a.provedor);
  const r = tamanho * 0.15;
  return (
    <g transform={`translate(${tamanho * 0.34} ${tamanho * 0.34})`}>
      <circle r={r} className={estilos.seloDaMarca} />
      <LogoGravada href={marca ? `/painel/logos/${marca.arquivo}.svg` : '/painel/logos/vega-mascara.svg'} cx={0} cy={0} lado={r * 1.3} />
    </g>
  );
}

/** O corpo de um agente em órbita ou pousado: a peça nova da fábrica (com o selo da marca) ou a de sempre (com a placa). */
function CorpoDoAgente({ l, tamanho, parada }: { l: Pick<Lua, 'tipo' | 'a' | 'industria'>; tamanho: number; parada: boolean }) {
  const antiga = pecaDaLua(l as Lua);
  const nova = pecaNovaDaLua(l);
  const pecaAntiga = <PecaNoSvg id={antiga} x={-tamanho / 2} y={-tamanho / 2} largura={tamanho} className={estilos.sprite} parada={parada} />;
  if (nova) {
    return (
      <>
        <PecaNoSvg id={nova as IdDaPeca} x={-tamanho / 2} y={-tamanho / 2} largura={tamanho} className={estilos.sprite} parada={parada} />
        <SeloDaMarca a={l.a} tamanho={tamanho} />
      </>
    );
  }
  return (
    <>
      {pecaAntiga}
      {l.tipo === 'lua' ? <LogoNaPlaca a={l.a} tamanho={tamanho} /> : null}
    </>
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
                  <CorpoDoAgente l={l} tamanho={l.tamanho} parada={!focado && l.a.status !== 'busy'} />
                  <Rotulo y={l.tamanho / 2} gap={11} className={`${estilos.nomeDaLua} ${l.tipo === 'estacao' ? estilos.nomeDaEstacaoDeTarefa : ''}`}>
                    {curto(l.a.nome, 22)}
                  </Rotulo>
                </Alvo>
              </g>
            </g>
          </g>
        </g>
      ))}
    </>
  );
}

/** Os agentes do projeto pousados na superfície do planeta (aparecem com a superfície inteira, nome só no foco): o mesmo
 * alvo, a mesma peça e a mesma logo da órbita, num lugar no chão pela ordem das órbitas (pousosNaSuperficie). */
function PousoNaSuperficie({
  luas,
  raio,
  frota,
  aoSobrevoarAgente,
  aoSairAgente,
  aoEscolher,
}: {
  luas: Lua[];
  raio: number;
  frota: Frota;
  aoSobrevoarAgente: (a: AgenteDaFrota, e: React.MouseEvent) => void;
  aoSairAgente: () => void;
  aoEscolher?: (a: AgenteDaFrota, e: React.MouseEvent) => boolean;
}) {
  const corpos = todosOsCorpos(luas);
  const pousos = pousosNaSuperficie(corpos.map((l) => ({ slug: l.a.slug, nome: l.a.nome, tipo: l.tipo })), raio);
  // o pouso fica dentro do botão do planeta: o clique num agente abre a conversa e não alterna o foco do planeta
  return (
    <g className={estilos.pouso} onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      {corpos.map((l) => {
        const q = pousos.get(l.a.slug)!;
        return (
          <g key={`pouso-${l.a.slug}`} transform={`translate(${q.x} ${q.y})`}>
            <Alvo a={l.a} frota={frota} className={estilos.pousado} aoSobrevoar={(e) => aoSobrevoarAgente(l.a, e)} aoSair={aoSairAgente} aoEscolher={aoEscolher}>
              <ellipse cx={q.tamanho * 0.08} cy={q.tamanho * 0.12} rx={q.tamanho * 0.46} ry={q.tamanho * 0.4} className={estilos.sombraDoPouso} />
              {l.a.status === 'busy' ? <circle r={q.tamanho * 0.62} className={estilos.pulso} /> : null}
              <CorpoDoAgente l={l} tamanho={q.tamanho} parada={l.a.status !== 'busy'} />
              <Rotulo y={q.tamanho / 2} gap={11} className={estilos.nomeDaLua}>
                {curto(l.a.nome, 22)}
              </Rotulo>
            </Alvo>
          </g>
        );
      })}
    </g>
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
  const cartao = useEventosDoCartao(`especialista:${e.slug}`);
  return (
    <g
      transform={`translate(${e.x} ${e.y})`}
      className={`${estilos.especialista} ${apagado ? estilos.apagado : ''}`}
      data-id={`especialista:${e.slug}`}
      data-status={e.status}
      role="img"
      tabIndex={0}
      aria-label={`${e.nome}: ${e.narrativa ?? 'especialista'}${candidato ? ', em homologação' : ''}`}
      {...cartao}
    >
      <circle r={e.tamanho / 2 + 5} className={estilos.anelDeHomologacao} />
      <PecaNoSvg id={e.peca} x={-e.tamanho / 2} y={-e.tamanho / 2} largura={e.tamanho} className={estilos.sprite} parada />
      <Rotulo y={e.tamanho / 2} gap={16} className={estilos.nomeDaEstacao}>
        {e.nome}
      </Rotulo>
      {candidato ? (
        <Rotulo y={e.tamanho / 2} gap={30} className={estilos.emHomologacao}>
          em homologação
        </Rotulo>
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
  emDetalhe = false,
  sol,
  acoes = [],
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
  /** o planeta sob o centro da tela (ou focado): só ele ganha as camadas de detalhe da superfície, que pesam */
  emDetalhe?: boolean;
  /** o sol no mundo: de onde vem a luz da superfície */
  sol?: { x: number; y: number };
  /** quem age neste projeto agora (execução real): sai da órbita e trabalha na seção */
  acoes?: Acao[];
}) {
  const apagado = foco !== null && foco !== p.chave;
  const focado = foco === p.chave;
  const quantos = todosOsCorpos(p.luas).length;
  const nivel = useContext(NivelDeDetalheContexto);
  const cartao = useEventosDoCartao(`planeta:${p.chave}`);
  const luasNaOrbita = useMemo(() => semOsQueAgem(p.luas, new Set(acoes.map((a) => a.slug))), [p.luas, acoes]);
  const acaoNoChao = p.forma === 'planeta' && opacidadeDaSuperficie(p.tamanho * nivel.pxPorUnidade) >= 1;
  const acaoDoPlaneta = acoes.length ? (
    <AcaoNaSecao acoes={acoes} raio={(p.tamanho / 2) * 0.97} corpo={p.forma === 'estacao'} posicoes={new Map((p.secoes ?? []).map((b) => [b.s.slug, { x: b.x, y: b.y, tamanho: b.tamanho }]))} />
  ) : null;

  return (
    <NivelDeDetalheContexto.Provider value={focado && !nivel.videos ? { ...nivel, videos: true } : nivel}>
    <g
      transform={`translate(${p.x} ${p.y})`}
      className={`${estilos.planeta} ${apagado ? estilos.apagado : ''} ${focado ? estilos.focado : ''} ${p.vazio ? estilos.vazio : ''}`}
      data-ativo={p.ativo}
      data-id={`projeto:${p.chave}`}
    >
      <g
        className={estilos.corpoDoPlaneta}
        role="button"
        tabIndex={0}
        aria-label={`${p.forma === 'estacao' ? 'Estação' : 'Planeta'} ${p.nome}: ${quantos} agentes. Abrir o projeto no painel`}
        // o clique abre (ou mantém) o projeto no painel; nunca tira o zoom (para ver tudo: "Ver todos os planetas" ou 0)
        onClick={() => aoFocar(p.chave)}
        onMouseEnter={() => aoSobrevoarPlaneta(p.chave)}
        onMouseMove={cartao.onMouseMove}
        onMouseLeave={() => {
          aoSobrevoarPlaneta(null);
          cartao.onMouseLeave();
        }}
        onFocus={(e) => {
          aoSobrevoarPlaneta(p.chave);
          cartao.onFocus(e);
        }}
        onBlur={() => {
          aoSobrevoarPlaneta(null);
          cartao.onBlur();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            aoFocar(p.chave);
          }
        }}
      >
        <AreaDeToque minimo={p.tamanho / 2} />
        {p.ativo || focado ? <circle r={p.tamanho / 2 + 10} className={estilos.halo} /> : null}
        {/* com a superfície entrando, a peça do planeta vira imagem parada e se apaga (o vídeo e a imagem eram pintados por
            cima da superfície) */}
        <g opacity={1 - opacidadeDaSuperficie(p.tamanho * nivel.pxPorUnidade)}>
          <PecaNoSvg
            id={p.peca}
            x={-p.tamanho / OCUPA / 2}
            y={-p.tamanho / OCUPA / 2}
            largura={p.tamanho / OCUPA}
            parada={(!focado && !p.ativo) || opacidadeDaSuperficie(p.tamanho * nivel.pxPorUnidade) > 0}
            limita={false}
            corpoProprio={p.peca === `${p.forma}-${p.chave}` ? undefined : `pecas/${p.forma}-${p.chave}`}
          />
        </g>
        {/* com a superfície inteira, a ação mora no chão que gira (junto da base da seção); antes disso, por cima do planeta */}
        <SuperficieDoPlaneta p={p} detalhe={emDetalhe} sol={sol}>
          {acaoNoChao ? acaoDoPlaneta : null}
        </SuperficieDoPlaneta>
        {p.forma === 'planeta' && p.tamanho * nivel.pxPorUnidade >= POUSO_DE ? (
          <PousoNaSuperficie
            luas={luasNaOrbita}
            raio={(p.tamanho / 2) * 0.97}
            frota={frota}
            aoSobrevoarAgente={aoSobrevoarAgente}
            aoSairAgente={aoSairAgente}
            aoEscolher={aoEscolher}
          />
        ) : null}
      </g>
      <Orbitas
        luas={luasNaOrbita}
        frota={frota}
        focado={focado}
        aoSobrevoarAgente={aoSobrevoarAgente}
        aoSairAgente={aoSairAgente}
        aoEscolher={aoEscolher}
      />
      {/* de longe a ação fica por cima do planeta (ou da estação), fora do botão dele: o clique nela também abre o projeto */}
      {!acaoNoChao && acaoDoPlaneta ? <g onClick={() => aoFocar(p.chave)}>{acaoDoPlaneta}</g> : null}
      <Rotulo y={(nomeEmCima ? -1 : 1) * Math.max(p.tamanho / 2, alcanceDasOrbitas(p.luas))} gap={nomeEmCima ? -10 : 20} className={estilos.nomeDoPlaneta}>
        {curto(p.nome, 22)}
      </Rotulo>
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
  conexoes,
  acoes = [],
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
  conexoes?: Map<string, EstadoDoServico>;
  /** quem age no projeto da sede agora (execução real): sai da órbita e trabalha na sede */
  acoes?: Acao[];
}) {
  const focado = foco === sede.chave;
  const luasNaOrbita = useMemo(() => semOsQueAgem(sede.luas, new Set(acoes.map((a) => a.slug))), [sede.luas, acoes]);
  const apagado = foco !== null && !focado;
  const quantos = todosOsCorpos(sede.luas).length;
  const nivel = useContext(NivelDeDetalheContexto);
  const reduzido = useMovimentoReduzidoDoNavegador();
  const { mostrar, esconder } = useContext(CartaoDosCorpos);
  const cartao = useEventosDoCartao('sede');
  return (
    <NivelDeDetalheContexto.Provider value={focado && !nivel.videos ? { ...nivel, videos: true } : nivel}>
    <g transform={`translate(${sede.x} ${sede.y})`} className={`${estilos.sede} ${apagado ? estilos.apagado : ''}`} data-ativo={sede.ativo} data-id="sede">
      <line x1={0} y1={0} x2={sol.x - sede.x} y2={sol.y - sede.y} className={estilos.feixeDaSede} data-fluxo={sede.fluxo ?? undefined} />
      <circle r={sede.orbitaDosServicos} className={estilos.trilhaDaLua} />
      {/* as estações dos serviços reais, no anel de fora: cada uma com a doca de onde sai a nave que leva o pedido e traz a resposta */}
      {posicaoDosServicos({ x: 0, y: 0, orbitaDosServicos: sede.orbitaDosServicos }).map(({ servico: sv, x: sx, y: sy }) => {
        const estado = conexoes?.get(sv.conexao);
        const caido = estado?.status === 'down' || estado?.status === 'degraded';
        const lado = TAMANHO_DO_SERVICO / 0.84;
        const boca = bocaNoMundo(sv.peca, { x: sx, y: sy }, TAMANHO_DO_SERVICO);
        const dockSede = docaNoBordo({ x: 0, y: 0 }, sede.tamanho / 2, { x: sx, y: sy });
        const idServico = idDaDoca(`servico:${sv.id}`);
        const idSede = idDaDoca(`sede>${sv.id}`);
        const a = boca ? { x: boca.x, y: boca.y } : { x: sx, y: sy };
        const b = { x: dockSede.x, y: dockSede.y };
        const meio = { x: (a.x + b.x) / 2 + (b.y - a.y) * 0.16, y: (a.y + b.y) / 2 - (b.x - a.x) * 0.16 };
        return (
          <g key={sv.id}>
            <g
              className={`${estilos.alvo} ${estilos.servico}`}
              data-corpo={`servico:${sv.id}`}
              data-id={`servico:${sv.id}`}
              tabIndex={0}
              aria-label={`${sv.nome}: ${sv.papel}`}
              onMouseMove={(e) => mostrar(`servico:${sv.id}`, e)}
              onMouseLeave={esconder}
              onFocus={(e) => {
                const q = e.currentTarget.getBoundingClientRect();
                mostrar(`servico:${sv.id}`, { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 });
              }}
              onBlur={esconder}
            >
              <AreaDeToque minimo={TAMANHO_DO_SERVICO / 2} />
              <PecaNoSvg id={sv.peca} x={sx - lado / 2} y={sy - lado / 2} largura={lado} className={estilos.sprite} parada />
              <Rotulo x={sx} y={sy + TAMANHO_DO_SERVICO / 2} gap={13} className={estilos.nomeDaLua}>
                {sv.nome}
              </Rotulo>
            </g>
            {boca ? (
              <DocaDeNaves
                id={idServico}
                x={boca.x}
                y={boca.y}
                largura={boca.largura}
                ang={90}
                alerta={caido}
                estado={estado?.status}
                verificadoEm={estado?.verificadoEm}
              />
            ) : null}
            <DocaDeNaves id={idSede} x={dockSede.x} y={dockSede.y} largura={LARGURA_DA_DOCA_DO_BORDO} ang={dockSede.ang} />
            {estado && estado.status !== 'down' ? (
              <NaveNaRota
                de={a}
                meio={meio}
                para={b}
                duracao={duracaoDoCicloDoServico(estado)}
                atraso={SERVICOS.findIndex((x) => x.id === sv.id) * 1.7}
                parada={reduzido}
                idDocaDe={idServico}
                idDocaPara={idSede}
              >
                <polygon points="-9,-2.2 -15,0 -9,2.2" className={estilos.chamaPropulsao} />
                <PecaNoSvg id="nave" x={-8} y={-8} largura={16} className={estilos.naveSprite} parada />
              </NaveNaRota>
            ) : null}
          </g>
        );
      })}
      <Orbitas luas={luasNaOrbita} frota={frota} focado={focado} aoSobrevoarAgente={aoSobrevoarAgente} aoSairAgente={aoSairAgente} aoEscolher={aoEscolher} />
      <g
        className={estilos.corpoDoPlaneta}
        role="button"
        tabIndex={0}
        aria-label={`Sede da Sintetica (${sede.nome}): ${quantos} agentes e a infraestrutura. Abrir no painel`}
        onClick={() => aoFocar(sede.chave)}
        onMouseEnter={() => aoSobrevoarSede(sede.chave)}
        onMouseMove={cartao.onMouseMove}
        onMouseLeave={() => {
          aoSobrevoarSede(null);
          cartao.onMouseLeave();
        }}
        onFocus={(e) => {
          aoSobrevoarSede(sede.chave);
          cartao.onFocus(e);
        }}
        onBlur={() => {
          aoSobrevoarSede(null);
          cartao.onBlur();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            aoFocar(sede.chave);
          }
        }}
      >
        <AreaDeToque minimo={sede.tamanho / 2} />
        {sede.ativo || focado ? <circle r={sede.tamanho / 2 + 8} className={estilos.halo} /> : null}
        <PecaNoSvg id="sede-sintetica" x={-sede.tamanho / OCUPA / 2} y={-sede.tamanho / OCUPA / 2} largura={sede.tamanho / OCUPA} parada={!focado && !sede.ativo} />
      </g>
      {/* a sede também é lugar de trabalho: quem tem execução no painel-a2a vem até ela e age por cima dela */}
      <AcaoNaSecao acoes={acoes} raio={sede.tamanho / 2} corpo />
      <Rotulo y={Math.max(sede.tamanho / 2, alcanceDasOrbitas(sede.luas), sede.orbitaDosServicos + 14)} gap={22} className={estilos.nomeDoPlaneta}>
        Sede da Sintetica
      </Rotulo>
    </g>
    </NivelDeDetalheContexto.Provider>
  );
}

type Ponto = { x: number; y: number };

/**
 * Uma nave na rota (curva de Bézier quadrática de -> meio -> para), andando por um laço próprio: com o mouse em cima ela
 * para sozinha (o resto da galáxia segue) e volta de onde parou. Aponta para onde vai; no movimento reduzido fica no meio.
 * O ciclo vem de `faseDaNave` (docas.ts): a porta da doca de saída abre, a nave nasce de dentro, a porta fecha, o voo, a
 * porta da doca de chegada abre, a nave entra e a porta fecha; a abertura das duas portas é escrita em `--aberta` do
 * grupo `data-doca` de cada uma.
 */
function NaveNaRota({
  de,
  meio,
  para,
  duracao,
  atraso,
  parada,
  idDocaDe,
  idDocaPara,
  children,
  ...resto
}: {
  de: Ponto;
  meio: Ponto;
  para: Ponto;
  duracao: number;
  atraso: number;
  parada: boolean;
  idDocaDe: string;
  idDocaPara: string;
  children: React.ReactNode;
} & Omit<React.SVGProps<SVGGElement>, 'ref'>) {
  const ref = useRef<SVGGElement>(null);
  const paradaRef = useRef(parada);
  paradaRef.current = parada;
  const tempo = useRef(-atraso);
  useEffect(() => {
    let quadro = 0;
    let ultimo = performance.now();
    let contador = 0;
    let docaDe: SVGElement | null = null;
    let docaPara: SVGElement | null = null;
    const achar = (id: string) => ref.current?.ownerSVGElement?.querySelector<SVGElement>(`[data-doca="${id.replace(/"/g, '')}"]`) ?? null;
    const passo = (agora: number) => {
      const dt = Math.min(0.1, (agora - ultimo) / 1000);
      ultimo = agora;
      if (!paradaRef.current) tempo.current += dt;
      // as docas montam depois da nave na primeira vez: procura de novo a cada meio segundo até achar
      if ((!docaDe || !docaPara) && contador++ % 30 === 0) {
        docaDe = achar(idDocaDe);
        docaPara = achar(idDocaPara);
      }
      const escondida = tempo.current < 0;
      const f = faseDaNave(escondida ? 0 : (tempo.current / duracao) % 1);
      const { x, y, ang } = pontoDaCurva(de, meio, para, f.trajeto);
      ref.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${Math.max(0.001, f.escala).toFixed(3)})`);
      ref.current?.style.setProperty('visibility', escondida || f.escala < 0.03 ? 'hidden' : '');
      docaDe?.style.setProperty('--aberta', escondida ? '0' : f.saida.toFixed(3));
      docaPara?.style.setProperty('--aberta', escondida ? '0' : f.chegada.toFixed(3));
      quadro = requestAnimationFrame(passo);
    };
    quadro = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(quadro);
  }, [de.x, de.y, meio.x, meio.y, para.x, para.y, duracao, idDocaDe, idDocaPara]);
  return (
    <g ref={ref} transform={`translate(${de.x} ${de.y})`} {...resto}>
      {children}
    </g>
  );
}

/** As camadas que se ligam e desligam na tela (o que some fica só escondido: o dado continua o mesmo). */
interface Camadas {
  orbitas: boolean;
  rotas: boolean;
  comando: boolean;
  teia: boolean;
  nomes: boolean;
  ceu: boolean;
}
// Nomes desligados por padrão (Gabriel, 31/10): nome, número e painel só ao passar o mouse, ao clicar ou ao aproximar o zoom de um corpo
const CAMADAS_PADRAO: Camadas = { orbitas: true, rotas: true, comando: true, teia: true, nomes: false, ceu: true };
const NOME_DAS_CAMADAS: [keyof Camadas, string][] = [
  ['orbitas', 'Órbitas'],
  ['rotas', 'Rotas e naves'],
  ['comando', 'Linhas de comando'],
  ['teia', 'Fios do Spider'],
  ['nomes', 'Nomes'],
  ['ceu', 'Céu'],
];
const CHAVE_DAS_CAMADAS = 'sintetica.galaxia.camadas';

/** Cor de cada tipo de corpo no minimapa. */
const COR_NO_MINI: Record<Achado['tipo'], string> = {
  secao: '#5eead4',
  sol: '#fbbf24',
  diretor: '#a78bfa',
  planeta: '#5eead4',
  estacao: '#c4b5fd',
  sede: '#fb923c',
  especialista: '#f0abfc',
  agente: '#ffffff',
  servico: '#ffffff',
  rele: '#7dd3fc',
};

const formatarZoom = (z: number) => (z < 10 ? z.toFixed(1) : z.toFixed(0)).replace('.', ',');
const transformDaCamera = (c: Camera, v: { w: number; h: number }) => `translate(${v.w / 2 - c.x * c.zoom} ${v.h / 2 - c.y * c.zoom}) scale(${c.zoom})`;

/** A galáxia é um ambiente do /universo (docs/integracoes/universo.md): o `ref` expõe a câmera e a posição dos corpos. */
export const GalaxiaDaFrota = forwardRef<AmbienteHandle, { frota: Frota }>(function GalaxiaDaFrota({ frota }, ref) {
  // retrato no celular e no tablet em pé; paisagem no tablet deitado e no computador
  const retrato = useMidia('(max-width: 640px), (orientation: portrait) and (max-width: 1024px)');
  const toque = useMidia('(pointer: coarse)');
  const toqueRef = useRef(toque);
  toqueRef.current = toque;
  /** a câmera no começo do gesto de toque (enquanto ele dura, o SVG anda pelo compositor; ver aplicar) */
  const toqueBaseRef = useRef<Camera | null>(null);
  const formato: Formato = retrato ? 'retrato' : 'paisagem';
  // especialistas do Manual de Bordo (camada agente); sem o manual, os homologados conhecidos
  const { manual } = useManualDeBordo();
  const fichasDeEspecialistas = useMemo<FichaDeEspecialista[]>(() => {
    const doManual = (manual?.itens ?? []).filter((i) => i.camada === 'agente');
    return doManual.length ? doManual.map((i) => ({ slug: i.slug, nome: i.nome, narrativa: i.narrativa, status: i.status })) : ESPECIALISTAS_PADRAO;
  }, [manual]);
  // tarefas em aberto de cada cliente (a fila do Task Giver); sem a carteira, a fila segue o nome e o cartão diz isso
  const tarefasAbertas = useTarefasDosClientes();
  const conexoes = useConexoesDosServicos();
  // agentes agindo (execução real): saem da órbita, vão até a seção e voltam a ela só depois de partir; o agente da fila da
  // VPS só existe na galáxia enquanto age (AcaoNaSecao.tsx, acoes.ts)
  const acoes = useAcoesDaFrota(frota);
  const visitantesNaTela = [...acoes.keys()].sort().join(',');
  // eslint-disable-next-line react-hooks/exhaustive-deps -- só quem está na tela muda o desenho, não a fase de cada um
  const frotaDaGalaxia = useMemo(() => frotaComVisitantes(frota, acoes), [frota, visitantesNaTela]);
  const acoesPorProjeto = useMemo(() => {
    const m = new Map<string, Acao[]>();
    for (const ac of acoes.values()) m.set(ac.projeto, [...(m.get(ac.projeto) ?? []), ac]);
    return m;
  }, [acoes]);
  const sistemas = useMemo(() => montarGalaxia(frotaDaGalaxia, formato, Date.now(), fichasDeEspecialistas, { tarefasAbertas }), [frotaDaGalaxia, formato, fichasDeEspecialistas, tarefasAbertas]);
  const [indice, setIndice] = useState(0);
  const [foco, setFoco] = useState<string | null>(null);
  const [modoMapa, setModoMapa] = useState(false);
  const [cheia, setCheia] = useState(false);
  const [camadas, setCamadas] = useState<Camadas>(CAMADAS_PADRAO);
  useEffect(() => {
    try {
      const guardado = window.localStorage.getItem(CHAVE_DAS_CAMADAS);
      if (guardado) setCamadas({ ...CAMADAS_PADRAO, ...(JSON.parse(guardado) as Partial<Camadas>) });
    } catch {
      /* sem armazenamento: as camadas abrem no padrão */
    }
  }, []);
  const alternarCamada = (k: keyof Camadas) => {
    tocarSom('selecao');
    setCamadas((c) => {
      const n = { ...c, [k]: !c[k] };
      try {
        window.localStorage.setItem(CHAVE_DAS_CAMADAS, JSON.stringify(n));
      } catch {
        /* idem */
      }
      return n;
    });
  };

  const [planetaSobrevoado, setPlanetaSobrevoado] = useState<string | null>(null);
  const ultimoSomDeZoom = useRef(0);
  // a seção aberta no painel (corpo `secoes/<projeto>--<seção>`): abre e fecha sem mexer na câmera
  const [secaoAberta, setSecaoAberta] = useState<string | null>(null);
  // o painel do planeta de perto que a pessoa fechou (não volta sozinho enquanto ela segue no mesmo planeta)
  const [painelFechado, setPainelFechado] = useState<string | null>(null);
  // o cartão de quem é dos corpos que não são agentes (CartaoDoCorpo)
  const [corpoSob, setCorpoSob] = useState<{ chave: string; pos: { x: number; y: number }; conteudo?: ConteudoDoCartao } | null>(null);
  const esperaDoCorpo = useRef(0);

  // G6: Cartão flutuante (fixo = escolhido no toque, com o botão de conversar)
  const [cartaoAtivo, setCartaoAtivo] = useState<{ a: AgenteDaFrota; pos: { x: number; y: number }; fixo?: boolean } | null>(null);
  const esperaDoCartao = useRef(0);
  // o canal de rádio do corpo sob o cartão, de bem perto (RadioDaGalaxia)
  const [radio, setRadio] = useState<{ t: Transmissao; noAr: boolean } | null>(null);
  // a nave sob o mouse (ou clicada: fixa) abre a conversa da rota dela
  const [nave, setNave] = useState<{ chave: string; fixa: boolean } | null>(null);

  const raizRef = useRef<HTMLDivElement>(null);
  const ceuRef = useRef<HTMLDivElement>(null);
  const containerRef = ceuRef;
  const svgRef = useRef<SVGSVGElement>(null);
  const camadaRef = useRef<SVGGElement>(null);
  const ceuVetorialRef = useRef<CeuVetorialAcoes>(null);
  const miniRef = useRef<MinimapaAcoes>(null);
  const reduzido = useMovimentoReduzidoDoNavegador();

  const s = sistemas[Math.min(indice, sistemas.length - 1)]!;
  const geo = s.geo;
  const { cx: CX, cy: CY } = geo;

  // ------------------------------------------------------------------ a câmera
  // O mundo tem as coordenadas do desenho (viewBox). A câmera é o ponto do mundo no centro do palco e o zoom; vive em ref e
  // vai direto para o SVG a cada quadro (sem renderizar a árvore toda); só o nível de zoom, em degraus, vira estado.
  const [palco, setPalco] = useState({ w: 0, h: 0 });
  const palcoRef = useRef(palco);
  palcoRef.current = palco;
  const vista = useMemo(() => (palco.w > 0 ? { w: geo.largura, h: (geo.largura * palco.h) / palco.w } : { w: geo.largura, h: geo.altura }), [palco, geo.largura, geo.altura]);
  const vistaRef = useRef(vista);
  vistaRef.current = vista;
  const escalaTela = palco.w > 0 ? palco.w / geo.largura : 1;
  const escalaRef = useRef(escalaTela);
  escalaRef.current = escalaTela;
  const caixa = useMemo(() => caixaDoSistema(s), [s]);
  // o quadro que mostra tudo; em tela larga deixa livre a coluna dos controles à esquerda (o mundo fica à direita dela)
  const reservaDosControles = palco.w > 900 ? 300 : 0;
  const fit = useMemo<Camera>(() => {
    const reserva = reservaDosControles / escalaTela;
    const c = enquadrar(caixa, vista.w - reserva, vista.h, 14, 0.02, 40);
    return { ...c, x: c.x - reserva / 2 / c.zoom };
  }, [caixa, vista.w, vista.h, reservaDosControles, escalaTela]);
  const fitRef = useRef(fit);
  fitRef.current = fit;
  // o máximo é o do zoom da galáxia ou, antes dele, o do corpo do centro que esgotou a própria pirâmide (lod/motor.ts:
  // nenhum corpo é esticado além do que a peça dele tem; ali entra o portal ou o pedido de peça à fábrica)
  const limites = () => {
    const min = fitRef.current.zoom * ZOOM_REL_MIN;
    const r = svgRef.current?.getBoundingClientRect();
    const doCentro = r && r.width > 0 ? limiteDaVista({ x: r.left, y: r.top, w: r.width, h: r.height }) : Infinity;
    return { min, max: Math.max(min, Math.min(fitRef.current.zoom * ZOOM_REL_MAX, doCentro)) };
  };
  const camRef = useRef<Camera>({ x: CX, y: CY, zoom: 1 });
  const alvoRef = useRef<Camera | null>(null);
  /** o voo que segue um corpo em movimento (a seção que gira com a superfície): devolve a mira a cada quadro */
  const seguirRef = useRef<(() => { x: number; y: number }) | null>(null);
  const corposRef = useRef<Achado[]>([]);
  const mexeu = useRef(false);
  const [zoomRel, setZoomRel] = useState(1);
  const zoomRelRef = useRef(1);
  const grauRef = useRef(0);
  const quadro = useRef(0);
  const ultimoQuadro = useRef(0);

  const medirRef = useRef<() => void>(() => undefined);
  const paradaRef = useRef(0);
  const aplicar = useCallback(() => {
    const c = camRef.current;
    const v = vistaRef.current;
    const camada = camadaRef.current;
    const svg = svgRef.current;
    const base = toqueBaseRef.current;
    if (base && svg) {
      // Toque: durante o gesto o SVG não se repinta; o desenho já pintado anda inteiro pelo compositor (como o canvas do
      // céu e o mapa do Spider), e a câmera só entra no SVG ao soltar. Repintar o mundo todo a cada quadro não fecha no celular.
      const s = c.zoom / base.zoom;
      const k = escalaRef.current;
      const tx = (v.w / 2 - c.x * c.zoom - s * (v.w / 2 - base.x * base.zoom)) * k;
      const ty = (v.h / 2 - c.y * c.zoom - s * (v.h / 2 - base.y * base.zoom)) * k;
      svg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
    } else {
      camada?.setAttribute('transform', transformDaCamera(c, v));
      if (svg && svg.style.transform) svg.style.transform = '';
    }
    // will-change só enquanto a câmera mexe: com ele fixo o Chrome guarda o bitmap do zoom em que a camada nasceu e só o
    // estica, e de perto (superfície do planeta, até 400x) tudo borra; parada, a camada é redesenhada nítida.
    // No toque, nunca: a camada do mundo inteiro passa do limite de textura da GPU do celular e some (só o céu andava).
    if (camada && !toqueRef.current) {
      camada.style.willChange = 'transform';
      window.clearTimeout(paradaRef.current);
      paradaRef.current = window.setTimeout(() => {
        camada.style.willChange = 'auto';
      }, 180);
    }
    // --inv só quando muda: gravar a variável no <svg> recalcula o estilo de todo o desenho, e no arraste o zoom é o mesmo
    const inv = String(1 / (escalaRef.current * c.zoom));
    if (svg && !base && svg.style.getPropertyValue('--inv') !== inv) svg.style.setProperty('--inv', inv);
    ceuVetorialRef.current?.desenhar();
    avisarCamera(c.zoom);
    miniRef.current?.atualizar(c, v);
    const rel = c.zoom / fitRef.current.zoom;
    zoomRelRef.current = rel;
    medirRef.current();
    const grau = Math.round(Math.log(rel) / Math.log(PASSO_DO_ZOOM));
    if (grau !== grauRef.current) {
      grauRef.current = grau;
      setZoomRel(Math.pow(PASSO_DO_ZOOM, grau));
    }
  }, []);

  const agendar = useCallback(() => {
    if (quadro.current) return;
    ultimoQuadro.current = performance.now();
    const passo = (agora: number) => {
      quadro.current = 0;
      const dt = Math.min(0.1, (agora - ultimoQuadro.current) / 1000);
      ultimoQuadro.current = agora;
      if (alvoRef.current) {
        // voo que segue um corpo que anda (a seção gira com a superfície até o planeta passar de 1000 px): a mira é
        // refeita a cada quadro, então a câmera chega onde o corpo está, não onde ele estava ao sair
        const mira = seguirRef.current?.();
        if (mira) alvoRef.current = { ...alvoRef.current, x: mira.x, y: mira.y };
        camRef.current = aproximar(camRef.current, alvoRef.current, dt, 5.5);
        if (camRef.current === alvoRef.current) alvoRef.current = null;
      }
      if (!alvoRef.current) seguirRef.current = null;
      aplicar();
      if (alvoRef.current) quadro.current = requestAnimationFrame(passo);
    };
    quadro.current = requestAnimationFrame(passo);
  }, [aplicar]);
  useEffect(() => () => cancelAnimationFrame(quadro.current), []);

  /** Voa a câmera até `alvo` (sem voo, direto, se o movimento está reduzido). */
  const irPara = useCallback(
    (alvo: Camera) => {
      mexeu.current = true;
      seguirRef.current = null;
      const { min, max } = limites();
      const a = { ...alvo, zoom: Math.min(max, Math.max(min, alvo.zoom)) };
      if (reduzido) {
        camRef.current = a;
        alvoRef.current = null;
      } else alvoRef.current = a;
      agendar();
    },
    [agendar, reduzido],
  );

  // o quadro inicial (a galáxia inteira): ao medir, ao trocar de sistema ou de formato, e enquanto ninguém mexeu na câmera
  const quadroDe = useRef('');
  useLayoutEffect(() => {
    if (!palco.w) return;
    const chave = `${indice}|${formato}`;
    if (quadroDe.current !== chave) mexeu.current = false;
    if (!mexeu.current) {
      camRef.current = fit;
      alvoRef.current = null;
      quadroDe.current = chave;
    }
    aplicar();
  }, [palco.w, fit, indice, formato, aplicar]);

  // o tamanho do palco
  useEffect(() => {
    const el = ceuRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      setPalco((p) => (Math.abs(p.w - r.width) < 0.5 && Math.abs(p.h - r.height) < 0.5 ? p : { w: r.width, h: r.height }));
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [modoMapa]);

  const sedeP = useMemo(() => (s.sede ? sedeComoPlaneta(s.sede) : null), [s.sede]);
  // os especialistas com projeto viram estações focáveis (o clique foca o projeto deles)
  const especialistasP = useMemo(() => (s.especialistas ?? []).filter((e) => e.projeto).map(especialistaComoPlaneta), [s.especialistas]);
  const corposFocaveis = useMemo(() => [...s.planetas, ...especialistasP, ...(sedeP ? [sedeP] : [])], [s.planetas, especialistasP, sedeP]);
  // o Spider (Especialista da teia): a teia ao vivo, a estação no cinturão e os fios dele até todos os corpos
  const { teia: teiaDoSpider, estado: estadoDoSpider } = useSpiderTeia(true);
  const [teiaAberta, setTeiaAberta] = useState(false);
  // onde os fios de seda das aranhas do Spider são desenhados (por portal): a camada mais de baixo da galáxia
  const [camadaDosFios, setCamadaDosFios] = useState<SVGGElement | null>(null);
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
  // as aranhas do Spider (frente 6 da galáxia viva): uma por caso aberto, pelo módulo comum que o mapa da /spider também usa
  const casosDoSpider = useCasosDoSpider(true);
  const planetaPorChaveDaGalaxia = useMemo(() => new Map(s.planetas.map((p) => [p.chave, p])), [s.planetas]);
  const corpoDoAgenteNaGalaxia = useMemo(() => {
    const m = new Map<string, { x: number; y: number; r: number; nome: string; projeto: Planeta | null }>();
    const pendura = (luas: Lua[], corpo: { x: number; y: number; tamanho: number; nome: string }, projeto: Planeta | null) => {
      for (const l of todosOsCorpos(luas)) if (!m.has(l.a.slug)) m.set(l.a.slug, { x: corpo.x, y: corpo.y, r: corpo.tamanho / 2, nome: corpo.nome, projeto });
    };
    for (const c of s.comandos) {
      m.set(c.a.slug, { x: c.x, y: c.y, r: c.tamanho / 2, nome: c.a.nome, projeto: null });
      pendura(c.luas, { ...c, nome: c.a.nome }, null);
    }
    for (const p of s.planetas) pendura(p.luas, p, p);
    for (const e of s.especialistas ?? []) {
      if (!m.has(e.slug)) m.set(e.slug, { x: e.x, y: e.y, r: e.tamanho / 2, nome: e.nome, projeto: null });
      pendura(e.luas, e, null);
    }
    if (s.sede) pendura(s.sede.luas, s.sede, null);
    return m;
  }, [s]);
  // a base das ligações: toda aranha desenhada tem log e conexão reais (o mesmo critério do mapa e do Universo)
  const projetosDaGalaxia = useMemo(() => s.planetas.map((p) => p.chave), [s.planetas]);
  const baseDasAranhas = useBaseDasLigacoes({ teia: teiaDoSpider, projetos: projetosDaGalaxia });
  const tripulacaoDoSpider = useMemo(
    () =>
      tripulacao(
        casosDoSpider,
        {
          agentes: new Set([...corpoDoAgenteNaGalaxia.keys()]),
          projetos: new Set(s.planetas.map((p) => p.chave)),
          servicos: new Set(SERVICOS.map((sv) => sv.id)),
        },
        baseDasAranhas,
      ),
    [casosDoSpider, corpoDoAgenteNaGalaxia, s.planetas, baseDasAranhas],
  );
  // a borda que se vê: a arte de cada corpo ocupa ~80% da caixa dela (o resto é halo e folga); a aranha pousa nessa borda
  const BORDA_DA_PECA = 0.8;
  const destinoDaAranha = useCallback(
    (a: AranhaDoCaso): DestinoDaAranha | null => {
      const visto = (d: DestinoDaAranha): DestinoDaAranha => ({ ...d, r: d.r * BORDA_DA_PECA });
      const naSecao = (p: Planeta, secao: string | null) => {
        const b = secao ? (p.secoes ?? []).find((x) => x.s.slug === secao || x.s.slug.endsWith(`/${secao}`)) : undefined;
        return b ? { x: p.x + b.x, y: p.y + b.y, r: Math.max(8, b.tamanho / 2), nome: `${p.nome} · ${b.s.nome}`, escala: Math.min(1, (b.tamanho * 0.16) / TAMANHO_DA_ARANHA) } : visto({ x: p.x, y: p.y, r: p.tamanho / 2, nome: p.nome });
      };
      const alvo = a.alvo;
      if (alvo.tipo === 'agente') {
        const c = corpoDoAgenteNaGalaxia.get(alvo.slug);
        if (!c) return null;
        // o agente age numa seção agora (execução real, hook da frente 3): a aranha desce até essa seção
        const ac = acoes.get(alvo.slug);
        const p = ac ? planetaPorChaveDaGalaxia.get(ac.projeto) : c.projeto;
        if (ac && p) return naSecao(p, ac.secao);
        return visto({ x: c.x, y: c.y, r: c.r, nome: c.nome });
      }
      if (alvo.tipo === 'projeto') {
        const p = planetaPorChaveDaGalaxia.get(alvo.slug);
        return p ? naSecao(p, alvo.secao) : null;
      }
      if (alvo.tipo === 'servico' && s.sede) {
        const sv = posicaoDosServicos(s.sede).find((x) => x.servico.id === alvo.id);
        return sv ? visto({ x: sv.x, y: sv.y, r: TAMANHO_DO_SERVICO / 2, nome: sv.servico.nome }) : null;
      }
      if (alvo.tipo === 'sede' && s.sede) return visto({ x: s.sede.x, y: s.sede.y, r: s.sede.tamanho / 2, nome: s.sede.nome });
      return visto({ x: CX, y: CY, r: 95, nome: 'Vega' });
    },
    [corpoDoAgenteNaGalaxia, acoes, planetaPorChaveDaGalaxia, s, CX, CY],
  );
  const corposDaRonda = useMemo(
    () => [
      ...s.comandos.map((c) => ({ id: c.a.nome, x: c.x, y: c.y, r: c.tamanho / 2 })),
      ...s.planetas.map((p) => ({ id: p.nome, x: p.x, y: p.y, r: p.tamanho / 2 })),
      ...(s.sede ? [{ id: s.sede.nome, x: s.sede.x, y: s.sede.y, r: s.sede.tamanho / 2 }] : []),
      ...(s.especialistas ?? []).filter((e) => e.slug !== 'spider').map((e) => ({ id: e.nome, x: e.x, y: e.y, r: e.tamanho / 2 })),
    ],
    [s],
  );
  const rondaDoSpiderEm = teiaDoSpider?.ronda?.em ? Date.parse(teiaDoSpider.ronda.em) : null;
  const abrirAranhaNoMapa = useCallback((a: AranhaDoCaso | null) => {
    tocarSom('spiderEscolher');
    const foco = a && (a.alvo.tipo === 'agente' || a.alvo.tipo === 'projeto') ? a.alvo.slug : 'spider';
    void viajar({ de: 'galaxia', para: 'spider', foco });
  }, []);
  const planetaPorChave =useMemo(() => new Map(corposFocaveis.map((p) => [p.chave, p])), [corposFocaveis]);
  // as rotas de doca a doca (rotas.ts): estações do Vega e sede até o porto orbital de cada planeta com tráfego
  const { rotas, portos, emissores } = useMemo(() => {
    const emissores: Emissor[] = s.estacoes.map((e) => ({ id: e.id, x: e.x, y: e.y, raio: 36, destinos: e.destinos }));
    if (s.sede) emissores.push({ id: 'sede', x: s.sede.x, y: s.sede.y, raio: s.sede.tamanho / 2, destinos: s.sede.destinos });
    return { ...montarRotas(emissores, planetaPorChave), emissores };
  }, [s.estacoes, s.sede, planetaPorChave]);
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
  // as pedras do cinturão: enfeite, sempre longe de qualquer corpo
  const pedras = useMemo(
    () =>
      pedrasDoCinturao(geo, [
        { x: CX, y: CY, raio: 130 },
        ...s.comandos.map((c) => ({ x: c.x, y: c.y, raio: Math.max(c.tamanho / 2, alcanceDasOrbitas(c.luas)) + 24 })),
        ...s.planetas.map((p) => ({ x: p.x, y: p.y, raio: Math.max(p.tamanho / 2, alcanceDasOrbitas(p.luas)) + 30 })),
        ...s.estacoes.map((e) => ({ x: e.x, y: e.y, raio: 50 })),
        ...(s.sede ? [{ x: s.sede.x, y: s.sede.y, raio: Math.max(s.sede.orbitaDosServicos, alcanceDasOrbitas(s.sede.luas)) + 40 }] : []),
        ...(s.especialistas ?? []).map((e) => ({ x: e.x, y: e.y, raio: Math.max(e.tamanho / 2, alcanceDasOrbitas(e.luas)) + 34 })),
      ]),
    [s, geo, CX, CY],
  );

  const zoomAbs = zoomRel * fit.zoom;
  const pxDeTela = escalaTela * zoomAbs;
  const nivelDeDetalhe = useMemo(
    () => ({
      pxPorUnidade: pxDeTela * (typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1)),
      // o resto da galáxia só anima de perto; o corpo focado anima (o provedor dele, em PlanetaDoProjeto e na sede)
      videos: zoomRel >= 2,
      // área de clique de ~26 px no mouse e ~40 px no toque, do mesmo tamanho na tela em qualquer zoom
      raioDeToque: (toque ? 20 : 13) / Math.max(0.05, pxDeTela),
      // toda peça parada passa pela pirâmide de ladrilhos (contrato docs/integracoes/niveis-de-detalhe.md)
      Corpo: CorpoEmNiveis,
    }),
    [pxDeTela, zoomRel, toque],
  );
  // quanto detalhe de texto cabe: longe só os corpos grandes, de perto os agentes também
  const nivelDeTexto = pxDeTela < 0.8 ? 'longe' : pxDeTela < 2.1 ? 'medio' : 'perto';

  /** A área livre do palco (sem a coluna de controles à esquerda em tela larga e sem o painel do projeto à direita, ou a
   *  gaveta no celular), em unidades da vista, e quanto o centro dela fica longe do centro do palco (a dividir pelo zoom). */
  const areaLivre = useCallback((comPainel: boolean) => {
    const v = vistaRef.current;
    const k = escalaRef.current;
    const p = palcoRef.current;
    const larga = p.w > 768;
    const esquerdaPx = p.w > 900 ? 300 : 0;
    const direitaPx = comPainel && larga ? 360 : 0;
    const gavetaPx = comPainel && !larga ? p.h * 0.5 : 0;
    return { w: v.w - (esquerdaPx + direitaPx) / k, h: v.h - gavetaPx / k, dx: (direitaPx - esquerdaPx) / 2 / k, dy: gavetaPx / 2 / k };
  }, []);

  /** A câmera que mostra um corpo inteiro (com as órbitas), deixando de fora o painel lateral ou a gaveta. */
  const camaraDoCorpo = useCallback(
    (x: number, y: number, raio: number, comPainel = false, semTeto = false): Camera => {
      const a = areaLivre(comPainel);
      const { min, max } = limites();
      const zoom = Math.min(max, Math.max(min, Math.min(Math.min(a.w, a.h) / (2 * raio), semTeto ? max : fitRef.current.zoom * 9)));
      return { x: x + a.dx / zoom, y: y + a.dy / zoom, zoom };
    },
    [areaLivre],
  );

  // ---- o ambiente do Universo: onde está, na tela, o corpo de cada dado (`projeto:<slug>` e `agente:<slug>`)
  // Só tem posição fixa o que não gira por CSS: planetas, estações e sede (projeto), os diretores centrais e os
  // especialistas (agente; `agente:spider` é a estação do Spider). As luas orbitam, então não são portais.
  const corpoDoDado = useCallback(
    (chave: ChaveDeDado): { x: number; y: number; r: number } | null => {
      const aro = (x: number, y: number, tamanho: number) => ({ x, y, r: (tamanho / 2) * 1.5 });
      if (chave.startsWith('projeto:')) {
        const p = planetaPorChave.get(chave.slice(8));
        return p ? aro(p.x, p.y, p.tamanho) : null;
      }
      if (chave.startsWith('agente:')) {
        const slug = chave.slice(7);
        const e = (s.especialistas ?? []).find((x) => x.slug === slug);
        if (e) return aro(e.x, e.y, e.tamanho);
        const c = s.comandos.find((x) => x.a.slug === slug);
        return c ? aro(c.x, c.y, c.tamanho) : null;
      }
      return null;
    },
    [planetaPorChave, s],
  );
  useImperativeHandle(
    ref,
    (): AmbienteHandle => ({
      camera: () => camRef.current,
      aplicarCamera: (c, opts) => {
        const { min, max } = limites();
        const a = { ...c, zoom: Math.min(max, Math.max(min, c.zoom)) };
        if (opts?.suave) irPara(a);
        else {
          mexeu.current = true;
          camRef.current = a;
          alvoRef.current = null;
          aplicar();
        }
      },
      tamanho: () => palcoRef.current,
      corpo: (chave) => {
        const b = corpoDoDado(chave);
        const p = palcoRef.current;
        if (!b || p.w < 50) return null;
        const c = camRef.current;
        const k = escalaRef.current;
        return { x: (b.x - c.x) * c.zoom * k + p.w / 2, y: (b.y - c.y) * c.zoom * k + p.h / 2, raio: b.r * c.zoom * k };
      },
      cameraDoCorpo: (chave, ocupacao = 0.8) => {
        const b = corpoDoDado(chave);
        const p = palcoRef.current;
        if (!b || p.w < 50) return null;
        const { min, max } = limites();
        return { x: b.x, y: b.y, zoom: Math.min(max, Math.max(min, (ocupacao * Math.min(p.w, p.h)) / (2 * b.r * escalaRef.current))) };
      },
      cameraDeTudo: () => (palcoRef.current.w < 50 ? null : fitRef.current),
      limites,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [corpoDoDado, irPara, aplicar],
  );

  // Foco no planeta: abre o painel do projeto. A câmera só chega perto quando está longe; já de perto (na superfície, numa
  // seção) ela fica onde está. Gabriel, 31/10: "E não tirar o zoom, uai". null = ver todos (a câmera volta ao sistema).
  const focarPlaneta = useCallback(
    (chave: string | null, voar = false) => {
      setCartaoAtivo(null);
      setSecaoAberta(null);
      setPainelFechado(null);
      if (!chave) {
        tocarSom('afastar');
        setFoco(null);
        irPara(fitRef.current);
        return;
      }
      setFoco(chave);
      const p = planetaPorChave.get(chave);
      if (!p) return;
      const alvo = camaraDoCorpo(p.x, p.y, Math.max(p.tamanho / 2, alcanceDasOrbitas(p.luas)) + 46, true);
      const atual = alvoRef.current ?? camRef.current;
      if (!voar && atual.zoom >= alvo.zoom * 0.98) {
        tocarSom('selecao');
        return;
      }
      tocarSom('aproximar');
      irPara(alvo);
    },
    [planetaPorChave, irPara, camaraDoCorpo],
  );

  // Fechar o painel (X, Esc): solta o foco e a seção; a câmera fica onde está
  const fecharPainel = useCallback(
    (chaveDoPainel: string | null) => {
      tocarSom('selecao');
      setFoco(null);
      setSecaoAberta(null);
      setPainelFechado(chaveDoPainel);
    },
    [],
  );

  // Clique numa seção dentro do planeta: abre o painel dela, com o projeto em foco, sem mexer na câmera
  const abrirSecao = useCallback((b: SecaoNoPlaneta, chave: string) => {
    tocarSom('selecao');
    window.clearTimeout(esperaDoCorpo.current);
    setCorpoSob(null);
    setCartaoAtivo(null);
    setPainelFechado(null);
    setFoco(chave);
    setSecaoAberta(b.corpo);
  }, []);

  /** Onde está agora, no mundo, a seção (o corpo dela gira com a superfície, 900 s por volta, parado de perto): medida na
   *  tela quando a base está desenhada; antes disso, o centro do planeta mais a base girada pelo ângulo que o chão tem agora
   *  (sem a superfície montada, 0). Chamada a cada quadro do voo, então a câmera chega onde a base está. */
  const ondeEstaASecao = useCallback((p: Planeta, b: SecaoNoPlaneta): { x: number; y: number } => {
    const svg = svgRef.current;
    const el = svg?.querySelector(`[data-corpo-lod="${b.corpo}"]`);
    if (svg && el && !toqueBaseRef.current) {
      const r = el.getBoundingClientRect();
      const sr = svg.getBoundingClientRect();
      const k = escalaRef.current;
      if (r.width > 0 && sr.width > 0) {
        const v = vistaRef.current;
        return paraMundo(camRef.current, { x: (r.left + r.width / 2 - sr.left) / k, y: (r.top + r.height / 2 - sr.top) / k }, v.w, v.h);
      }
    }
    const chao = document.querySelector(`[data-id="projeto:${p.chave}"] .${estilos.superficieImagem}`);
    const tr = chao ? getComputedStyle(chao).transform : 'none';
    const m = tr && tr !== 'none' ? new DOMMatrix(tr) : null;
    const ang = m ? Math.atan2(m.b, m.a) : 0;
    return { x: p.x + b.x * Math.cos(ang) - b.y * Math.sin(ang), y: p.y + b.x * Math.sin(ang) + b.y * Math.cos(ang) };
  }, []);

  /** Voo que segue o corpo até o zoom pedido, com ele no centro da área livre. */
  const voarSeguindo = useCallback(
    (onde: () => { x: number; y: number }, zoom: number, comPainel: boolean) => {
      const a = areaLivre(comPainel);
      const mira = () => {
        const o = onde();
        return { x: o.x + a.dx / zoom, y: o.y + a.dy / zoom };
      };
      irPara({ ...mira(), zoom });
      seguirRef.current = mira;
    },
    [areaLivre, irPara],
  );

  /** O corpo para onde vai o zoom do botão, da tecla e do duplo toque: a seção aberta, o projeto em foco ou, sem foco, o
   *  corpo mais perto do centro (se estiver na tela). Ele fica parado no centro da área livre enquanto o zoom cresce. */
  const corpoDoZoom = useCallback((): { onde: () => { x: number; y: number }; comPainel: boolean } | null => {
    const p = foco ? planetaPorChave.get(foco) : undefined;
    if (p) {
      const b = secaoAberta ? p.secoes?.find((x) => x.corpo === secaoAberta) : undefined;
      return { onde: b ? () => ondeEstaASecao(p, b) : () => ({ x: p.x, y: p.y }), comPainel: true };
    }
    const c = alvoRef.current ?? camRef.current;
    const v = vistaRef.current;
    let melhor: Achado | null = null;
    let d = Infinity;
    for (const a of corposRef.current) {
      const dd = Math.hypot(a.x - c.x, a.y - c.y);
      if (dd < d) {
        d = dd;
        melhor = a;
      }
    }
    if (!melhor || d > Math.min(v.w, v.h) / 2 / c.zoom) return null;
    const m = melhor;
    return { onde: () => ({ x: m.x, y: m.y }), comPainel: false };
  }, [foco, secaoAberta, planetaPorChave, ondeEstaASecao]);

  const zoomBotao = useCallback(
    (fator: number) => {
      tocarSom(fator > 1 ? 'zoomEntra' : 'zoomSai');
      const v = vistaRef.current;
      const { min, max } = limites();
      const base = alvoRef.current ?? camRef.current;
      const alvo = fator > 1 ? corpoDoZoom() : null;
      // Gabriel, 31/10: aproximar leva até o corpo em foco, que fica fixo no centro (antes o zoom ia ao meio do quadro e o
      // planeta saía da vista); afastar continua pelo meio do quadro
      if (alvo) voarSeguindo(alvo.onde, Math.min(max, Math.max(min, base.zoom * fator)), alvo.comPainel);
      else irPara(zoomEm(base, fator, { x: v.w / 2, y: v.h / 2 }, v.w, v.h, min, max));
    },
    [irPara, corpoDoZoom, voarSeguindo],
  );

  const resetarVisao = useCallback(() => {
    setFoco(null);
    setCartaoAtivo(null);
    setSecaoAberta(null);
    setPainelFechado(null);
    irPara(fitRef.current);
    mexeu.current = false;
  }, [irPara]);

  // Voo até a base de uma seção no chão do planeta (busca e botão "Ir até aqui"): abre o painel da seção, como o clique, e
  // leva a câmera até a base, sem o teto de zoom dos planetas (a seção só aparece com a superfície, planeta grande na tela).
  // O chão gira até o planeta passar de 1000 px: o voo segue a base a cada quadro (ondeEstaASecao) e chega onde ela está,
  // com a base ocupando ~70% da área livre (Gabriel, 31/10: chegar com a base inteira na tela).
  const irAteSecao = useCallback(
    (chave: string, corpo: string): boolean => {
      const p = planetaPorChave.get(chave);
      const b = p?.secoes?.find((x) => x.corpo === corpo);
      if (!p || !b) return false;
      tocarSom('aproximar');
      window.clearTimeout(esperaDoCorpo.current);
      setCorpoSob(null);
      setCartaoAtivo(null);
      setPainelFechado(null);
      setFoco(chave);
      setSecaoAberta(corpo);
      const o = ondeEstaASecao(p, b);
      voarSeguindo(() => ondeEstaASecao(p, b), camaraDoCorpo(o.x, o.y, b.tamanho * 0.72, true, true).zoom, true);
      return true;
    },
    [planetaPorChave, voarSeguindo, camaraDoCorpo, ondeEstaASecao],
  );

  const irAoAchado = useCallback(
    (a: Achado) => {
      if (a.secao && irAteSecao(a.secao.projeto, a.secao.corpo)) return;
      tocarSom('selecao');
      if (a.foco && planetaPorChave.has(a.foco)) {
        focarPlaneta(a.foco, true);
        return;
      }
      setFoco(null);
      irPara(camaraDoCorpo(a.x, a.y, a.raio));
    },
    [planetaPorChave, focarPlaneta, irPara, camaraDoCorpo, irAteSecao],
  );

  const corpos = useMemo(() => corposDoSistema(s, conexoes), [s, conexoes]);
  corposRef.current = corpos;

  // O foco que vem da URL (`/?foco=<slug>`, o link de volta do mapa do Spider): ao abrir, foca esse projeto, estação ou agente.
  // A frota chega antes da fila do cinturão (tarefas em aberto de cada cliente), que muda o lugar dos planetas: nos primeiros
  // 10 s, se o corpo focado mudar de lugar e ninguém tiver mexido na câmera, a câmera vai de novo até ele.
  const focoDaUrlLido = useRef(false);
  const focoDaUrl = useRef<{ alvo: string; x: number; y: number; ate: number } | null>(null);
  useEffect(() => {
    if (!palco.w || corpos.length < 2) return;
    if (!focoDaUrlLido.current) {
      focoDaUrlLido.current = true;
      let alvo: string | null = null;
      try {
        alvo = new URLSearchParams(window.location.search).get('foco');
      } catch {
        /* sem URL: abre no quadro inicial */
      }
      if (alvo) focoDaUrl.current = { alvo, x: NaN, y: NaN, ate: Date.now() + 10_000 };
    }
    const f = focoDaUrl.current;
    if (!f) return;
    if (Date.now() > f.ate) {
      focoDaUrl.current = null;
      return;
    }
    const achado = corpos.find((c) => c.tipo !== 'agente' && c.tipo !== 'secao' && (c.foco === f.alvo || c.slug === f.alvo)) ?? corpos.find((c) => c.slug === f.alvo || c.foco === f.alvo);
    if (!achado || (achado.x === f.x && achado.y === f.y)) return;
    focoDaUrl.current = { ...f, x: achado.x, y: achado.y };
    irAoAchado(achado);
  }, [palco.w, corpos, irAoAchado]);
  useEffect(() => {
    const el = ceuRef.current;
    if (!el) return;
    const largar = () => {
      focoDaUrl.current = null;
    };
    el.addEventListener('pointerdown', largar);
    el.addEventListener('wheel', largar, { passive: true });
    return () => {
      el.removeEventListener('pointerdown', largar);
      el.removeEventListener('wheel', largar);
    };
  }, [palco.w]);

  // Proximidade: de perto, o corpo mais perto do centro da tela ganha o nome, abre o painel e fala no rádio (sozinho)
  const [proximo, setProximo] = useState<string | null>(null);
  const proximoRef = useRef<string | null>(null);
  const alvosDeProximidade = useMemo(() => {
    const lista: { id: string; x: number; y: number; raio: number }[] = [{ id: 'sol', x: CX, y: CY, raio: 150 }];
    for (const c of s.comandos) lista.push({ id: `diretor:${c.a.slug}`, x: c.x, y: c.y, raio: Math.max(c.tamanho / 2, alcanceDasOrbitas(c.luas)) + 50 });
    for (const p of s.planetas) lista.push({ id: `projeto:${p.chave}`, x: p.x, y: p.y, raio: Math.max(p.tamanho / 2, alcanceDasOrbitas(p.luas)) + 50 });
    for (const e of s.estacoes) lista.push({ id: e.id, x: e.x, y: e.y, raio: 80 });
    for (const e of s.especialistas ?? []) lista.push({ id: e.projeto ? `projeto:${e.projeto}` : `especialista:${e.slug}`, x: e.x, y: e.y, raio: Math.max(e.tamanho / 2, alcanceDasOrbitas(e.luas)) + 50 });
    if (s.sede) lista.push({ id: 'sede', x: s.sede.x, y: s.sede.y, raio: Math.max(s.sede.orbitaDosServicos, alcanceDasOrbitas(s.sede.luas)) + 50 });
    return lista;
  }, [s, CX, CY]);
  const alvosRef = useRef(alvosDeProximidade);
  alvosRef.current = alvosDeProximidade;
  useEffect(() => {
    proximoRef.current = null;
    setProximo(null);
  }, [alvosDeProximidade]);
  const medirProximidade = useCallback(() => {
    const c = camRef.current;
    let id: string | null = null;
    if (c.zoom / fitRef.current.zoom >= ZOOM_DA_PROXIMIDADE) {
      let melhor = Infinity;
      for (const a of alvosRef.current) {
        const d = Math.hypot(a.x - c.x, a.y - c.y);
        if (d < a.raio && d < melhor) {
          melhor = d;
          id = a.id;
        }
      }
    }
    if (id !== proximoRef.current) {
      proximoRef.current = id;
      setProximo(id);
    }
  }, []);
  medirRef.current = medirProximidade;
  useEffect(() => {
    const raiz = svgRef.current;
    if (!raiz) return;
    raiz.querySelectorAll('[data-proximo]').forEach((e) => e.removeAttribute('data-proximo'));
    if (proximo) raiz.querySelector(`[data-id="${CSS.escape(proximo)}"]`)?.setAttribute('data-proximo', '');
  }, [proximo]);
  const planetaProximo = useMemo(() => {
    if (!proximo) return null;
    if (proximo === 'sede') return sedeP;
    return proximo.startsWith('projeto:') ? planetaPorChave.get(proximo.slice('projeto:'.length)) ?? null : null;
  }, [proximo, sedeP, planetaPorChave]);
  // o painel do lado: o projeto em foco; sem foco, o planeta de perto (até a pessoa fechar o painel dele)
  const painelDoPlaneta = planetaFocado ?? (planetaProximo && painelFechado !== planetaProximo.chave ? planetaProximo : null);
  useEffect(() => {
    if (painelFechado && planetaProximo?.chave !== painelFechado) setPainelFechado(null);
  }, [planetaProximo, painelFechado]);
  const agenteDoProximo = useMemo<AgenteDaFrota | null>(() => {
    if (!proximo) return null;
    if (proximo.startsWith('diretor:')) return s.comandos.find((c) => `diretor:${c.a.slug}` === proximo)?.a ?? null;
    const todos = planetaProximo ? todosOsCorpos(planetaProximo.luas).map((l) => l.a) : [];
    return todos.find((a) => a.status === 'busy') ?? todos[0] ?? null;
  }, [proximo, planetaProximo, s]);
  const pontosDoMini = useMemo<PontoDoMini[]>(
    () => corpos.filter((c) => c.tipo !== 'agente' && c.tipo !== 'servico' && c.tipo !== 'secao').map((c) => ({ x: c.x, y: c.y, r: c.tipo === 'sol' ? 36 : c.tipo === 'planeta' || c.tipo === 'diretor' ? 24 : 16, cor: COR_NO_MINI[c.tipo] })),
    [corpos],
  );

  // ------------------------------------------------------------------ gestos: arrastar, pinça, roda e teclado
  const ponteiros = useRef(new Map<number, { x: number; y: number }>());
  const gesto = useRef<{ x0: number; y0: number; moveu: boolean; dist: number } | null>(null);
  const arrastou = useRef(false);
  const [arrastando, setArrastando] = useState(false);

  const emUnidades = (clientX: number, clientY: number) => {
    const r = ceuRef.current?.getBoundingClientRect();
    const k = escalaRef.current;
    return r ? { x: (clientX - r.left) / k, y: (clientY - r.top) / k } : { x: 0, y: 0 };
  };
  const pontoDosDedos = () => {
    const ps = [...ponteiros.current.values()];
    return { x: (ps[0]!.x + ps[1]!.x) / 2, y: (ps[0]!.y + ps[1]!.y) / 2, dist: Math.hypot(ps[0]!.x - ps[1]!.x, ps[0]!.y - ps[1]!.y) };
  };

  const aoApertar = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (e.pointerType !== 'mouse' && !toqueBaseRef.current) {
      toqueBaseRef.current = camRef.current;
      if (svgRef.current) svgRef.current.style.willChange = 'transform';
    }
    if (ponteiros.current.size === 1) {
      arrastou.current = false;
      gesto.current = { x0: e.clientX, y0: e.clientY, moveu: false, dist: 0 };
    } else if (ponteiros.current.size === 2) {
      const m = pontoDosDedos();
      gesto.current = { x0: m.x, y0: m.y, moveu: true, dist: m.dist };
      arrastou.current = true;
      setArrastando(true);
    }
  };
  const aoMover = (e: React.PointerEvent) => {
    const antes = ponteiros.current.get(e.pointerId);
    if (!antes) return;
    const g = gesto.current;
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!g) return;
    const v = vistaRef.current;
    const { min, max } = limites();
    if (ponteiros.current.size === 1) {
      if (!g.moveu) {
        if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) <= (e.pointerType === 'mouse' ? 5 : 12)) return;
        g.moveu = true;
        arrastou.current = true;
        setArrastando(true);
        try {
          ceuRef.current?.setPointerCapture(e.pointerId);
        } catch {
          /* o ponteiro já saiu */
        }
      }
      mexeu.current = true;
      alvoRef.current = null;
      const k = escalaRef.current;
      camRef.current = arrastar(camRef.current, (e.clientX - antes.x) / k, (e.clientY - antes.y) / k);
      agendar();
    } else if (ponteiros.current.size === 2) {
      const m = pontoDosDedos();
      mexeu.current = true;
      alvoRef.current = null;
      const k = escalaRef.current;
      const r = ceuRef.current?.getBoundingClientRect();
      if (r && g.dist > 0) {
        const centro = { x: (m.x - r.left) / k, y: (m.y - r.top) / k };
        camRef.current = zoomEm(camRef.current, m.dist / g.dist, centro, v.w, v.h, min, max);
        camRef.current = arrastar(camRef.current, (m.x - g.x0) / k, (m.y - g.y0) / k);
      }
      gesto.current = { ...g, x0: m.x, y0: m.y, dist: m.dist };
      agendar();
    }
  };
  const aoSoltar = (e: React.PointerEvent) => {
    ponteiros.current.delete(e.pointerId);
    if (ponteiros.current.size === 1) {
      const p = [...ponteiros.current.values()][0]!;
      gesto.current = { x0: p.x, y0: p.y, moveu: true, dist: 0 };
    } else if (ponteiros.current.size === 0) {
      gesto.current = null;
      setArrastando(false);
      if (toqueBaseRef.current) {
        // fim do toque: a câmera entra no SVG (uma repintura só) e o desenho volta ao lugar
        toqueBaseRef.current = null;
        if (svgRef.current) svgRef.current.style.willChange = '';
        aplicar();
      }
    }
  };

  // Roda: zoom no ponto do cursor, sem rolar a página (ouvinte nativo não passivo; o do React é passivo)
  useEffect(() => {
    const el = ceuRef.current;
    if (!el || modoMapa) return;
    const aoRolar = (e: WheelEvent) => {
      e.preventDefault();
      const v = vistaRef.current;
      const { min, max } = limites();
      const r = el.getBoundingClientRect();
      const k = escalaRef.current;
      const pixels = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      const fator = Math.exp(-pixels * (e.ctrlKey ? 0.012 : 0.0026));
      const antes = camRef.current.zoom;
      mexeu.current = true;
      alvoRef.current = null;
      camRef.current = zoomEm(camRef.current, fator, { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }, v.w, v.h, min, max);
      if (camRef.current.zoom !== antes && Date.now() - ultimoSomDeZoom.current > 280) {
        ultimoSomDeZoom.current = Date.now();
        tocarSom(camRef.current.zoom > antes ? 'zoomEntra' : 'zoomSai');
      }
      agendar();
    };
    el.addEventListener('wheel', aoRolar, { passive: false });
    return () => el.removeEventListener('wheel', aoRolar);
  }, [agendar, modoMapa]);

  // Tela cheia: a do navegador (cobre o painel inteiro); onde ela não existe (celular), a galáxia ocupa a janela
  const alternarCheia = useCallback(() => {
    const el = raizRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
      return;
    }
    if (typeof el.requestFullscreen === 'function') el.requestFullscreen().catch(() => setCheia((c) => !c));
    else setCheia((c) => !c);
  }, []);
  useEffect(() => {
    const aoMudar = () => setCheia(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', aoMudar);
    return () => document.removeEventListener('fullscreenchange', aoMudar);
  }, []);

  const aoTeclar = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea')) return;
    const passo = 90 / (escalaRef.current * camRef.current.zoom);
    if (e.key === '+' || e.key === '=') zoomBotao(1.5);
    else if (e.key === '-' || e.key === '_') zoomBotao(1 / 1.5);
    else if (e.key === '0') resetarVisao();
    else if (e.key === 'f' || e.key === 'F') alternarCheia();
    else if (e.key.startsWith('Arrow')) {
      const c = camRef.current;
      mexeu.current = true;
      alvoRef.current = null;
      camRef.current = { ...c, x: c.x + (e.key === 'ArrowRight' ? passo : e.key === 'ArrowLeft' ? -passo : 0), y: c.y + (e.key === 'ArrowDown' ? passo : e.key === 'ArrowUp' ? -passo : 0) };
      agendar();
    } else return;
    e.preventDefault();
  };

  // Esc: fecha a nave aberta, o cartão escolhido, solta o foco do planeta e, por fim, sai da tela cheia
  useEffect(() => {
    const aoTeclarEsc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (nave) setNave(null);
      else if (cartaoAtivo?.fixo) setCartaoAtivo(null);
      else if (secaoAberta) setSecaoAberta(null);
      else if (painelDoPlaneta) fecharPainel(painelDoPlaneta.chave);
      else if (cheia) setCheia(false);
    };
    window.addEventListener('keydown', aoTeclarEsc);
    return () => window.removeEventListener('keydown', aoTeclarEsc);
  }, [cartaoAtivo, secaoAberta, painelDoPlaneta, fecharPainel, nave, cheia]);

  // tela cheia: a página não rola por trás
  useEffect(() => {
    if (!cheia) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    mexeu.current = false;
    return () => {
      document.body.style.overflow = antes;
      mexeu.current = false;
    };
  }, [cheia]);

  // A voz de cada corpo quando se passa por cima de perto (zoom de 1,4x em diante), uma vez por entrada
  const ultimaVoz = useRef<string | null>(null);
  const vozDoCorpo = useCallback((chave: string, som: SomDaPlataforma) => {
    if (ultimaVoz.current === chave) return;
    ultimaVoz.current = chave;
    if (zoomRelRef.current >= 1.4) tocarSom(som);
  }, []);
  const sairDaVoz = useCallback(() => {
    ultimaVoz.current = null;
  }, []);

  // Hover do cartão flutuante (G6): ele espera um instante para dar tempo de chegar ao link do cartão
  const posicaoNoContainer = (e: { clientX: number; clientY: number }) => {
    const rect = containerRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const aoSobrevoarAgente = useCallback((a: AgenteDaFrota, e: React.MouseEvent) => {
    if (!containerRef.current) return;
    window.clearTimeout(esperaDoCartao.current);
    vozDoCorpo(a.slug, ehBot(a) && (ehCentral(a) || a.papel === 'legacy') ? 'pairarBatalha' : ehBot(a) ? 'pairarEstacao' : a.onde === 'browser' ? 'pairarWorker' : 'pairarSatelite');
    setCartaoAtivo((atual) => (atual?.fixo ? atual : { a, pos: posicaoNoContainer(e) }));
  }, []);

  const aoSairAgente = useCallback(() => {
    sairDaVoz();
    window.clearTimeout(esperaDoCartao.current);
    esperaDoCartao.current = window.setTimeout(() => setCartaoAtivo((atual) => (atual?.fixo ? atual : null)), 260);
  }, [sairDaVoz]);
  useEffect(() => () => window.clearTimeout(esperaDoCartao.current), []);

  // O cartão dos corpos (planeta, sede, seção, nave, estação, serviço): abre no ponto em que o mouse entrou e só muda quando
  // o corpo muda (o mouse andando por cima não renderiza a galáxia de novo); some com uma pequena espera, para não piscar
  // ao passar de uma seção para o chão do planeta.
  const mostrarCorpo = useCallback((chave: string, e: { clientX: number; clientY: number }, conteudo?: ConteudoDoCartao) => {
    if (!containerRef.current) return;
    window.clearTimeout(esperaDoCorpo.current);
    const rect = containerRef.current.getBoundingClientRect();
    setCorpoSob((atual) => (atual?.chave === chave ? atual : { chave, conteudo, pos: { x: e.clientX - rect.left, y: e.clientY - rect.top } }));
  }, []);
  const esconderCorpo = useCallback(() => {
    window.clearTimeout(esperaDoCorpo.current);
    esperaDoCorpo.current = window.setTimeout(() => setCorpoSob(null), 140);
  }, []);
  useEffect(() => () => window.clearTimeout(esperaDoCorpo.current), []);
  const eventosDosCorpos = useMemo(() => ({ mostrar: mostrarCorpo, esconder: esconderCorpo }), [mostrarCorpo, esconderCorpo]);
  // a estação do Spider ganha o cartão do painel (frente 6), com a teia e os casos ao vivo, no lugar do <title> nativo
  const cartaoDoSpider = useMemo(
    () => (spiderNoCinturao ? cartaoDaEstacaoDoSpider(spiderNoCinturao.nome, spiderNoCinturao.narrativa, estadoDoSpider, teiaDoSpider, tripulacaoDoSpider) : null),
    [spiderNoCinturao, estadoDoSpider, teiaDoSpider, tripulacaoDoSpider],
  );
  const eventosDaEstacaoDoSpider = useMemo(
    () =>
      cartaoDoSpider
        ? {
            onMouseMove: (e: React.MouseEvent) => {
              e.stopPropagation();
              mostrarCorpo(cartaoDoSpider.chave, e, cartaoDoSpider);
            },
            onMouseLeave: esconderCorpo,
            onFocus: (e: React.FocusEvent<Element>) => {
              const q = e.currentTarget.getBoundingClientRect();
              mostrarCorpo(cartaoDoSpider.chave, { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 }, cartaoDoSpider);
            },
            onBlur: esconderCorpo,
          }
        : undefined,
    [cartaoDoSpider, mostrarCorpo, esconderCorpo],
  );
  const acoesDasSecoes = useMemo<AcoesDasSecoes>(
    () => ({
      aberta: secaoAberta,
      aoAbrir: abrirSecao,
      aoSobrevoar: (b, _chave, e) => mostrarCorpo(`secao:${b.corpo}`, e),
      aoSair: esconderCorpo,
      aoAbrirPorSlug: (projeto, secao) => {
        const b = planetaPorChave.get(projeto)?.secoes?.find((x) => x.s.slug === secao);
        if (b) abrirSecao(b, projeto);
      },
    }),
    [secaoAberta, abrirSecao, mostrarCorpo, esconderCorpo, planetaPorChave],
  );
  const conteudoDoCorpo = useMemo<ConteudoDoCartao | null>(() => {
    if (!corpoSob) return null;
    if (corpoSob.conteudo) return corpoSob.conteudo;
    const k = corpoSob.chave;
    const depois = (prefixo: string) => k.slice(prefixo.length);
    if (k.startsWith('secao:')) {
      const corpo = depois('secao:');
      for (const p of [...planetaPorChave.values()]) {
        const b = p.secoes?.find((x) => x.corpo === corpo);
        if (b) return cartaoDaSecao(b, p.nome, frota.agentes, frota.rastros);
      }
      return null;
    }
    if (k.startsWith('planeta:')) {
      const p = planetaPorChave.get(depois('planeta:'));
      const projeto = p ? frota.projetos.find((x) => x.slug === p.chave) : null;
      return p ? cartaoDoPlaneta(p, projeto?.tipo ? NOME_DO_TIPO_DO_PROJETO[projeto.tipo] ?? null : null, frota.rastros) : null;
    }
    if (k === 'sede') return s.sede ? cartaoDaSede(s.sede) : null;
    if (k.startsWith('nave:')) {
      const p = planetaPorChave.get(depois('nave:'));
      return p ? cartaoDaNave(p, frota.rastros) : null;
    }
    if (k.startsWith('vega:')) {
      const e = s.estacoes.find((x) => x.id === depois('vega:'));
      return e ? cartaoDaEstacaoDoVega(e, (c) => planetaPorChave.get(c)?.nome ?? c) : null;
    }
    if (k === 'sol') return cartaoDoSol(frota.agentes, baseDasAranhas);
    if (k.startsWith('acao:')) {
      const ac = acoes.get(depois('acao:'));
      if (!ac) return null;
      const p = planetaPorChave.get(ac.projeto);
      const secao = ac.secao ? p?.secoes?.find((b) => b.s.slug === ac.secao)?.s.nome ?? ac.secao : null;
      const a = frotaDaGalaxia.agentes.find((x) => x.slug === ac.slug) ?? null;
      return cartaoDoAgenteEmAcao(ac, a, VERBO[ac.gesto], p?.nome ?? ac.projeto, secao);
    }
    if (k.startsWith('especialista:')) {
      const e = (s.especialistas ?? []).find((x) => x.slug === depois('especialista:'));
      return e ? cartaoDoEspecialista(e, baseDasAranhas) : null;
    }
    if (k.startsWith('servico:')) {
      const sv = SERVICOS.find((x) => x.id === depois('servico:'));
      return sv ? cartaoDoServico(sv, conexoes?.get(sv.conexao)) : null;
    }
    return null;
  }, [corpoSob, planetaPorChave, frota, frotaDaGalaxia, acoes, s, conexoes, baseDasAranhas]);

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
    const todos = [...corposDosPlanetas, ...corposDosCentrais];
    const centraisTrabalhando = planetaFocado ? 0 : s.comandos.filter((c) => c.a.status === 'busy').length;
    return {
      estacoes: centraisTrabalhando + todos.filter((l) => l.tipo === 'estacao' && l.a.status === 'busy').length,
      workers: todos.filter((l) => l.tipo === 'worker' && l.a.status === 'busy').length,
      trafego: (planetaFocado ? [planetaFocado] : s.planetas).filter((p) => p.fluxo).length,
      rotas: s.planetas.filter((p) => p.fluxo).map((p) => `${p.chave}:${p.fluxo}`),
      entregas: s.planetas.flatMap((p) => todosOsCorpos(p.luas)).concat(s.comandos.flatMap((c) => todosOsCorpos(c.luas))).filter((l) => l.entregando).map((l) => l.a.slug),
    };
  }, [s, planetaFocado, corposFocaveis]);

  useEffect(() => {
    ambienteDaGalaxia().atualizar({ zoom: Math.min(zoomRel, 6), focado: !!planetaFocado, estacoes: visiveis.estacoes, workers: visiveis.workers, trafego: visiveis.trafego });
  }, [zoomRel, planetaFocado, visiveis]);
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
  const corpoDoRadio = cartaoAtivo && (zoomRel >= ZOOM_DO_RADIO || cartaoAtivo.fixo) ? cartaoAtivo.a : !cartaoAtivo && zoomRel >= ZOOM_DO_RADIO ? agenteDoProximo : null;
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

  const baixarCeu = () => {
    const svg = ceuVetorialRef.current?.svg();
    if (!svg) return;
    try {
      const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ceu-da-galaxia.svg';
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch {
      /* sem download neste navegador */
    }
  };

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

  const semCamadas = NOME_DAS_CAMADAS.filter(([k]) => !camadas[k]).map(([k]) => `sem-${k}`).join(' ');
  const hrefDoSpider = cartaoAtivo ? `/spider?foco=${encodeURIComponent(cartaoAtivo.a.slug)}` : null;

  return (
    <div ref={raizRef} className={`${estilos.galaxia} ${cheia ? estilos.cheia : ''}`}>
      {/* Viewport do espaço: o céu em vetor, o SVG da câmera e os controles por cima */}
      <div
        ref={ceuRef}
        className={`${estilos.ceu} ${arrastando ? estilos.arrastando : ''}`}
        style={cheia ? undefined : { aspectRatio: `${geo.largura} / ${geo.altura}` }}
        data-formato={geo.formato}
        tabIndex={0}
        role="application"
        aria-label="Galáxia da frota. Setas movem, mais e menos dão zoom, zero mostra tudo, F abre em tela cheia."
        onKeyDown={aoTeclar}
        onPointerDown={aoApertar}
        onDoubleClick={(e) => {
          // duplo clique ou duplo toque: aproxima em direção ao corpo em foco (ou ao mais perto do centro)
          if ((e.target as Element).closest?.('button, a, input')) return;
          zoomBotao(1.8);
        }}
        onPointerMove={aoMover}
        onPointerUp={aoSoltar}
        onPointerCancel={aoSoltar}
        onClickCapture={(e) => {
          // depois de arrastar, o clique que fecha o gesto não abre ninguém
          if (arrastou.current) {
            e.stopPropagation();
            arrastou.current = false;
            return;
          }
          if (cartaoAtivo?.fixo && !(e.target as Element).closest('[role="button"], button, a')) setCartaoAtivo(null);
          if (nave?.fixa && !(e.target as Element).closest('[data-corpo^="nave:"]')) setNave(null);
        }}
      >
        <CeuVetorial
          ref={ceuVetorialRef}
          ligado={camadas.ceu}
          lerCamera={() => {
            const c = camRef.current;
            const fit0 = fitRef.current;
            // o quanto o mundo andou na tela em relação ao quadro inicial, em pixels
            return { deslocX: (fit0.x - c.x) * c.zoom * escalaRef.current, deslocY: (fit0.y - c.y) * c.zoom * escalaRef.current, zoomRel: c.zoom / fit0.zoom };
          }}
        />
        <NivelDeDetalheContexto.Provider value={nivelDeDetalhe}>
          <CartaoDosCorpos.Provider value={eventosDosCorpos}>
          <SecoesContexto.Provider value={acoesDasSecoes}>
          <svg
            ref={svgRef}
            data-sem-som
            viewBox={`0 0 ${vista.w} ${vista.h}`}
            className={estilos.svg}
            data-nivel={nivelDeTexto}
            data-sem={semCamadas || undefined}
            style={{ ['--inv' as string]: 1 / (escalaTela * Math.max(0.01, (toqueBaseRef.current ?? camRef.current).zoom)) }}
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

            {/* Grupo da câmera (a transformação vai direto do quadro de animação) */}
            <g ref={camadaRef} className={estilos.camadaCorpos} transform={transformDaCamera(toqueBaseRef.current ?? camRef.current, vista)}>
              <ellipse cx={CX} cy={CY} rx={geo.aneis.central * geo.kx} ry={geo.aneis.central * geo.ky} className={estilos.orbita} />
              <ellipse cx={CX} cy={CY} rx={geo.planetas.rx} ry={geo.planetas.ry} className={`${estilos.orbita} ${estilos.orbitaDosPlanetas}`} />
              <ellipse cx={CX} cy={CY} rx={geo.cinturao.rx} ry={geo.cinturao.ry} className={`${estilos.orbita} ${estilos.cinturao}`} />
              <CinturaoDeAsteroides pedras={pedras} />

              {/* A camada de baixo das aranhas do Spider: os fios de seda saem do centro da estação por baixo de TUDO (estações, planetas, naves) */}
              <g ref={setCamadaDosFios} className={estilos.camadaTeia} />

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
                }),
              )}

              {/* Rotas das estações do Vega e da sede até o porto de cada planeta com tráfego (as naves e as docas vêm por cima, no fim) */}
              {rotas.map((r) => (
                <g
                  key={r.chave}
                  className={`${estilos.rota} ${r.planeta.ativo || emDestaque === r.planeta.chave ? estilos.rotaAtiva : ''}`}
                  data-destaque={emDestaque === r.planeta.chave}
                  data-fluxo={r.planeta.fluxo ?? undefined}
                >
                  <path d={`M ${r.de.x} ${r.de.y} Q ${r.meio.x} ${r.meio.y} ${r.para.x} ${r.para.y}`} />
                </g>
              ))}

              {/* Sol: o cérebro do painel com loop de vídeo Veo (G1) */}
              <circle cx={CX} cy={CY} r={155} fill="url(#galaxia-coroa)" className={estilos.coroa} />
              <g
                className={estilos.sol}
                data-id="sol"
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
                onMouseMove={(e) => mostrarCorpo('sol', e)}
                onMouseLeave={esconderCorpo}
                onFocus={(e) => {
                  const q = e.currentTarget.getBoundingClientRect();
                  mostrarCorpo('sol', { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 });
                }}
                onBlur={esconderCorpo}
              >
                <PecaNoSvg id="sol" x={CX - 95} y={CY - 95} largura={190} className={estilos.videoLoop} />
                <Rotulo x={CX} y={CY + 95} gap={20} className={estilos.nomeDoSol}>
                  Vega
                </Rotulo>
              </g>

              {/* Estações de comando do Vega com loop de vídeo (G3) */}
              {/* (a máscara do Vega já está no núcleo da peça do GPT) */}
              {s.estacoes.map((e) => (
                <g
                  key={e.id}
                  transform={`translate(${e.x} ${e.y})`}
                  className={estilos.estacaoDoVega}
                  data-id={e.id}
                  tabIndex={0}
                  aria-label={`Estação de comando do Vega: naves para ${e.destinos.length} planeta${e.destinos.length === 1 ? '' : 's'}`}
                  onMouseEnter={() => vozDoCorpo(e.id, 'pairarVega')}
                  onMouseMove={(ev) => mostrarCorpo(`vega:${e.id}`, ev)}
                  onMouseLeave={() => {
                    sairDaVoz();
                    esconderCorpo();
                  }}
                  onFocus={(ev) => {
                    const q = ev.currentTarget.getBoundingClientRect();
                    mostrarCorpo(`vega:${e.id}`, { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 });
                  }}
                  onBlur={esconderCorpo}
                >
                  <PecaNoSvg id="estacao-vega" x={-46} y={-46} largura={92} className={estilos.videoLoop} />
                  <Rotulo y={46} gap={14} className={estilos.nomeDaEstacao}>
                    Estação do Vega
                  </Rotulo>
                </g>
              ))}

              {/* Bots centrais: estações de batalha com a logo do Grok no prato (G2) */}
              {s.comandos.map((c) => (
                <g key={c.a.slug} transform={`translate(${c.x} ${c.y})`} className={c.cobaia ? estilos.cobaia : undefined} data-id={`diretor:${c.a.slug}`}>
                  <line x1={0} y1={0} x2={CX - c.x} y2={CY - c.y} className={estilos.feixe} data-status={c.a.status} />
                  <Orbitas luas={c.luas} frota={frota} aoSobrevoarAgente={aoSobrevoarAgente} aoSairAgente={aoSairAgente} aoEscolher={aoEscolher} />
                  <Alvo a={c.a} frota={frota} className={estilos.comando} aoSobrevoar={(e) => aoSobrevoarAgente(c.a, e)} aoSair={aoSairAgente} aoEscolher={aoEscolher}>
                    {c.a.status === 'busy' || c.a.status === 'online' ? <circle r={c.tamanho / 2 + 6} className={estilos.pulso} /> : null}
                    {c.cobaia ? <circle r={c.tamanho / 2 + 11} className={estilos.anelDeTeste} /> : null}

                    <PecaNoSvg id="estacao-de-batalha" x={-c.tamanho / 2} y={-c.tamanho / 2} largura={c.tamanho} className={estilos.sprite} parada={c.cobaia && c.a.status !== 'busy'} />

                    {/* O prato do superlaser já é o monograma do Vega (peça do GPT); o Grok vem gravado no casco, embaixo */}
                    <LogoGravada href="/painel/logos/grok.svg" cx={c.tamanho * 0.16} cy={c.tamanho * 0.2} lado={c.tamanho * 0.2} />
                    <Rotulo y={c.tamanho / 2} gap={15} className={estilos.nomeDoComando}>
                      {c.a.nome}
                    </Rotulo>
                  </Alvo>
                </g>
              ))}

              {/* A sede da Sintetica, no canto */}
              {s.sede ? (
                <SedeDaSintetica
                  sede={s.sede}
                  frota={frota}
                  acoes={acoesPorProjeto.get(s.sede.chave)}
                  sol={{ x: CX, y: CY }}
                  conexoes={conexoes}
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
              <g className={estilos.camadaTeia}>{spiderNoCinturao ? <FiosDaTeia de={spiderNoCinturao} alvos={alvosDoSpider} estado={estadoDoSpider} /> : null}</g>
              {(s.especialistas ?? [])
                .filter((e) => e.slug !== 'spider')
                .map((e) => (
                  <line key={`feixe-${e.slug}`} x1={e.x} y1={e.y} x2={CX} y2={CY} className={estilos.feixeDoEspecialista} data-status={e.status} data-ativo={e.ativo || undefined} />
                ))}
              {(s.especialistas ?? []).map((e) =>
                e.slug === 'spider' ? (
                  <g key="esp-spider" className={estilos.estacaoDoSpider} data-id="especialista:spider">
                  <EstacaoDoSpider
                    x={e.x}
                    y={e.y}
                    tamanho={e.tamanho}
                    nome={e.nome}
                    narrativa={e.narrativa}
                    estado={estadoDoSpider}
                    apagado={foco !== null}
                    aoAbrir={() => abrirAranhaNoMapa(null)}
                    aoSobrevoar={() => vozDoCorpo('spider', 'spiderPairar')}
                    aoSair={sairDaVoz}
                    cartao={eventosDaEstacaoDoSpider}
                  />
                  </g>
                ) : e.projeto ? (
                  <PlanetaDoProjeto
                    key={`esp-${e.slug}`}
                    p={especialistaComoPlaneta(e)}
                    frota={frotaDaGalaxia}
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
                  emDetalhe={planetaProximo?.chave === p.chave || foco === p.chave}
                  sol={{ x: CX, y: CY }}
                  acoes={acoesPorProjeto.get(p.chave)}
                />
              ))}

              {/* As aranhas do Spider: da estação, pelo fio de teia, até o corpo de cada caso aberto; a ronda e a casa delas */}
              {spiderNoCinturao ? (
                <g className={estilos.camadaTeia}>
                  <AranhasDaGalaxia
                    estacao={spiderNoCinturao}
                    trip={tripulacaoDoSpider}
                    destino={destinoDaAranha}
                    corposDaRonda={corposDaRonda}
                    rondaEm={rondaDoSpiderEm}
                    apagado={foco !== null}
                    aoAbrir={abrirAranhaNoMapa}
                    camadaDeBaixo={camadaDosFios}
                  />
                </g>
              ) : null}

              {/* A rota de cada especialista até o planeta onde a execução dele age (Distilla → IOCUS) */}
              <RotasDosEspecialistas acoes={acoes} especialistas={s.especialistas} planetas={s.planetas} />

              {/* Portos, docas e naves por cima dos corpos: a nave nasce da doca (porta abrindo) e entra no porto do planeta */}
              {portos.map((po) => {
                const lado = po.tamanho / 0.84;
                return (
                  <g key={`porto-${po.chave}`} className={estilos.rota}>
                    <PecaNoSvg id="porto-orbital" x={po.x - lado / 2} y={po.y - lado / 2} largura={lado} className={estilos.sprite} parada />
                    <DocaDeNaves id={po.idDoca} x={po.boca.x} y={po.boca.y} largura={po.boca.largura} ang={90} />
                  </g>
                );
              })}
              {emissores.map((e) =>
                // emissor sem rota agora: a doca de repouso (porta fechada, luzes acesas), virada para baixo
                e.destinos.some((d) => planetaPorChave.has(d)) ? null : (
                  <DocaDeNaves key={`repouso-${e.id}`} id={idDaDoca(`${e.id}>repouso`)} x={e.x} y={e.y + e.raio} largura={LARGURA_DA_DOCA_DO_BORDO} ang={90} />
                ),
              )}
              {rotas.map((r) => {
                const d = r.planeta.chave;
                // a nave cresce com o que o destino tem de agentes trabalhando (16 a 24), não por sorteio nem por índice
                const tamNave = 16 + Math.min(8, todosOsCorpos(r.planeta.luas).length * 2);
                return (
                  <g key={`top-${r.chave}`} className={estilos.rota} data-fluxo={r.planeta.fluxo ?? undefined}>
                    <DocaDeNaves id={r.idDocaEmissor} x={r.doca.x} y={r.doca.y} largura={r.doca.largura} ang={r.doca.ang} />
                    <NaveNaRota
                      de={r.de}
                      meio={r.meio}
                      para={r.para}
                      duracao={r.planeta.ativo ? 9 : 16}
                      atraso={r.indice * 2.5}
                      parada={nave?.chave === d || reduzido}
                      idDocaDe={r.idDocaDe}
                      idDocaPara={r.idDocaPara}
                      className={estilos.naveGrupo}
                      data-corpo={`nave:${d}`}
                      data-aberta={nave?.chave === d || undefined}
                      role="button"
                      tabIndex={0}
                      aria-label={`Nave da rota ${r.planeta.nome}: ouvir a conversa`}
                      onMouseEnter={() => setNave((n) => (n?.fixa ? n : { chave: d, fixa: false }))}
                      onMouseMove={(ev) => mostrarCorpo(`nave:${d}`, ev)}
                      onMouseLeave={() => {
                        setNave((n) => (n?.fixa ? n : null));
                        esconderCorpo();
                      }}
                      onFocus={(ev) => {
                        setNave((n) => (n?.fixa ? n : { chave: d, fixa: false }));
                        const q = ev.currentTarget.getBoundingClientRect();
                        mostrarCorpo(`nave:${d}`, { clientX: q.left + q.width / 2, clientY: q.top + q.height / 2 });
                      }}
                      onBlur={() => {
                        setNave((n) => (n?.fixa ? n : null));
                        esconderCorpo();
                      }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (arrastou.current) return;
                        tocarSom('selecao');
                        setNave((n) => (n?.fixa && n.chave === d ? null : { chave: d, fixa: true }));
                      }}
                    >
                      <AreaDeToque minimo={tamNave / 2 + 4} />
                      {/* Chama de propulsão ionizada no motor traseiro */}
                      <polygon points={`-${tamNave * 0.55},-2.5 -${tamNave * 1.05},0 -${tamNave * 0.55},2.5`} className={estilos.chamaPropulsao} />
                      <PecaNoSvg id="nave" x={-tamNave / 2} y={-tamNave / 2} largura={tamNave} className={estilos.naveSprite} parada />
                    </NaveNaRota>
                  </g>
                );
              })}
            </g>
          </svg>
          </SecoesContexto.Provider>
          </CartaoDosCorpos.Provider>
        </NivelDeDetalheContexto.Provider>

        {/* Controles: tudo em grupos que recolhem (o estado fica lembrado) */}
        <div className={estilos.hudEsq}>
          <GrupoRetratil chave="nav" titulo="Navegação" icone={<Navigation size={13} aria-hidden="true" />} resumo={`×${formatarZoom(zoomRel)}`}>
            <div className={estilos.hudLinha} role="toolbar" aria-label="Controles de navegação da galáxia">
              <button type="button" className={estilos.botaoControle} onClick={() => zoomBotao(1.6)} aria-label="Aumentar zoom" title="Aumentar zoom (+)" disabled={zoomRel >= ZOOM_REL_MAX * 0.97}>
                <Plus size={14} />
              </button>
              <output className={estilos.zoomNum} aria-label="Zoom atual">
                ×{formatarZoom(zoomRel)}
              </output>
              <button type="button" className={estilos.botaoControle} onClick={() => zoomBotao(1 / 1.6)} aria-label="Diminuir zoom" title="Diminuir zoom (−)" disabled={zoomRel <= ZOOM_REL_MIN * 1.03}>
                <Minus size={14} />
              </button>
              <button type="button" className={estilos.botaoControle} onClick={resetarVisao} aria-label="Resetar visão da galáxia" title="Mostrar a galáxia inteira (0)">
                <RotateCcw size={13} />
              </button>
              <button type="button" className={estilos.botaoControle} onClick={alternarCheia} aria-pressed={cheia} aria-label={cheia ? 'Sair da tela cheia' : 'Tela cheia'} title="Tela cheia (F; Esc sai)">
                {cheia ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
              </button>
            </div>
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
            {sistemas.length > 1 ? (
              <button type="button" className={estilos.botaoMapa} onClick={() => setModoMapa(true)} aria-label="Abrir mapa de sistemas estelares" title="Abrir mapa estelar da galáxia">
                <Compass size={13} /> Mapa Estelar
              </button>
            ) : null}
            {foco ? (
              <button type="button" className={estilos.limpar} onClick={() => focarPlaneta(null)}>
                Ver todos os planetas
              </button>
            ) : null}
          </GrupoRetratil>

          <GrupoRetratil chave="busca" titulo="Buscar" icone={<IconeBusca size={13} aria-hidden="true" />}>
            <BuscaDaGalaxia corpos={corpos} aoIr={irAoAchado} />
          </GrupoRetratil>

          <GrupoRetratil chave="camadas" titulo="Camadas" icone={<Layers size={13} aria-hidden="true" />} padraoAberto={false}>
            <div className={estilos.chips} role="group" aria-label="Camadas da galáxia">
              {NOME_DAS_CAMADAS.map(([k, nome]) => (
                <button key={k} type="button" className={estilos.chip} aria-pressed={camadas[k]} data-ligada={camadas[k]} onClick={() => alternarCamada(k)}>
                  {nome}
                </button>
              ))}
            </div>
            <button type="button" className={estilos.chip} onClick={baixarCeu} title="Baixa o céu da galáxia em vetor (SVG)">
              <Download size={12} aria-hidden="true" /> Céu em SVG
            </button>
          </GrupoRetratil>
        </div>

        <div className={estilos.hudBaixo}>
          <GrupoRetratil chave="mini" titulo="Minimapa" icone={<Crosshair size={13} aria-hidden="true" />}>
            <MinimapaDaGalaxia
              ref={miniRef}
              pontos={pontosDoMini}
              caixa={caixa}
              lerVista={() => ({ cam: camRef.current, vista: vistaRef.current })}
              aoIr={(x, y) => irPara({ x, y, zoom: Math.max(camRef.current.zoom, fitRef.current.zoom * 1.6) })}
            />
          </GrupoRetratil>
        </div>

        {/* G5: Painel lateral quando um planeta está focado */}
        {painelDoPlaneta ? (
          <PainelLateralDoProjeto
            planeta={painelDoPlaneta}
            frota={frota}
            aoFechar={() => fecharPainel(painelDoPlaneta.chave)}
            secao={secaoAberta}
            aoIrAteSecao={(corpo) => irAteSecao(painelDoPlaneta.chave, corpo)}
            aoAbrirSecao={(corpo) => {
              tocarSom('selecao');
              if (corpo) setFoco(painelDoPlaneta.chave);
              setSecaoAberta(corpo);
            }}
          />
        ) : null}

        {/* O cartão de quem é dos corpos que não são agentes (o do agente tem a vez quando os dois estão abertos) */}
        {conteudoDoCorpo && corpoSob && !cartaoAtivo ? <CartaoDoCorpo conteudo={conteudoDoCorpo} posicao={corpoSob.pos} containerRef={containerRef} /> : null}

        {/* G6: Cartão flutuante ao passar o mouse numa lua ou estação */}
        {cartaoAtivo ? (
          <CartaoFlutuante
            agente={cartaoAtivo.a}
            posicao={cartaoAtivo.pos}
            containerRef={containerRef}
            aoConversar={cartaoAtivo.fixo ? () => abrirConversaCom(cartaoAtivo.a, frota) : undefined}
            aoFechar={cartaoAtivo.fixo ? () => setCartaoAtivo(null) : undefined}
            porque={porqueDoAgente.get(cartaoAtivo.a.slug) ?? null}
            vivo={seloVivoDoAgente(paraSelo(cartaoAtivo.a), baseDasAranhas)}
            radio={radio && radio.t.slug === cartaoAtivo.a.slug ? radio : null}
            dicaDoRadio={zoomRel < ZOOM_DO_RADIO ? `Chegue a ${ZOOM_DO_RADIO}x de zoom para ouvir o rádio dele` : null}
            hrefDoSpider={hrefDoSpider}
            aoEntrar={() => window.clearTimeout(esperaDoCartao.current)}
            aoSair={aoSairAgente}
          />
        ) : null}

        {/* Rádio: de bem perto, o canal do corpo abre e quem fala ganha um balão */}
        <RadioDaGalaxia canal={canal} containerRef={containerRef} aoTransmitir={setRadio} />
      </div>

      <JanelaDaTeia aberta={teiaAberta} aoFechar={() => setTeiaAberta(false)} teia={teiaDoSpider} estado={estadoDoSpider} />

      <GrupoRetratil chave="legenda" titulo="Como ler a galáxia" icone={<BookOpen size={13} aria-hidden="true" />} className={estilos.hudLegenda}>
        <div className={estilos.camadasDaLegenda} aria-label="Camadas da frota">
          {(['sol', 'diretor', 'gerente', 'agente', 'fabrica', 'worker'] as const).map((c) => (
            <SeloDaCamada key={c} camada={c} />
          ))}
          <BotaoDoManual />
        </div>
        <p className={estilos.legenda}>
          O sol é o Vega. As estações de batalha são os bots centrais do Grok (Diretores), ligadas aos planetas onde estão os bots delas; as estações do Vega mandam naves para os clientes com
          agentes. Cada planeta é um cliente, com os bots de tarefa (estações), os coders e especialistas (satélites com a logo), as fábricas (estaleiros: o Cursor Cloud sobe, constrói e devolve a
          branch) e os workers (drones dos chats de navegador). No canto fica a sede da Sintetica (o próprio painel), com os módulos do banco, da API, da tela, do código e dos arquivos em órbita, os
          agentes do painel em volta e o feixe até o sol; ela manda naves para todos, e as estações perto dela são os projetos da própria Sintetica.{' '}
          {toque
            ? 'Toque num corpo para ver quem é e de novo para falar com ele pelo Vega; toque numa nave para ouvir a conversa da rota; pinça para zoom, arraste para explorar.'
            : 'Passe o mouse para ver quem é (a galáxia para enquanto você lê) e clique para falar com ele pelo Vega; de perto (3x) cada corpo fala no rádio e cada nave conta a conversa da rota; roda para zoom, arraste para explorar, Esc solta o foco.'}{' '}
          Toque ou clique num planeta para focar o projeto. Na busca, digite o nome de um planeta, estação ou agente e a câmera voa até ele.
        </p>
      </GrupoRetratil>
    </div>
  );
});
