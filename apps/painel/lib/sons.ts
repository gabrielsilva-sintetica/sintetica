// Sons da plataforma (pedido do Gabriel, 2026-10-28): videogame (chip de onda quadrada) misturado com espaço
// (varreduras, brilho agudo e eco), sintetizados na hora com Web Audio, sem arquivo. Ligados por padrão, com
// botão de mudo no Vega flutuante. O navegador só libera áudio depois do primeiro gesto; antes disso, ficam mudos.

export type SomDaPlataforma =
  | 'clique' // botão, link, aba
  | 'dobra' // troca de tela (salto no hiperespaço)
  | 'abrir' // gaveta, diálogo, painel do Vega
  | 'fechar'
  | 'enviar' // mensagem ao Vega
  | 'resposta' // o Vega respondeu
  | 'sucesso' // aviso verde, negócio salvo, tarefa feita
  | 'erro' // aviso vermelho
  | 'encaixe'; // cartão solto numa coluna da esteira

const CHAVE = 'sintetica:sons';
const VOLUME = 0.07;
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

function obterContexto(): AudioContext | null {
  if (typeof window === 'undefined' || !sonsLigados()) return null;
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

/** Para as telas pedirem um som sem importar este módulo direto (ex.: a esteira ao soltar um cartão). */
export function pedirSom(som: SomDaPlataforma): void {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent<SomDaPlataforma>('sintetica:som', { detail: som }));
}
