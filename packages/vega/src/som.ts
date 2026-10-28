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
    navigator.vibrate?.([18, 40, 18, 40, 18]);
  } catch {
    // sem vibração neste aparelho
  }
}
