'use client';

// O Universo: os ambientes criativos do painel num só mundo. Cada ambiente (galáxia, mapa do Spider…) é um componente com a
// própria câmera, exposto ao Universo por um `AmbienteHandle` (lib/universo/tipos.ts). O Universo lê a câmera de quem está na
// tela a cada quadro: quando um portal enche a tela (zoom para dentro) a câmera atravessa para o ambiente seguinte, já
// enquadrado no MESMO dado do outro lado; quando se afasta além do quadro de tudo, volta ao ambiente de onde veio. Os portais
// só existem onde o dado existe nos dois lados (lib/universo/portais.ts). A passagem é a viagem das Transições
// (lib/viagem): o corpo do portal sai do lugar dele, a dobra (hiperespaço) cobre a tela com os sons de cada fase, e no
// ponto de maior velocidade o Universo corta para o destino dentro de uma View Transition (`trocar`); o HUD de ambientes
// mostra o ambiente de dentro (`hospedarAmbientes`). Sem o shell montado, fica a cena própria (escala e opacidade dos dois
// ambientes em volta do portal). Cada viagem também dispara `universo:viajar` em `window`.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { MapaDoSpider } from '../spider/mapa/MapaDoSpider';
import { montarMundo, type EmpresaDeEntrada, type TarefaDeEntrada } from '../spider/mapa/mundo';
import type { EstadoDoSpider, Teia } from '../../components/spider/spider-api';
import type { CasoDoSpider, LogsDoSpider } from '../spider/api';
import { ehDaSintetica, PROJETO_DO_ESPECIALISTA, SEDE } from '../agentes/frota/galaxia';
import type { Frota } from '../agentes/frota/frota-api';
import { useMovimentoReduzidoDoNavegador } from '../../components/pecas/PecaVisual';
import { tocarSom } from '../../lib/sons';
import { ambienteDe, declararDestino, definirEstado, hospedarAmbientes, viagemAtiva, viagemEncenada, viajar, type AmbienteId } from '../../lib/viagem';
import { montarPortais, portaisDoAmbiente, portalDoDado } from '../../lib/universo/portais';
import { Retratil } from '../../lib/universo/Retratil';
import {
  AMBIENTES,
  EVENTO_DE_APROXIMACAO,
  EVENTO_DE_VIAGEM,
  nomeDoAmbiente,
  type AmbienteHandle,
  type ChaveDeDado,
  type DetalheDaAproximacao,
  type DetalheDaViagem,
  type DirecaoDaViagem,
  type IdDoAmbiente,
  type Portal,
} from '../../lib/universo/tipos';
import { aproximacaoDoAmbiente, cenaDaViagem, deveSair, DURACAO_DA_VIAGEM, OCUPACAO_NA_CHEGADA, OCUPACAO_NA_VOLTA, PAUSA_APOS_VIAGEM } from '../../lib/universo/viagem';
import { corpoDoPortalDaEmpresa, empresasComPortal, type MundoDaCarta } from '../clientes/comercial/mundo';
import type { Carta, MetricaDaEtapa } from '../clientes/comercial/carta';
import type { Interacao } from '../clientes/comercial/radio-comercial';
import type { Transmissao } from '../../lib/radio';
import { AmbienteComercial, AmbienteGalaxia } from './ambientes';
import estilos from './universo.module.css';

export interface DadosDoSpiderNoUniverso {
  teia: Teia | null;
  estado: EstadoDoSpider;
  logs: LogsDoSpider | null;
  casos: CasoDoSpider[] | null;
  tarefas: TarefaDeEntrada[] | null;
  empresas: EmpresaDeEntrada[] | null;
}

/** O que a carta comercial precisa (sai de `useCartaComercial`); null enquanto o CRM não respondeu. */
export interface DadosDoComercialNoUniverso {
  carta: Carta;
  etapas: MetricaDaEtapa[];
  mundo: MundoDaCarta;
  interacoes: ReadonlyMap<string, Interacao[]>;
  canalGeral: Transmissao | null;
}

export interface UniversoProps {
  frota: Frota | null;
  comercial?: DadosDoComercialNoUniverso | null;
  spider: DadosDoSpiderNoUniverso;
  aoFalarCom?: (slug: string) => void;
  /** o ambiente em que a pessoa começa (`?ambiente=`) */
  ambienteInicial?: IdDoAmbiente;
  /** o dado em foco ao abrir (`?foco=`): `projeto:<slug>`, `agente:<slug>` ou só o slug */
  focoInicial?: string | null;
}

interface Viagem {
  de: IdDoAmbiente;
  para: IdDoAmbiente;
  direcao: DirecaoDaViagem;
  portal: Portal | null;
  fase: 'preparando' | 'pronta' | 'rodando';
  criadaEm: number;
  inicio: number;
  /** onde o portal está na tela do ambiente de onde se sai (centro da escala) */
  origem: { x: number; y: number } | null;
  /** a viagem é encenada pelo shell (dobra, sons, View Transition); sem ele, a cena própria */
  peloShell: boolean;
  /** o destino já foi enquadrado (true) ou não respondeu (false); null enquanto prepara */
  pronta: boolean | null;
  aoDecidir?: () => void;
}

const IDS: IdDoAmbiente[] = ['galaxia', 'spider', 'comercial'];
/** O shell (HUD e dobra) conhece só galáxia, mapa e universo: a carta comercial viaja com a luz e o som do Universo. */
const idNoShell = (id: IdDoAmbiente): AmbienteId => (id === 'comercial' ? 'universo' : id);
export const IMAGEM_CORPO_DO_PORTAL = '/painel/universo/corpo-portal.webp';
const ESPERA_MAXIMA_DO_DESTINO = 4000;
const LIMITE_DO_VOO_PARA_O_PORTAL = 3200;

const dispararEvento = <T,>(nome: string, detalhe: T) => {
  try {
    window.dispatchEvent(new CustomEvent<T>(nome, { detail: detalhe }));
  } catch {
    /* sem window.dispatchEvent: ninguém para ouvir */
  }
};

export function Universo({ frota, comercial = null, spider, aoFalarCom, ambienteInicial = 'galaxia', focoInicial = null }: UniversoProps) {
  const reduzido = useMovimentoReduzidoDoNavegador();
  const palcoRef = useRef<HTMLDivElement>(null);
  const handles = { galaxia: useRef<AmbienteHandle>(null), spider: useRef<AmbienteHandle>(null), comercial: useRef<AmbienteHandle>(null) };
  const camadas = useRef<Record<IdDoAmbiente, HTMLDivElement | null>>({ galaxia: null, spider: null, comercial: null });
  const [ativo, setAtivo] = useState<IdDoAmbiente>(ambienteInicial);
  const [viajando, setViajando] = useState<{ de: IdDoAmbiente; para: IdDoAmbiente; direcao: DirecaoDaViagem } | null>(null);
  const [montados, setMontados] = useState<ReadonlySet<IdDoAmbiente>>(() => new Set([ambienteInicial]));
  const [origem, setOrigem] = useState<Portal | null>(null);
  const [aproximando, setAproximando] = useState<{ portal: Portal; progresso: number } | null>(null);
  const [cheio, setCheio] = useState(false);
  const [busca, setBusca] = useState('');
  const [listaAberta, setListaAberta] = useState(false);

  // ---- os portais: só onde o mesmo dado existe nos dois ambientes
  const mundoDoMapa = useMemo(
    () => montarMundo({ teia: spider.teia, tarefas: spider.tarefas ?? [], empresas: spider.empresas ?? [], projetos: frota?.projetos ?? [] }),
    [spider.teia, spider.tarefas, spider.empresas, frota],
  );
  // empresas com portal para a carta: ativas, com planeta na galáxia (projeto do painel) E presentes na carta (nave ou planeta)
  const empresasDaCarta = useMemo(() => {
    if (!frota || !comercial) return [];
    const projetos = new Set(frota.projetos.map((p) => p.slug));
    return empresasComPortal(spider.empresas ?? [], projetos).filter((e) => corpoDoPortalDaEmpresa(comercial.carta, e.slug));
  }, [frota, comercial, spider.empresas]);
  const portais = useMemo(() => {
    if (!frota) return [];
    const projetosDeEspecialista = new Set(Object.values(PROJETO_DO_ESPECIALISTA));
    return montarPortais(
      {
        projetos: frota.projetos.map((p) => ({ slug: p.slug, nome: p.nome, estacao: p.slug === SEDE || ehDaSintetica(p.tipo) || projetosDeEspecialista.has(p.slug) })),
        agentes: [{ slug: 'spider', nome: 'Spider' }, ...frota.agentes.filter((a) => a.tipo !== 'panel_agent').map((a) => ({ slug: a.slug, nome: a.nome }))],
      },
      {
        projetos: new Set([...mundoDoMapa.clusters.values()].filter((c) => c.tipo === 'projeto' && c.slug).map((c) => c.slug!)),
        agentes: new Set([...mundoDoMapa.nos.values()].map((n) => n.slug)),
      },
      empresasDaCarta,
    );
  }, [frota, mundoDoMapa, empresasDaCarta]);

  // ---- o estado que o laço lê sem recriar o laço
  const nucleo = useRef({
    ativo: ambienteInicial as IdDoAmbiente,
    origem: null as Portal | null,
    viagem: null as Viagem | null,
    pausaAte: 0,
    portais,
    forcar: null as { portalId: string; ate: number } | null,
    aprox: { id: '', q: -1, portal: undefined as Portal | undefined },
    focoPendente: focoInicial,
    reduzido,
  });
  nucleo.current.portais = portais;
  nucleo.current.reduzido = reduzido;

  const lado = (p: Portal, ambiente: IdDoAmbiente) => (p.a.ambiente === ambiente ? p.a : p.b);
  const handleDe = (id: IdDoAmbiente) => handles[id].current;

  const urlDoEstado = useCallback((id: IdDoAmbiente, portal: Portal | null) => {
    try {
      const u = new URL(window.location.href);
      u.searchParams.set('ambiente', id);
      if (portal) u.searchParams.set('foco', portal.id);
      else u.searchParams.delete('foco');
      window.history.replaceState(window.history.state, '', u.toString());
    } catch {
      /* sem history: a URL fica como está */
    }
  }, []);

  // ---- começar uma viagem: o destino aparece escondido, é medido, enquadrado no mesmo dado e só então a cena roda
  const iniciarViagem = useCallback((de: IdDoAmbiente, para: IdDoAmbiente, direcao: DirecaoDaViagem, portal: Portal | null) => {
    const n = nucleo.current;
    if (n.viagem || de === para || viagemAtiva()) return;
    const hDe = handles[de].current;
    let origemTela: { x: number; y: number } | null = null;
    if (portal && hDe) {
      const c = hDe.corpo(lado(portal, de).chave);
      if (c) origemTela = { x: c.x, y: c.y };
    }
    const alvo = camadas.current[para];
    if (alvo) {
      alvo.style.opacity = '0';
      alvo.style.transform = 'scale(1)';
    }
    const v: Viagem = { de, para, direcao, portal, fase: 'preparando', criadaEm: performance.now(), inicio: 0, origem: origemTela, peloShell: viagemEncenada(), pronta: null };
    n.viagem = v;
    n.forcar = null;
    setMontados((m) => (m.has(para) ? m : new Set([...m, para])));
    setViajando({ de, para, direcao });
    setAproximando(null);
    if (!v.peloShell) return;
    const caixa = palcoRef.current?.getBoundingClientRect();
    const dx = caixa?.left ?? 0;
    const dy = caixa?.top ?? 0;
    const cor = ambienteDe(idNoShell(de)).cor;
    void viajar({
      de: idNoShell(de),
      para: idNoShell(para),
      foco: portal?.id ?? null,
      rota: window.location.pathname + window.location.search,
      corpo:
        origemTela && portal
          ? {
              x: origemTela.x + dx,
              y: origemTela.y + dy,
              r: Math.max(10, hDe?.corpo(lado(portal, de).chave)?.raio ?? 18),
              cor,
              imagem: IMAGEM_CORPO_DO_PORTAL,
            }
          : undefined,
      trocar: () =>
        new Promise<() => void>((pronto) => {
          const decidir = () => pronto(v.pronta ? () => cortarPara(v) : () => undefined);
          if (v.pronta !== null) decidir();
          else v.aoDecidir = decidir;
        }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** No ponto de maior velocidade da dobra: o destino (já enquadrado) toma a tela de uma vez e diz onde o corpo pousa. */
  const cortarPara = (v: Viagem) => {
    flushSync(() => terminarRef.current(v));
    const dest = handles[v.para].current;
    const c = v.portal && dest ? dest.corpo(lado(v.portal, v.para).chave) : null;
    const caixa = palcoRef.current?.getBoundingClientRect();
    if (c && caixa) declararDestino({ x: c.x + caixa.left, y: c.y + caixa.top, r: c.raio });
  };

  const terminarViagem = useCallback(
    (v: Viagem) => {
      const n = nucleo.current;
      for (const id of IDS) {
        const el = camadas.current[id];
        if (el) {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.transformOrigin = '';
        }
      }
      palcoRef.current?.style.setProperty('--aproximacao', '0');
      palcoRef.current?.style.setProperty('--viagem', '0');
      n.aprox = { id: '', q: -1, portal: undefined };
      n.ativo = v.para;
      n.origem = v.direcao === 'entrar' ? v.portal : null;
      n.viagem = null;
      n.pausaAte = performance.now() + PAUSA_APOS_VIAGEM;
      if (!v.peloShell) {
        // sem o shell, o Universo mesmo avisa a chegada (com ele, a dobra toca os sons e as fases)
        tocarSom(ambienteDe(idNoShell(v.para)).som);
        definirEstado({ fase: 'chegada', de: idNoShell(v.de), para: idNoShell(v.para), foco: v.portal?.id ?? null });
        window.setTimeout(() => definirEstado({ fase: 'parada', de: null, para: null, foco: null }), 450);
      }
      setAtivo(v.para);
      setOrigem(n.origem);
      setViajando(null);
      urlDoEstado(v.para, v.portal);
      dispararEvento<DetalheDaViagem>(EVENTO_DE_VIAGEM, { fase: 'fim', direcao: v.direcao, de: v.de, para: v.para, portal: v.portal, duracaoMs: n.reduzido ? 180 : DURACAO_DA_VIAGEM });
    },
    [urlDoEstado],
  );
  const terminarRef = useRef(terminarViagem);
  terminarRef.current = terminarViagem;

  // ---- o laço: lê a câmera de quem está na tela, decide a viagem e roda a cena
  useEffect(() => {
    let raf = 0;
    const centro = () => {
      const r = palcoRef.current?.getBoundingClientRect();
      return { x: (r?.width ?? 0) / 2, y: (r?.height ?? 0) / 2 };
    };
    const quadro = (agora: number) => {
      raf = requestAnimationFrame(quadro);
      const n = nucleo.current;
      const v = n.viagem;
      if (v) {
        if (v.fase === 'preparando') {
          const dest = handles[v.para].current;
          const portal = v.portal;
          let camera = null;
          if (dest && dest.tamanho().w > 50) {
            camera = portal
              ? dest.cameraDoCorpo(lado(portal, v.para).chave, v.direcao === 'entrar' ? OCUPACAO_NA_CHEGADA : OCUPACAO_NA_VOLTA)
              : dest.cameraDeTudo();
          }
          if (dest && camera) {
            dest.aplicarCamera(camera);
            if (v.peloShell) {
              // o shell corta no cruzeiro da dobra (cortarPara)
              v.fase = 'pronta';
              v.pronta = true;
              v.aoDecidir?.();
              dispararEvento<DetalheDaViagem>(EVENTO_DE_VIAGEM, { fase: 'inicio', direcao: v.direcao, de: v.de, para: v.para, portal, duracaoMs: DURACAO_DA_VIAGEM });
              return;
            }
            v.fase = 'rodando';
            v.inicio = agora;
            tocarSom('viagemCruza');
            definirEstado({ fase: 'cruzeiro', de: idNoShell(v.de), para: idNoShell(v.para), foco: portal?.id ?? null });
            dispararEvento<DetalheDaViagem>(EVENTO_DE_VIAGEM, { fase: 'inicio', direcao: v.direcao, de: v.de, para: v.para, portal, duracaoMs: n.reduzido ? 180 : DURACAO_DA_VIAGEM });
          } else if (agora - v.criadaEm > ESPERA_MAXIMA_DO_DESTINO) {
            // o destino não respondeu (sem dados ou sem o corpo): fica onde está
            const alvo = camadas.current[v.para];
            if (alvo) {
              alvo.style.opacity = '';
              alvo.style.transform = '';
            }
            n.viagem = null;
            n.pausaAte = agora + PAUSA_APOS_VIAGEM;
            setViajando(null);
            v.pronta = false;
            v.aoDecidir?.();
          }
          return;
        }
        if (v.fase === 'pronta') return;
        const duracao = n.reduzido ? 180 : DURACAO_DA_VIAGEM;
        const t = Math.min(1, (agora - v.inicio) / duracao);
        const cena = cenaDaViagem(t, v.direcao);
        const c = centro();
        const aplicar = (id: IdDoAmbiente, e: { escala: number; opacidade: number }, em: { x: number; y: number }) => {
          const el = camadas.current[id];
          if (!el) return;
          el.style.transformOrigin = `${em.x}px ${em.y}px`;
          el.style.transform = n.reduzido ? 'none' : `scale(${e.escala})`;
          el.style.opacity = String(e.opacidade);
        };
        aplicar(v.de, cena.saindo, v.origem ?? c);
        aplicar(v.para, cena.chegando, c);
        palcoRef.current?.style.setProperty('--viagem', String(t));
        if (t >= 1) terminarViagem(v);
        return;
      }

      if (agora < n.pausaAte) return;
      const h = handles[n.ativo].current;
      if (!h || h.tamanho().w < 50) return;

      // foco vindo da URL: voa até o dado (no ambiente em que a pessoa abriu)
      if (n.focoPendente) {
        const p = portalDoDado(n.portais, n.focoPendente) ?? portalDoDado(n.portais, `projeto:${n.focoPendente}`) ?? portalDoDado(n.portais, `agente:${n.focoPendente}`);
        if (n.portais.length) {
          n.focoPendente = null;
          if (p) {
            const cam = h.cameraDoCorpo(lado(p, n.ativo).chave, 0.4);
            if (cam) h.aplicarCamera(cam, { suave: true });
          }
        }
      }

      // saída: afastar além do quadro de tudo, no ambiente em que se entrou por um portal
      if (n.origem) {
        if (deveSair(h)) {
          iniciarViagem(n.ativo, n.origem.a.ambiente, 'sair', n.origem);
          return;
        }
      }

      // entrada: o portal que mais encheu a tela
      const ap = aproximacaoDoAmbiente(n.portais, n.ativo, h);
      const forcado = n.forcar && n.forcar.ate < agora ? n.portais.find((p) => p.id === n.forcar!.portalId) : null;
      if (ap?.passa) {
        iniciarViagem(n.ativo, ap.portal.b.ambiente, 'entrar', ap.portal);
        return;
      }
      if (forcado) {
        iniciarViagem(n.ativo, forcado.b.ambiente, 'entrar', forcado);
        return;
      }
      // o anel de luz acompanha o corpo do portal a cada quadro (a variável só existe enquanto há portal perto)
      const palco = palcoRef.current;
      if (palco) {
        if (ap) {
          palco.style.setProperty('--px', `${ap.corpo.x}px`);
          palco.style.setProperty('--py', `${ap.corpo.y}px`);
          palco.style.setProperty('--pd', `${Math.max(60, ap.corpo.raio * 2.5)}px`);
          palco.style.setProperty('--aproximacao', String(ap.progresso));
        } else if (n.aprox.id !== '') palco.style.setProperty('--aproximacao', '0');
      }
      const q = ap ? Math.round(ap.progresso * 20) : -1;
      const id = ap?.portal.id ?? '';
      if (id !== n.aprox.id || q !== n.aprox.q) {
        const anterior = n.aprox.portal;
        n.aprox = { id, q, portal: ap?.portal };
        setAproximando(ap ? { portal: ap.portal, progresso: ap.progresso } : null);
        if (ap) dispararEvento<DetalheDaAproximacao>(EVENTO_DE_APROXIMACAO, { portal: ap.portal, de: n.ativo, progresso: ap.progresso });
        // o portal saiu de perto: avisa com progresso 0 para o zumbido e o glifo do HUD se apagarem
        else if (anterior) dispararEvento<DetalheDaAproximacao>(EVENTO_DE_APROXIMACAO, { portal: anterior, de: n.ativo, progresso: 0 });
      }
    };
    raf = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iniciarViagem, terminarViagem]);

  // ---- comandos (menu, botões "Ver no outro ambiente" e a barra de foco)
  const entrarPeloPortal = useCallback(
    (p: Portal) => {
      const n = nucleo.current;
      if (n.viagem) return;
      if (n.ativo === p.a.ambiente) {
        const h = handles[n.ativo].current;
        const cam = h?.cameraDoCorpo(p.a.chave, 0.95);
        if (h && cam) {
          h.aplicarCamera(cam, { suave: true });
          n.forcar = { portalId: p.id, ate: performance.now() + LIMITE_DO_VOO_PARA_O_PORTAL };
        } else iniciarViagem(n.ativo, p.b.ambiente, 'entrar', p);
      } else if (n.ativo === p.b.ambiente) iniciarViagem(n.ativo, p.a.ambiente, 'sair', p);
      else iniciarViagem(n.ativo, p.b.ambiente, 'saltar', p);
    },
    [iniciarViagem],
  );

  const irParaAmbiente = useCallback(
    (id: IdDoAmbiente) => {
      const n = nucleo.current;
      if (n.viagem) return;
      if (id === n.ativo) {
        const h = handles[id].current;
        const tudo = h?.cameraDeTudo();
        if (h && tudo) h.aplicarCamera(tudo, { suave: true });
        return;
      }
      iniciarViagem(n.ativo, id, 'saltar', null);
    },
    [iniciarViagem],
  );

  /** "Ver na galáxia" e "Ver no mapa do Spider": o dado tem portal? viaja por ele; senão, o do projeto do agente. */
  const viajarPara = useCallback(
    (chave: ChaveDeDado) => {
      const p = portalDoDado(nucleo.current.portais, chave);
      if (p) entrarPeloPortal(p);
    },
    [entrarPeloPortal],
  );

  /** Os links "Ver no mapa do Spider" da galáxia (`/spider?foco=<slug>`) viram viagem pelo portal do dado, sem trocar de página. */
  const aoClicarNaGalaxia = useCallback(
    (e: React.MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href^="/spider"]') as HTMLAnchorElement | null;
      if (!a) return;
      e.preventDefault();
      e.stopPropagation();
      let foco: string | null = null;
      try {
        foco = new URL(a.href, window.location.origin).searchParams.get('foco');
      } catch {
        foco = null;
      }
      const p = foco ? (portalDoDado(nucleo.current.portais, `projeto:${foco}`) ?? portalDoDado(nucleo.current.portais, `agente:${foco}`)) : null;
      if (p) entrarPeloPortal(p);
      else irParaAmbiente('spider');
    },
    [entrarPeloPortal, irParaAmbiente],
  );

  const voltar = useCallback(() => {
    const n = nucleo.current;
    if (n.origem) iniciarViagem(n.ativo, n.origem.a.ambiente, 'sair', n.origem);
    else irParaAmbiente('galaxia');
  }, [iniciarViagem, irParaAmbiente]);

  // ---- o HUD de ambientes mostra o ambiente de dentro e viaja por ele
  useEffect(
    () =>
      hospedarAmbientes({
        atual: () => idNoShell(nucleo.current.ativo),
        hospeda: (id: AmbienteId) => id === 'galaxia' || id === 'spider',
        ir: (id: AmbienteId) => irParaAmbiente(id as IdDoAmbiente),
      }),
    [irParaAmbiente],
  );

  // ---- ?foco= e ?ambiente= entram pela primeira vez que os portais existem (o laço consome `focoPendente`)
  useEffect(() => {
    nucleo.current.focoPendente = focoInicial;
  }, [focoInicial]);

  // ---- tela cheia: a camada fixa cobre a janela (Esc fecha)
  useEffect(() => {
    if (!cheio) return;
    const sair = (e: KeyboardEvent) => e.key === 'Escape' && setCheio(false);
    window.addEventListener('keydown', sair);
    return () => window.removeEventListener('keydown', sair);
  }, [cheio]);

  // ---- o menu: os ambientes e os portais do ambiente atual
  const portaisAqui = useMemo(() => portaisDoAmbiente(portais, ativo), [portais, ativo]);
  const filtrados = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return portaisAqui.filter((e) => !q || `${e.portal.dado.nome} ${e.portal.dado.slug}`.toLowerCase().includes(q)).slice(0, 40);
  }, [portaisAqui, busca]);

  const estadoDoPalco = viajando ? (viajando.direcao === 'entrar' ? 'entrando' : viajando.direcao === 'sair' ? 'saindo' : 'saltando') : 'parado';
  const visivel = (id: IdDoAmbiente) => id === ativo || viajando?.de === id || viajando?.para === id;

  return (
    <div className={`${estilos.envoltorio} ${cheio ? estilos.cheio : ''}`}>
      <Retratil id="ambientes" rotulo="Universo" className={estilos.barra} estatico fechaNoCelular>
        <div className={estilos.linha}>
          <div className={estilos.ambientes} role="group" aria-label="Ambientes">
            {AMBIENTES.map((a) => (
              <button key={a.id} type="button" className={estilos.ambiente} aria-pressed={a.id === ativo} onClick={() => irParaAmbiente(a.id)} title={a.resumo} disabled={!!viajando}>
                {a.nome}
              </button>
            ))}
          </div>
          {portaisAqui.length > 0 ? (
            <button type="button" className={estilos.pequeno} onClick={() => setListaAberta((v) => !v)} aria-expanded={listaAberta}>
              Portais ({portaisAqui.length})
            </button>
          ) : null}
          <button type="button" className={estilos.pequeno} onClick={() => setCheio((v) => !v)} aria-pressed={cheio}>
            {cheio ? 'Sair da tela cheia' : 'Tela cheia'}
          </button>
        </div>
        {listaAberta && portaisAqui.length > 0 ? (
          <div className={estilos.lista}>
            <input className={estilos.busca} value={busca} onChange={(e) => setBusca(e.target.value)} onKeyDown={(e) => e.stopPropagation()} placeholder="Buscar portal deste ambiente…" aria-label="Buscar portal" />
            <ul className={estilos.portais}>
              {filtrados.map((e) => (
                <li key={e.portal.id}>
                  <button type="button" onClick={() => entrarPeloPortal(e.portal)} disabled={!!viajando} title={e.portal.porque}>
                    <b>{e.portal.dado.nome}</b>
                    <span>
                      {e.portal.dado.tipo} → {nomeDoAmbiente(e.para.ambiente)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </Retratil>
      <div ref={palcoRef} className={estilos.palco} data-viagem={estadoDoPalco} data-ambiente={ativo} role="application" aria-label="Universo: a galáxia da frota e o mapa do Spider num só mundo. Aproxime o zoom de um portal para atravessar; afaste para voltar.">
        <div className={estilos.camada} ref={(el) => void (camadas.current.galaxia = el)} style={{ display: visivel('galaxia') ? 'block' : 'none', pointerEvents: ativo === 'galaxia' && !viajando ? 'auto' : 'none' }} data-ambiente="galaxia" aria-hidden={ativo !== 'galaxia'} onClickCapture={aoClicarNaGalaxia}>
          {montados.has('galaxia') && frota ? <AmbienteGalaxia ref={handles.galaxia} frota={frota} /> : null}
        </div>
        <div className={estilos.camada} ref={(el) => void (camadas.current.spider = el)} style={{ display: visivel('spider') ? 'block' : 'none', pointerEvents: ativo === 'spider' && !viajando ? 'auto' : 'none' }} data-ambiente="spider" aria-hidden={ativo !== 'spider'}>
          {montados.has('spider') ? (
            <MapaDoSpider ref={handles.spider} embutida teia={spider.teia} estado={spider.estado} frota={frota} logs={spider.logs} casos={spider.casos} tarefas={spider.tarefas} empresas={spider.empresas} aoFalarCom={aoFalarCom} aoViajarPara={viajarPara} />
          ) : null}
        </div>

        <div className={estilos.camada} ref={(el) => void (camadas.current.comercial = el)} style={{ display: visivel('comercial') ? 'block' : 'none', pointerEvents: ativo === 'comercial' && !viajando ? 'auto' : 'none' }} data-ambiente="comercial" aria-hidden={ativo !== 'comercial'}>
          {montados.has('comercial') && comercial ? (
            <AmbienteComercial ref={handles.comercial} carta={comercial.carta} etapas={comercial.etapas} mundo={comercial.mundo} interacoes={comercial.interacoes} canalGeral={comercial.canalGeral} embutida empresasComPortal={new Set(empresasDaCarta.map((e) => e.slug))} aoViajarPara={viajarPara} />
          ) : null}
        </div>

        <span className={estilos.brilho} aria-hidden="true" />
        <span className={estilos.anelDoPortal} aria-hidden="true" />
        <span className={estilos.veu} aria-hidden="true" />


        {origem && ativo === origem.b.ambiente && !viajando ? (
          <button type="button" className={estilos.voltar} onClick={voltar} onPointerDown={(e) => e.stopPropagation()} title={origem.porque}>
            ↩ {nomeDoAmbiente(origem.a.ambiente)} · {origem.dado.nome}
          </button>
        ) : null}

        {aproximando && !viajando ? (
          <aside className={estilos.foco} aria-live="polite" onPointerDown={(e) => e.stopPropagation()}>
            <span className={estilos.anel} style={{ ['--p' as string]: aproximando.progresso }} aria-hidden="true" />
            <div>
              <strong>{aproximando.portal.dado.nome}</strong>
              <span>
                Portal para {nomeDoAmbiente(aproximando.portal.b.ambiente)}: {aproximando.portal.porque}
              </span>
            </div>
            <button type="button" onClick={() => entrarPeloPortal(aproximando.portal)}>
              Entrar
            </button>
          </aside>
        ) : null}

        {!frota ? <p className={estilos.lendo}>Lendo o universo…</p> : null}
      </div>
    </div>
  );
}
