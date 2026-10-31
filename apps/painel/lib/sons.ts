// Sons da plataforma (pedido do Gabriel, 2026-10-28): fliperama clássico (chip de onda quadrada: moeda, seleção,
// power-up, laser) misturado com viagem espacial (hiperespaço, sonar, brilho e eco), sintetizados na hora com Web
// Audio, sem arquivo, e anúncios de luta falados pela voz do navegador ("YOU WIN", "PERFECT", "K.O."). Nada é
// gravação de jogo: são composições e vozes sintetizadas no estilo. Ligados por padrão, com mudo e volume no Vega.
// O navegador só libera áudio depois do primeiro gesto; antes disso, ficam mudos.
import { temVoz, tocarVoz } from './voz-gravada';

export type SomDaPlataforma =
  | 'clique' // botão, link, aba
  | 'dobra' // troca de tela (salto no hiperespaço)
  | 'abrir' // gaveta, diálogo, painel do Vega
  | 'fechar'
  | 'enviar' // mensagem ao Vega
  | 'resposta' // o Vega respondeu
  | 'sucesso' // aviso verde, negócio salvo, tarefa feita
  | 'erro' // aviso vermelho
  | 'encaixe' // cartão solto numa coluna da esteira
  | 'moeda' // ficha no fliperama: lead novo, conversa nova
  | 'selecao' // aba, filtro, segmento (cursor de menu)
  | 'powerup' // o Vega concluiu algo
  | 'laser' // apagar, desfazer, recusar
  | 'agarrar' // pegou um cartão para arrastar
  | 'hiperespaco' // salto longo (abertura de seção)
  | 'sonar' // evento ao vivo importante chegando
  | 'ouvir' // o microfone abriu: o Vega está ouvindo
  | 'ouvido' // o microfone fechou
  // galáxia (a frota como espaço: chip de fliperama + viagem interestelar)
  | 'zoomEntra' // a câmera se aproxima
  | 'zoomSai' // a câmera se afasta
  | 'aproximar' // foco num planeta: a nave desce até a órbita dele
  | 'afastar' // solta o foco: volta para a vista do sistema
  | 'atracar' // clique numa estação, lua ou worker: acoplagem antes de abrir a conversa
  | 'naveParte' // uma rota ganhou tráfego: nave saindo da estação do Vega
  | 'cargaEntregue' // um worker acabou de entregar: a carga chega na estação
  // cada corpo da galáxia tem a voz dele quando se passa por cima de perto (zoom)
  | 'pairarPlaneta' // acorde grave e largo, atmosfera
  | 'pairarBatalha' // pulsação funda do reator da estação de batalha
  | 'pairarVega' // sino de cristal da estação do Vega
  | 'pairarEstacao' // bipes de console do bot de tarefa
  | 'pairarSatelite' // ping de telemetria do satélite do agente
  | 'pairarWorker' // zumbido de asa e servo do drone
  // CRM agêntico (C2i)
  | 'acaoVega' // uma ação do Vega saiu (follow-up, roteiro, proposta): arpejo subindo com rastro
  | 'radar' // o radar do CRM achou algo parado ou vencido: dois pings com alerta grave
  | 'carimbo' // a ficha da empresa foi salva: batida seca e brilho curto
  // Edwin, o gravador de bordo (fita, latão e relé)
  | 'edwinRec' // a fita engata e a gravação começa: clack, giro curto e bipe quente
  | 'edwinParar' // a fita solta: giro descendo e clack
  | 'edwinFita' // a cápsula parte: giro rápido da fita e um tilintar de latão
  | 'edwinSelo' // blocos aprovados: relé duplo e selo de latão
  // Spider, a aranha mecânica da teia (metal frio, fio de luz e solda)
  | 'spiderTece' // fio sendo puxado: arpejo curto e suave descendo
  | 'spiderConserta' // solda: rajada de bipes agudos e ruído curto
  | 'spiderAlerta' // dois pings graves com cauda
  | 'spiderPairar' // servo baixo e tique de vidro ao passar num nó
  // mapa do Spider: zoom, rádio entre as aranhas e escolha de um corpo
  | 'spiderZoomEntra' // servo subindo: a câmera se aproxima
  | 'spiderZoomSai' // servo descendo: a câmera se afasta
  | 'spiderRadio' // chiado de rádio e bipe de abertura: uma aranha chamou outra
  | 'spiderRadioFim' // bipe de fecho do rádio (roger)
  | 'spiderEscolher' // tique de vidro agudo e pouso grave: um corpo foi escolhido no mapa
  // viagem entre ambientes e páginas (lib/viagem)
  | 'viagemParte' // o reator carrega: varredura subindo até o salto
  | 'viagemCruza' // dentro do túnel: rajada larga e grave de vento estelar
  | 'viagemChega' // sai da dobra: varredura descendo e acorde de pouso
  | 'ambienteGalaxia' // chegada na galáxia: pad largo e aberto, com eco longo
  | 'ambienteSpider' // chegada no mapa do Spider: metal frio, fio de luz e pings de vidro
  | 'ambienteUniverso' // chegada no universo: pad profundo com quinta aberta
  | 'hudAbre' // o HUD de ambientes abre: dois cliques subindo
  | 'hudFecha' // o HUD recolhe: dois cliques descendo
  // chegada em cada área da plataforma (trilha e animações, 31/10): uma assinatura curta por vibe, dita junto com a voz de bordo
  | 'chegadaComercial' // groove quente: baixo redondo e dois estalos de conga
  | 'chegadaComando' // ponte de nave: pulso de coração e dois pings de radar
  | 'chegadaVega' // harpa de cristal subindo, com eco longo
  | 'chegadaConversa' // marimba: duas notas amigas
  | 'chegadaFrota' // oficina: tique de relógio e piano de brinquedo
  | 'chegadaServidor' // sala dos servidores: zumbido de ventoinha e tique digital
  | 'chegadaTurno' // motorik: quatro batidas e uma nota brilhante
  | 'chegadaLedger' // noir: baixo de contrabaixo e estalo de dedos
  | 'chegadaArquivo' // fita: acorde de harmônio com ruído de fita
  | 'faixaNova'; // a trilha trocou de faixa: brilho curto de cristal

const CHAVE = 'sintetica:sons';
const CHAVE_DO_VOLUME = 'sintetica:sons:volume';
const BASE = 0.07;
let VOLUME = BASE;
let contexto: AudioContext | null = null;
let ultimoClique = 0;

export function sonsLigados(): boolean {
  try {
    return localStorage.getItem(CHAVE) !== 'off';
  } catch {
    return true;
  }
}

export function definirSons(ligados: boolean): void {
  try {
    localStorage.setItem(CHAVE, ligados ? 'on' : 'off');
  } catch {
    // armazenamento bloqueado: vale só nesta tela
  }
  window.dispatchEvent(new CustomEvent('sintetica:sons-mudaram'));
}

/** Volume de 0 a 1 (padrão 0,7), guardado no aparelho. */
export function volumeDosSons(): number {
  try {
    const v = Number(localStorage.getItem(CHAVE_DO_VOLUME));
    return Number.isFinite(v) && localStorage.getItem(CHAVE_DO_VOLUME) !== null ? Math.max(0, Math.min(1, v)) : 0.7;
  } catch {
    return 0.7;
  }
}

export function definirVolume(v: number): void {
  try {
    localStorage.setItem(CHAVE_DO_VOLUME, String(Math.max(0, Math.min(1, v))));
  } catch {
    // vale só nesta tela
  }
  window.dispatchEvent(new CustomEvent('sintetica:sons-mudaram'));
}

/** O contexto de áudio da plataforma (null com os sons desligados ou antes do primeiro gesto). Usado pelo ambiente da galáxia. */
export function contextoDeAudio(): AudioContext | null {
  return obterContexto();
}

/** Volume dos efeitos já calibrado (para quem compõe em cima do mesmo contexto). */
export function volumeBase(): number {
  return VOLUME;
}

function obterContexto(): AudioContext | null {
  if (typeof window === 'undefined' || !sonsLigados()) return null;
  VOLUME = BASE * (volumeDosSons() / 0.7);
  const ativo = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  if (ativo && !ativo.hasBeenActive) return null;
  try {
    contexto ??= new AudioContext();
    if (contexto.state === 'suspended') void contexto.resume();
    return contexto;
  } catch {
    return null;
  }
}

/** Saída com eco curto (o "espaço"): o som original segue direto e uma cópia volta atenuada algumas vezes. */
function saidaComEco(ctx: AudioContext, atraso: number, retorno: number): AudioNode {
  const entrada = ctx.createGain();
  const eco = ctx.createDelay(1);
  eco.delayTime.value = atraso;
  const volta = ctx.createGain();
  volta.gain.value = retorno;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 3200;
  entrada.connect(ctx.destination);
  entrada.connect(eco);
  eco.connect(filtro).connect(volta).connect(eco);
  volta.connect(ctx.destination);
  return entrada;
}

function tom(
  ctx: AudioContext,
  destino: AudioNode,
  o: { f: number; f2?: number; t: number; dur: number; tipo?: OscillatorType; vol?: number },
): void {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = o.tipo ?? 'square';
  osc.frequency.setValueAtTime(o.f, o.t);
  if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, o.t + o.dur);
  const v = VOLUME * (o.vol ?? 1);
  g.gain.setValueAtTime(0.0001, o.t);
  g.gain.exponentialRampToValueAtTime(v, o.t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, o.t + o.dur);
  osc.connect(g).connect(destino);
  osc.start(o.t);
  osc.stop(o.t + o.dur + 0.03);
}

/** Ruído filtrado com varredura (o "vento" de um salto). */
function sopro(ctx: AudioContext, destino: AudioNode, t: number, dur: number, de: number, para: number, vol: number): void {
  const n = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, n, ctx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) dados[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / n);
  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.Q.value = 6;
  filtro.frequency.setValueAtTime(de, t);
  filtro.frequency.exponentialRampToValueAtTime(para, t + dur);
  const g = ctx.createGain();
  g.gain.value = VOLUME * vol;
  fonte.connect(filtro).connect(g).connect(destino);
  fonte.start(t);
}

/** O que cada som agenda (exportado para teste). */
export function compor(ctx: AudioContext, som: SomDaPlataforma): void {
  const t = ctx.currentTime + 0.005;
  switch (som) {
    case 'clique': {
      tom(ctx, ctx.destination, { f: 1760, f2: 2349, t, dur: 0.045, vol: 0.5 });
      return;
    }
    case 'dobra': {
      const s = saidaComEco(ctx, 0.11, 0.35);
      sopro(ctx, s, t, 0.42, 300, 4200, 1.6);
      tom(ctx, s, { f: 220, f2: 1760, t, dur: 0.32, tipo: 'sine', vol: 0.8 });
      tom(ctx, s, { f: 2637, t: t + 0.3, dur: 0.2, tipo: 'triangle', vol: 0.5 });
      return;
    }
    case 'abrir': {
      const s = saidaComEco(ctx, 0.08, 0.3);
      tom(ctx, s, { f: 523.25, t, dur: 0.06, vol: 0.6 });
      tom(ctx, s, { f: 783.99, t: t + 0.05, dur: 0.06, vol: 0.6 });
      tom(ctx, s, { f: 1568, t: t + 0.1, dur: 0.18, tipo: 'sine', vol: 0.6 });
      return;
    }
    case 'fechar': {
      tom(ctx, ctx.destination, { f: 1046.5, f2: 392, t, dur: 0.12, vol: 0.5 });
      return;
    }
    case 'enviar': {
      const s = saidaComEco(ctx, 0.07, 0.3);
      [880, 1174.66, 1567.98].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.035, dur: 0.05, vol: 0.55 }));
      sopro(ctx, s, t + 0.05, 0.22, 900, 6000, 0.8);
      return;
    }
    case 'resposta': {
      const s = saidaComEco(ctx, 0.14, 0.4);
      tom(ctx, s, { f: 1318.5, t, dur: 0.08, vol: 0.6 });
      tom(ctx, s, { f: 1975.5, t: t + 0.07, dur: 0.32, tipo: 'sine', vol: 0.7 });
      tom(ctx, s, { f: 2637, t: t + 0.07, dur: 0.32, tipo: 'triangle', vol: 0.35 });
      return;
    }
    case 'sucesso': {
      const s = saidaComEco(ctx, 0.1, 0.3);
      [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.05, dur: 0.08, vol: 0.55 }));
      tom(ctx, s, { f: 2637, t: t + 0.22, dur: 0.3, tipo: 'sine', vol: 0.4 });
      return;
    }
    case 'erro': {
      tom(ctx, ctx.destination, { f: 311.13, f2: 155.56, t, dur: 0.18, vol: 0.7 });
      tom(ctx, ctx.destination, { f: 233.08, f2: 116.54, t: t + 0.14, dur: 0.24, vol: 0.7 });
      return;
    }
    case 'encaixe': {
      const s = saidaComEco(ctx, 0.06, 0.25);
      tom(ctx, s, { f: 196, f2: 98, t, dur: 0.08, tipo: 'triangle', vol: 1 });
      tom(ctx, s, { f: 1567.98, t: t + 0.02, dur: 0.1, vol: 0.45 });
      return;
    }
    case 'moeda': {
      // ficha caindo no fliperama: duas notas quadradas, a segunda segura
      tom(ctx, ctx.destination, { f: 987.77, t, dur: 0.07, vol: 0.7 });
      tom(ctx, ctx.destination, { f: 1318.5, t: t + 0.07, dur: 0.38, vol: 0.7 });
      return;
    }
    case 'selecao': {
      tom(ctx, ctx.destination, { f: 1174.66, t, dur: 0.035, vol: 0.45 });
      tom(ctx, ctx.destination, { f: 1567.98, t: t + 0.035, dur: 0.05, vol: 0.45 });
      return;
    }
    case 'powerup': {
      const s = saidaComEco(ctx, 0.09, 0.3);
      for (let i = 0; i < 10; i++) tom(ctx, s, { f: 392 * Math.pow(2, i / 6), t: t + i * 0.028, dur: 0.05, vol: 0.5 });
      tom(ctx, s, { f: 3135.96, t: t + 0.3, dur: 0.35, tipo: 'sine', vol: 0.35 });
      return;
    }
    case 'laser': {
      tom(ctx, ctx.destination, { f: 1800, f2: 120, t, dur: 0.22, tipo: 'sawtooth', vol: 0.45 });
      return;
    }
    case 'agarrar': {
      sopro(ctx, ctx.destination, t, 0.12, 2500, 600, 0.9);
      tom(ctx, ctx.destination, { f: 440, f2: 660, t, dur: 0.06, tipo: 'triangle', vol: 0.5 });
      return;
    }
    case 'hiperespaco': {
      const s = saidaComEco(ctx, 0.16, 0.45);
      sopro(ctx, s, t, 0.9, 120, 6500, 2);
      tom(ctx, s, { f: 55, f2: 880, t, dur: 0.85, tipo: 'sawtooth', vol: 0.35 });
      [1046.5, 1567.98, 2093].forEach((f, i) => tom(ctx, s, { f, t: t + 0.7 + i * 0.06, dur: 0.25, tipo: 'sine', vol: 0.4 }));
      return;
    }
    case 'viagemParte': {
      const s = saidaComEco(ctx, 0.13, 0.4);
      sopro(ctx, s, t, 0.8, 90, 5200, 1.7);
      tom(ctx, s, { f: 48, f2: 620, t, dur: 0.8, tipo: 'sawtooth', vol: 0.3 });
      tom(ctx, s, { f: 220, f2: 1760, t: t + 0.1, dur: 0.7, tipo: 'sine', vol: 0.5 });
      return;
    }
    case 'viagemCruza': {
      const s = saidaComEco(ctx, 0.2, 0.5);
      sopro(ctx, s, t, 1.1, 700, 260, 1.5);
      tom(ctx, s, { f: 62, f2: 55, t, dur: 1.1, tipo: 'triangle', vol: 0.35 });
      return;
    }
    case 'viagemChega': {
      const s = saidaComEco(ctx, 0.18, 0.5);
      sopro(ctx, s, t, 0.7, 5200, 220, 1.5);
      tom(ctx, s, { f: 1480, f2: 110, t, dur: 0.65, tipo: 'sine', vol: 0.4 });
      [523.25, 783.99, 1046.5].forEach((f, i) => tom(ctx, s, { f, t: t + 0.55 + i * 0.07, dur: 0.5, tipo: 'sine', vol: 0.4 }));
      return;
    }
    case 'ambienteGalaxia': {
      const s = saidaComEco(ctx, 0.34, 0.55);
      [130.81, 196, 293.66, 392].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.12, dur: 1.9, tipo: 'sine', vol: 0.3 }));
      return;
    }
    case 'ambienteSpider': {
      const s = saidaComEco(ctx, 0.22, 0.45);
      tom(ctx, s, { f: 82.41, t, dur: 1.4, tipo: 'triangle', vol: 0.35 });
      [2093, 3135.96, 2637].forEach((f, i) => tom(ctx, s, { f, t: t + 0.15 + i * 0.18, dur: 0.22, tipo: 'sine', vol: 0.3 }));
      return;
    }
    case 'ambienteUniverso': {
      const s = saidaComEco(ctx, 0.4, 0.6);
      [65.41, 98, 196, 293.66, 440].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.1, dur: 2.2, tipo: 'sine', vol: 0.27 }));
      return;
    }
    case 'hudAbre': {
      tom(ctx, ctx.destination, { f: 1318.5, t, dur: 0.05, vol: 0.4 });
      tom(ctx, ctx.destination, { f: 1976, t: t + 0.06, dur: 0.07, vol: 0.4 });
      return;
    }
    case 'hudFecha': {
      tom(ctx, ctx.destination, { f: 1976, t, dur: 0.05, vol: 0.4 });
      tom(ctx, ctx.destination, { f: 1318.5, t: t + 0.06, dur: 0.07, vol: 0.4 });
      return;
    }
    case 'chegadaComercial': {
      tom(ctx, ctx.destination, { f: 110, f2: 98, t, dur: 0.32, tipo: 'sine', vol: 1 });
      tom(ctx, ctx.destination, { f: 880, f2: 520, t: t + 0.18, dur: 0.07, tipo: 'triangle', vol: 0.5 });
      tom(ctx, ctx.destination, { f: 1040, f2: 620, t: t + 0.3, dur: 0.07, tipo: 'triangle', vol: 0.5 });
      tom(ctx, ctx.destination, { f: 659.25, t: t + 0.42, dur: 0.3, tipo: 'sine', vol: 0.4 });
      return;
    }
    case 'chegadaComando': {
      const s = saidaComEco(ctx, 0.24, 0.35);
      tom(ctx, ctx.destination, { f: 62, f2: 48, t, dur: 0.2, tipo: 'sine', vol: 1 });
      tom(ctx, ctx.destination, { f: 62, f2: 48, t: t + 0.26, dur: 0.2, tipo: 'sine', vol: 0.8 });
      tom(ctx, s, { f: 1568, t: t + 0.55, dur: 0.12, tipo: 'sine', vol: 0.5 });
      tom(ctx, s, { f: 2093, t: t + 0.7, dur: 0.12, tipo: 'sine', vol: 0.4 });
      return;
    }
    case 'chegadaVega': {
      const s = saidaComEco(ctx, 0.3, 0.55);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.09, dur: 0.9, tipo: 'sine', vol: 0.4 }));
      return;
    }
    case 'chegadaConversa': {
      tom(ctx, ctx.destination, { f: 392, f2: 380, t, dur: 0.22, tipo: 'sine', vol: 0.7 });
      tom(ctx, ctx.destination, { f: 523.25, f2: 510, t: t + 0.14, dur: 0.3, tipo: 'sine', vol: 0.7 });
      tom(ctx, ctx.destination, { f: 1568, t: t + 0.14, dur: 0.05, tipo: 'triangle', vol: 0.25 });
      return;
    }
    case 'chegadaFrota': {
      tom(ctx, ctx.destination, { f: 3000, t, dur: 0.025, vol: 0.4 });
      tom(ctx, ctx.destination, { f: 3000, t: t + 0.1, dur: 0.025, vol: 0.3 });
      [784, 988, 1175, 1568].forEach((f, i) => tom(ctx, ctx.destination, { f, t: t + 0.22 + i * 0.08, dur: 0.12, tipo: 'triangle', vol: 0.45 }));
      return;
    }
    case 'chegadaServidor': {
      sopro(ctx, ctx.destination, t, 0.7, 300, 900, 0.35);
      tom(ctx, ctx.destination, { f: 4200, t: t + 0.3, dur: 0.02, vol: 0.3 });
      tom(ctx, ctx.destination, { f: 3300, t: t + 0.4, dur: 0.02, vol: 0.3 });
      tom(ctx, ctx.destination, { f: 2500, t: t + 0.5, dur: 0.02, vol: 0.3 });
      return;
    }
    case 'chegadaTurno': {
      [0, 0.12, 0.24, 0.36].forEach((d) => tom(ctx, ctx.destination, { f: 150, f2: 90, t: t + d, dur: 0.08, tipo: 'sine', vol: 0.8 }));
      tom(ctx, ctx.destination, { f: 880, t: t + 0.48, dur: 0.35, tipo: 'sawtooth', vol: 0.18 });
      return;
    }
    case 'chegadaLedger': {
      const s = saidaComEco(ctx, 0.18, 0.3);
      tom(ctx, s, { f: 98, f2: 92, t, dur: 0.45, tipo: 'triangle', vol: 0.9 });
      sopro(ctx, ctx.destination, t + 0.35, 0.05, 5200, 3000, 0.4);
      sopro(ctx, ctx.destination, t + 0.5, 0.05, 5200, 3000, 0.4);
      return;
    }
    case 'chegadaArquivo': {
      sopro(ctx, ctx.destination, t, 0.9, 6000, 2500, 0.18);
      const s = saidaComEco(ctx, 0.28, 0.45);
      [220, 277.18, 329.63, 440].forEach((f, i) => tom(ctx, s, { f: f * (1 + i * 0.002), t: t + i * 0.05, dur: 1.1, tipo: 'sawtooth', vol: 0.1 }));
      return;
    }
    case 'faixaNova': {
      const s = saidaComEco(ctx, 0.22, 0.4);
      [1568, 2093, 2637].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.07, dur: 0.35, tipo: 'sine', vol: 0.22 }));
      return;
    }
    case 'sonar': {
      const s = saidaComEco(ctx, 0.28, 0.5);
      tom(ctx, s, { f: 1480, t, dur: 0.5, tipo: 'sine', vol: 0.8 });
      return;
    }
    case 'ouvir': {
      // sonar subindo em duas notas: o ouvido do Vega abre
      const s = saidaComEco(ctx, 0.12, 0.35);
      tom(ctx, s, { f: 740, t, dur: 0.09, tipo: 'sine', vol: 0.7 });
      tom(ctx, s, { f: 1108.73, f2: 1480, t: t + 0.08, dur: 0.22, tipo: 'sine', vol: 0.7 });
      return;
    }
    case 'zoomEntra': {
      sopro(ctx, ctx.destination, t, 0.22, 500, 2600, 0.7);
      tom(ctx, ctx.destination, { f: 660, f2: 990, t, dur: 0.12, tipo: 'triangle', vol: 0.35 });
      return;
    }
    case 'zoomSai': {
      sopro(ctx, ctx.destination, t, 0.22, 2600, 500, 0.7);
      tom(ctx, ctx.destination, { f: 990, f2: 660, t, dur: 0.12, tipo: 'triangle', vol: 0.35 });
      return;
    }
    case 'aproximar': {
      // propulsor descendo até a órbita e o bipe de chegada (dois chips)
      const s = saidaComEco(ctx, 0.14, 0.4);
      sopro(ctx, s, t, 0.7, 4200, 380, 1.4);
      tom(ctx, s, { f: 1760, f2: 220, t, dur: 0.6, tipo: 'sine', vol: 0.45 });
      tom(ctx, s, { f: 1318.5, t: t + 0.62, dur: 0.06, vol: 0.5 });
      tom(ctx, s, { f: 1760, t: t + 0.69, dur: 0.14, vol: 0.5 });
      return;
    }
    case 'afastar': {
      const s = saidaComEco(ctx, 0.12, 0.35);
      sopro(ctx, s, t, 0.55, 380, 4200, 1.2);
      tom(ctx, s, { f: 220, f2: 1320, t, dur: 0.5, tipo: 'sine', vol: 0.4 });
      return;
    }
    case 'atracar': {
      // trava de acoplagem: dois estalos graves e o sinal de conexão
      tom(ctx, ctx.destination, { f: 140, f2: 70, t, dur: 0.07, tipo: 'triangle', vol: 1 });
      tom(ctx, ctx.destination, { f: 120, f2: 60, t: t + 0.09, dur: 0.07, tipo: 'triangle', vol: 1 });
      const s = saidaComEco(ctx, 0.09, 0.3);
      tom(ctx, s, { f: 987.77, t: t + 0.18, dur: 0.05, vol: 0.45 });
      tom(ctx, s, { f: 1479.98, t: t + 0.23, dur: 0.12, tipo: 'sine', vol: 0.5 });
      return;
    }
    case 'naveParte': {
      const s = saidaComEco(ctx, 0.18, 0.45);
      sopro(ctx, s, t, 1.1, 260, 3200, 1.1);
      tom(ctx, s, { f: 98, f2: 392, t, dur: 1, tipo: 'sawtooth', vol: 0.18 });
      return;
    }
    case 'cargaEntregue': {
      // a carga encaixa na estação: baque curto e o arpejo de ficha
      tom(ctx, ctx.destination, { f: 180, f2: 90, t, dur: 0.08, tipo: 'triangle', vol: 0.9 });
      const s = saidaComEco(ctx, 0.1, 0.3);
      [783.99, 1046.5, 1567.98].forEach((f, i) => tom(ctx, s, { f, t: t + 0.08 + i * 0.05, dur: 0.07, vol: 0.45 }));
      return;
    }
    case 'pairarPlaneta': {
      const s = saidaComEco(ctx, 0.22, 0.45);
      [110, 164.81, 220].forEach((f) => tom(ctx, s, { f, t, dur: 0.9, tipo: 'sine', vol: 0.4 }));
      sopro(ctx, s, t, 0.9, 200, 900, 0.35);
      return;
    }
    case 'pairarBatalha': {
      tom(ctx, ctx.destination, { f: 55, f2: 41, t, dur: 0.5, tipo: 'sawtooth', vol: 0.45 });
      tom(ctx, ctx.destination, { f: 82.4, t: t + 0.12, dur: 0.3, tipo: 'triangle', vol: 0.5 });
      return;
    }
    case 'pairarVega': {
      const s = saidaComEco(ctx, 0.2, 0.5);
      tom(ctx, s, { f: 2093, t, dur: 0.45, tipo: 'sine', vol: 0.35 });
      tom(ctx, s, { f: 3135.96, t: t + 0.04, dur: 0.4, tipo: 'sine', vol: 0.2 });
      return;
    }
    case 'pairarEstacao': {
      [1318.5, 1567.98, 1174.66].forEach((f, i) => tom(ctx, ctx.destination, { f, t: t + i * 0.06, dur: 0.04, vol: 0.32 }));
      return;
    }
    case 'pairarSatelite': {
      const s = saidaComEco(ctx, 0.16, 0.4);
      tom(ctx, s, { f: 1760, f2: 1975.5, t, dur: 0.12, tipo: 'sine', vol: 0.4 });
      return;
    }
    case 'pairarWorker': {
      tom(ctx, ctx.destination, { f: 180, f2: 240, t, dur: 0.18, tipo: 'sawtooth', vol: 0.18 });
      tom(ctx, ctx.destination, { f: 900, f2: 1400, t: t + 0.05, dur: 0.07, vol: 0.3 });
      return;
    }
    case 'acaoVega': {
      const s = saidaComEco(ctx, 0.12, 0.38);
      sopro(ctx, s, t, 0.28, 600, 5200, 0.9);
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.045, dur: 0.09, tipo: 'triangle', vol: 0.55 }));
      tom(ctx, s, { f: 2093, f2: 2637, t: t + 0.24, dur: 0.3, tipo: 'sine', vol: 0.4 });
      return;
    }
    case 'radar': {
      const s = saidaComEco(ctx, 0.22, 0.45);
      tom(ctx, s, { f: 1760, t, dur: 0.18, tipo: 'sine', vol: 0.7 });
      tom(ctx, s, { f: 1760, t: t + 0.26, dur: 0.18, tipo: 'sine', vol: 0.55 });
      tom(ctx, ctx.destination, { f: 220, f2: 196, t: t + 0.02, dur: 0.32, tipo: 'triangle', vol: 0.6 });
      return;
    }
    case 'carimbo': {
      tom(ctx, ctx.destination, { f: 140, f2: 70, t, dur: 0.09, tipo: 'triangle', vol: 1 });
      sopro(ctx, ctx.destination, t, 0.06, 1800, 400, 0.7);
      const s = saidaComEco(ctx, 0.08, 0.3);
      tom(ctx, s, { f: 1975.5, t: t + 0.08, dur: 0.16, tipo: 'sine', vol: 0.45 });
      return;
    }
    case 'edwinRec': {
      tom(ctx, ctx.destination, { f: 110, f2: 55, t, dur: 0.06, tipo: 'triangle', vol: 1 }); // clack da tecla
      sopro(ctx, ctx.destination, t + 0.03, 0.22, 500, 2200, 0.5); // a fita engatando
      const s = saidaComEco(ctx, 0.07, 0.25);
      tom(ctx, s, { f: 880, t: t + 0.2, dur: 0.07, tipo: 'sine', vol: 0.7 });
      tom(ctx, s, { f: 1318.5, t: t + 0.27, dur: 0.14, tipo: 'sine', vol: 0.6 });
      return;
    }
    case 'edwinParar': {
      sopro(ctx, ctx.destination, t, 0.2, 2200, 400, 0.45); // o giro caindo
      tom(ctx, ctx.destination, { f: 1318.5, f2: 659.25, t, dur: 0.16, tipo: 'sine', vol: 0.5 });
      tom(ctx, ctx.destination, { f: 120, f2: 60, t: t + 0.18, dur: 0.07, tipo: 'triangle', vol: 1 }); // clack
      return;
    }
    case 'edwinFita': {
      sopro(ctx, ctx.destination, t, 0.38, 700, 3600, 0.55); // a fita girando rápido
      const s = saidaComEco(ctx, 0.09, 0.3);
      tom(ctx, s, { f: 1760, t: t + 0.32, dur: 0.06, tipo: 'sine', vol: 0.5 });
      tom(ctx, s, { f: 2349.3, t: t + 0.38, dur: 0.1, tipo: 'sine', vol: 0.45 });
      tom(ctx, s, { f: 2793, t: t + 0.46, dur: 0.18, tipo: 'sine', vol: 0.4 });
      return;
    }
    case 'edwinSelo': {
      tom(ctx, ctx.destination, { f: 150, f2: 90, t, dur: 0.05, tipo: 'square', vol: 0.8 }); // relé 1
      tom(ctx, ctx.destination, { f: 170, f2: 100, t: t + 0.07, dur: 0.05, tipo: 'square', vol: 0.8 }); // relé 2
      const s = saidaComEco(ctx, 0.08, 0.3);
      tom(ctx, s, { f: 1046.5, t: t + 0.14, dur: 0.1, tipo: 'sine', vol: 0.6 });
      tom(ctx, s, { f: 1568, t: t + 0.22, dur: 0.22, tipo: 'sine', vol: 0.55 });
      return;
    }
    case 'spiderTece': {
      const s = saidaComEco(ctx, 0.1, 0.3);
      [880, 784, 659.25, 523.25].forEach((f, i) => tom(ctx, s, { f, t: t + i * 0.07, dur: 0.16, tipo: 'triangle', vol: 0.7 }));
      return;
    }
    case 'spiderConserta': {
      for (let i = 0; i < 9; i++) tom(ctx, ctx.destination, { f: 1800 + (i % 3) * 400, t: t + i * 0.045, dur: 0.05, vol: 0.45 });
      sopro(ctx, ctx.destination, t, 0.45, 3500, 7000, 0.6);
      return;
    }
    case 'spiderAlerta': {
      const s = saidaComEco(ctx, 0.2, 0.4);
      tom(ctx, s, { f: 196, f2: 170, t, dur: 0.5, tipo: 'sine', vol: 1 });
      tom(ctx, s, { f: 165, f2: 140, t: t + 0.28, dur: 0.7, tipo: 'sine', vol: 1 });
      return;
    }
    case 'spiderPairar': {
      tom(ctx, ctx.destination, { f: 110, f2: 150, t, dur: 0.22, tipo: 'sawtooth', vol: 0.3 });
      tom(ctx, ctx.destination, { f: 2600, t: t + 0.08, dur: 0.04, vol: 0.3 });
      return;
    }
    case 'spiderZoomEntra': {
      tom(ctx, ctx.destination, { f: 140, f2: 260, t, dur: 0.16, tipo: 'sawtooth', vol: 0.22 });
      tom(ctx, ctx.destination, { f: 1900, f2: 2500, t: t + 0.05, dur: 0.05, tipo: 'sine', vol: 0.22 });
      return;
    }
    case 'spiderZoomSai': {
      tom(ctx, ctx.destination, { f: 260, f2: 140, t, dur: 0.16, tipo: 'sawtooth', vol: 0.22 });
      tom(ctx, ctx.destination, { f: 2500, f2: 1700, t: t + 0.05, dur: 0.05, tipo: 'sine', vol: 0.2 });
      return;
    }
    case 'spiderRadio': {
      sopro(ctx, ctx.destination, t, 0.22, 1800, 5200, 0.55);
      tom(ctx, ctx.destination, { f: 1320, t: t + 0.24, dur: 0.07, tipo: 'sine', vol: 0.6 });
      tom(ctx, ctx.destination, { f: 1760, t: t + 0.33, dur: 0.07, tipo: 'sine', vol: 0.6 });
      return;
    }
    case 'spiderRadioFim': {
      tom(ctx, ctx.destination, { f: 1760, t, dur: 0.06, tipo: 'sine', vol: 0.5 });
      sopro(ctx, ctx.destination, t + 0.05, 0.14, 4200, 1500, 0.4);
      return;
    }
    case 'spiderEscolher': {
      tom(ctx, ctx.destination, { f: 3100, t, dur: 0.04, vol: 0.3 });
      tom(ctx, ctx.destination, { f: 330, f2: 262, t: t + 0.04, dur: 0.14, tipo: 'triangle', vol: 0.5 });
      return;
    }
    case 'ouvido': {
      // o mesmo sonar descendo, curto: o ouvido fecha
      tom(ctx, ctx.destination, { f: 1480, f2: 880, t, dur: 0.12, tipo: 'sine', vol: 0.6 });
      tom(ctx, ctx.destination, { f: 659.25, t: t + 0.1, dur: 0.08, tipo: 'triangle', vol: 0.45 });
      return;
    }
  }
}

export function tocarSom(som: SomDaPlataforma): boolean {
  if (som === 'clique') {
    const agora = Date.now();
    if (agora - ultimoClique < 70) return false; // rajada de cliques: um som só
    ultimoClique = agora;
  }
  const ctx = obterContexto();
  if (!ctx) return false;
  try {
    compor(ctx, som);
    return true;
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------- anúncios de luta (voz sintetizada)

export type Anuncio = 'avancou' | 'recuou' | 'ganhou' | 'perdeu' | 'novo';

/** O que cada lance da esteira anuncia: texto falado e o som que vem junto (exportado para teste). */
export const ANUNCIOS: Record<Anuncio, { fala: string; som: SomDaPlataforma }> = {
  avancou: { fala: 'You win!', som: 'powerup' },
  recuou: { fala: 'Round two. Fight!', som: 'laser' },
  ganhou: { fala: 'Perfect!', som: 'moeda' },
  perdeu: { fala: 'K. O.', som: 'erro' },
  novo: { fala: 'Here comes a new challenger!', som: 'moeda' },
};

/** Lance da esteira: avançar de etapa, voltar, fechar ganho ou perdido (exportado para teste). */
export function anuncioDoMovimento(etapas: readonly string[], de: string, para: string, resultado: string): Anuncio | null {
  if (para === 'closed' && de !== 'closed') return resultado === 'lost' ? 'perdeu' : 'ganhou';
  const a = etapas.indexOf(de);
  const b = etapas.indexOf(para);
  if (a < 0 || b < 0 || a === b) return null;
  return b > a ? 'avancou' : 'recuou';
}

function falar(texto: string): void {
  try {
    const voz = window.speechSynthesis;
    if (!voz) return;
    voz.cancel();
    const fala = new SpeechSynthesisUtterance(texto);
    const ingles = voz.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
    const grave = ingles.find((v) => /male|david|daniel|fred|alex|guy|george/i.test(v.name)) ?? ingles[0];
    if (grave) fala.voice = grave;
    fala.lang = grave?.lang ?? 'en-US';
    fala.pitch = 0.35; // grave, de anunciador de fliperama
    fala.rate = 0.85;
    fala.volume = Math.min(1, volumeDosSons() + 0.2);
    voz.speak(fala);
  } catch {
    // sem voz neste navegador: fica o som
  }
}

/** Toca o som do lance e, logo depois, o anúncio falado. */
export function anunciar(anuncio: Anuncio): boolean {
  const a = ANUNCIOS[anuncio];
  const tocou = tocarSom(a.som);
  if (!tocou) return false;
  // a voz gravada (Gemini TTS, anunciador grave) tem prioridade; sem ela, a voz sintetizada do navegador
  setTimeout(() => {
    if (!(temVoz(`anuncio-${anuncio}`) && tocarVoz(`anuncio-${anuncio}`, Math.min(1, volumeDosSons() + 0.2)))) falar(a.fala);
  }, 220);
  return true;
}

/** Fala de bordo de um evento real (id de lib/vozes-geradas.json). Sem a voz gerada, fica só o som. */
export function dizerDeBordo(id: string): boolean {
  if (!sonsLigados() || !temVoz(id)) return false;
  return tocarVoz(id, Math.min(1, volumeDosSons() + 0.15));
}

/** Para as telas pedirem um som sem importar este módulo direto (ex.: a esteira ao soltar um cartão). */
export function pedirSom(som: SomDaPlataforma): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<SomDaPlataforma>('sintetica:som', { detail: som }));
}

// ---------------------------------------------------------------- zumbido da aproximação de um portal

const LIMIAR_DO_ZUMBIDO = 0.05;
let zumbido: { osc: OscillatorNode; ganho: GainNode } | null = null;

/** Frequência e ganho do zumbido para um progresso de 0 a 1 (exportado para teste). Abaixo de 0,05 fica desligado (ganho 0). */
export function parametrosDoZumbido(progresso: number, volume: number): { freq: number; ganho: number } {
  const p = Number.isFinite(progresso) ? Math.max(0, Math.min(1, progresso)) : 0;
  if (p < LIMIAR_DO_ZUMBIDO) return { freq: 70, ganho: 0 };
  return { freq: 70 + p * 190, ganho: volume * 0.6 * p };
}

/** Zumbido crescente enquanto um portal se aproxima: um oscilador cuja frequência e volume seguem o progresso (0 a 1). */
export function zumbirAproximacao(progresso: number): void {
  if (typeof window === 'undefined') return;
  const desligar = progresso < LIMIAR_DO_ZUMBIDO;
  if (desligar && !zumbido) return;
  const ctx = obterContexto();
  if (!ctx) return;
  try {
    const { freq, ganho } = parametrosDoZumbido(progresso, VOLUME);
    if (!zumbido) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      g.gain.value = 0;
      osc.connect(g).connect(ctx.destination);
      osc.start();
      zumbido = { osc, ganho: g };
    }
    const t = ctx.currentTime;
    zumbido.osc.frequency.setTargetAtTime(freq, t, 0.06);
    zumbido.ganho.gain.setTargetAtTime(ganho, t, 0.06);
    if (desligar) {
      const { osc, ganho: g } = zumbido;
      zumbido = null;
      osc.stop(t + 0.4);
      osc.onended = () => g.disconnect();
    }
  } catch {
    zumbido = null;
  }
}
