// Sons do Vega, sintetizados na hora com Web Audio (nenhum arquivo). Carregado sob demanda.
// Desligado por padrão; volume baixo; um som por evento; só depois do primeiro gesto do usuário.

export type SomDoVega = 'estrela' | 'garra' | 'queda';

const VOLUME = 0.08;
let contexto: AudioContext | null = null;

function obterContexto(): AudioContext | null {
  if (typeof window === 'undefined') return null;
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

function nota(ctx: AudioContext, frequencia: number, inicio: number, duracao: number, tipo: OscillatorType = 'sine'): void {
  const osc = ctx.createOscillator();
  const ganho = ctx.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(frequencia, inicio);
  ganho.gain.setValueAtTime(0.0001, inicio);
  ganho.gain.exponentialRampToValueAtTime(VOLUME, inicio + 0.02);
  ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
  osc.connect(ganho).connect(ctx.destination);
  osc.start(inicio);
  osc.stop(inicio + duracao + 0.05);
}

function corte(ctx: AudioContext, inicio: number): void {
  const duracao = 0.09;
  const amostras = Math.floor(ctx.sampleRate * duracao);
  const buffer = ctx.createBuffer(1, amostras, ctx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < amostras; i++) dados[i] = (Math.random() * 2 - 1) * (1 - i / amostras);
  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.setValueAtTime(5200, inicio);
  filtro.frequency.exponentialRampToValueAtTime(1800, inicio + duracao);
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(VOLUME * 1.4, inicio);
  fonte.connect(filtro).connect(ganho).connect(ctx.destination);
  fonte.start(inicio);
}

/** Golpe de garra com corpo: ruído rasgando (agudo para grave) e um baque grave por baixo. */
function golpe(ctx: AudioContext, inicio: number, volume: number): void {
  const duracao = 0.16;
  const amostras = Math.floor(ctx.sampleRate * duracao);
  const buffer = ctx.createBuffer(1, amostras, ctx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < amostras; i++) dados[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / amostras, 2);
  const fonte = ctx.createBufferSource();
  fonte.buffer = buffer;
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.Q.value = 1.4;
  filtro.frequency.setValueAtTime(7000, inicio);
  filtro.frequency.exponentialRampToValueAtTime(900, inicio + duracao);
  const ganho = ctx.createGain();
  ganho.gain.setValueAtTime(volume, inicio);
  fonte.connect(filtro).connect(ganho).connect(ctx.destination);
  fonte.start(inicio);

  const baque = ctx.createOscillator();
  const ganhoBaque = ctx.createGain();
  baque.type = 'sine';
  baque.frequency.setValueAtTime(140, inicio);
  baque.frequency.exponentialRampToValueAtTime(45, inicio + 0.18);
  ganhoBaque.gain.setValueAtTime(volume * 0.9, inicio);
  ganhoBaque.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.2);
  baque.connect(ganhoBaque).connect(ctx.destination);
  baque.start(inicio);
  baque.stop(inicio + 0.22);
}

/** Uma nota de "chip" (onda quadrada com um toque de triangular), com volume próprio. */
function chip(ctx: AudioContext, destino: AudioNode, frequencia: number, inicio: number, duracao: number, volume: number): void {
  for (const [tipo, peso] of [['square', 0.55], ['triangle', 0.45]] as const) {
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frequencia, inicio);
    ganho.gain.setValueAtTime(0.0001, inicio);
    ganho.gain.exponentialRampToValueAtTime(volume * peso, inicio + 0.008);
    ganho.gain.setValueAtTime(volume * peso, inicio + duracao * 0.6);
    ganho.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);
    osc.connect(ganho).connect(destino);
    osc.start(inicio);
    osc.stop(inicio + duracao + 0.02);
  }
}

/**
 * Sinal de logo no espírito dos fliperamas clássicos (composição original, não é o jingle de nenhuma marca):
 * arpejo rápido subindo e um acorde brilhante que fica, com eco curto.
 */
function sinalDeLogo(ctx: AudioContext, inicio: number, volume: number): void {
  const saida = ctx.createGain();
  saida.gain.value = 1;
  const eco = ctx.createDelay(0.5);
  eco.delayTime.value = 0.13;
  const retorno = ctx.createGain();
  retorno.gain.value = 0.32;
  saida.connect(ctx.destination);
  saida.connect(eco);
  eco.connect(retorno).connect(eco);
  retorno.connect(ctx.destination);

  const passo = 0.055;
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => chip(ctx, saida, f, inicio + i * passo, 0.09, volume * 0.8));
  const acorde = inicio + 5 * passo + 0.02;
  [1046.5, 1318.5, 1568.0].forEach((f) => chip(ctx, saida, f, acorde, 0.75, volume * 0.55));
  chip(ctx, saida, 261.63, acorde, 0.75, volume * 0.5);
}

export type SomDaAbertura = 'corte' | 'logo';

/**
 * Sons da abertura (pedido do Gabriel, 2026-10-28): o corte junto dos três riscos e o sinal da logo quando o
 * monograma aparece. Tocam independentemente da chave de som do Vega, mas o navegador só libera áudio depois de um
 * gesto na página (ou no app instalado); sem isso, ficam mudos sem erro.
 */
export function tocarNaAbertura(som: SomDaAbertura): boolean {
  const ctx = obterContexto();
  if (!ctx) return false;
  const t = ctx.currentTime + 0.01;
  if (som === 'corte') {
    golpe(ctx, t, 0.22);
    golpe(ctx, t + 0.08, 0.2);
    golpe(ctx, t + 0.16, 0.24);
  } else {
    sinalDeLogo(ctx, t, 0.16);
  }
  return true;
}

export function tocar(som: SomDoVega): boolean {
  const ctx = obterContexto();
  if (!ctx) return false;
  const t = ctx.currentTime + 0.01;
  if (som === 'estrela') {
    nota(ctx, 880, t, 0.35);
    nota(ctx, 1318.5, t + 0.09, 0.45);
  } else if (som === 'garra') {
    corte(ctx, t);
    corte(ctx, t + 0.07);
    corte(ctx, t + 0.14);
  } else {
    nota(ctx, 330, t, 0.25, 'triangle');
    nota(ctx, 196, t + 0.12, 0.4, 'triangle');
  }
  return true;
}

// Três pulsos curtos, como as três lâminas (só celular que suporta, e só depois de um gesto).
export function vibrarGolpe(): void {
  try {
    // Antes do primeiro toque o navegador recusa e registra erro no console: só vibra depois de um gesto.
    if ((navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive === false) return;
    navigator.vibrate?.([18, 40, 18, 40, 18]);
  } catch {
    // sem vibração neste aparelho
  }
}
