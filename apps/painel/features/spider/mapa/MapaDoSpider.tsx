'use client';

// O mapa do Spider: o painel inteiro da operação numa tela com zoom de 0,06× a 10×. Empresas e projetos são clusters, cada
// tarefa é uma bolinha (todas), os agentes são as joias da frota, e várias aranhas reais andam pelas estradas
// (agente → projeto → tarefa) representando o que os logs mostram. As aranhas se falam por rádio (transmissões reais
// do Grok), com som. Mouse: arrastar, roda para o zoom; toque: um dedo arrasta, dois dedos dão zoom; teclado: setas, + e -.
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { declararDestino, viajar, type CorpoViajante } from '../../../lib/viagem';
import { montarGalaxia } from '../../agentes/frota/galaxia';
import { COR_DA_CAMADA } from '../../../lib/camadas';
import { tocarSom } from '../../../lib/sons';
import { tocarTransmissao, type Reproducao } from '../../../lib/radio';
import type { EstadoDoSpider, Teia } from '../../../components/spider/spider-api';
import { haQuanto } from '../../../components/spider/spider-api';
import { carregarImagem } from '../../../components/spider/pecas-da-teia';
import type { Frota } from '../../agentes/frota/frota-api';
import type { CasoDoSpider, LogsDoSpider } from '../api';
import { aproximar, arrastar, enquadrar, paraMundo, paraTela, zoomEm, ZOOM_MAX, ZOOM_MIN, type Camera } from './camera';
import { despachar, passoDaAranha, reconciliar, semLigacaoDoMapa, tarefasDoAgente, type Aranha, type Faisca } from './aranhas';
import { useBaseDasLigacoes } from '../aranhas/useBaseDasLigacoes';
import { NOME_DA_FONTE, type BaseDasLigacoes } from '../aranhas/ligacoes';
import { seloVivoDoAgente } from '../aranhas/reorganizado';
import { diferencas, falaDaObra } from './mudancas';
import { VERBO_DA_ACAO } from '../aranhas/casos';
import { PECAS_DOS_NOS, imagemDaPeca, pecasDosNos, planetaDoCluster } from './narrativa';
import type { IdDaPeca } from '../../../components/pecas/catalogo';
import { criarJoiaEmCodigo, definirFontes, desenharMapa, tamanhoDaAranha, type Camadas, type DetalheDoNo, type ObraEmCurso, type Pulso, type Sprites } from './desenho';
import { alvoSob, buscarNoMundo, caixaDoAlvo, COR_DA_TAREFA, estaAberta, montarMundo, NOME_DO_STATUS_DE_TAREFA, type Alvo, type EmpresaDeEntrada, type StatusDeTarefa, type TarefaDeEntrada } from './mundo';
import { pulsosDaTransmissao } from './radio-mapa';
import { alvoNoCentro } from './proximidade';
import { useRadioDoMapa, type TransmissaoDoMapa } from './useRadioDoMapa';
import { Retratil, lembrado, lembrar } from './Retratil';
import type { AmbienteHandle, ChaveDeDado } from '../../../lib/universo/tipos';
import { falarComAgente } from '../../../lib/foco-do-vega';
import estilos from './mapa.module.css';

const PASTA = '/painel/spider';
const NIVEIS = [0.07, 0.12, 0.3, 0.65, 1.1, 1.8, 2.6, 3.8, 7];
const TODOS_OS_STATUS: StatusDeTarefa[] = ['running', 'review', 'blocked', 'ready', 'backlog', 'failed', 'done', 'canceled'];

export interface MapaDoSpiderProps {
  teia: Teia | null;
  estado: EstadoDoSpider;
  frota: Frota | null;
  logs: LogsDoSpider | null;
  casos: CasoDoSpider[] | null;
  tarefas: TarefaDeEntrada[] | null;
  empresas: EmpresaDeEntrada[] | null;
  aoFalarCom?: (slug: string) => void;
  /** dentro do /universo: o mapa não lê o `?foco=` da URL (o Universo decide), esconde a faixa de números e a tela cheia */
  embutida?: boolean;
  /** dentro do /universo: "Ver na galáxia" viaja pelo portal do dado em vez de trocar de página */
  aoViajarPara?: (chave: ChaveDeDado) => void;
}

const num = (n: number) => n.toLocaleString('pt-BR');

/** Enquadra deixando uma faixa livre no topo: os controles (busca, zoom, camadas) ficam por cima e não podem esconder nada. */
function enquadrarComFolga(caixa: Parameters<typeof enquadrar>[0], w: number, h: number): Camera {
  const folga = Math.min(150, h * 0.22);
  const c = enquadrar(caixa, w, h - folga, 36);
  return { ...c, y: c.y - folga / 2 / c.zoom };
}

export const MapaDoSpider = forwardRef<AmbienteHandle, MapaDoSpiderProps>(function MapaDoSpider({ teia, estado, frota, logs, casos, tarefas, empresas, aoFalarCom, embutida = false, aoViajarPara }, ref) {
  const palcoRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniRef = useRef<HTMLCanvasElement>(null);
  const [tamanho, setTamanho] = useState({ w: 0, h: 0 });
  const [selecionado, setSelecionado] = useState<Alvo | null>(null);
  const [sobre, setSobre] = useState<{ alvo: Alvo; x: number; y: number } | null>(null);
  const [camadas, setCamadas] = useState<Camadas>({ empresas: true, projetos: true, tarefas: true, frota: true, aranhas: true, radio: true, estradas: true, nomes: false });
  const [status, setStatus] = useState<ReadonlySet<StatusDeTarefa>>(() => new Set(TODOS_OS_STATUS));
  const [busca, setBusca] = useState('');
  const [cheio, setCheio] = useState(false);
  const [zoomUi, setZoomUi] = useState(1);
  const [seguindo, setSeguindo] = useState(false);
  const [proximo, setProximo] = useState<Alvo | null>(null);
  const proximoRef = useRef<Alvo | null>(null);
  const [legenda, setLegenda] = useState(false);
  const [limpo, setLimpo] = useState(false);
  useEffect(() => setLimpo(lembrado('limpo', false)), []);
  const [falaNoAr, setFalaNoAr] = useState<{ de: string; texto: string } | null>(null);
  const reproducao = useRef<Reproducao | null>(null);

  const mundo = useMemo(() => montarMundo({ teia, tarefas: tarefas ?? [], empresas: empresas ?? [], projetos: frota?.projetos ?? [] }), [teia, tarefas, empresas, frota]);
  // a base das ligações (conexões, execuções do Spider, teia, dossiê): sem log e conexão reais, não há aranha
  const projetosDoMapa = useMemo(() => [...mundo.clusters.values()].flatMap((c) => (c.tipo === 'projeto' && c.slug ? [c.slug] : [])), [mundo]);
  const base = useBaseDasLigacoes({ teia, logs, projetos: projetosDoMapa });
  const reduzir = useMemo(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);

  // ---- estado "vivo" que o laço de desenho lê sem recriar o laço
  const camRef = useRef<Camera>({ x: 0, y: 0, zoom: 0.3 });
  const alvoCamRef = useRef<Camera | null>(null);
  const aranhasRef = useRef<Map<string, Aranha>>(new Map());
  const faiscasRef = useRef<Faisca[]>([]);
  const pulsosRef = useRef<Pulso[]>([]);
  const spritesRef = useRef<Sprites>({ pecasNo: {}, planetas: new Map(), joia: null, estacao: null, placaFrota: null, placaEmpresa: null, placaProjeto: null, corpo: null, nos: {} });
  const inicioRef = useRef(typeof performance !== 'undefined' ? performance.now() : 0);
  const enquadrouRef = useRef(false);
  const enquadrouTudoRef = useRef(false);
  const mexeuRef = useRef(false);
  const vivoRef = useRef({ mundo, selecionado, sobre: sobre?.alvo ?? null, proximo, camadas, status, seguindo, casos, logs, base });
  vivoRef.current = { mundo, selecionado, sobre: sobre?.alvo ?? null, proximo, camadas, status, seguindo, casos, logs, base };
  const nivelRef = useRef(0);
  const detalhes = useMemo(() => {
    const m = new Map<string, DetalheDoNo>();
    for (const t of mundo.tarefas.values()) {
      if (!t.responsavel) continue;
      const d = m.get(t.responsavel) ?? { eventos: 0, erros: 0, execucoes: 0, mensagens: 0, tarefas: [] };
      d.tarefas.push(t.status);
      m.set(t.responsavel, d);
    }
    for (const a of logs?.agentes ?? []) {
      const d = m.get(a.slug) ?? { eventos: 0, erros: 0, execucoes: 0, mensagens: 0, tarefas: [] };
      d.eventos = a.eventos.info + a.eventos.aviso + a.eventos.erro + a.eventos.critico;
      d.erros = a.eventos.erro + a.eventos.critico;
      d.execucoes = a.execucoes.total;
      d.mensagens = a.mensagens;
      m.set(a.slug, d);
    }
    return m;
  }, [mundo, logs]);
  const detalhesRef = useRef(detalhes);
  detalhesRef.current = detalhes;

  // ---- as peças de arte (alfa de verdade, 1024 a 1536 px; carregam sozinhas; sem elas, tudo é desenhado em código)
  useEffect(() => {
    let vivo = true;
    const pega = (arq: string, chave: 'placaFrota' | 'placaEmpresa' | 'placaProjeto' | 'corpo' | 'joia') => void carregarImagem(`${PASTA}/mapa/${arq}.webp`).then((img) => vivo && img && (spritesRef.current[chave] = img));
    pega('placa-frota', 'placaFrota');
    // a joia da tarefa: em código de imediato; a arte do Gemini (tarefa-joia.webp), se existir, assume
    spritesRef.current.joia = criarJoiaEmCodigo();
    pega('tarefa-joia', 'joia');
    // as peças da galáxia que vão no núcleo de cada painel circular
    for (const id of PECAS_DOS_NOS) void carregarImagem(imagemDaPeca(id as IdDaPeca)).then((img) => vivo && img && (spritesRef.current.pecasNo[id] = img));
    void carregarImagem('/painel/galaxia/estacao-spider.webp').then((img) => vivo && img && (spritesRef.current.estacao = img));
    pega('placa-empresa', 'placaEmpresa');
    pega('placa-projeto', 'placaProjeto');
    pega('aranha-corpo', 'corpo');
    (['sol', 'diretor', 'gerente', 'fabrica', 'worker', 'agente'] as const).forEach((c) => {
      const arq = c === 'fabrica' ? 'no-industria' : c === 'agente' ? 'no-diretor' : `no-${c}`;
      void carregarImagem(`${PASTA}/mapa/${arq}.webp`).then((img) => vivo && img && (spritesRef.current.nos[c] = img));
    });
    // as fontes do site (o next/font dá nomes próprios às famílias): lê do CSS para o canvas escrever igual ao resto da tela
    const familia = (variavel: string) => {
      const el = document.createElement('span');
      el.style.fontFamily = `var(${variavel})`;
      document.body.appendChild(el);
      const f = getComputedStyle(el).fontFamily;
      el.remove();
      return f || undefined;
    };
    definirFontes({ display: familia('--font-display'), mono: familia('--font-mono') });
    return () => {
      vivo = false;
    };
  }, []);

  // ---- tamanho do palco
  useEffect(() => {
    const el = palcoRef.current;
    if (!el) return;
    const medir = () => {
      const r = el.getBoundingClientRect();
      setTamanho({ w: Math.round(r.width), h: Math.round(r.height) });
    };
    medir();
    const obs = new ResizeObserver(medir);
    obs.observe(el);
    return () => obs.disconnect();
  }, [cheio]);

  // ---- primeiro enquadramento: o mundo todo
  const verTudo = useCallback(() => {
    if (tamanho.w < 50) return;
    alvoCamRef.current = enquadrarComFolga(mundo.caixa, tamanho.w, tamanho.h);
    setSeguindo(false);
  }, [mundo, tamanho]);
  const verFrota = useCallback(() => {
    if (tamanho.w < 50) return;
    alvoCamRef.current = enquadrarComFolga(mundo.caixaDaFrota, tamanho.w, tamanho.h);
    setSeguindo(false);
  }, [mundo, tamanho]);
  useEffect(() => {
    if (tamanho.w < 50 || mundo.nos.size === 0) return;
    // primeiro a frota; quando as tarefas e empresas chegam, o mundo todo (se a pessoa ainda não mexeu na câmera)
    if (!enquadrouRef.current) {
      enquadrouRef.current = true;
      camRef.current = enquadrarComFolga(mundo.caixa, tamanho.w, tamanho.h);
    }
    if (!enquadrouTudoRef.current && mundo.tarefas.size > 0) {
      enquadrouTudoRef.current = true;
      if (!mexeuRef.current) alvoCamRef.current = enquadrarComFolga(mundo.caixa, tamanho.w, tamanho.h);
    }
  }, [mundo, tamanho]);

  // ---- `/spider?foco=<slug>`: voa até o agente, projeto ou empresa (a galáxia e as outras telas linkam assim)
  const focoAplicado = useRef(false);
  useEffect(() => {
    if (embutida || focoAplicado.current || tamanho.w < 50 || mundo.nos.size === 0 || mundo.tarefas.size === 0) return;
    focoAplicado.current = true;
    const foco = new URLSearchParams(window.location.search).get('foco');
    if (!foco) return;
    const no = [...mundo.nos.values()].find((n) => n.slug === foco);
    const alvo: Alvo | null = no ? { tipo: 'no', id: no.id } : mundo.clusters.has(`projeto:${foco}`) ? { tipo: 'cluster', id: `projeto:${foco}` } : mundo.clusters.has(`empresa:${foco}`) ? { tipo: 'cluster', id: `empresa:${foco}` } : null;
    if (alvo) {
      const q = canvasRef.current?.getBoundingClientRect();
      declararDestino({ x: (q?.left ?? 0) + tamanho.w / 2, y: (q?.top ?? 0) + tamanho.h / 2, r: 46 });
      window.setTimeout(() => voarParaRef.current(alvo), 600);
    }
  }, [mundo, tamanho, embutida]);

  // ---- as aranhas reais: refeitas quando os dados mudam
  useEffect(() => {
    aranhasRef.current = reconciliar(aranhasRef.current, mundo, { logs, casos, base });
  }, [mundo, logs, casos, base]);

  // ---- a narrativa da galáxia: a peça de cada nó e o planeta de cada projeto (os mesmos da galáxia)
  const pecaDoNo = useMemo(() => pecasDosNos(mundo, frota), [mundo, frota]);
  const planetaDosClusters = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of mundo.clusters.values()) {
      if (c.tipo === 'frota') continue;
      const id = planetaDoCluster(c, mundo);
      if (id) m.set(c.id, imagemDaPeca(id));
    }
    return m;
  }, [mundo]);
  const narrativaRef = useRef({ pecaDoNo, planetaDosClusters });
  narrativaRef.current = { pecaDoNo, planetaDosClusters };
  useEffect(() => {
    for (const url of new Set(planetaDosClusters.values())) {
      if (!spritesRef.current.planetas.has(url)) void carregarImagem(url).then((img) => img && spritesRef.current.planetas.set(url, img));
    }
  }, [planetaDosClusters]);

  // ---- obras: o que MUDOU de verdade nos dados (tarefa que avançou ou fechou, nó que ficou preso ou voltou) manda uma aranha ao lugar
  const mundoAnterior = useRef<ReturnType<typeof montarMundo> | null>(null);
  const obrasRef = useRef(new Map<string, ObraEmCurso>());
  useEffect(() => {
    const mudancas = diferencas(mundoAnterior.current, mundo);
    mundoAnterior.current = mundo;
    if (!mudancas.length) return;
    const agora = (performance.now() - inicioRef.current) / 1000;
    for (const [k, o] of obrasRef.current) if (agora - o.t0 > o.dur + 2) obrasRef.current.delete(k);
    const ocupadas = new Set<string>();
    for (const mu of mudancas) {
      const de = mu.tipo === 'tarefa' ? COR_DA_TAREFA[mu.de as keyof typeof COR_DA_TAREFA] : mu.de === 'preso' ? '#f87171' : '#67e8f9';
      const para = mu.tipo === 'tarefa' ? COR_DA_TAREFA[mu.para as keyof typeof COR_DA_TAREFA] : mu.para === 'preso' ? '#f87171' : '#67e8f9';
      obrasRef.current.set(`${mu.tipo}:${mu.id}`, { t0: agora, dur: 9, de, para });
      const todas = [...aranhasRef.current.values()];
      const dona = mu.tipo === 'tarefa' && mu.responsavel ? todas.find((a) => a.slug === mu.responsavel && !ocupadas.has(a.id)) : undefined;
      const aranha = dona ?? aranhasRef.current.get('spider');
      if (aranha && !ocupadas.has(aranha.id) && despachar(aranha, mundo, mu.tipo === 'tarefa' ? { tipo: 'tarefa', id: mu.id } : { tipo: 'no', id: mu.id }, falaDaObra(mu))) ocupadas.add(aranha.id);
    }
    tocarSom('spiderConserta');
  }, [mundo]);

  // ---- rádio: cada transmissão nova vira pulsos e toca o chiado
  const soltar = useCallback((tr: TransmissaoDoMapa) => {
    const agora = (performance.now() - inicioRef.current) / 1000;
    const projeto = tr.origem !== 'vega' ? `cluster:projeto:${tr.origem}` : null;
    pulsosRef.current = [...pulsosRef.current.filter((p) => p.inicio + p.duracao > agora - 1), ...pulsosDaTransmissao(tr.t, agora + 0.5, projeto)];
    tocarSom('spiderRadio');
  }, []);
  const projetosAtivos = useMemo(
    () =>
      [...mundo.clusters.values()]
        .filter((c) => c.tipo === 'projeto' && c.slug && (c.emAndamento > 0 || c.abertas > 0))
        .sort((a, b) => b.emAndamento - a.emAndamento || b.abertas - a.abertas)
        .map((c) => ({ slug: c.slug!, nome: c.nome })),
    [mundo],
  );
  const transmissoes = useRadioDoMapa({ ligada: !!teia, projetos: projetosAtivos, agentes: frota?.agentes ?? [], aoChegar: soltar });

  const ouvir = (tr: TransmissaoDoMapa) => {
    reproducao.current?.parar();
    tocarSom('spiderRadio');
    const falas = tr.t.falas;
    reproducao.current = tocarTransmissao(tr.t, (i) => {
      if (i === null) {
        setFalaNoAr(null);
        tocarSom('spiderRadioFim');
      } else setFalaNoAr({ de: falas[i]?.quem.nome ?? '', texto: falas[i]?.texto ?? '' });
    });
    const agora = (performance.now() - inicioRef.current) / 1000;
    pulsosRef.current = [...pulsosRef.current, ...pulsosDaTransmissao(tr.t, agora, tr.origem !== 'vega' ? `cluster:projeto:${tr.origem}` : null)];
  };
  useEffect(() => () => reproducao.current?.parar(), []);

  // o rádio de um corpo: o boletim em que ele fala (agente, aranha) ou a conversa da rota do projeto (cluster)
  const transmissoesRef = useRef(transmissoes);
  transmissoesRef.current = transmissoes;
  const radioDe = useCallback((alvo: Alvo | null): TransmissaoDoMapa | null => {
    if (!alvo) return null;
    const m = vivoRef.current.mundo;
    const lista = transmissoesRef.current;
    if (alvo.tipo === 'aranha' || alvo.tipo === 'no') {
      const slug = aranhasRef.current.get(alvo.id)?.slug ?? m.nos.get(alvo.id)?.slug;
      return slug ? (lista.find((t) => t.t.falas.some((f) => f.quem.slug === slug)) ?? null) : null;
    }
    if (alvo.tipo === 'cluster') {
      const c = m.clusters.get(alvo.id);
      return c?.slug ? (lista.find((t) => t.origem === c.slug) ?? null) : null;
    }
    return null;
  }, []);
  const ouvirRef = useRef(ouvir);
  ouvirRef.current = ouvir;
  const ultimoRadio = useRef(new Map<string, number>());
  // ao aproximar: o rádio daquele corpo fala (uma vez a cada 5 minutos por conversa)
  useEffect(() => {
    const tr = radioDe(proximo);
    if (!tr) return;
    const agora = Date.now();
    if ((ultimoRadio.current.get(tr.chave) ?? 0) > agora - 5 * 60_000) return;
    ultimoRadio.current.set(tr.chave, agora);
    ouvirRef.current(tr);
  }, [proximo, radioDe, transmissoes]);

  const posicaoDoCorpo = useCallback((slug: string) => {
    const a = [...aranhasRef.current.values()].find((x) => x.slug === slug);
    if (a) return { x: a.x, y: a.y };
    const m = vivoRef.current.mundo;
    if (slug === 'vega' && m.sol) {
      const s = m.nos.get(m.sol);
      if (s) return { x: s.x, y: s.y };
    }
    const n = [...m.nos.values()].find((x) => x.slug === slug);
    if (n) return { x: n.x, y: n.y };
    if (slug.startsWith('cluster:')) {
      const c = m.clusters.get(slug.slice(8));
      if (c) return { x: c.x, y: c.y };
    }
    return null;
  }, []);

  // ---- o laço de desenho e de simulação
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || tamanho.w < 50) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(tamanho.w * dpr);
    canvas.height = Math.round(tamanho.h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let ult = performance.now();
    let visivel = true;
    const io = new IntersectionObserver((e) => (visivel = e[0]?.isIntersecting ?? true), { threshold: 0 });
    if (palcoRef.current) io.observe(palcoRef.current);
    let ultimoZoomUi = 0;
    let ultProximo = 0;

    const quadro = (agora: number) => {
      const dt = Math.min(0.05, (agora - ult) / 1000);
      ult = agora;
      if (!visivel && !reduzir) {
        raf = requestAnimationFrame(quadro);
        return;
      }
      const viv = vivoRef.current;
      // câmera: voo suave até o alvo, ou seguindo a aranha escolhida
      if (viv.seguindo && viv.selecionado?.tipo === 'aranha') {
        const a = aranhasRef.current.get(viv.selecionado.id);
        if (a) alvoCamRef.current = { x: a.x, y: a.y, zoom: Math.max(1.4, camRef.current.zoom) };
      }
      if (alvoCamRef.current) {
        camRef.current = aproximar(camRef.current, alvoCamRef.current, dt, viv.seguindo ? 9 : 5);
        if (camRef.current === alvoCamRef.current && !viv.seguindo) alvoCamRef.current = null;
      }
      // sons de nível de detalhe e leitura do zoom na interface
      const z = camRef.current.zoom;
      const nivel = NIVEIS.filter((n) => z >= n).length;
      if (nivel !== nivelRef.current) {
        tocarSom(nivel > nivelRef.current ? 'spiderZoomEntra' : 'spiderZoomSai');
        nivelRef.current = nivel;
      }
      if (Math.abs(z - ultimoZoomUi) / z > 0.02) {
        ultimoZoomUi = z;
        setZoomUi(z);
      }
      // o corpo que o zoom trouxe para perto do centro (a cada 250 ms)
      if (agora - ultProximo > 250) {
        ultProximo = agora;
        const alvo = alvoNoCentro(viv.mundo, aranhasRef.current.values(), camRef.current, tamanho.w, tamanho.h, viv.camadas.tarefas);
        const chave = (a: Alvo | null) => (a ? `${a.tipo}:${a.id}` : '');
        if (chave(alvo) !== chave(proximoRef.current)) {
          proximoRef.current = alvo;
          setProximo(alvo);
        }
      }
      // aranhas andam
      if (!reduzir) {
        const dados = { logs: viv.logs, casos: viv.casos, base: viv.base };
        for (const a of aranhasRef.current.values()) faiscasRef.current.push(...passoDaAranha(a, viv.mundo, dados, dt));
        faiscasRef.current = faiscasRef.current.filter((f) => {
          f.vida -= dt;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          f.vy += 90 * dt;
          return f.vida > 0;
        });
      }
      const t = (agora - inicioRef.current) / 1000;
      desenharMapa(
        ctx,
        viv.mundo,
        aranhasRef.current.values(),
        faiscasRef.current,
        pulsosRef.current,
        spritesRef.current,
        { camera: camRef.current, w: tamanho.w, h: tamanho.h, t, selecionado: viv.selecionado, sobre: viv.sobre, camadas: viv.camadas, status: viv.status, reduzir, detalhes: detalhesRef.current, proximo: viv.proximo, pecaDoNo: narrativaRef.current.pecaDoNo, planetaDoCluster: narrativaRef.current.planetaDosClusters, obras: obrasRef.current },
        posicaoDoCorpo,
      );
      minimapa(miniRef.current, viv.mundo, aranhasRef.current, camRef.current, tamanho.w, tamanho.h);
      raf = reduzir ? (window.setTimeout(() => (raf = requestAnimationFrame(quadro)), 400) as unknown as number) : requestAnimationFrame(quadro);
    };
    raf = requestAnimationFrame(quadro);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [tamanho, reduzir, posicaoDoCorpo]);

  // ---- ponteiro: arrastar, pinça, roda, clique e passar o mouse
  const ponteiros = useRef(new Map<number, { x: number; y: number }>());
  const arrasto = useRef<{ moveu: boolean; x0: number; y0: number; dist0: number; zoom0: number } | null>(null);

  const noPalco = (e: { clientX: number; clientY: number }) => {
    const r = palcoRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const achar = useCallback(
    (p: { x: number; y: number }): Alvo | null => {
      const cam = camRef.current;
      const viv = vivoRef.current;
      if (viv.camadas.aranhas) {
        let melhor: { id: string; d: number } | null = null;
        for (const a of aranhasRef.current.values()) {
          const s = paraTela(cam, a, tamanho.w, tamanho.h);
          const d = Math.hypot(s.x - p.x, s.y - p.y);
          if (d <= tamanhoDaAranha(a, cam.zoom) * 0.62 && (!melhor || d < melhor.d)) melhor = { id: a.id, d };
        }
        if (melhor) return { tipo: 'aranha', id: melhor.id };
      }
      const mundoP = paraMundo(cam, p, tamanho.w, tamanho.h);
      return alvoSob(viv.mundo, mundoP, 9 / cam.zoom, viv.camadas.tarefas && cam.zoom > 0.3);
    },
    [tamanho],
  );

  const aoApertar = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    mexeuRef.current = true;
    const p = noPalco(e);
    ponteiros.current.set(e.pointerId, p);
    alvoCamRef.current = null;
    setSeguindo(false);
    if (ponteiros.current.size === 1) arrasto.current = { moveu: false, x0: p.x, y0: p.y, dist0: 0, zoom0: camRef.current.zoom };
    else if (ponteiros.current.size === 2) {
      const [a, b] = [...ponteiros.current.values()];
      arrasto.current = { moveu: true, x0: 0, y0: 0, dist0: Math.hypot(a!.x - b!.x, a!.y - b!.y), zoom0: camRef.current.zoom };
    }
  };
  const aoMover = (e: React.PointerEvent) => {
    const p = noPalco(e);
    const antes = ponteiros.current.get(e.pointerId);
    if (antes && ponteiros.current.size === 1 && arrasto.current) {
      const dx = p.x - antes.x;
      const dy = p.y - antes.y;
      if (!arrasto.current.moveu && Math.hypot(p.x - arrasto.current.x0, p.y - arrasto.current.y0) > 4) arrasto.current.moveu = true;
      if (arrasto.current.moveu) camRef.current = arrastar(camRef.current, dx, dy);
      ponteiros.current.set(e.pointerId, p);
      return;
    }
    if (antes && ponteiros.current.size === 2 && arrasto.current) {
      ponteiros.current.set(e.pointerId, p);
      const [a, b] = [...ponteiros.current.values()];
      const dist = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      const meio = { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 };
      const alvoZoom = arrasto.current.zoom0 * (dist / Math.max(20, arrasto.current.dist0));
      camRef.current = zoomEm(camRef.current, alvoZoom / camRef.current.zoom, meio, tamanho.w, tamanho.h);
      return;
    }
    // só passando o mouse
    if (e.pointerType === 'mouse') {
      const alvo = achar(p);
      const atual = vivoRef.current.sobre;
      if ((alvo?.id ?? null) !== (atual?.id ?? null) || alvo?.tipo !== atual?.tipo) {
        if (alvo && (alvo.tipo === 'aranha' || alvo.tipo === 'no')) tocarSom('spiderPairar');
        setSobre(alvo ? { alvo, x: p.x, y: p.y } : null);
      } else if (alvo) setSobre({ alvo, x: p.x, y: p.y });
    }
  };
  const aoSoltar = (e: React.PointerEvent) => {
    const p = noPalco(e);
    const g = arrasto.current;
    ponteiros.current.delete(e.pointerId);
    if (ponteiros.current.size === 0) {
      if (g && !g.moveu) {
        const alvo = achar(p);
        setSelecionado(alvo);
        if (alvo) {
          tocarSom('spiderEscolher');
          const tr = radioDe(alvo);
          if (tr) ouvirRef.current(tr);
        }
      }
      arrasto.current = null;
    }
  };

  // a roda precisa de ouvinte nativo (não passivo) para não rolar a página
  useEffect(() => {
    const el = palcoRef.current;
    if (!el) return;
    const roda = (e: WheelEvent) => {
      e.preventDefault();
      mexeuRef.current = true;
      const r = el.getBoundingClientRect();
      const fator = Math.exp(-e.deltaY * (e.ctrlKey ? 0.012 : 0.0026));
      alvoCamRef.current = null;
      camRef.current = zoomEm(camRef.current, fator, { x: e.clientX - r.left, y: e.clientY - r.top }, r.width, r.height);
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, []);

  const zoomBotao = (fator: number) => {
    const base = alvoCamRef.current ?? camRef.current;
    alvoCamRef.current = zoomEm(base, fator, { x: tamanho.w / 2, y: tamanho.h / 2 }, tamanho.w, tamanho.h);
  };

  const aoTeclar = (e: React.KeyboardEvent) => {
    const passo = 80 / camRef.current.zoom;
    if (e.key === '+' || e.key === '=') zoomBotao(1.5);
    else if (e.key === '-' || e.key === '_') zoomBotao(1 / 1.5);
    else if (e.key === '0') verTudo();
    else if (e.key === 'Escape') {
      if (selecionado) setSelecionado(null);
      else setCheio(false);
    } else if (e.key.startsWith('Arrow')) {
      const c = camRef.current;
      camRef.current = { ...c, x: c.x + (e.key === 'ArrowRight' ? passo : e.key === 'ArrowLeft' ? -passo : 0), y: c.y + (e.key === 'ArrowDown' ? passo : e.key === 'ArrowUp' ? -passo : 0) };
      alvoCamRef.current = null;
    } else return;
    e.preventDefault();
  };

  // ---- voar até alguém
  const voarPara = useCallback(
    (a: Alvo) => {
      setSelecionado(a);
      tocarSom('spiderEscolher');
      if (a.tipo === 'aranha') {
        const ar = aranhasRef.current.get(a.id);
        if (ar) alvoCamRef.current = { x: ar.x, y: ar.y, zoom: 1.8 };
        return;
      }
      if (a.tipo === 'tarefa') {
        const t = mundo.tarefas.get(a.id);
        if (t) alvoCamRef.current = { x: t.x, y: t.y, zoom: 3.4 };
        return;
      }
      const cx = caixaDoAlvo(mundo, a);
      if (cx) alvoCamRef.current = enquadrar(cx, tamanho.w, tamanho.h, 90);
    },
    [mundo, tamanho],
  );

  const voarParaRef = useRef(voarPara);
  voarParaRef.current = voarPara;

  // ---- o ambiente do Universo: o que o /universo lê e comanda (lib/universo/tipos.ts)
  const tamanhoRef = useRef(tamanho);
  tamanhoRef.current = tamanho;
  /** o corpo do dado no mapa: o cluster do projeto, ou o nó do agente (com o raio da área que ele governa, a dos núcleos de processo) */
  const corpoDoDado = useCallback(
    (chave: ChaveDeDado): { x: number; y: number; r: number } | null => {
      const m = vivoRef.current.mundo;
      if (chave.startsWith('projeto:')) {
        const c = m.clusters.get(chave);
        return c ? { x: c.x, y: c.y, r: c.r } : null;
      }
      // a estação do Spider no fim da teia É o Spider do portal (`agente:spider`)
      if (chave === 'agente:spider') return { x: m.estacao.x, y: m.estacao.y, r: m.estacao.r * 1.25 };
      if (chave.startsWith('agente:')) {
        const slug = chave.slice(7);
        const n = [...m.nos.values()].find((x) => x.slug === slug);
        return n ? { x: n.x, y: n.y, r: n.rm * 5 } : null;
      }
      return null;
    },
    [],
  );
  useImperativeHandle(
    ref,
    (): AmbienteHandle => ({
      camera: () => camRef.current,
      aplicarCamera: (c, opts) => {
        mexeuRef.current = true;
        enquadrouRef.current = true;
        enquadrouTudoRef.current = true;
        setSeguindo(false);
        if (opts?.suave) alvoCamRef.current = c;
        else {
          camRef.current = c;
          alvoCamRef.current = null;
        }
      },
      tamanho: () => tamanhoRef.current,
      corpo: (chave) => {
        const b = corpoDoDado(chave);
        if (!b) return null;
        const cam = camRef.current;
        const { w, h } = tamanhoRef.current;
        const p = paraTela(cam, b, w, h);
        return { x: p.x, y: p.y, raio: b.r * cam.zoom };
      },
      cameraDoCorpo: (chave, ocupacao = 0.8) => {
        const b = corpoDoDado(chave);
        const { w, h } = tamanhoRef.current;
        if (!b || w < 50) return null;
        return { x: b.x, y: b.y, zoom: Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, (ocupacao * Math.min(w, h)) / (2 * b.r))) };
      },
      limites: () => ({ min: ZOOM_MIN, max: ZOOM_MAX }),
      cameraDeTudo: () => {
        const { w, h } = tamanhoRef.current;
        return w < 50 || vivoRef.current.mundo.nos.size === 0 ? null : enquadrarComFolga(vivoRef.current.mundo.caixa, w, h);
      },
    }),
    [corpoDoDado],
  );
  const achados = useMemo(() => buscarNoMundo(mundo, busca), [mundo, busca]);
  const alternarCamada = (k: keyof Camadas) => {
    tocarSom('selecao');
    setCamadas((c) => ({ ...c, [k]: !c[k] }));
  };
  const alternarStatus = (s: StatusDeTarefa) => {
    tocarSom('selecao');
    setStatus((atual) => {
      const n = new Set(atual);
      if (n.has(s)) n.delete(s);
      else n.add(s);
      return n.size === 0 ? new Set(TODOS_OS_STATUS) : n;
    });
  };

  const contagem = useMemo(() => {
    const c = new Map<StatusDeTarefa, number>();
    for (const t of mundo.tarefas.values()) c.set(t.status, (c.get(t.status) ?? 0) + 1);
    return c;
  }, [mundo]);
  const empresasN = [...mundo.clusters.values()].filter((c) => c.tipo === 'empresa').length;
  const projetosN = [...mundo.clusters.values()].filter((c) => c.tipo === 'projeto').length;
  const abertas = [...mundo.tarefas.values()].filter((t) => estaAberta(t.status)).length;

  const aranhasLista = [...aranhasRef.current.values()];
  const tipSobre = sobre ? descricaoCurta(sobre.alvo, mundo, aranhasRef.current) : null;
  // o painel de foco: o que está sob o mouse ou, sem mouse, o que o zoom trouxe para perto do centro; some quando o inspetor já mostra o mesmo corpo
  const focoDoCartao = sobre?.alvo ?? proximo;
  const cartaoAlvo = focoDoCartao && !(selecionado && selecionado.tipo === focoDoCartao.tipo && selecionado.id === focoDoCartao.id) ? focoDoCartao : null;

  return (
    <div className={`${estilos.envoltorio} ${cheio ? estilos.cheio : ''} ${embutida ? estilos.embutido : ''}`}>
      {embutida ? null : (
      <div className={estilos.faixa} role="status" aria-live="polite">
        <span>
          <b>{num(empresasN)}</b> empresas
        </span>
        <span>
          <b>{num(projetosN)}</b> projetos
        </span>
        <span>
          <b>{num(mundo.tarefas.size)}</b> tarefas · <b>{num(abertas)}</b> abertas · <b className={estilos.verde}>{num(contagem.get('running') ?? 0)}</b> em execução
          {(contagem.get('blocked') ?? 0) + (contagem.get('failed') ?? 0) > 0 ? <b className={estilos.verm}> · {(contagem.get('blocked') ?? 0) + (contagem.get('failed') ?? 0)} travadas</b> : null}
        </span>
        <span>
          <b>{num(aranhasLista.length)}</b> aranhas ativas
        </span>
        <span>
          <b>{num(mundo.nos.size)}</b> agentes
        </span>
      </div>
      )}

      <div className={estilos.area}>
      <div
        ref={palcoRef}
        className={estilos.palco}
        data-estado={estado}
        tabIndex={0}
        role="application"
        aria-label="Mapa do Spider: empresas, projetos, tarefas, agentes e aranhas. Setas movem, mais e menos dão zoom, zero mostra tudo."
        onKeyDown={aoTeclar}
        onPointerDown={aoApertar}
        onPointerMove={aoMover}
        onPointerUp={aoSoltar}
        onPointerCancel={aoSoltar}
        onPointerLeave={() => setSobre(null)}
        onDoubleClick={(e) => {
          const p = noPalco(e);
          alvoCamRef.current = zoomEm(camRef.current, 2.2, p, tamanho.w, tamanho.h);
        }}
        style={{ cursor: sobre ? 'pointer' : arrasto.current?.moveu ? 'grabbing' : 'grab' }}
      >
        <canvas ref={canvasRef} className={estilos.tela} style={{ width: tamanho.w, height: tamanho.h }} />

        {!limpo ? (
          <>
            <Retratil id="busca" rotulo="Busca e camadas" className={estilos.hudEsq} fechaNoCelular>
              <div className={estilos.busca}>
                <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar tarefa, projeto, empresa ou agente…" aria-label="Buscar no mapa" onKeyDown={(e) => e.stopPropagation()} onKeyUp={(e) => { if (e.key === 'Enter' && achados[0]) { voarPara(achados[0].alvo); setBusca(''); } }} />
                {achados.length > 0 ? (
                  <ul className={estilos.achados}>
                    {achados.map((a) => (
                      <li key={`${a.alvo.tipo}:${a.alvo.id}`}>
                        <button type="button" onClick={() => { voarPara(a.alvo); setBusca(''); }}>
                          <b>{a.titulo}</b>
                          <span>{a.sub}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <div className={estilos.chips} role="group" aria-label="Camadas do mapa">
                {(
                  [
                    ['empresas', 'Empresas'],
                    ['projetos', 'Projetos'],
                    ['tarefas', 'Tarefas'],
                    ['frota', 'Frota'],
                    ['aranhas', 'Aranhas'],
                    ['estradas', 'Estradas'],
                    ['radio', 'Rádio'],
                    ['nomes', 'Nomes'],
                  ] as [keyof Camadas, string][]
                ).map(([k, nome]) => (
                  <button key={k} type="button" className={estilos.chip} data-ligada={camadas[k]} aria-pressed={camadas[k]} onClick={() => alternarCamada(k)}>
                    {nome}
                  </button>
                ))}
              </div>
            </Retratil>

            <Retratil id="zoom" rotulo="Zoom" className={estilos.hudDir}>
              <button type="button" onClick={() => zoomBotao(1.6)} aria-label="Aproximar" disabled={zoomUi >= ZOOM_MAX - 0.01}>
                +
              </button>
              <output className={estilos.zoomNum} aria-label="Zoom atual">
                ×{zoomUi < 1 ? zoomUi.toFixed(2).replace('.', ',') : zoomUi.toFixed(1).replace('.', ',')}
              </output>
              <button type="button" onClick={() => zoomBotao(1 / 1.6)} aria-label="Afastar" disabled={zoomUi <= ZOOM_MIN + 0.002}>
                −
              </button>
              <button type="button" className={estilos.pequeno} onClick={verTudo} title="Mostrar o mapa inteiro (0)">
                Tudo
              </button>
              <button type="button" className={estilos.pequeno} onClick={verFrota} title="Ir para a frota de agentes">
                Frota
              </button>
              {embutida ? null : (
              <button type="button" className={estilos.pequeno} onClick={() => setCheio((v) => !v)} aria-pressed={cheio} title="Tela cheia (Esc fecha)">
                {cheio ? 'Sair' : 'Cheia'}
              </button>
              )}
            </Retratil>

            <Retratil id="situacao" rotulo="Situação e legenda" className={estilos.hudBaixo} fechaNoCelular>
              <button type="button" className={estilos.legendaBotao} onClick={() => setLegenda((v) => !v)} aria-expanded={legenda}>
                {legenda ? 'Esconder legenda' : 'Legenda'}
              </button>
              {legenda ? (
                <div className={estilos.legenda}>
                  <p>
                    <i style={{ background: '#eaf3ff' }} /> Empresa · cluster grande
                  </p>
                  <p>
                    <i style={{ background: '#aeb9ca' }} /> Projeto · cluster dentro da empresa
                  </p>
                  <p>
                    <i style={{ background: COR_DA_CAMADA.diretor }} /> Agente da frota (joia por camada); de perto, os anéis mostram eventos, execuções e mensagens dos logs e cada satélite é uma tarefa dele
                  </p>
                  <p>
                    <i style={{ background: '#eaf3ff', borderRadius: 3 }} /> Aranha: um agente com atividade nos logs; o Spider é a prata
                  </p>
                  <p>Cada bolinha é uma tarefa; a aranha anda do agente ao projeto e à tarefa dele.</p>
                </div>
              ) : null}
              <div className={estilos.chips} role="group" aria-label="Situação das tarefas">
                {TODOS_OS_STATUS.map((s) => (
                  <button key={s} type="button" className={estilos.chip} data-ligada={status.has(s)} aria-pressed={status.has(s)} onClick={() => alternarStatus(s)} style={{ ['--cor' as string]: COR_DA_TAREFA[s] }}>
                    <i style={{ background: COR_DA_TAREFA[s] }} />
                    {NOME_DO_STATUS_DE_TAREFA[s]} <span>{contagem.get(s) ?? 0}</span>
                  </button>
                ))}
              </div>
            </Retratil>

            <Retratil id="mini" rotulo="Minimapa" className={estilos.miniCaixa} fechaNoCelular>
              <canvas
                ref={miniRef}
                className={estilos.mini}
                width={176}
                height={120}
                aria-label="Minimapa: clique para ir a um ponto"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  const r = e.currentTarget.getBoundingClientRect();
                  const c = mundo.caixa;
                  const lw = c.x1 - c.x0;
                  const lh = c.y1 - c.y0;
                  const k = Math.min(176 / lw, 120 / lh) * 0.92;
                  const x = (e.clientX - r.left - 88) / k + (c.x0 + c.x1) / 2;
                  const y = (e.clientY - r.top - 60) / k + (c.y0 + c.y1) / 2;
                  alvoCamRef.current = { x, y, zoom: Math.max(camRef.current.zoom, 0.12) };
                }}
              />
            </Retratil>
          </>
        ) : null}

        <button
          type="button"
          className={estilos.limpo}
          onClick={(e) => {
            e.stopPropagation();
            setLimpo((v) => {
              lembrar('limpo', !v);
              return !v;
            });
          }}
          onPointerDown={(e) => e.stopPropagation()}
          aria-pressed={limpo}
        >
          {limpo ? 'Mostrar controles' : 'Ocultar controles'}
        </button>

        {cartaoAlvo ? <CartaoDeFoco alvo={cartaoAlvo} mundo={mundo} aranhas={aranhasRef.current} detalhes={detalhes} transmissao={radioDe(cartaoAlvo)} aoOuvir={ouvir} /> : null}

        {tipSobre && sobre && !cartaoAlvo ? (
          <div className={estilos.dica} style={{ left: Math.min(sobre.x + 16, Math.max(0, tamanho.w - 260)), top: Math.min(sobre.y + 16, Math.max(0, tamanho.h - 90)) }} role="tooltip">
            <strong>{tipSobre.titulo}</strong>
            <span>{tipSobre.linha}</span>
          </div>
        ) : null}

        {falaNoAr ? (
          <div className={estilos.legendaDeRadio} role="status" aria-live="polite">
            <b>{falaNoAr.de}</b> {falaNoAr.texto}
          </div>
        ) : null}

        {!teia ? <p className={estilos.lendo}>Lendo o mapa…</p> : null}
      </div>

      {selecionado ? (
        <Inspetor
          alvo={selecionado}
          mundo={mundo}
          aranhas={aranhasRef.current}
          frota={frota}
          teia={teia}
          reduzir={reduzir}
          logs={logs}
          casos={casos}
          base={base}
          transmissoes={transmissoes}
          seguindo={seguindo}
          aoFechar={() => {
            setSelecionado(null);
            setSeguindo(false);
          }}
          aoVoar={voarPara}
          aoSeguir={() => setSeguindo((v) => !v)}
          aoFalar={aoFalarCom}
          aoOuvir={ouvir}
          corpoDeSaida={(a) => {
            // o corpo que viaja: a estação no lugar em que está na tela agora
            const centro = a.tipo === 'estacao' ? mundo.estacao : null;
            if (!centro) return undefined;
            const q = canvasRef.current?.getBoundingClientRect();
            const s = paraTela(camRef.current, centro, tamanho.w, tamanho.h);
            return { x: s.x + (q?.left ?? 0), y: s.y + (q?.top ?? 0), r: Math.max(18, Math.min(120, centro.r * camRef.current.zoom)), cor: [90, 230, 255], imagem: '/painel/galaxia/estacao-spider.webp' };
          }}
          aoViajarPara={aoViajarPara}
        />
      ) : null}
      </div>

      {embutida ? null : <RadioDoMapa lista={transmissoes} aoOuvir={ouvir} aoVoar={voarPara} mundo={mundo} />}
    </div>
  );
});

function CartaoDeFoco({ alvo, mundo, aranhas, detalhes, transmissao, aoOuvir }: { alvo: Alvo; mundo: ReturnType<typeof montarMundo>; aranhas: Map<string, Aranha>; detalhes: ReadonlyMap<string, DetalheDoNo>; transmissao: TransmissaoDoMapa | null; aoOuvir: (t: TransmissaoDoMapa) => void }) {
  const d = descricaoCurta(alvo, mundo, aranhas);
  if (!d) return null;
  const ar = alvo.tipo === 'aranha' ? aranhas.get(alvo.id) : null;
  const slug = ar?.slug ?? (alvo.tipo === 'no' ? mundo.nos.get(alvo.id)?.slug : undefined);
  const det = slug ? detalhes.get(slug) : undefined;
  return (
    <aside className={estilos.cartaoFoco} onPointerDown={(e) => e.stopPropagation()} aria-live="polite">
      <header>
        <strong>{d.titulo}</strong>
        <span>{d.linha}</span>
      </header>
      {det ? (
        <p className={estilos.cartaoNumeros}>
          {det.tarefas.filter((x) => x !== 'done' && x !== 'canceled').length} tarefas · {det.eventos} eventos{det.erros ? ` (${det.erros} com erro)` : ''} · {det.execucoes} execuções · {det.mensagens} mensagens
        </p>
      ) : null}
      {ar && ar.linhas.length > 1 ? <p className={estilos.cartaoLog}>{ar.linhas[1]}</p> : null}
      {transmissao ? (
        <div className={estilos.cartaoRadio}>
          <button type="button" onClick={() => aoOuvir(transmissao)} aria-label="Ouvir o rádio de novo">
            ▶
          </button>
          <ul>
            {transmissao.t.falas.slice(0, 3).map((f, i) => (
              <li key={i}>
                <b>{f.quem.nome}</b> {f.texto}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  );
}

function descricaoCurta(a: Alvo, m: ReturnType<typeof montarMundo>, aranhas: Map<string, Aranha>): { titulo: string; linha: string } | null {
  if (a.tipo === 'estacao') return { titulo: 'Estação do Spider', linha: 'o fim da teia · clique para informações, conversa e viagem' };
  if (a.tipo === 'aranha') {
    const ar = aranhas.get(a.id);
    return ar ? { titulo: ar.mestre ? 'Spider' : ar.nome, linha: ar.fazendo } : null;
  }
  if (a.tipo === 'no') {
    const n = m.nos.get(a.id);
    return n ? { titulo: n.nome, linha: `${n.camada} · ${n.saude === 'preso' ? 'preso' : n.status}` } : null;
  }
  if (a.tipo === 'tarefa') {
    const t = m.tarefas.get(a.id);
    return t ? { titulo: t.titulo, linha: `${NOME_DO_STATUS_DE_TAREFA[t.status]}${t.status === 'running' ? ` · ${t.progresso}%` : ''}${t.responsavel ? ` · ${t.responsavel}` : ''}` } : null;
  }
  const c = m.clusters.get(a.id);
  return c ? { titulo: c.nome, linha: `${c.tarefas} tarefas · ${c.abertas} abertas · ${c.emAndamento} em execução` } : null;
}

function minimapa(canvas: HTMLCanvasElement | null, m: ReturnType<typeof montarMundo>, aranhas: Map<string, Aranha>, cam: Camera, w: number, h: number) {
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const c = m.caixa;
  const k = Math.min(W / Math.max(1, c.x1 - c.x0), H / Math.max(1, c.y1 - c.y0)) * 0.92;
  const X = (x: number) => (x - (c.x0 + c.x1) / 2) * k + W / 2;
  const Y = (y: number) => (y - (c.y0 + c.y1) / 2) * k + H / 2;
  for (const cl of m.clusters.values()) {
    ctx.beginPath();
    ctx.arc(X(cl.x), Y(cl.y), Math.max(1.5, cl.r * k), 0, Math.PI * 2);
    ctx.fillStyle = cl.tipo === 'frota' ? 'rgba(192,132,252,0.18)' : cl.tipo === 'empresa' ? 'rgba(234,243,255,0.12)' : 'rgba(174,185,202,0.22)';
    ctx.fill();
  }
  for (const a of aranhas.values()) {
    ctx.fillStyle = a.mestre ? '#eaf3ff' : a.saude === 'preso' ? '#f87171' : '#67e8f9';
    ctx.fillRect(X(a.x) - 1.5, Y(a.y) - 1.5, 3, 3);
  }
  const a = paraMundo(cam, { x: 0, y: 0 }, w, h);
  const b = paraMundo(cam, { x: w, y: h }, w, h);
  ctx.strokeStyle = 'rgba(234,243,255,0.9)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(X(a.x), Y(a.y), (b.x - a.x) * k, (b.y - a.y) * k);
}

// ---------------------------------------------------------------- inspetor

function Inspetor({
  alvo,
  mundo,
  aranhas,
  frota,
  teia,
  reduzir,
  logs,
  casos,
  base,
  transmissoes,
  seguindo,
  aoFechar,
  aoVoar,
  aoSeguir,
  aoFalar,
  aoOuvir,
  corpoDeSaida,
  aoViajarPara,
}: {
  alvo: Alvo;
  mundo: ReturnType<typeof montarMundo>;
  aranhas: Map<string, Aranha>;
  frota: Frota | null;
  teia: Teia | null;
  reduzir: boolean;
  logs: LogsDoSpider | null;
  casos: CasoDoSpider[] | null;
  base: BaseDasLigacoes;
  transmissoes: TransmissaoDoMapa[];
  seguindo: boolean;
  aoFechar: () => void;
  aoVoar: (a: Alvo) => void;
  aoSeguir: () => void;
  aoFalar?: (slug: string) => void;
  aoOuvir: (t: TransmissaoDoMapa) => void;
  corpoDeSaida?: (a: Alvo) => CorpoViajante | undefined;
  aoViajarPara?: (chave: ChaveDeDado) => void;
}) {
  const planetas = useMemo(() => {
    try {
      return frota ? montarGalaxia(frota).flatMap((x) => x.planetas) : [];
    } catch {
      return [];
    }
  }, [frota]);
  // no /universo o botão viaja pelo portal do dado (o mesmo agente ou projeto); fora dele, é a viagem de página para a galáxia
  const naGalaxia = (chave: string | null, dado?: ChaveDeDado, corpo?: CorpoViajante) => (aoViajarPara && dado ? aoViajarPara(dado) : void viajar({ de: 'spider', para: 'galaxia', foco: chave, corpo }));
  const nomeDoSlug = (slug: string | null) => (slug ? ([...mundo.nos.values()].find((n) => n.slug === slug)?.nome ?? slug) : 'sem responsável');
  const idDoSlug = (slug: string) => [...mundo.nos.values()].find((n) => n.slug === slug)?.id ?? null;
  let corpo: React.ReactNode = null;
  let titulo = '';
  let sub = '';

  if (alvo.tipo === 'estacao') {
    titulo = 'Estação do Spider';
    sub = 'O fim da teia';
    const abertos = (casos ?? []).filter((c) => c.estado !== 'resolvido');
    const presos = [...mundo.nos.values()].filter((n) => n.saude === 'preso').length;
    const falar = () => falarComAgente({ slug: 'spider', nome: 'Spider', tipo: 'other', papel: null, onde: 'api', ref: null, bot: null, projeto: null });
    const rondaEm = teia?.ronda?.em ?? null;
    corpo = (
      <>
        <p className={estilos.texto}>
          Daqui o Spider interconecta os agentes, lê os logs que cada Diretor manda, pede os que faltam, vigia erro e eficiência e conserta o que o código conserta. Os fios que chegam aqui são as empresas e a frota; o que o código não resolve vira conversa com o agente de API Claude.
        </p>
        <dl className={estilos.fatos}>
          <div>
            <dt>Ronda da VPS</dt>
            <dd>{rondaEm ? haQuanto(rondaEm) : 'ainda não rodou'}</dd>
          </div>
          <div>
            <dt>Ciclo da API</dt>
            <dd>{teia?.cicloEm ? haQuanto(teia.cicloEm) : '—'}</dd>
          </div>
          <div>
            <dt>Casos abertos</dt>
            <dd>{abertos.length}</dd>
          </div>
          <div>
            <dt>Nós presos</dt>
            <dd>{presos}</dd>
          </div>
          <div>
            <dt>Aranhas ativas</dt>
            <dd>{aranhas.size}</dd>
          </div>
          <div>
            <dt>Estado da teia</dt>
            <dd>{teia ? (teia.estado === 'tecendo' ? 'tecendo' : teia.estado === 'atencao' ? 'atenção' : 'alerta') : '—'}</dd>
          </div>
        </dl>
        {abertos.length > 0 ? (
          <>
            <h4>Casos abertos agora</h4>
            <ul className={estilos.log}>
              {abertos.slice(0, 4).map((x) => (
                <li key={x.chave}>{x.detalhe || x.check}</li>
              ))}
            </ul>
          </>
        ) : null}
        <div className={estilos.acoes}>
          <button type="button" onClick={falar}>
            Falar com a Spider
          </button>
          <button type="button" onClick={() => naGalaxia('spider', 'agente:spider', corpoDeSaida?.(alvo))}>
            Viajar para a galáxia
          </button>
        </div>
      </>
    );
  } else if (alvo.tipo === 'aranha' || alvo.tipo === 'no') {
    const ar = aranhas.get(alvo.id);
    const no = alvo.tipo === 'no' ? mundo.nos.get(alvo.id) : mundo.nos.get(alvo.id);
    const slug = ar?.mestre ? 'spider' : (no?.slug ?? ar?.slug ?? '');
    titulo = ar?.mestre ? 'Spider' : (no?.nome ?? ar?.nome ?? '');
    sub = ar ? (ar.mestre ? 'Aranha mestre · ronda onde há caso aberto' : ar.caso ? `Aranha do Spider · ${VERBO_DA_ACAO[ar.acao ?? 'inspecionar']} · caso ${ar.caso.gravidade}` : `Aranha de ${no?.camada ?? ar.camada}`) : `Agente · ${no?.camada}`;
    // a aranha de caso fora da estação: "Ver na galáxia" leva ao corpo onde ela age lá (o mesmo caso, a mesma aranha)
    const alvoDoCasoNaGalaxia = ar?.caso && !ar.encerrada ? (ar.caso.alvo.tipo === 'agente' || ar.caso.alvo.tipo === 'projeto' ? ar.caso.alvo.slug : 'spider') : null;
    const minhas = slug && slug !== 'spider' ? tarefasDoAgente(mundo, slug) : [];
    const ag = frota?.agentes.find((a) => a.slug === slug);
    const ra = transmissoes.find((t) => t.t.falas.some((f) => f.quem.slug === slug));
    const logsDoAgente = logs?.agentes.find((a) => a.slug === slug);
    // o que foi reorganizado (gerenciado da Claude Platform, Atlas, conta do Grok): estado vivo com o porquê, último log e conexão
    const selo = no || ag ? seloVivoDoAgente({ slug, nome: no?.nome ?? ag?.nome ?? slug, tipo: ag?.tipo ?? '', status: no?.status ?? ag?.status ?? 'offline', onde: ag?.onde ?? null, conta: ag?.conta ?? null }, base) : null;
    corpo = (
      <>
        {ar ? (
          <p className={estilos.fazendo}>
            <i className={estilos.pontoVivo} /> {ar.fazendo}
          </p>
        ) : null}
        <dl className={estilos.fatos}>
          <div>
            <dt>Estado</dt>
            <dd>{no ? (no.saude === 'preso' ? 'preso' : no.status) : '—'}</dd>
          </div>
          <div>
            <dt>Último sinal</dt>
            <dd>{no?.ultimoSinal ? haQuanto(no.ultimoSinal) : '—'}</dd>
          </div>
          <div>
            <dt>Tarefas dele</dt>
            <dd>{minhas.length} abertas</dd>
          </div>
          {logsDoAgente ? (
            <div>
              <dt>Nos logs</dt>
              <dd>
                {logsDoAgente.eventos.info + logsDoAgente.eventos.aviso + logsDoAgente.eventos.erro + logsDoAgente.eventos.critico} eventos · {logsDoAgente.execucoes.total} execuções
              </dd>
            </div>
          ) : null}
        </dl>
        {selo ? (
          <>
            <h4>Estado vivo</h4>
            <p className={estilos.texto} data-testid="selo-vivo" data-estado={selo.estado}>
              <b>{selo.rotulo}</b> · {selo.porque}
            </p>
            {selo.ultimo ? (
              <p className={estilos.texto}>
                <b>{selo.ultimo.em ? haQuanto(selo.ultimo.em) : 'sem hora'}</b> · {NOME_DA_FONTE[selo.ultimo.fonte]}: {selo.ultimo.texto}
              </p>
            ) : null}
            {selo.conexao ? (
              <p className={estilos.texto}>
                <a href={selo.conexao.href}>{selo.conexao.rotulo}</a>
                {selo.conexao.estado ? ` (${selo.conexao.estado})` : ''} · {selo.conexao.porque}
              </p>
            ) : null}
          </>
        ) : null}
        {ar?.ligacao ? (
          <>
            <h4>O que ela é e por quê</h4>
            <p className={estilos.texto}>{ar.ligacao.oQueE}</p>
            <h4>Último log</h4>
            <ul className={estilos.log} data-testid="aranha-log">
              {ar.ligacao.logs.slice(0, 3).map((l, i) => (
                <li key={i}>
                  <b>{l.em ? haQuanto(l.em) : 'sem hora'}</b> · {NOME_DA_FONTE[l.fonte]}: {l.texto}
                </li>
              ))}
            </ul>
            <h4>Conexão</h4>
            <p className={estilos.texto} data-testid="aranha-conexao">
              <a href={ar.ligacao.conexao.href}>{ar.ligacao.conexao.rotulo}</a>
              {ar.ligacao.conexao.estado ? ` (${ar.ligacao.conexao.estado})` : ''} · {ar.ligacao.conexao.porque}
            </p>
            <h4>Próximo passo</h4>
            <p className={estilos.texto}>{ar.ligacao.proximo}</p>
          </>
        ) : ar && ar.linhas.length > 0 ? (
          <>
            <h4>Log real</h4>
            <ul className={estilos.log}>
              {ar.linhas.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ul>
          </>
        ) : null}
        {ag?.execucao?.resumo ? (
          <>
            <h4>Execução atual</h4>
            <p className={estilos.texto}>{ag.execucao.resumo}</p>
          </>
        ) : null}
        {minhas.length > 0 ? (
          <>
            <h4>Tarefas abertas</h4>
            <ul className={estilos.lista}>
              {minhas.slice(0, 8).map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => aoVoar({ tipo: 'tarefa', id: t.id })}>
                    <i style={{ background: COR_DA_TAREFA[t.status] }} />
                    <span>{t.titulo}</span>
                    <em>{NOME_DO_STATUS_DE_TAREFA[t.status]}</em>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <div className={estilos.acoes}>
          {ar ? (
            <button type="button" onClick={aoSeguir} aria-pressed={seguindo}>
              {seguindo ? 'Parar de seguir' : 'Seguir a aranha'}
            </button>
          ) : null}
          {slug && slug !== 'spider' && idDoSlug(slug) ? (
            <button type="button" onClick={() => aoVoar({ tipo: 'no', id: idDoSlug(slug)! })}>
              Ir ao nó
            </button>
          ) : null}
          {ra ? (
            <button type="button" onClick={() => aoOuvir(ra)}>
              Ouvir o rádio
            </button>
          ) : null}
          {aoFalar && slug && slug !== 'spider' ? (
            <button type="button" onClick={() => aoFalar(slug)}>
              Falar com ele
            </button>
          ) : null}
          <button
            type="button"
            onClick={() =>
              alvoDoCasoNaGalaxia
                ? naGalaxia(alvoDoCasoNaGalaxia, ar?.caso?.alvo.tipo === 'projeto' ? (`projeto:${alvoDoCasoNaGalaxia}` as ChaveDeDado) : (`agente:${alvoDoCasoNaGalaxia}` as ChaveDeDado))
                : naGalaxia(ag?.projeto?.slug ?? null, slug ? (`agente:${slug}` as ChaveDeDado) : undefined)
            }
          >
            Ver na galáxia
          </button>
        </div>
      </>
    );
  } else if (alvo.tipo === 'tarefa') {
    const t = mundo.tarefas.get(alvo.id);
    if (t) {
      titulo = t.titulo;
      sub = `Tarefa · ${NOME_DO_STATUS_DE_TAREFA[t.status]}`;
      const cl = mundo.clusters.get(t.cluster);
      corpo = (
        <>
          <div className={estilos.barra} aria-label={`Progresso ${t.progresso}%`}>
            <i style={{ width: `${t.progresso}%`, background: COR_DA_TAREFA[t.status] }} />
          </div>
          <dl className={estilos.fatos}>
            <div>
              <dt>Progresso</dt>
              <dd>{t.progresso}%</dd>
            </div>
            <div>
              <dt>Prioridade</dt>
              <dd>P{t.prioridade}</dd>
            </div>
            <div>
              <dt>Responsável</dt>
              <dd>{nomeDoSlug(t.responsavel)}</dd>
            </div>
            <div>
              <dt>Atualizada</dt>
              <dd>{t.atualizadoEm ? haQuanto(t.atualizadoEm) : '—'}</dd>
            </div>
          </dl>
          <div className={estilos.acoes}>
            {t.responsavel && idDoSlug(t.responsavel) ? (
              <button type="button" onClick={() => aoVoar({ tipo: 'no', id: idDoSlug(t.responsavel!)! })}>
                Ir ao responsável
              </button>
            ) : null}
            {cl ? (
              <button type="button" onClick={() => aoVoar({ tipo: 'cluster', id: cl.id })}>
                Ver o projeto
              </button>
            ) : null}
          </div>
        </>
      );
    }
  } else {
    const c = mundo.clusters.get(alvo.id);
    if (c) {
      titulo = c.nome;
      sub = c.tipo === 'empresa' ? 'Empresa' : c.tipo === 'projeto' ? 'Projeto' : 'Frota';
      const ts = [...mundo.tarefas.values()].filter((t) => (c.tipo === 'empresa' ? c.filhos.includes(t.cluster) : t.cluster === c.id));
      const por = new Map<StatusDeTarefa, number>();
      for (const t of ts) por.set(t.status, (por.get(t.status) ?? 0) + 1);
      const casosDoProjeto = (casos ?? []).filter((x) => x.estado !== 'resolvido' && c.slug && (x.alvo ?? '').includes(c.slug));
      const ra = transmissoes.find((t) => t.origem === c.slug);
      const planeta = c.tipo === 'projeto' ? planetas.find((x) => x.chave === c.slug) : undefined;
      corpo = (
        <>
          <dl className={estilos.fatos}>
            <div>
              <dt>Tarefas</dt>
              <dd>
                {c.tarefas} · {c.abertas} abertas
              </dd>
            </div>
            <div>
              <dt>Em execução</dt>
              <dd>{c.emAndamento}</dd>
            </div>
            <div>
              <dt>Travadas</dt>
              <dd>{c.bloqueadas}</dd>
            </div>
            {c.tipo === 'empresa' ? (
              <div>
                <dt>Projetos</dt>
                <dd>{c.filhos.length}</dd>
              </div>
            ) : null}
          </dl>
          <div className={estilos.empilhada} aria-label="Tarefas por situação">
            {TODOS_OS_STATUS.filter((s) => por.get(s)).map((s) => (
              <i key={s} style={{ flex: por.get(s), background: COR_DA_TAREFA[s] }} title={`${NOME_DO_STATUS_DE_TAREFA[s]}: ${por.get(s)}`} />
            ))}
          </div>
          {c.tipo === 'empresa' ? (
            <ul className={estilos.lista}>
              {c.filhos.map((id) => {
                const p = mundo.clusters.get(id);
                return p ? (
                  <li key={id}>
                    <button type="button" onClick={() => aoVoar({ tipo: 'cluster', id })}>
                      <span>{p.nome}</span>
                      <em>
                        {p.abertas}/{p.tarefas}
                      </em>
                    </button>
                  </li>
                ) : null;
              })}
            </ul>
          ) : null}
          {casosDoProjeto.length > 0 ? (
            <>
              <h4>Casos do Spider</h4>
              <ul className={estilos.log}>
                {casosDoProjeto.slice(0, 4).map((x) => (
                  <li key={x.chave}>{x.detalhe || x.check}</li>
                ))}
              </ul>
            </>
          ) : null}
          {planeta ? (
            <>
              <h4>Na galáxia</h4>
              <p className={estilos.texto}>
                {planeta.forma === 'estacao' ? 'Estação' : 'Planeta'} {planeta.nome}: {planeta.porque}
              </p>
            </>
          ) : null}
          <div className={estilos.acoes}>
            {ra ? (
              <button type="button" onClick={() => aoOuvir(ra)}>
                Ouvir o rádio da rota
              </button>
            ) : null}
            <button type="button" onClick={() => naGalaxia(c.slug && c.tipo === 'projeto' ? c.slug : null, c.slug && c.tipo === 'projeto' ? (`projeto:${c.slug}` as ChaveDeDado) : undefined)}>
              Ver na galáxia
            </button>
          </div>
        </>
      );
    }
  }

  return (
    <aside className={estilos.inspetor} aria-label="Detalhes">
      <header>
        <div>
          <span>{sub}</span>
          <h3>{titulo}</h3>
        </div>
        <button type="button" onClick={aoFechar} aria-label="Fechar detalhes">
          ×
        </button>
      </header>
      {corpo}
    </aside>
  );
}

// ---------------------------------------------------------------- rádio

function RadioDoMapa({ lista, aoOuvir, aoVoar, mundo }: { lista: TransmissaoDoMapa[]; aoOuvir: (t: TransmissaoDoMapa) => void; aoVoar: (a: Alvo) => void; mundo: ReturnType<typeof montarMundo> }) {
  if (!lista.length) return <p className={estilos.radioVazio}>Rádio: nenhuma transmissão nova ainda. Quando o Grok gravar o próximo boletim, os pulsos saem das aranhas que falam.</p>;
  return (
    <section className={estilos.radio} aria-label="Rádio entre as aranhas">
      <Retratil id="radio" rotulo="Rádio entre as aranhas" estatico>
      <ul>
        {lista.slice(0, 6).map((tr) => {
          const cl = mundo.clusters.get(`projeto:${tr.origem}`);
          return (
            <li key={tr.chave}>
              <button type="button" className={estilos.ouvir} onClick={() => aoOuvir(tr)} aria-label={`Ouvir ${tr.rotulo}`}>
                ▶
              </button>
              <div>
                <b>{tr.rotulo}</b>
                <span>{tr.t.resumo}</span>
                <em>{tr.t.falas.map((f) => f.quem.nome).filter((n, i, a) => a.indexOf(n) === i).join(' ↔ ')}</em>
              </div>
              {cl ? (
                <button type="button" className={estilos.ir} onClick={() => aoVoar({ tipo: 'cluster', id: cl.id })}>
                  Ver
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
      </Retratil>
    </section>
  );
}
