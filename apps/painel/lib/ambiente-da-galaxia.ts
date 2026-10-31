// Ambiente sonoro da galáxia: quanto mais perto o zoom, mais se ouve a frota trabalhando de verdade. As estações dos
// bots ocupados zumbem (gerador grave), os workers ocupados soldam e mexem os servos (estalos e bipes curtos), as rotas
// com tráfego roncam baixo. Tudo sai das contagens reais da galáxia (o que está "busy" agora), na mesma saída e no mesmo
// liga e desliga dos efeitos (lib/sons.ts). Sem nada trabalhando, silêncio: só a trilha.
import { contextoDeAudio, volumeBase } from './sons';

export interface CenaSonora {
  /** 1 = sistema inteiro; até 2,5 de perto */
  zoom: number;
  /** um planeta está focado (a câmera está na órbita dele) */
  focado: boolean;
  /** estações de bot de tarefa e centrais trabalhando no que está à vista */
  estacoes: number;
  /** workers (chats de navegador) trabalhando no que está à vista */
  workers: number;
  /** rotas com tráfego agora */
  trafego: number;
}

/** Quanto de cada camada toca (0 a 1), pela proximidade. Exportado para teste. */
export function mistura(c: CenaSonora): { zumbido: number; oficina: number; ronco: number; radio: number } {
  const perto = Math.max(0, Math.min(1, (c.zoom - 0.9) / 1.3)) * (c.focado ? 1 : 0.6) + (c.focado ? 0.35 : 0);
  const k = Math.min(1, perto);
  return {
    zumbido: c.estacoes ? Math.min(1, 0.25 + 0.15 * c.estacoes) * k : 0,
    oficina: c.workers ? Math.min(1, 0.4 + 0.2 * c.workers) * Math.max(0, k - 0.15) : 0,
    ronco: c.trafego ? Math.min(1, 0.2 + 0.1 * c.trafego) * (0.35 + 0.65 * (1 - k)) : 0,
    // de bem perto (3x em diante) se ouve o rádio das estações trabalhando: bipes de telemetria em frases curtas
    radio: c.estacoes ? Math.max(0, Math.min(1, (c.zoom - 2.6) / 2.4)) : 0,
  };
}

class Ambiente {
  private ctx: AudioContext | null = null;
  private zumbido: GainNode | null = null;
  private ronco: GainNode | null = null;
  private oficina = 0;
  private radio = 0;
  private relogio: ReturnType<typeof setInterval> | null = null;

  private montar(): boolean {
    if (this.ctx) return true;
    const ctx = contextoDeAudio();
    if (!ctx) return false;
    this.ctx = ctx;
    // gerador das estações: duas serras graves em quinta, filtradas, com tremor lento
    this.zumbido = ctx.createGain();
    this.zumbido.gain.value = 0;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'lowpass';
    filtro.frequency.value = 260;
    [55, 82.41].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(filtro);
      o.start();
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.18;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 90;
    lfo.connect(lfoG).connect(filtro.frequency);
    lfo.start();
    filtro.connect(this.zumbido).connect(ctx.destination);
    // ronco das rotas: ruído grave filtrado
    this.ronco = ctx.createGain();
    this.ronco.gain.value = 0;
    const n = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const ruido = ctx.createBufferSource();
    ruido.buffer = buf;
    ruido.loop = true;
    const grave = ctx.createBiquadFilter();
    grave.type = 'lowpass';
    grave.frequency.value = 140;
    ruido.connect(grave).connect(this.ronco).connect(ctx.destination);
    ruido.start();
    // oficina dos workers: estalos de solda e bipes de servo, sorteados
    this.relogio = setInterval(() => this.batida(), 260);
    return true;
  }

  private batida(): void {
    const ctx = this.ctx;
    if (ctx && this.radio > 0 && Math.random() < this.radio * 0.18) this.radioDaEstacao(ctx);
    if (!ctx || this.oficina <= 0 || Math.random() > this.oficina * 0.6) return;
    const t = ctx.currentTime + 0.01;
    const v = volumeBase() * 0.55 * this.oficina;
    if (Math.random() < 0.55) {
      // faísca de solda: ruído curto e agudo
      const n = Math.floor(ctx.sampleRate * 0.05);
      const b = ctx.createBuffer(1, n, ctx.sampleRate);
      const dd = b.getChannelData(0);
      for (let i = 0; i < n; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = ctx.createBufferSource();
      s.buffer = b;
      const f = ctx.createBiquadFilter();
      f.type = 'highpass';
      f.frequency.value = 3500;
      const g = ctx.createGain();
      g.gain.value = v;
      s.connect(f).connect(g).connect(ctx.destination);
      s.start(t);
    } else {
      // servo: bipe de chip subindo ou descendo
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      const f0 = 600 + Math.random() * 900;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * (Math.random() < 0.5 ? 1.5 : 0.66), t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v * 0.6, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.1);
    }
  }

  /** Uma frase de rádio: 3 a 6 bipes FM de alturas sorteadas, bem baixos, com eco. */
  private radioDaEstacao(ctx: AudioContext): void {
    const v = volumeBase() * 0.35 * this.radio;
    const eco = ctx.createDelay(1);
    eco.delayTime.value = 0.18;
    const volta = ctx.createGain();
    volta.gain.value = 0.35;
    eco.connect(volta).connect(eco);
    volta.connect(ctx.destination);
    const n = 3 + Math.floor(Math.random() * 4);
    let t = ctx.currentTime + 0.02;
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator();
      const m = ctx.createOscillator();
      const mg = ctx.createGain();
      const g = ctx.createGain();
      const f = [880, 1046.5, 1318.5, 1567.98, 1760][Math.floor(Math.random() * 5)]!;
      o.frequency.value = f;
      m.frequency.value = f * 2.01;
      mg.gain.value = f * 0.6;
      m.connect(mg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      o.connect(g);
      g.connect(ctx.destination);
      g.connect(eco);
      o.start(t);
      m.start(t);
      o.stop(t + 0.08);
      m.stop(t + 0.08);
      t += 0.07 + Math.random() * 0.05;
    }
  }

  atualizar(c: CenaSonora): void {
    if (!this.montar() || !this.ctx) return;
    const m = mistura(c);
    const t = this.ctx.currentTime;
    const base = volumeBase();
    this.zumbido!.gain.setTargetAtTime(base * 1.6 * m.zumbido, t, 0.6);
    this.ronco!.gain.setTargetAtTime(base * 2.2 * m.ronco, t, 0.8);
    this.oficina = m.oficina;
    this.radio = m.radio;
  }

  parar(): void {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.zumbido?.gain.setTargetAtTime(0, t, 0.3);
    this.ronco?.gain.setTargetAtTime(0, t, 0.3);
    this.oficina = 0;
    this.radio = 0;
  }
}

let unico: Ambiente | null = null;
export function ambienteDaGalaxia(): Ambiente {
  unico ??= new Ambiente();
  return unico;
}
